# Contributing

This is a standalone Sondo MCP. Do not add a Suno runtime or modify the separate Suno MCP. The existing Suno MCP may be consulted as a read-only design reference only.

Do not guess Sondo endpoint paths, scrape the web app, replay cookies, or reverse engineer private interfaces. Build the official adapter only from Sondo-approved documentation.

Use Node.js 20.11+ and npm 10+. Keep `SONDO_PROVIDER=mock` and `SONDO_OFFICIAL_API_ENABLED=false`. Run `npm install`, `npm run typecheck`, `npm test`, and `npm run build`.

Pull requests must include tests, avoid secrets/private media, explain external-service assumptions, and preserve explicit approval gates for paid, publishing, deletion, and sharing operations.
