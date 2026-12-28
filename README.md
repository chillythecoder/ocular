# OCULAR (core, v0.1)
Self-hosted, single-admin AI gateway. No npm dependencies. Node 22.13+.

## Run
    cp .env.example .env   # fill both values; secret: openssl rand -hex 32
    npm start              # http://localhost:3000
    npm test
Docker: `docker compose up --build`
Use HTTPS (reverse proxy) if exposed. Keep OCULAR_SECRET: losing it makes stored keys unreadable.

## Use
Add provider accounts, create an OCULAR key, use model ids `account-name/model-id`.
Base URL `http://localhost:3000/v1`. Endpoints: models, chat/completions, responses, embeddings, messages (support depends on provider).

## Claude Code
    export ANTHROPIC_BASE_URL=http://localhost:3000
    export ANTHROPIC_AUTH_TOKEN=YOUR_OCULAR_KEY
    export ANTHROPIC_MODEL=account-name/model-id
    export ANTHROPIC_DEFAULT_HAIKU_MODEL=account-name/model-id
Claude models need your Anthropic (or OpenRouter) credits. OpenRouter free models have tight daily limits, and OpenRouter does not support non-Anthropic models in Claude Code, so they may fail.

## Limits
The 10B monthly allowance (UTC) is a cap inside OCULAR, not free tokens. It is checked before each request, so the last one can exceed it.

## Not built yet
User accounts, routing/failover, model comparison, request inspector, code generator, prompt manager, custom-model editor, analytics charts, per-key limits, image/audio endpoints, OpenAPI docs, PostgreSQL. MCP supports HTTP servers from the dashboard only (no stdio or OAuth; models don't call tools automatically).

## Layout
- apps/server: gateway and admin API
- apps/web: dashboard
- packages/provider-adapters: one file per provider
- tests, docs, docker, .github
