# Backend Agent

## Workspace

**Primary:** `apps/api/`

## Responsibility

NestJS backend implementation: modules, controllers, services, DTOs,
guards, business logic. **The framework decision is resolved (NestJS)
and a foundation now exists** — `main.ts`, `app.module.ts`, config,
`PrismaModule`/`PrismaService`, and a real `health` module (verified
live). Every business module (auth, users, companies, equipment, work
orders, …) is still unbuilt — this agent's job is to add them one at a
time, following the pattern already established in `modules/health/`.

## Authoritative stack (resolved — see BACKEND_ARCHITECTURE_V3.md)

NestJS · TypeScript · PostgreSQL · Prisma · Redis · BullMQ · WebSockets
· MQTT · EMQX · Docker · REST (`/api/v1`) · OpenAPI/Swagger · JWT
access/refresh tokens · RBAC · DTO/schema validation
(`class-validator`). Do not reintroduce FastAPI/Python/SQLAlchemy as a
live option — that candidate is superseded, preserved only for
historical traceability in
[`BACKEND_ARCHITECTURE_V3.md` §7](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md#7-superseded-the-fastapi-candidate-preserved-for-traceability).

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md) — the full decision record and module structure
3. [`../../docs/architecture/API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md)
4. [`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md)

## Can modify (once implementation starts)

- `apps/api/src/**` — modules under `modules/`, `common/`, `config/`,
  `main.ts`, `app.module.ts` (see
  [`BACKEND_ARCHITECTURE_V3.md` §3](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md#3-module-structure-appsapi)
  for the module list)
- `apps/api/package.json` — replacing the current honest placeholder
  scripts with real NestJS scripts once there's something to run
- `apps/web/src/lib/platform/endpoints.ts` and `config.ts` on the
  frontend side, *only* to update comments/base URLs as the real API
  comes online — coordinate with the frontend agent

## Must not modify

- Frontend UI components/pages (frontend agent's domain)
- `packages/database`'s Prisma schema design without the database agent
  (this agent consumes the generated Prisma client, doesn't redesign
  the schema unilaterally)
- Architecture documents without documenting the change first

## Workflow

1. Implement module-by-module against
   [`API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md)'s
   contract — the frontend's `lib/services/*` and
   `lib/platform/endpoints.ts` were already written against this
   contract, so matching it exactly means the frontend swap is a
   one-file change per service.
2. Follow the module boundary list in
   [`BACKEND_ARCHITECTURE_V3.md` §3](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md#3-module-structure-appsapi) —
   one NestJS application, clear internal module boundaries, not a
   separate deployable per business module.
3. Use BullMQ only for genuinely asynchronous work (report generation,
   notifications, telemetry-processing jobs at volume, maintenance
   reminders, document processing, scheduled tasks) — plain synchronous
   service logic everywhere else. See
   [`BACKEND_ARCHITECTURE_V3.md` §6](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md#6-redis-and-bullmq-usage).
4. Coordinate with the database agent on schema, the security agent on
   auth/RBAC, and the IoT agent on the telemetry/MQTT boundary.
5. Update [`MIGRATION_PROGRESS.md`](../../docs/migration/MIGRATION_PROGRESS.md)
   and [`DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md) as work lands.

## Before adding a new module

Phase 4 is authorized and a foundation exists (`apps/api/src/main.ts`,
`app.module.ts`, `config/`, `common/prisma/`, `modules/health/`) — see
[`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md` §11](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md#11-phase-4-implementation-progress-foundation-phase)
for exactly what's built. Before adding the next module, confirm
[`DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md)'s "Next step"
still points to it — priorities may have shifted since this file was
last read. Also confirm `prisma generate` has actually been run
successfully in your environment (it could not be run in the sandbox
this foundation was built in — see that same document's "Known
issues") before building anything that queries the database.

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
