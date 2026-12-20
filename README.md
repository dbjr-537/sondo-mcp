# SONDO-MCP

Standalone Model Context Protocol server for Sondo workflows.

**Status:** initial implementation / mock-provider stage. This repository contains no live Sondo API integration. Sondo's invitation to discuss business integrations is not an API specification. The official provider makes no network requests and remains blocked until written authorization, official documentation, credentials, and a tested contract are supplied.

## Project boundaries

- Standalone Sondo MCP; no Suno runtime, Suno tools, or Suno dependency.
- The existing Suno MCP is a read-only design reference only. It is not copied, modified, vendored, or imported.
- Only Sondo-authorized, documented API operations may be implemented.
- No scraping, browser automation, cookie replay, private endpoint discovery, or reverse engineering.
- Mock mode creates simulated records only. It generates no actual audio/video.
- Billable generation, publishing, deletion, and external sharing remain disabled until separately implemented and reviewed.

## Features

- TypeScript MCP server using the official MCP TypeScript SDK.
- Sondo mock provider and gated official-provider placeholder.
- Local stdio and private Streamable HTTP transports.
- Bearer-token protection for remote HTTP MCP requests.
- In-memory job store with idempotency for development.
- Redacted structured audit events.
- Unit tests, GitHub Actions CI, CodeQL, Dependabot, and Docker templates.

## Quick start

Requirements: Node.js 20.11+ and npm 10+.

```bash
cp .env.example .env
npm install
npm run typecheck
npm test
npm run build
npm start
```

Default mode is `mock`; no Sondo account is contacted.

### Local MCP client configuration

After building, configure your MCP client:

```json
{
  "mcpServers": {
    "sondo-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/sondo-mcp/dist/index.js"],
      "env": {
        "SONDO_PROVIDER": "mock",
        "SONDO_OFFICIAL_API_ENABLED": "false",
        "MCP_TRANSPORT": "stdio"
      }
    }
  }
}
```

## Tools

| Tool | Purpose | Current behavior |
|---|---|---|
| `sondo_health` | Server health and mode | Live local status |
| `sondo_capabilities` | Planned capability map | Distinguishes product workflows from verified API operations |
| `sondo_provider_status` | Provider/access status | Mock or official access-gate state |
| `sondo_music_generate` | Request music generation | Simulated record only |
| `sondo_music_video_create` | Request video generation | Simulated record only |
| `sondo_job_status` | Read a job | In-memory development store |
| `sondo_export_plan` | Prepare export plan | No download, upload, or publishing |

## Official API activation gate

Do not enable live Sondo operations until: written authorization is received; current API documentation is provided; authentication/scopes, schemas, upload, job lifecycle, webhook/polling, asset retrieval, pricing, quotas, and limits are documented; data and media rights are reviewed; a versioned adapter and tests are implemented; an approved sandbox or authorized test process is available; secrets are stored outside source control; and release approval is given.

Business inquiry contact published by Sondo: `biz.sondo@tunesphere.net`. See [docs/SONDO-API-ACCESS-GATE.md](docs/SONDO-API-ACCESS-GATE.md).

## Hybrid hosting

- Local: stdio (default).
- Private container: `MCP_TRANSPORT=http`, `MCP_HTTP_HOST=0.0.0.0`, and a random `MCP_HTTP_BEARER_TOKEN` of at least 32 characters.
- MCP endpoint: `/mcp`; health endpoint: `/health`.
- Compose binds host port to loopback. Use private VPN or authenticated reverse proxy with TLS for remote access.
- Do not expose this directly to the public internet. Multi-user production additionally requires tenant authorization, rate limits, durable persistence, and secret rotation.

```bash
cp .env.example .env
# Set a strong random MCP_HTTP_BEARER_TOKEN in .env
docker compose up --build -d
docker compose logs -f
```

## Development

```bash
npm run dev
npm run typecheck
npm test
npm run build
npm run lint
```

## Limitations

No public API contract is integrated; official provider is a safe placeholder; mock jobs are in-memory; no OAuth, durable database, webhook receiver, media transfer, publishing, or real export exists. HTTP bearer auth is a single-operator gate, not a multi-tenant identity system.

See [LICENSE](LICENSE).
