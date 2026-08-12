# `apps/api` — VEXSUL Backend (boundary only, not implemented)

This directory is an intentional, empty architectural boundary. **No
backend code has been written yet.** The framework decision is resolved
(**NestJS**) — this directory's shape is correct in advance of Phase 4,
per [`docs/architecture/SOFTWARE_ARCHITECTURE_V3.md`](../../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md).

## Before writing anything here

Read, in order:

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md) — the full decision record and module structure. **Resolved: NestJS + TypeScript + Prisma.** The earlier FastAPI + Python candidate (Architecture V3 Volumes 1/4/6) is superseded — preserved there for traceability, not a live option.
3. [`../../docs/architecture/API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md) — the REST contract this backend must implement
4. [`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md)
5. [`../../.claude/agents/backend-agent.md`](../../.claude/agents/backend-agent.md)

## What will eventually live here

Authentication · authorization/RBAC · business logic · database access
(via `packages/database`, Prisma) · IoT/MQTT ingestion (EMQX) ·
telemetry processing · notifications · report generation (BullMQ for
genuinely async jobs) — see
[`BACKEND_ARCHITECTURE_V3.md` §3](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md#3-module-structure-appsapi)
for the full module list (`apps/api/src/modules/*`).

## Boundary rules

- Must not contain UI components.
- Must not be imported directly by `apps/web` — the frontend talks to
  this app only over HTTP, once it exists.
- Owns all database access — `apps/web` and `apps/simulation` must
  never connect to PostgreSQL directly.

## Current state

Framework decided, **nothing implemented.** `package.json` has
`dev`/`build` scripts that print an honest status notice and exit
cleanly (`0`), so `npm run dev:api` / `npm run build:api` from the repo
root behave predictably rather than erroring on a missing script — they
are not a real server. Implementation begins when Phase 4 is explicitly
authorized — see
[`../../docs/DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md)
"Current phase."
