# `apps/api` — VEXSUL Backend (foundation implemented)

**Status: foundation phase implemented.** NestJS application boots,
config module reads environment variables, `PrismaModule`/`PrismaService`
wrap the shared `@vexsul/database` client, and `GET /api/v1/health`
is a real, working endpoint. Every business module (auth, users,
equipment, work orders, telemetry, etc.) is **not yet implemented** —
see [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md` §3](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md#3-module-structure-appsapi)
for the full target module list and
[`../../docs/DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md)
"Next step" for what's queued after this foundation.

## Before extending this

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md) — authoritative stack: NestJS + TypeScript + Prisma + PostgreSQL + Redis + BullMQ + WebSockets + MQTT via **AWS IoT Core** (not EMQX — see docs/architecture/IOT_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md) — the REST contract this backend implements
4. [`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md)
5. [`../../.claude/agents/backend-agent.md`](../../.claude/agents/backend-agent.md)

## What exists

```
src/
  main.ts              bootstrap: global prefix (api/v1), CORS
  app.module.ts         imports ConfigModule, PrismaModule, HealthModule
  config/
    configuration.ts     typed env config (port, DB, Redis, JWT, AWS — only
                          port/prefix are consumed so far; the rest are
                          declared so .env shape is documented ahead of use)
  common/prisma/
    prisma.service.ts     wraps @vexsul/database's client with Nest lifecycle hooks
    prisma.module.ts      @Global — inject PrismaService anywhere, no per-module import
  modules/health/
    health.controller.ts  GET /api/v1/health — real, DB-independent liveness check
    health.module.ts
```

## What does NOT exist yet

Authentication, RBAC enforcement, every business module, WebSocket
gateway, BullMQ workers, AWS IoT Core integration, S3 integration. See
`app.module.ts`'s own header comment for the full target module list.

## Known limitation: Prisma client not generated in this sandbox

`packages/database`'s `schema.prisma` (Core Platform module: companies,
sites, roles, permissions, role_permissions, users) is written and
hand-reviewed, but `prisma generate`/`prisma validate` could not be run
in this development sandbox — `binaries.prisma.sh` (where Prisma's
platform-specific engine binaries are hosted) returned `403 Forbidden`
against this environment's network allowlist, confirmed with
`PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1` set (rules out a checksum-only
issue — the binary download itself is blocked). Run `npm run generate
--workspace=packages/database` in an environment with access to that
domain before relying on `PrismaService`'s model-specific types/methods.
`@prisma/client`'s npm postinstall does provide a generic stub, which is
why this package's own `tsc --noEmit` currently passes — that only
proves the import surface compiles, not that the schema is
semantically valid or that the generated types match `companies`/`sites`/
etc.

## Running (once dependencies are installed)

```bash
npm install                       # from repo root
cp apps/api/.env.example apps/api/.env   # fill in a real DATABASE_URL, etc.
npm run dev:api                    # from repo root
curl http://localhost:4000/api/v1/health
```

## Boundary rules

- Must not contain UI components.
- Must not be imported directly by `apps/web` — the frontend talks to
  this app only over HTTP, once endpoints exist beyond `/health`.
- Owns all database access — `apps/web` and `apps/simulation` must
  never connect to PostgreSQL directly. Import `@vexsul/database` only
  through `PrismaService`, not directly, in feature modules.
