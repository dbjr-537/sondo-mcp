import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  SONDO_PROVIDER: z.enum(["mock", "official"]).default("mock"),
  SONDO_OFFICIAL_API_ENABLED: z.string().default("false"),
  SONDO_API_BASE_URL: z.string().optional(),
  SONDO_API_KEY: z.string().optional(),
  SONDO_API_CONTRACT_VERSION: z.string().optional(),
  SONDO_API_CONTRACT_PATH: z.string().optional(),
  MCP_TRANSPORT: z.enum(["stdio", "http"]).default("stdio"),
  MCP_HTTP_HOST: z.string().default("127.0.0.1"),
  MCP_HTTP_PORT: z.coerce.number().int().min(1).max(65535).default(8787),
  MCP_HTTP_BEARER_TOKEN: z.string().optional()
});
const parsed = EnvSchema.parse(process.env);
export const config = {
  ...parsed,
  sondoOfficialEnabled: parsed.SONDO_OFFICIAL_API_ENABLED.toLowerCase() === "true"
};

export interface OfficialGateResult {
  enabled: boolean;
  ready: boolean;
  missing: string[];
  reason: string;
}

export function evaluateOfficialGate(env: NodeJS.ProcessEnv = process.env): OfficialGateResult {
  if ((env.SONDO_OFFICIAL_API_ENABLED ?? "false").toLowerCase() !== "true") {
    return { enabled: false, ready: false, missing: [], reason: "Official Sondo API access is disabled." };
  }
  const required = ["SONDO_API_BASE_URL", "SONDO_API_KEY", "SONDO_API_CONTRACT_VERSION", "SONDO_API_CONTRACT_PATH"];
  const missing = required.filter((key) => !env[key]?.trim());
  if (missing.length) {
    return { enabled: true, ready: false, missing, reason: "Official API configuration is incomplete." };
  }
  try {
    if (new URL(env.SONDO_API_BASE_URL as string).protocol !== "https:") {
      return { enabled: true, ready: false, missing: [], reason: "The Sondo API base URL must use HTTPS." };
    }
  } catch {
    return { enabled: true, ready: false, missing: [], reason: "The Sondo API base URL is invalid." };
  }
  return {
    enabled: true,
    ready: true,
    missing: [],
    reason: "Configuration fields exist; the official adapter is not implemented and live operations remain blocked."
  };
}

export function assertOfficialSondoConfigured(): void {
  const gate = evaluateOfficialGate();
  if (!gate.enabled) throw new Error("SONDO_OFFICIAL_API_DISABLED");
  if (!gate.ready) throw new Error("SONDO_API_CONFIGURATION_INCOMPLETE: " + gate.reason);
}
