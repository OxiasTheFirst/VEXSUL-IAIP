# VEXSUL — Development State

**Read this first if you're picking up this project fresh, with no
access to prior conversations.** This document exists specifically so
that's possible. It's a snapshot — cross-check it against `git log`,
[`../CHANGELOG.md`](../CHANGELOG.md), and
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md)
before trusting it blindly, per the Continuation Rule below.

## Current phase

**Phase 4: Backend Implementation — foundation complete, business
modules not started.** Authorized this session. Scope so far: NestJS
bootstrap (`apps/api`) + Prisma schema for the Core Platform module
only (`packages/database`) + real VEXSUL logo integration (`apps/web`,
unrelated to the backend work, bundled into the same authorization).
Auth, RBAC enforcement, every business module beyond a health check,
WebSockets, BullMQ, and AWS IoT Core/S3 integration are **not
started** — deliberately, per this project's own "establish the
foundation first, incrementally" instruction.

## Current status

- **`apps/web`** — unchanged functionally; only the logo/icon assets
  and two component files changed. Still fully mock-data-backed.
- **`apps/api`** — a real, booting NestJS application. Verified live
  via `curl http://localhost:4000/api/v1/health` against an actual
  running dev server (not just a passing build) — see
  [`architecture/BACKEND_ARCHITECTURE_V3.md` §11](architecture/BACKEND_ARCHITECTURE_V3.md#11-phase-4-implementation-progress-foundation-phase)
  for the full record. Config module, Prisma wiring, and one real
  endpoint exist; no business modules yet.
- **`packages/database`** — Prisma schema written for Core Platform
  (companies/sites/roles/permissions/role_permissions/users) only.
  **Not CLI-validated** — `prisma generate` could not run in this
  session's sandbox (network-blocked, see "Known issues"). Must be run
  in a networked environment before this is trustworthy beyond a hand
  review.
- **`apps/simulation`, `packages/{shared,api-contracts,config,ui}`,
  `infrastructure/`** — unchanged, still empty/scaffold as of Phase
  3.5.

## Completed work (cumulative, all phases)

- **Phase 1:** Migration assessment.
- **Phase 2:** All 18 source routes migrated to Next.js 16 App Router.
- **Phase 3:** Full `docs/` tree, `CLAUDE.md`, 10 agent files.
- **Phase 3.5:** Monorepo restructuring (`apps/*`, `packages/*`,
  `infrastructure/*`).
- **Phase 3.6:** Backend framework conflict resolved — NestJS.
- **Phase 4, this session:**
  1. **Read and verified the full documentation set** before writing
     any code, including pulling and reviewing a remote commit
     (`f69f42d`, "docs: finalize AWS IoT Core architecture") that had
     landed on `origin/main` ahead of local — fast-forward merge, no
     divergence, no conflict. That commit is what established **AWS
     IoT Core** (superseding EMQX) and **Amazon S3** (superseding
     Supabase-first) as authoritative — both already reflected in
     `BACKEND_ARCHITECTURE_V3.md`/`IOT_ARCHITECTURE_V3.md` before this
     session started; this session did not need to make either call.
  2. **VEXSUL logo integrated** — inspected the supplied asset (already
     transparent, no background removal needed, confirmed via pixel
     sampling), replaced the placeholder chevron SVG in
     `components/vexsul/logo.tsx`, generated favicon/app-icon assets
     at multiple sizes (padded into transparent squares, never
     stretched), updated the collapsed-sidebar single-letter
     placeholder, switched to Next.js's file-based icon convention.
     Visually verified via Playwright screenshots against a live dev
     server on 3 surfaces (landing page, login, dashboard sidebar).
  3. **NestJS foundation bootstrapped** in `apps/api` — see
     [`architecture/BACKEND_ARCHITECTURE_V3.md` §11](architecture/BACKEND_ARCHITECTURE_V3.md#11-phase-4-implementation-progress-foundation-phase)
     for the full file-by-file record.
  4. **Prisma schema written** for the Core Platform module in
     `packages/database`, modeled directly from
     `DATABASE_ARCHITECTURE_V3.md` §1 — deliberately not extended to
     the other 6 modules in this pass.

## Known issues

1. **Prisma CLI could not run in this session's sandbox.**
   `binaries.prisma.sh` returned `403 Forbidden` even with
   `PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1` set, confirming the
   binary download itself (not just checksum verification) is blocked
   by the environment's network allowlist. Consequence: `schema.prisma`
   is hand-reviewed, not CLI-validated; `PrismaService` connects
   lazily and logs rather than crashes on failure so the rest of the
   API can still boot and answer `/health`. **Action needed:** run
   `npm run generate --workspace=packages/database` in an environment
   with network access to that domain (a real dev machine or CI) before
   trusting the schema is syntactically/semantically valid, and before
   any module that actually queries the database will work.
2. **`CLOUD.md` does not exist yet**, despite being referenced from
   `BACKEND_ARCHITECTURE_V3.md` as where AWS infrastructure specifics
   live. Not written this session — deliberately, to avoid rushing AWS
   service selection under the explicit "do not overbuild AWS" /
   "prefer a modular monolith" caution. Flagged as a real gap, not
   silently worked around.
3. **`npm run lint` (apps/web) still reports the same pre-existing
   findings** from Phase 3.5 (12 errors + 8 warnings, 15 files) —
   unrelated to this session, unchanged, not addressed.
4. **Nested workspace script arg-passthrough** limitation, unchanged
   from Phase 3.5 (`npm run dev:web -- -p X` doesn't forward correctly;
   use `npm run dev --workspace=apps/web -- -p X` instead — this
   applies to `dev:api` too, discovered again this session).

## Architectural decisions made this session (Phase 4 kickoff)

1. **Scope boundary honored:** stopped at "foundation" (NestJS boot +
   config + Prisma wiring + one module's schema + health check) rather
   than attempting auth/RBAC/business-modules/AWS in the same pass, per
   explicit instruction to implement incrementally.
2. **Prisma client made lazy** (`packages/database/src/index.ts`,
   Proxy-based) rather than eagerly constructed at import time. This
   is a genuine architectural improvement (not just a sandbox
   workaround) — it means `apps/api`'s HTTP layer can boot and prove
   itself independent of database availability, which is valuable in
   any fresh-clone/CI/partial-outage scenario, not just this session's
   network-restricted sandbox.
3. **`PrismaService.onModuleInit` catches and logs rather than
   rethrows** on connection failure — same reasoning: a database being
   unreachable shouldn't take down the whole process before any
   DB-independent route (like `/health`) gets a chance to answer.
4. **Did not write `CLOUD.md`** despite it being referenced — flagged
   as a known gap (#2 above) rather than fabricated hastily under time
   pressure with insufficient AWS-service-selection care.

## Pending decisions

1. ~~Backend framework~~ — resolved Phase 3.6.
2. ~~IoT platform (EMQX vs. AWS IoT Core)~~ — resolved in `f69f42d`
   (pulled this session, not decided by this session).
3. `docs/architecture/` vs `docs/database/` canonical location (Phase
   3 finding) — still open, low priority.
4. **New:** exact AWS service selection for `CLOUD.md` (compute,
   RDS/self-managed Postgres, ElastiCache vs. self-managed Redis, IoT
   Core rule targets) — needs its own deliberate pass, not rushed.

## Important files

- [`architecture/BACKEND_ARCHITECTURE_V3.md` §11](architecture/BACKEND_ARCHITECTURE_V3.md#11-phase-4-implementation-progress-foundation-phase) — this session's full implementation record
- `apps/api/README.md`, `packages/database/README.md` — current real status of each
- `apps/api/src/app.module.ts` — header comment has the full target module list
- `packages/database/prisma/schema.prisma` — header comment has the scope/simplification notes

## Validation status

| Check | Result |
|---|---|
| `npm run typecheck` — apps/web, apps/api, packages/database | ✅ all clean |
| `npm run build:web` | ✅ clean, all 19 routes |
| `npm run build --workspace=apps/api` (`nest build`) | ✅ clean |
| `prisma generate` / `prisma validate` | ❌ blocked by sandbox network allowlist — not run, disclosed above |
| Live NestJS server + real `curl` to `/api/v1/health` | ✅ `{"status":"ok",...}` — genuine HTTP verification, not just "it compiles" |
| Playwright screenshots — landing, login, dashboard sidebar (logo) | ✅ all three render correctly, no distortion |

## Next step

1. **Get `prisma generate` run in a networked environment**, then
   `prisma migrate dev` against a real PostgreSQL instance — unblocks
   trusting the schema and lets `PrismaService` actually connect.
2. **Next module to model:** Industrial Assets (equipment,
   equipment_categories, equipment_passports, devices, device_types,
   telemetry, sensor_readings) — the next module in the documented
   Core Platform → Industrial Assets → … chain, and the one most other
   modules depend on next.
3. **Auth module** — JWT access/refresh, RBAC enforcement, matching
   `apps/web/src/lib/platform/rbac.ts`'s permission strings exactly so
   frontend and backend RBAC never drift.
4. **`CLOUD.md`** — a deliberate, separate pass on AWS service
   selection, keeping the "simple enough to build now, professional
   enough to scale later" principle in mind.

## AI Handover Protocol — read this every time

Per this project's standing instruction: any new AI agent beginning
work on VEXSUL must first read, in order: (1) `../CLAUDE.md`, (2) this
file, (3) [`../CHANGELOG.md`](../CHANGELOG.md), (4)
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md),
(5) the relevant architecture document(s) for the task, (6) the
relevant [`../.claude/agents/`](../.claude/agents/) instructions, (7)
recent `git log`. Then **inspect the actual code** before making
changes — never assume a feature or decision is final merely because
documentation says so at a glance; verify against the running code, as
this session did (e.g. actually curling `/health` rather than trusting
that `nest build` succeeding meant the app could boot).

**Continuation rule:** if the previous session stopped mid-task, do not
restart from scratch. Determine what was completed, what remains, which
files changed, and continue from that point.

**End-of-session rule:** before ending any session, update this file,
[`../CHANGELOG.md`](../CHANGELOG.md), and
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md),
record unresolved issues and the exact next task, and commit to git
with a descriptive message. Never use `git reset --hard`, `git clean
-fd`, or `git checkout -- .` without explicit human authorization.
Never force-push.
