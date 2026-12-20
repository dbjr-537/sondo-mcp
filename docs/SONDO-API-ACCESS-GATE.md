# Sondo API Access Gate

Sondo's business integration page invites API/partner inquiries. That invitation is not a published API specification. This repository's official provider performs no network requests and is a deliberate placeholder.

## Required information from Sondo

Obtain written confirmation and current official documentation covering:
- API/partner authorization and permitted use.
- API base URL, versioning, authentication, and scopes.
- Music generation request/response schemas and parameter limits.
- Music-video generation workflow and audio/image upload protocol.
- Job status, cancellation, retries, webhooks, and polling.
- Asset retrieval, export, and deletion.
- Quotas, credits, pricing, and rate limits.
- Sandbox/test account and permitted test data.
- Data retention, privacy, copyright, commercial use, and partner terms.

Published business contact: `biz.sondo@tunesphere.net`.

## Activation sequence

1. Obtain written authorization and official documentation.
2. Store confidential documentation in a restricted location; do not commit it publicly.
3. Record the non-secret contract version and approved HTTPS base URL.
4. Implement only documented and authorized endpoints.
5. Add schema fixtures and tests against an approved sandbox.
6. Verify retries, idempotency, errors, costs, and rate limits.
7. Complete privacy/security review and configure secrets outside source control.
8. Obtain explicit release approval before enabling live calls.

Setting `SONDO_OFFICIAL_API_ENABLED=true` is insufficient. The adapter remains blocked until implemented and reviewed. Do not infer endpoints from site traffic or reverse engineer the web application.
