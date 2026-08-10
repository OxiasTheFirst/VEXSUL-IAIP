# CLAUDE.md — VEXSUL Master Instruction File

This is the entry point for any AI agent (Claude Code or otherwise)
working on VEXSUL. Read this file first, always.

## Read this before anything else, every session

1. **This file (`CLAUDE.md`)**
2. [`docs/DEVELOPMENT_STATE.md`](docs/DEVELOPMENT_STATE.md) — where the
   project actually stands right now
3. [`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md)
4. The relevant architecture document(s) for the task at hand — see
   "Documentation rule" below
5. The relevant agent instructions in [`.claude/agents/`](.claude/agents/), if one matches the task
6. Recent `git log` — the actual history of what's been done

Then **inspect the current code** before making changes. Never assume a
feature is complete merely because a document says it is — verify
against the code itself.

## Project identity

VEXSUL is an Industrial Intelligence platform designed to connect
industrial assets, people, software, simulation, and IoT infrastructure
— unifying asset management, maintenance, work orders, digital
equipment passports, telemetry, analytics, and role-based access
control into one cloud platform for industrial operators (forklifts,
generators, cranes, warehouse and manufacturing equipment), starting in
the Nigerian/African industrial market.

This repository, `VEXSUL-IAIP`, is the frontend — a Next.js 16
application, fully migrated from an earlier Lovable/TanStack Start
prototype and now running against a mock/simulated data layer, ready to
be wired to a real backend once one exists.

## Architectural principles

- Modular architecture, clear separation of concerns
- API-first backend (once built)
- Database integrity — see the Master Database Relationship rules
- Secure authentication and RBAC
- Device-aware architecture (IoT devices are first-class entities, not
  bolted onto equipment records)
- Simulation before physical deployment — the simulation layer must
  mirror the real IoT communication pattern, not be a separate toy
- Reusable frontend components — the `lib/services/*` boundary exists
  specifically so UI never needs to change when mock data is replaced
  by a real API
- Responsive design — purpose-built mobile layouts, not shrunk desktop
  views
- Production-quality code — no placeholder buttons that silently do
  nothing; see [`docs/development/CODING_STANDARDS.md`](docs/development/CODING_STANDARDS.md)

## Technology stack

Do not duplicate the full stack listing here — it drifts out of sync.
See:
- [`docs/architecture/SOFTWARE_ARCHITECTURE_V3.md`](docs/architecture/SOFTWARE_ARCHITECTURE_V3.md) — the full picture, including the one open conflict
- [`docs/architecture/FRONTEND_ARCHITECTURE_V3.md`](docs/architecture/FRONTEND_ARCHITECTURE_V3.md) — what's actually shipped

**One thing worth stating here because it's load-bearing:** the backend
framework (FastAPI vs. NestJS) is **not yet decided** — see
[`docs/architecture/BACKEND_ARCHITECTURE_V3.md`](docs/architecture/BACKEND_ARCHITECTURE_V3.md).
Do not write backend code against either assumption until this is
resolved by a human decision-maker.

## Documentation rule — read before you touch code

| Doing this kind of work | Read this first |
|---|---|
| Frontend (components, pages, hooks) | [`docs/architecture/FRONTEND_ARCHITECTURE_V3.md`](docs/architecture/FRONTEND_ARCHITECTURE_V3.md) |
| Backend (once unblocked) | [`docs/architecture/BACKEND_ARCHITECTURE_V3.md`](docs/architecture/BACKEND_ARCHITECTURE_V3.md) |
| Database / schema | [`docs/architecture/DATABASE_ARCHITECTURE_V3.md`](docs/architecture/DATABASE_ARCHITECTURE_V3.md), [`docs/architecture/DATABASE_RELATIONSHIPS_V3.md`](docs/architecture/DATABASE_RELATIONSHIPS_V3.md) |
| API / endpoints | [`docs/architecture/API_SPECIFICATION_V3.md`](docs/architecture/API_SPECIFICATION_V3.md) |
| IoT / hardware | [`docs/architecture/IOT_ARCHITECTURE_V3.md`](docs/architecture/IOT_ARCHITECTURE_V3.md) |
| Simulation | [`docs/architecture/SIMULATION_ARCHITECTURE_V3.md`](docs/architecture/SIMULATION_ARCHITECTURE_V3.md) |
| Visual/UI/brand | [`docs/product/BRAND_GUIDELINES.md`](docs/product/BRAND_GUIDELINES.md) |
| Product scope / features | [`docs/product/PRD.md`](docs/product/PRD.md) |

See [`docs/README.md`](docs/README.md) for the full documentation map.

## Conflict rule

**Never silently contradict architecture documentation, and never
silently resolve a conflict between two architecture documents by
picking one.** If implementation requires an architectural change, or
you discover two documents disagree (as already happened once — see the
backend framework conflict):

1. Identify the conflict precisely — cite both sources.
2. Explain the reason a change might be needed.
3. Propose the change.
4. Get it reviewed/approved by a human.
5. Update the relevant document(s) **after** approval — in the same
   change that implements the resolution, so docs and code never drift
   apart again.

Do not make major architectural changes silently. This rule exists
because it was violated once already, unintentionally, before anyone
was tracking it explicitly — the backend framework was assumed to be
NestJS in one part of this project's history and FastAPI in another,
and nobody had reconciled them until this documentation pass. Don't let
that happen again with any other decision.

## Agent system

Specialized agent instructions live in [`.claude/agents/`](.claude/agents/):
`frontend-agent.md`, `backend-agent.md`, `database-agent.md`,
`api-agent.md`, `iot-agent.md`, `simulation-agent.md`, `ui-ux-agent.md`,
`security-agent.md`, `testing-agent.md`, `devops-agent.md`. Each defines
its own responsibility, required reading, and modification boundaries —
read the relevant one before starting focused work in that area.

## Scope boundaries (current phase)

As of this writing, **no backend implementation exists and none should
be started** until the framework conflict in
[`BACKEND_ARCHITECTURE_V3.md`](docs/architecture/BACKEND_ARCHITECTURE_V3.md)
is resolved: no NestJS modules, no FastAPI routers, no Prisma schema, no
SQLAlchemy models, no PostgreSQL migrations, no EMQX/MQTT client, no
Redis infrastructure, no production APIs. This repository is
frontend-only, backed entirely by `src/lib/mock-data.ts` and
`src/lib/services/*`.

## End-of-session handoff (mandatory)

Before ending any development session on VEXSUL:

1. Finish the current task, or clearly document exactly where it stopped.
2. Update [`docs/DEVELOPMENT_STATE.md`](docs/DEVELOPMENT_STATE.md).
3. Update [`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md).
4. Record unresolved issues and the exact next recommended task.
5. Commit meaningful changes to git with a descriptive message.
6. Leave the repository in a state where a completely new agent, with
   no access to this conversation, could open it and continue.

This repository must always be resumable by a different AI session.
Never assume continuity.
