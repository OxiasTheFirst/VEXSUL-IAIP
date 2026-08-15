# `packages/database` — Database Layer (Core Platform module implemented)

Owns: the **Prisma** schema (`prisma/schema.prisma`), the singleton
Prisma client (`src/index.ts`), and database-adjacent utilities.

**Status: Core Platform module implemented** (companies, sites, roles,
permissions, role_permissions, users). Every other module — Industrial
Assets, Operations, Identity & Access, Business Intelligence,
Simulation Engine, Document Management — is **not yet modeled**,
deliberately, one module at a time, per
[`../../docs/DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md)
"Next step." No migration has been run against a real database yet —
`prisma generate`/`prisma validate` only (no `DATABASE_URL` configured
in this environment).

## Before extending the schema

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/DATABASE_RELATIONSHIPS_V3.md`](../../docs/architecture/DATABASE_RELATIONSHIPS_V3.md)
4. [`../../docs/database/DATABASE_DOCUMENT_INDEX.md`](../../docs/database/DATABASE_DOCUMENT_INDEX.md) — then the actual original diagram source for the module you're touching. Do not rely solely on the summary tables if the original diagram has a detail the summary omits.
5. [`../../.claude/agents/database-agent.md`](../../.claude/agents/database-agent.md)

## Boundary rules (non-negotiable, restated from the Master Database Relationship spec)

- `equipment` (next module to be modeled) is the central entity for all
  industrial operations.
- Every equipment has exactly one `equipment_passport` (1:1).
- Telemetry never lives on the `equipment` row — always
  `devices → telemetry → sensor_readings`.
- Simulation data must never mix with production data.
- **`apps/web` must never access this package or PostgreSQL directly.**
  Only `apps/api` owns database access.
- **`apps/simulation` must never manipulate the production database
  directly** — it publishes via MQTT (AWS IoT Core) to `apps/api`, same
  as real hardware.
- UUID primary keys throughout. `audit_logs` (future module) is
  immutable.

## Deliberate simplifications in the current schema (flagged, not silent)

`created_by`/`updated_by` audit columns on `companies`/`sites`/`users`
are plain UUID columns with **no Prisma relation** to `User` — a hard
FK would create a circular bootstrapping problem (the first user can't
reference a user row that doesn't exist yet). This is UNCONFIRMED
against the source diagrams either way; see the schema file's own
header comment for the full note.

## Commands

```bash
npm run generate --workspace=packages/database     # prisma generate
npm run migrate:dev --workspace=packages/database   # prisma migrate dev (needs DATABASE_URL)
npm run studio --workspace=packages/database         # prisma studio
```

Copy `.env.example` to `.env` with a real `DATABASE_URL` before running
anything that touches a live database.
