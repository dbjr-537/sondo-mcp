# Architecture

```text
MCP Client
   |
Standalone Sondo MCP
   |
Sondo Provider Interface
   |-------------------------|
Mock Provider          Official Provider Gate
(simulated only)       (blocked placeholder)
   |                         |
In-memory job store     Sondo-approved API contract
   |
Redacted audit events
```

## Standalone boundary

This repository runs Sondo operations only. It does not import, call, bundle, or modify the separate Suno MCP. The existing Suno MCP is used only as a read-only reference for MCP tool ergonomics and music-production workflow concepts.

## Provider and transport boundaries

The provider interface keeps MCP tools separate from Sondo integration details. Mock mode is for development. The official provider refuses all operations until an API contract is supplied and reviewed. Local MCP clients use stdio. Private container deployments use Streamable HTTP with bearer authentication.

## Trust boundaries

Prompts, lyrics, media references, and provider responses are untrusted. Never log prompts, lyrics, API keys, cookies, or media payloads. The initial job store is in-memory and not production durable. Any live billable operation must disclose costs and be explicitly user-initiated. Publishing, deletion, account changes, and external sharing require separate approval.

## Production prerequisites

Implement and review a contract-tested API adapter, durable encrypted storage, tenant isolation, approved secrets management, rate limits, quota/cost accounting, webhook verification where supported, asset retention/deletion, monitoring, and disaster recovery before production use.
