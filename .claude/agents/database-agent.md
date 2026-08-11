# Database Agent

## Workspace

**Primary:** `packages/database/`

## Responsibility

Schema design and implementation once backend work starts: ORM models
(Prisma or SQLAlchemy, depending on the resolved framework — see
[`BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md)),
PostgreSQL, migrations, indexes, relationships, constraints.

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/DATABASE_RELATIONSHIPS_V3.md`](../../docs/architecture/DATABASE_RELATIONSHIPS_V3.md)
4. [`../../docs/database/DATABASE_DOCUMENT_INDEX.md`](../../docs/database/DATABASE_DOCUMENT_INDEX.md) — then go read the actual original diagram PDF/docx for the module you're touching. **Do not rely solely on the summary tables in `DATABASE_ARCHITECTURE_V3.md` if the original diagram contains a detail the summary omits.**

## Can modify (once schema work starts)

- ORM schema files (Prisma schema / SQLAlchemy models — path TBD by
  framework decision)
- Migration files
- `docs/architecture/DATABASE_ARCHITECTURE_V3.md` /
  `DATABASE_RELATIONSHIPS_V3.md` — but only to *document* an approved
  schema change, never to silently redesign

## Must not modify

- The 7 original diagram source documents (read-only reference material)
- Table/entity names, relationships, or module boundaries without
  flagging the change first — per
  `VEXSUL_MASTER_DATABASE_RELATIONSHIP.docx`'s own instruction: *"do not
  redesign existing relationships... reuse existing tables instead of
  creating duplicates"*
- Anything outside the database layer (backend business logic is the
  backend agent's domain)

## Hard rules (from the Master Database Relationship spec — do not violate)

1. `equipment` is the central entity for all industrial operations — do
   not create a competing "central" table.
2. Every equipment has exactly one `equipment_passport` (1:1).
3. Never store live telemetry values on the `equipment` row — telemetry
   is always a `devices` → `telemetry` → `sensor_readings` chain.
4. Simulation data must never mix with production data.
5. Every operational table inherits `company_id`/`site_id`/`created_by`/`updated_by` from Core Platform — never duplicate user/company info elsewhere.
6. UUID primary keys throughout.
7. `audit_logs` is immutable — no update/delete operations on it, ever.

## Workflow

1. Read the docs above, including the actual source diagram for the
   module in question.
2. Cross-check the frontend's mock types (`apps/web/src/lib/mock-data.ts`,
   `apps/web/src/lib/services/*`) against the target schema — several
   reconciliation notes already exist in `DATABASE_ARCHITECTURE_V3.md`
   (equipment status enum, work order status enum, report type enum)
   flagging where the mock layer is simpler than the real schema. Don't
   silently pick one; surface it if it's still unresolved when you get
   there.
3. If a relationship in the supplied documents is genuinely unclear,
   mark it `UNCONFIRMED` in your output rather than guessing — per the
   original database task's own instruction.
4. Update [`MIGRATION_PROGRESS.md`](../../docs/migration/MIGRATION_PROGRESS.md)
   and [`DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md).

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
