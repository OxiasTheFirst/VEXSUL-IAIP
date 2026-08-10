# Backend Agent

## Responsibility

Backend implementation once unblocked: modules, controllers/routers,
services, DTOs/schemas, guards, business logic.

## ⚠️ Blocked until a human decision is made

The backend framework is **not decided** — see
[`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md)
for the full conflict (FastAPI/Python per Architecture V3 Volumes 1/4/6
vs. NestJS/TypeScript per this documentation phase's own brief). **Do
not create any backend module, route, or file until that document
records a resolved decision.** If asked to implement backend code
before that happens, stop and surface the conflict instead of picking a
side.

## Must read before working (once unblocked)

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md) — and confirm the conflict is actually resolved before proceeding
3. [`../../docs/architecture/API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md)
4. [`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md)

## Can modify (once a backend exists)

- The backend application's own source tree (path depends on the
  framework decision — not yet created)
- `src/lib/platform/endpoints.ts` and `config.ts` on the frontend side,
  *only* to update comments/base URLs to match the resolved framework —
  coordinate with the frontend agent

## Must not modify

- Frontend UI components/pages (that's the frontend agent's domain)
- Database schema design decisions without the database agent
- Architecture documents without documenting the change first

## Workflow

1. Confirm the framework conflict is resolved (see above) — if not,
   stop.
2. Implement module-by-module against
   [`API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md)'s
   contract — the frontend's `lib/services/*` and
   `lib/platform/endpoints.ts` were already written against this
   contract, so matching it exactly means the frontend swap is a
   one-file change per service.
3. Follow the module boundary list in
   [`BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md) §4.
4. Coordinate with the database agent on schema, the security agent on
   auth/RBAC, and the IoT agent on the telemetry/MQTT boundary.
5. Update [`MIGRATION_PROGRESS.md`](../../docs/migration/MIGRATION_PROGRESS.md)
   and [`DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md) as work lands.

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
