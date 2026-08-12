# VEXSUL Changelog

Human/AI-readable log of significant development sessions, per this
project's AI Handover Protocol. For per-route/per-feature detail, see
[`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md).
For a full snapshot of current state, see
[`docs/DEVELOPMENT_STATE.md`](docs/DEVELOPMENT_STATE.md).

## Phase 3.6 — Backend Architecture Decision Resolved

**Objective:** resolve the backend framework conflict flagged in Phase
3 and re-flagged as still-open through Phase 3.5. An explicit
instruction from the VEXSUL team decided the question: *"For the
VEXSUL architecture going forward, Candidate B [NestJS] is the intended
authoritative backend direction."*

**Decision:** NestJS · TypeScript · PostgreSQL · Prisma · Redis ·
BullMQ · WebSockets · MQTT · EMQX · Docker · REST `/api/v1` ·
OpenAPI/Swagger · JWT · RBAC. The earlier FastAPI/Python/SQLAlchemy
candidate (from uploaded Architecture V3 Volumes 1, 4, 6, marked
"Draft") is superseded, not deleted — preserved in
[`docs/architecture/BACKEND_ARCHITECTURE_V3.md` §7](docs/architecture/BACKEND_ARCHITECTURE_V3.md#7-superseded-the-fastapi-candidate-preserved-for-traceability)
for traceability.

**Documentation updated:**
- `docs/architecture/BACKEND_ARCHITECTURE_V3.md` — full rewrite: status
  changed from "UNRESOLVED CONFLICT" to "RESOLVED," full decision
  record, authoritative stack table, `apps/api/` module structure
  (unchanged from the framework-agnostic list already documented),
  database ownership rules, Redis/BullMQ usage policy, superseded
  FastAPI record preserved in its own section.
- `docs/architecture/SOFTWARE_ARCHITECTURE_V3.md` — §8 rewritten from
  "OPEN CONFLICT" to "Backend framework decision: NestJS," with a
  strikethrough comparison table; top banner and cross-reference
  anchors fixed throughout the doc tree.
- `docs/architecture/API_SPECIFICATION_V3.md`,
  `docs/architecture/DATABASE_ARCHITECTURE_V3.md`,
  `docs/architecture/IOT_ARCHITECTURE_V3.md` — removed "Candidate A/B"
  and "whichever framework wins" language; confirmed Prisma as ORM and
  NestJS/`apps/api` as the IoT/MQTT module owner; fixed a diagram in
  the IoT doc that had labeled the NestJS step as FastAPI's under
  "Candidate A" (self-contradictory even before this resolution).
- `docs/architecture/SIMULATION_ARCHITECTURE_V3.md` — checked, already
  framework-agnostic, no changes needed.
- `CLAUDE.md` — Technology stack, Conflict rule, Monorepo boundary
  rules, Scope boundaries sections updated to state the resolution
  while keeping the general "don't silently resolve conflicts" rule
  intact as a standing principle for future decisions.
- `docs/README.md`, root `README.md`, `docs/product/PRD.md`,
  `docs/migration/MIGRATION_PROGRESS.md` (new Phase 3.6 section added,
  Phase 3's historical entry left factually intact with one
  clarifying tense fix so it doesn't read as still-current) — all
  updated to stop presenting FastAPI/NestJS as an open question.
  `docs/migration/MIGRATION_PLAN.md` was **not** touched — same
  reasoning as Phase 3.5: it's a frozen historical record.
- `docs/DEVELOPMENT_STATE.md` — full update: new current phase, the
  decision recorded under "Architectural decisions," removed from
  "Pending decisions."
- 6 of 10 `.claude/agents/*.md` updated (`backend-agent.md` fully
  rewritten with the new stack and module list; `frontend-agent.md`,
  `devops-agent.md`, `database-agent.md`, `iot-agent.md`,
  `api-agent.md` had FastAPI/"unresolved"/"blocked" language
  corrected). `security-agent.md`, `testing-agent.md`,
  `ui-ux-agent.md`, `simulation-agent.md` checked, found clean.
- `apps/api/README.md`, `apps/api/scaffold-notice.js`,
  `packages/database/README.md`, `infrastructure/redis/README.md`,
  `infrastructure/README.md` — updated from "blocked on framework
  decision" to "decision resolved, implementation not yet authorized."

**Frontend code comments updated** (explicitly authorized — "update
frontend API references/configuration when necessary to accurately
point toward the future NestJS backend contract"), **no logic
changed**:
- `apps/web/src/lib/platform/config.ts` — "FastAPI service" → "NestJS API"
- `apps/web/src/lib/platform/endpoints.ts` — "integration contract for
  the FastAPI team" → "integration contract for the NestJS backend team"
- `apps/web/src/lib/services/equipment-service.ts` — "When the FastAPI
  backend... is deployed" → "When the NestJS backend... is deployed"

**Validation performed:**
- Repo-wide grep for `FastAPI` across `apps/web/src/` — clean (zero
  remaining references) after the three comment fixes above.
- Repo-wide grep for `FastAPI|Candidate A|Candidate B|UNRESOLVED
  CONFLICT|unresolved conflict|not decided` across all `.md`/`.ts`/
  `.js`/`.json` files (excluding `.next` build cache) — every match
  reviewed; each is either an intentional historical/superseded
  reference (preserved on purpose, e.g. `BACKEND_ARCHITECTURE_V3.md`
  §7, the frozen `MIGRATION_PLAN.md`) or has been fixed.
- `npm run typecheck` (apps/web) — clean after the three code-comment edits.
- `npm run build:web` — clean, all 19 routes, confirming the
  comment-only changes had no behavioral impact.

**Not done in this phase (by design):** no NestJS modules, no Prisma
schema, no database migrations, no EMQX/MQTT client, no Redis
infrastructure, no production APIs, no BullMQ workers, no
authentication implementation. Resolving the framework conflict is a
documentation/architecture decision, not backend implementation —
Phase 4 has not been authorized to begin.

**Known issues carried over, unchanged:** the pre-existing lint findings
and the nested-workspace-script arg-passthrough limitation from Phase
3.5 — see that section below, still accurate.

---

## Phase 3.5 — Monorepo Architecture Restructuring

**Objective:** restructure the single-app repository into an npm
workspaces monorepo (`apps/*`, `packages/*`, `infrastructure/`) before
Phase 4 backend work starts, so the codebase doesn't become one large,
hard-to-navigate application.

**Files moved** (via `git mv`, history preserved): `src/`, `public/`
(empty, removed), `next.config.ts`, `tsconfig.json`, `components.json`,
`eslint.config.mjs`, `postcss.config.mjs`, `.env.example`,
`next-env.d.ts`, `package.json` — all into `apps/web/`. Zero internal
import changes required — every config's relative paths (`@/*` alias,
`components.json` paths) resolve relative to their own file location,
which moved together with `src/`.

**New directories created:**
- `apps/api/`, `apps/simulation/` — architectural boundaries only, each
  with an honest placeholder `dev`/`build` script (prints status, exits
  0) and a README explaining what belongs there and why nothing does
  yet. `apps/simulation/README.md` explicitly documents that the
  **working** simulator stays in `apps/web/src/services/simulation/` —
  nothing was moved out of `apps/web`.
- `packages/shared/` — real, typed (`EquipmentStatus`, `DeviceStatus`,
  `TelemetryReading`, `UserRole`, `NotificationType`, etc.), seeded from
  the database architecture docs. Not yet consumed by `apps/web`
  (documented as deliberate, deferred reconciliation work).
- `packages/api-contracts/` — draft DTOs (Equipment, Work Order,
  response envelope) mirroring `API_SPECIFICATION_V3.md`, depending on
  `@vexsul/shared` as a real workspace dependency.
- `packages/database/`, `packages/config/`, `packages/ui/` —
  intentionally empty scaffolds (README only), each explaining why:
  database is blocked on the backend framework decision; config/ui have
  no second consumer yet to justify extraction.
- `infrastructure/{docker,mqtt,redis,deployment}/` — placeholder
  READMEs only.

**Configuration changes:**
- New root `package.json`: npm workspaces (`apps/*`, `packages/*`),
  real delegating scripts (`dev:web`, `build:web`, `lint`, `typecheck`),
  honest placeholder scripts (`dev:api`, `build:api`, `dev:simulation`,
  `build:simulation`), and a `test` script that reports no suite exists
  (not a fake pass).
- `apps/web/package.json`: renamed to `@vexsul/web`, added a real
  `typecheck` script (`tsc --noEmit`).
- `.gitignore` updated for the new paths.

**Documentation updated:** `CLAUDE.md`, all 8 architecture docs, all 10
agent files (each now has a `## Workspace` section per the Phase 3.5
brief §13), `docs/development/DEVELOPMENT_WORKFLOW.md` — bulk path
updates from `src/...` to `apps/web/src/...` (98 replacements across 20
files via a scoped regex, individually verified). **`docs/migration/MIGRATION_PLAN.md`
was deliberately NOT rewritten** — it's a frozen point-in-time Phase 1
assessment describing the pre-monorepo layout; a preface note was added
instead explaining the path translation, rather than falsifying
history.

**Validation performed:**
- `npm install` at root — 8 workspaces correctly recognized and
  symlinked (`node_modules/@vexsul/{web,api,simulation,shared,
  api-contracts,database,config,ui}`), `@vexsul/api-contracts`
  correctly resolves `@vexsul/shared` as a local workspace dependency.
- `npm run typecheck` (root → `apps/web`) — clean.
- `npm run build:web` — clean, all 19 routes present (18 app routes +
  landing), zero TypeScript errors, identical output to pre-move build.
- `npm run typecheck --workspace=packages/shared` and
  `--workspace=packages/api-contracts` — both clean.
- `npm run dev:api` / `npm run build:simulation` — verified the honest
  placeholder scripts print their status message and exit 0.
- Live `next dev` smoke test (via `npm run dev --workspace=apps/web`)
  against all 18 real routes + one 404 case — all correct, identical to
  pre-move behavior.
- `npm run lint` (root → `apps/web`) — **found 12 pre-existing errors +
  8 warnings across 15 application files**, scattered across hooks,
  shadcn primitives, and several pages (React `set-state-in-effect`,
  `no-unescaped-entities`, `no-html-link-for-pages`, etc.). Confirmed
  these predate the restructuring — they're present in code untouched
  by the move (including verbatim-ported shadcn `ui/carousel.tsx` and
  `ui/sidebar.tsx`), and `next build` doesn't run this strict a lint
  pass under Next 16/Turbopack, so this is the first time `npm run
  lint` was actually executed against this codebase. **Not fixed in
  this session** — touching 15 files of application logic is out of
  scope for a pure boundary-restructuring pass and risks exactly the
  kind of unreviewed change this phase was told to avoid. Tracked as a
  known issue for the frontend agent; see
  [`docs/DEVELOPMENT_STATE.md`](docs/DEVELOPMENT_STATE.md) "Known
  issues."

**Not done in this phase (by design):** no backend implementation, no
Prisma/SQLAlchemy schema, no MQTT client, no Docker/CI files beyond
placeholder READMEs.

---

## Phase 3 — Documentation & Agent System

See the Phase 3 commit (`65c21d1`) and
[`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md)
"Phase 3 update" for full detail. Summary: read all 6 Architecture V3
Volumes, the Master Database Relationship spec, and 7 database diagram
exports; built the full `docs/` tree, `CLAUDE.md`, and 10
`.claude/agents/*.md` files; discovered and documented (without
resolving) the backend framework conflict (FastAPI vs. NestJS) plus
several minor conflicts. No application code changed.

## Phase 2 — Frontend Migration

See [`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md)
for the full per-route table. Summary: all 18 routes from the source
Lovable/TanStack Start prototype ported to Next.js 16 App Router, with
a real service-layer boundary and every interactive element wired to
real (mock-backed) behavior.

## Phase 1 — Migration Assessment

See [`docs/migration/MIGRATION_PLAN.md`](docs/migration/MIGRATION_PLAN.md).
Full inspection of the source repository, dependency/architecture
assessment, migration order recommendation.
