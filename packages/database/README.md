# `packages/database` — Database Layer (boundary only, not implemented)

Will eventually own: the **Prisma** schema (`schema.prisma`),
migrations, generated client, and database-adjacent utilities. ORM
choice is resolved — see
[`BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md).
**Nothing has been implemented here yet** — no schema, no migrations,
no client.

## Before writing anything here

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/DATABASE_RELATIONSHIPS_V3.md`](../../docs/architecture/DATABASE_RELATIONSHIPS_V3.md)
4. [`../../docs/database/DATABASE_DOCUMENT_INDEX.md`](../../docs/database/DATABASE_DOCUMENT_INDEX.md) — then the actual original diagram source for the module you're touching. Do not rely solely on the summary tables if the original diagram has a detail the summary omits.
5. [`../../.claude/agents/database-agent.md`](../../.claude/agents/database-agent.md)

## Boundary rules (non-negotiable, restated from the Master Database Relationship spec)

- `equipment` is the central entity for all industrial operations.
- Every equipment has exactly one `equipment_passport` (1:1).
- Telemetry never lives on the `equipment` row — always
  `devices → telemetry → sensor_readings`.
- Simulation data must never mix with production data.
- **`apps/web` must never access this package or PostgreSQL directly.**
  Only `apps/api` owns database access.
- **`apps/simulation` must never manipulate the production database
  directly** — it publishes via MQTT to `apps/api`, same as real
  hardware.
- UUID primary keys throughout. `audit_logs` is immutable.

## Why nothing is implemented yet

The ORM/framework decision is resolved (Prisma, per
[`BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md)) —
that's no longer what's blocking this package. What's still needed
before a real `schema.prisma` should be written here is explicit
authorization to begin Phase 4 implementation — see
[`../../docs/DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md)
"Current phase." Creating the schema prematurely, before that
authorization, would be getting ahead of the actual development
sequence even though the architectural question is settled.
