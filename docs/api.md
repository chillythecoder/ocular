# API
Client routes use an OCULAR key (Bearer or x-api-key):
GET /v1/models; POST /v1/chat/completions, /v1/responses, /v1/embeddings, /v1/messages, /v1/messages/count_tokens.

Admin routes use the admin password as Bearer:
- GET /admin/overview
- POST /admin/providers, /admin/keys, /admin/mcp
- DELETE /admin/{providers|keys|mcp}/:id
- POST /admin/mcp/:name/{tools|call}

GET /health needs no auth. Errors: 400, 401, 404, 413, 429, 502. Upstream status codes pass through.
