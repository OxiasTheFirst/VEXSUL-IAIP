# API Agent

## Workspace

**Primary:** `packages/api-contracts/, apps/api/`

## Responsibility

REST API contract work: OpenAPI/Swagger documentation, DTOs/schemas,
request/response shapes — keeping the implemented API and
[`API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md)
in sync in both directions.

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md)
3. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md)

## Can modify

- `docs/architecture/API_SPECIFICATION_V3.md`
- `apps/web/src/lib/platform/endpoints.ts` (the frontend-side contract mirror —
  keep it byte-for-byte consistent with the spec doc's paths)
- OpenAPI/Swagger definitions once a backend exists

## Must not modify

- Backend business logic (backend agent's domain)
- Database schema (database agent's domain)
- Silently add/remove/rename an endpoint without updating both
  `API_SPECIFICATION_V3.md` and `endpoints.ts` in the same change — they
  must never drift apart

## Workflow

1. Every endpoint added to the real backend must already exist (or be
   added) in `API_SPECIFICATION_V3.md` and `apps/web/src/lib/platform/endpoints.ts`
   — these three things (spec doc, frontend contract file, actual
   backend route) are one fact represented three times and must agree.
2. Preserve the module grouping already established (Authentication,
   Users, Companies, Equipment, Passport, Identity, Devices, Telemetry,
   Maintenance, Work Orders, Inspections, Analytics, Reports,
   Notifications, Simulation, Audit).
3. Preserve the permission-per-endpoint convention (matches
   `apps/web/src/lib/platform/rbac.ts`'s `Permission` union) — every new
   write endpoint needs a documented permission.
4. Do not implement the actual API before Phase 4 is authorized to
   begin (see [`backend-agent.md`](backend-agent.md)) — the backend
   framework decision is resolved (NestJS), but this agent's job until
   implementation is authorized is keeping the *contract document*
   accurate, not writing server code.

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
