# `apps/api` — VEXSUL Backend (boundary only, not implemented)

This directory is an intentional, empty architectural boundary. **No
backend code has been written yet.** It exists so the monorepo's shape
is correct in advance of Phase 4, per
[`docs/architecture/SOFTWARE_ARCHITECTURE_V3.md`](../../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md).

## Before writing anything here

Read, in order:

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md) — **this backend's framework is not decided.** Architecture V3 Volumes 1/4/6 specify FastAPI + Python; this project's own working assumption elsewhere (and its earlier session instructions) specify NestJS + TypeScript. Do not pick one and start scaffolding — that decision needs a human sign-off, tracked in the document above.
3. [`../../docs/architecture/API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md) — the REST contract this backend must implement, already written framework-agnostically
4. [`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md)
5. [`../../.claude/agents/backend-agent.md`](../../.claude/agents/backend-agent.md)

## What will eventually live here

Authentication · authorization/RBAC · business logic · database access
(via `packages/database`) · IoT/MQTT ingestion · telemetry processing ·
notifications · report generation — see
[`BACKEND_ARCHITECTURE_V3.md` §4](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md#4-what-both-candidates-agree-on)
for the module list both candidate frameworks agree on.

## Boundary rules

- Must not contain UI components.
- Must not be imported directly by `apps/web` — the frontend talks to
  this app only over HTTP, once it exists.
- Owns all database access — `apps/web` and `apps/simulation` must
  never connect to PostgreSQL directly.

## Current state

`package.json` has `dev`/`build` scripts that print this same notice
and exit cleanly (`0`), so `npm run dev:api` / `npm run build:api` from
the repo root behave predictably rather than erroring on a missing
script — they are not a real server, just an honest placeholder.
