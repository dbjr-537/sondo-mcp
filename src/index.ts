import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { config } from "./config.js";
import { InMemoryJobStore } from "./store.js";
import { SondoMockProvider } from "./providers/sondo-mock.js";
import { SondoOfficialProvider } from "./providers/sondo-official.js";
import { SondoOrchestrator } from "./orchestrator.js";
import { audit } from "./audit.js";

const store = new InMemoryJobStore();
const provider = config.SONDO_PROVIDER === "official" ? new SondoOfficialProvider() : new SondoMockProvider(store);
const orchestrator = new SondoOrchestrator(provider);
const server = new McpServer({ name: "sondo-mcp", version: "0.1.0" });

const musicInput = z.object({
  prompt: z.string().min(1).max(3000),
  lyrics: z.string().max(5000).optional(),
  title: z.string().max(200).optional(),
  genre: z.string().max(300).optional(),
  vocalGender: z.enum(["male", "female", "duet", "instrumental", "unspecified"]).optional(),
  instrumental: z.boolean().optional(),
  durationSeconds: z.number().int().min(5).max(600).optional(),
  projectId: z.string().max(200).optional(),
  idempotencyKey: z.string().min(8).max(255)
});
const videoInput = z.object({
  audioAssetId: z.string().min(1).max(500),
  prompt: z.string().min(1).max(3000),
  title: z.string().max(200).optional(),
  aspectRatio: z.enum(["16:9", "9:16", "1:1"]),
  resolution: z.enum(["sd", "hd"]),
  mainCharacterImageId: z.string().max(500).optional(),
  supportingCharacterImageId: z.string().max(500).optional(),
  showLyrics: z.boolean().optional(),
  templateId: z.string().max(200).optional(),
  idempotencyKey: z.string().min(8).max(255)
});

server.tool("sondo_health", "Return the Sondo MCP process health and operating mode.", {}, async () => ({
  content: [{ type: "text", text: JSON.stringify({ ok: true, service: "sondo-mcp", version: "0.1.0", environment: config.NODE_ENV, transport: config.MCP_TRANSPORT, providerMode: config.SONDO_PROVIDER }) }]
}));
server.tool("sondo_capabilities", "Describe planned Sondo workflows and distinguish them from verified API operations.", {}, async () => ({
  content: [{ type: "text", text: JSON.stringify({
    productWorkflowsForDiscovery: ["music generation", "audio upload", "music-video generation", "project/job tracking", "asset retrieval/export"],
    apiContractVerified: false, liveOperationsImplemented: false, status: "planning_only",
    note: "These are workflow areas to confirm with Sondo, not claims that public API endpoints exist."
  }, null, 2) }]
}));
server.tool("sondo_provider_status", "Check Sondo provider mode and official API access gate.", {}, async () => ({
  content: [{ type: "text", text: JSON.stringify(await provider.status(), null, 2) }]
}));
server.tool("sondo_music_generate", "Create a Sondo music job. Mock mode creates a simulated record only; no audio is generated. Official mode is blocked until an authorized, implemented API adapter exists.", musicInput.shape, async (args) => {
  try { return { content: [{ type: "text", text: JSON.stringify(await orchestrator.createMusic(args), null, 2) }] }; }
  catch (error) { return { isError: true, content: [{ type: "text", text: error instanceof Error ? error.message : "SONDO_REQUEST_FAILED" }] }; }
});
server.tool("sondo_music_video_create", "Create a Sondo music-video job. Mock mode creates a simulated record only; no video is generated. Official mode is blocked until an authorized, implemented API adapter exists.", videoInput.shape, async (args) => {
  try { return { content: [{ type: "text", text: JSON.stringify(await orchestrator.createVideo(args), null, 2) }] }; }
  catch (error) { return { isError: true, content: [{ type: "text", text: error instanceof Error ? error.message : "SONDO_REQUEST_FAILED" }] }; }
});
server.tool("sondo_job_status", "Retrieve a job created by this MCP process. Initial storage is in-memory.", { jobId: z.string().min(1) }, async ({ jobId }) => {
  try { return { content: [{ type: "text", text: JSON.stringify(await provider.getJob(jobId), null, 2) }] }; }
  catch (error) { return { isError: true, content: [{ type: "text", text: error instanceof Error ? error.message : "JOB_LOOKUP_FAILED" }] }; }
});
server.tool("sondo_export_plan", "Prepare an export plan only. No download, upload, publishing, or sharing occurs.", {
  jobId: z.string().min(1), destination: z.enum(["local", "private_cloud", "social"]).default("local")
}, async ({ jobId, destination }) => {
  try {
    const job = await provider.getJob(jobId);
    return { content: [{ type: "text", text: JSON.stringify({ jobId, destination, simulated: job.simulated, actionTaken: false, status: "approval_and_export_adapter_required" }, null, 2) }] };
  } catch (error) {
    return { isError: true, content: [{ type: "text", text: error instanceof Error ? error.message : "JOB_LOOKUP_FAILED" }] };
  }
});

audit("server.started", { detail: { mode: config.SONDO_PROVIDER, transport: config.MCP_TRANSPORT } });

if (config.MCP_TRANSPORT === "stdio") {
  await server.connect(new StdioServerTransport());
} else {
  const host = config.MCP_HTTP_HOST;
  const token = config.MCP_HTTP_BEARER_TOKEN;
  const loopback = host === "127.0.0.1" || host === "::1" || host === "localhost";
  if (!loopback && (!token || token.length < 32)) {
    throw new Error("MCP_HTTP_AUTH_REQUIRED: non-loopback binding requires a bearer token of at least 32 characters.");
  }
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  await server.connect(transport);
  const httpServer = createServer(async (req, res) => {
    if (req.url === "/health" && req.method === "GET") {
      res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
      res.end(JSON.stringify({ ok: true, service: "sondo-mcp", version: "0.1.0" }));
      return;
    }
    if (req.url !== "/mcp") { res.writeHead(404); res.end("Not Found"); return; }
    if (token) {
      const authorization = req.headers.authorization ?? "";
      const supplied = Buffer.from(authorization.startsWith("Bearer ") ? authorization.slice(7) : "");
      const expected = Buffer.from(token);
      if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
        res.writeHead(401, { "www-authenticate": "Bearer", "cache-control": "no-store" });
        res.end("Unauthorized");
        return;
      }
    }
    await transport.handleRequest(req, res);
  });
  httpServer.on("error", (error) => audit("http.server.error", { detail: { message: error.message.slice(0, 300) } }));
  httpServer.listen(config.MCP_HTTP_PORT, host, () => audit("http.server.listening", { detail: { host, port: config.MCP_HTTP_PORT } }));
}
