# CLAUDE.md — VEXSUL Master Instruction File

This is the entry point for any AI agent (Claude Code or otherwise)
working on VEXSUL. Read this file first, always.

## Read this before anything else, every session

1. **This file (`CLAUDE.md`)**
2. [`docs/DEVELOPMENT_STATE.md`](docs/DEVELOPMENT_STATE.md) — where the
   project actually stands right now
3. [`CHANGELOG.md`](CHANGELOG.md) — session-by-session history
4. [`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md)
5. The relevant architecture document(s) for the task at hand — see
   "Documentation rule" below
6. The relevant agent instructions in [`.claude/agents/`](.claude/agents/), if one matches the task
7. Recent `git log` — the actual history of what's been done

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

This repository, `VEXSUL-IAIP`, is a **monorepo** containing the
VEXSUL frontend (fully migrated from an earlier Lovable/TanStack Start
prototype, now running against a mock/simulated data layer) plus the
architectural scaffolding for the backend, simulation service, database
layer, and shared packages that will be built out in later phases. See
"Repository structure" below.

## Repository structure (monorepo)

Restructured into a monorepo during Phase 3.5 specifically so the
codebase doesn't become one large, hard-to-navigate application as the
backend/simulation/database work starts. npm workspaces (`apps/*`,
`packages/*`), single root `package.json` + `package-lock.json`, hoisted
`node_modules`.

```
apps/
  web/            The Next.js frontend — fully built, see FRONTEND_ARCHITECTURE_V3.md
  api/            NestJS backend boundary only — NOT implemented yet;
                  framework decision is resolved (see BACKEND_ARCHITECTURE_V3.md)
  simulation/     Future standalone MQTT-publishing simulator — boundary
                  only. The CURRENT, working simulator is inside
                  apps/web/src/services/simulation/ — see apps/simulation/README.md
packages/
  shared/         Genuinely shared TS types (EquipmentStatus, UserRole, etc.)
  api-contracts/  Draft frontend<->backend DTOs, mirrors API_SPECIFICATION_V3.md
  database/       Future Prisma schema/migrations — empty, not yet implemented
  config/         Empty — no genuinely shared config need yet (only one app)
  ui/             Empty — no genuinely shared UI need yet (only one app has UI)
infrastructure/
  docker/ mqtt/ redis/ deployment/   All scaffolding only, nothing implemented
docs/                                Central documentation — see docs/README.md
.claude/agents/                      Per-domain agent instructions — see below
```

**Root commands** (delegate into the relevant workspace):
`npm run dev:web`, `build:web`, `dev:api`, `build:api`, `dev:simulation`,
`build:simulation` (the `api`/`simulation` ones are honest placeholders
that print a status message and exit 0 — not fake, just not real
servers yet), `lint`, `typecheck`, `test`.

**A developer or agent working on frontend should be able to work
entirely within `apps/web/`** without needing to understand the rest of
the tree — same for backend within `apps/api/` once it exists, database
within `packages/database/`, etc. If you find yourself needing to reach
across app/package boundaries for something routine, that's a signal
the boundary might be wrong — flag it, don't just reach across silently.

Full detail: [`docs/architecture/SOFTWARE_ARCHITECTURE_V3.md` §1a](docs/architecture/SOFTWARE_ARCHITECTURE_V3.md#1a-repository-structure-monorepo-added-phase-35).

## Architectural principles

- Modular architecture, clear separation of concerns
- API-first backend (once built)
- Database integrity — see the Master Database Relationship rules
- Secure authentication and RBAC
- Device-aware architecture (IoT devices are first-class entities, not
  bolted onto equipment records)
- Simulation before physical deployment — the simulation layer must
  mirror the real IoT communication pattern, not be a separate toy
- Reusable frontend components — the `apps/web/src/lib/services/*`
  boundary exists specifically so UI never needs to change when mock
  data is replaced by a real API
- Responsive design — purpose-built mobile layouts, not shrunk desktop
  views
- Production-quality code — no placeholder buttons that silently do
  nothing; see [`docs/development/CODING_STANDARDS.md`](docs/development/CODING_STANDARDS.md)

## Technology stack

Do not duplicate the full stack listing here — it drifts out of sync.
See:
- [`docs/architecture/SOFTWARE_ARCHITECTURE_V3.md`](docs/architecture/SOFTWARE_ARCHITECTURE_V3.md) — the full picture
- [`docs/architecture/FRONTEND_ARCHITECTURE_V3.md`](docs/architecture/FRONTEND_ARCHITECTURE_V3.md) — what's actually shipped

**One thing worth stating here because it's load-bearing:** the backend
framework decision is **resolved — NestJS** (TypeScript, Prisma,
Redis, BullMQ, EMQX). This was an unresolved conflict through Phase
3.5; it no longer is. See
[`docs/architecture/BACKEND_ARCHITECTURE_V3.md`](docs/architecture/BACKEND_ARCHITECTURE_V3.md)
for the full decision record. **This does not mean the backend is
implemented** — `apps/api` is still an empty boundary; the decision
only removes the ambiguity about which framework it will be built with
once Phase 4 starts. Do not reintroduce FastAPI as a live option
without an equally explicit human decision to reverse this one.

## Documentation rule — read before you touch code

| Doing this kind of work | Read this first |
|---|---|
| Frontend (components, pages, hooks) | [`docs/architecture/FRONTEND_ARCHITECTURE_V3.md`](docs/architecture/FRONTEND_ARCHITECTURE_V3.md) |
| Backend | [`docs/architecture/BACKEND_ARCHITECTURE_V3.md`](docs/architecture/BACKEND_ARCHITECTURE_V3.md) |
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
picking one yourself.** If implementation requires an architectural
change, or you discover two documents disagree (as already happened
once with the backend framework — see "Conflict rule" below for how it
was eventually resolved):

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
and nobody had reconciled them until the Phase 3 documentation pass
caught it. That specific conflict is now resolved (NestJS, confirmed by
an explicit human decision — see
[`docs/architecture/BACKEND_ARCHITECTURE_V3.md`](docs/architecture/BACKEND_ARCHITECTURE_V3.md)),
but the rule stays: don't let an unreconciled conflict like that happen
again with any other decision.

## Agent system

Specialized agent instructions live in [`.claude/agents/`](.claude/agents/),
each scoped to a workspace in the monorepo above:

| Agent | Primary workspace |
|---|---|
| `frontend-agent.md` | `apps/web/` |
| `backend-agent.md` | `apps/api/` |
| `database-agent.md` | `packages/database/` |
| `api-agent.md` | `packages/api-contracts/`, `apps/api/` |
| `iot-agent.md` | `apps/api/`, `apps/simulation/`, `infrastructure/mqtt/` |
| `simulation-agent.md` | `apps/simulation/` (future), `apps/web/src/services/simulation/` (current) |
| `ui-ux-agent.md` | `apps/web/`, `packages/ui/` |
| `security-agent.md` | whole system, respecting other agents' boundaries |
| `testing-agent.md` | whole repository |
| `devops-agent.md` | `infrastructure/` |

Each defines its own responsibility, required reading, and modification
boundaries — read the relevant one before starting focused work in that
area, and stay inside its workspace unless the task genuinely requires
crossing a boundary (and if so, say so explicitly rather than doing it
quietly).

## Monorepo boundary rules (hard rules)

- `apps/web` must **never** directly access PostgreSQL or any database.
- `apps/web` must **never** contain NestJS backend logic.
- `apps/api` (once built) must **never** contain UI components.
- `apps/simulation` must **never** contain dashboard UI, and must never
  manipulate the production database directly — it publishes via MQTT
  like real hardware would.
- `packages/database` must **never** contain frontend logic.
- `packages/shared` and `packages/api-contracts` must stay lightweight
  — types and DTOs only, no business logic.
- Documentation stays centralized in `docs/` — do not fork
  architecture docs into individual apps/packages.

## Scope boundaries (current phase)

As of this writing, **no backend implementation exists and Phase 4 has
not started.** The backend framework decision is resolved (NestJS —
see [`BACKEND_ARCHITECTURE_V3.md`](docs/architecture/BACKEND_ARCHITECTURE_V3.md)),
but resolving that decision is not the same as implementing it: no
NestJS modules, no Prisma schema, no PostgreSQL migrations, no
EMQX/MQTT client, no Redis infrastructure, no BullMQ workers, no
production APIs, no authentication implementation — unless explicitly
instructed otherwise. This repository's `apps/web` remains
frontend-only, backed entirely by `apps/web/src/lib/mock-data.ts` and
`apps/web/src/lib/services/*`, until Phase 4 begins.

## End-of-session handoff (mandatory)

Before ending any development session on VEXSUL:

1. Finish the current task, or clearly document exactly where it stopped.
2. Update [`docs/DEVELOPMENT_STATE.md`](docs/DEVELOPMENT_STATE.md).
3. Update [`CHANGELOG.md`](CHANGELOG.md).
4. Update [`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md).
5. Record unresolved issues and the exact next recommended task.
6. Commit meaningful changes to git with a descriptive message.
7. Leave the repository in a state where a completely new agent, with
   no access to this conversation, could open it and continue.

This repository must always be resumable by a different AI session.
Never assume continuity.
## AUTHORITATIVE ARCHITECTURE — PHASE 4

The authoritative VEXSUL backend and IoT architecture is:

- Frontend: Next.js
- Backend: NestJS
- Language: TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Cache: Redis
- Background jobs: BullMQ
- Application realtime: WebSockets
- IoT platform: AWS IoT Core
- IoT protocol: MQTT over TLS
- Object storage: Amazon S3
- Containers: Docker

AWS IoT Core is the authoritative production MQTT/IoT platform.

EMQX is SUPERSEDED.
FastAPI is SUPERSEDED.

Agents must not independently change these architectural decisions.

Before Phase 4 implementation, agents MUST read:

- docs/DEVELOPMENT_STATE.md
- docs/architecture/BACKEND_ARCHITECTURE_V3.md
- docs/architecture/SOFTWARE_ARCHITECTURE_V3.md
- docs/architecture/IOT_ARCHITECTURE_V3.md
- docs/architecture/API_SPECIFICATION_V3.md
- docs/architecture/DATABASE_ARCHITECTURE_V3.md

Phase 4 must not begin unless explicitly authorized.