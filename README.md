# VEXSUL — Industrial Intelligence Cloud Platform

VEXSUL is an Industrial Asset Intelligence Platform unifying asset
management, maintenance, work orders, digital equipment passports, IoT
telemetry, simulation, analytics, and role-based access control into
one cloud platform for industrial operators — forklifts, generators,
cranes, warehouse and manufacturing equipment — starting in the
Nigerian/African industrial market.

**New to this repo? Start here:** [`CLAUDE.md`](CLAUDE.md) (AI agents)
or [`docs/README.md`](docs/README.md) (documentation map). For current
project status, see [`docs/DEVELOPMENT_STATE.md`](docs/DEVELOPMENT_STATE.md)
and [`CHANGELOG.md`](CHANGELOG.md).

## This is a monorepo

```
apps/
  web/            VEXSUL frontend — Next.js 16, fully built. See apps/web/README.md
  api/            Backend — boundary only, not implemented. See apps/api/README.md
  simulation/     Standalone IoT simulator — boundary only, not implemented.
                  See apps/simulation/README.md
packages/
  shared/         Genuinely shared TypeScript types
  api-contracts/  Draft frontend<->backend request/response contracts
  database/       Future ORM schema — empty, blocked on a pending decision
  config/         Shared configuration — empty, no second app needs it yet
  ui/             Shared UI primitives — empty, only one app has UI so far
infrastructure/
  docker/ mqtt/ redis/ deployment/    Deployment scaffolding
docs/                                 Central architecture/product/development docs
.claude/agents/                       Per-domain AI agent instructions
```

Restructured into this shape in Phase 3.5 specifically so the codebase
doesn't become one large, hard-to-navigate application as backend,
simulation, and database work start. See
[`docs/architecture/SOFTWARE_ARCHITECTURE_V3.md` §1a](docs/architecture/SOFTWARE_ARCHITECTURE_V3.md#1a-repository-structure-monorepo-added-phase-35)
for the full rationale and [`CHANGELOG.md`](CHANGELOG.md) for exactly
what moved and when.

## Backend stack (resolved)

The backend framework is **NestJS** — TypeScript, Prisma, Redis,
BullMQ, EMQX. This was an open conflict through Phase 3.5 (an earlier
candidate, FastAPI/Python, is now superseded); it's resolved. Full
detail: [`docs/architecture/BACKEND_ARCHITECTURE_V3.md`](docs/architecture/BACKEND_ARCHITECTURE_V3.md).
The decision is resolved — the backend itself is **not implemented**
yet; `apps/api` remains an empty boundary until Phase 4 is authorized.

## Getting started

```bash
npm install          # installs & links every workspace from the root
npm run dev:web       # http://localhost:3000 — the only app that's actually built
npm run build:web     # production build
npm run typecheck     # apps/web
npm run lint           # apps/web
```

`apps/api` and `apps/simulation` aren't implemented — `npm run dev:api`
/ `npm run dev:simulation` / their `build:*` equivalents print an
honest "not implemented yet, see X" message and exit cleanly rather
than erroring on a missing script.

See [`apps/web/README.md`](apps/web/README.md) for frontend-specific
detail (stack, env vars, mock services, auth flow, testing status).

## Where things stand

- **Frontend (`apps/web`):** fully migrated and functional against a
  mock data layer — all 18 routes, every interactive element wired to
  real (mock-backed) behavior. See
  [`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md).
- **Backend, database, simulation, IoT:** documented in detail
  (`docs/architecture/`) but not implemented — blocked on the framework
  decision above.
- **Documentation & agent system:** complete — see
  [`docs/README.md`](docs/README.md) for the full map and
  [`.claude/agents/`](.claude/agents/) for specialized AI agent
  instructions, one per domain.

## Git workflow

Commits are scoped per feature/module (`feat: `, `fix: `, `docs: `,
`chore: `) with a rationale in the body, not just a one-line summary —
see `git log` for the convention in practice, and
[`docs/development/GIT_WORKFLOW.md`](docs/development/GIT_WORKFLOW.md)
for the intended branching model (not yet in use — see that document's
own flagged deviation note).
