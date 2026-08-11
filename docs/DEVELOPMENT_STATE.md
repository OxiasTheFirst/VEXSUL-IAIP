# VEXSUL — Development State

**Read this first if you're picking up this project fresh, with no
access to prior conversations.** This document exists specifically so
that's possible. It's a snapshot — cross-check it against `git log`,
[`../CHANGELOG.md`](../CHANGELOG.md), and
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md)
before trusting it blindly, per the Continuation Rule below.

## Current phase

**Phase 3.5: Monorepo Architecture Restructuring** — in progress
(structure + validation complete, uncommitted at time of writing — see
"Validation status" below for exactly what's confirmed working).

## Current status

`VEXSUL-IAIP` is now an **npm-workspaces monorepo**
(`apps/*`, `packages/*`, `infrastructure/`). The frontend
(`apps/web`) is fully migrated, builds cleanly, and runs identically to
its pre-restructuring behavior — verified, not assumed (see
"Validation status"). No backend, database, or simulation service is
implemented; `apps/api`, `apps/simulation`, `packages/database`,
`packages/config`, and `packages/ui` are intentionally empty
architectural boundaries.

## Completed work (cumulative, all phases)

- **Phase 1:** Migration assessment,
  [`migration/MIGRATION_PLAN.md`](migration/MIGRATION_PLAN.md).
- **Phase 2:** All 18 source routes migrated to Next.js 16 App Router,
  service-layer boundary, every interactive element wired to real
  (mock-backed) behavior. See
  [`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md).
- **Phase 3:** Full `docs/` architecture/product/development tree,
  `CLAUDE.md`, 10 `.claude/agents/*.md` files, built from the 6
  uploaded Architecture V3 Volumes + Master Database Relationship spec
  + 7 database diagrams. Discovered and documented (not resolved) the
  backend framework conflict (FastAPI vs. NestJS).
- **Phase 3.5 (this session):** Restructured the single-app repository
  into the monorepo shape above. See
  [`../CHANGELOG.md`](../CHANGELOG.md) "Phase 3.5" for the complete,
  detailed record (files moved, directories created, validation
  performed) — not fully repeated here to avoid the two documents
  drifting out of sync; this file summarizes, `CHANGELOG.md` is the
  detailed log.

## Work in progress

None — Phase 3.5's structural work and validation are both complete as
of this snapshot. What remains before Phase 3.5 can be called fully
closed out is purely procedural: reviewing this session's `git diff`,
committing, and reporting back to the human for the "Do not push
automatically unless explicitly authorized" step per this phase's own
instruction (commit performed; push withheld pending explicit
authorization — see "Next step").

## Known issues

1. **`npm run lint` (apps/web) reports 12 errors + 8 warnings across 15
   files** — pre-existing, not caused by the restructuring (confirmed:
   present in files untouched by the move, including verbatim-ported
   shadcn primitives). This is the **first time `npm run lint` was
   actually executed** in this project's history — `next build` under
   Next 16/Turbopack doesn't run this strict a lint pass, so it never
   surfaced before. Mostly React `set-state-in-effect` violations in
   hooks/components, plus a few `no-unescaped-entities`/
   `no-html-link-for-pages` issues. **Not fixed this session** —
   touching 15 files of application logic is out of scope for a pure
   boundary-restructuring pass. Full file list in
   [`../CHANGELOG.md`](../CHANGELOG.md) "Phase 3.5." Next owner:
   frontend agent.
2. **Nested workspace script arg-passthrough is unreliable** —
   `npm run dev:web -- -p 3321` (root → `dev:web` → `dev --workspace=apps/web`)
   fails because the extra arg gets appended to the wrong command in
   the chain. Workaround: run `npm run dev --workspace=apps/web -- -p 3321`
   directly (one level of delegation, not two), or `cd apps/web && npm run dev -- -p 3321`.
   Not fixed — it's an inherent npm workspaces limitation with
   double-delegated scripts, not a bug introduced here, and normal
   usage (`npm run dev:web` with no extra args) is unaffected.

## Architectural decisions made this session (Phase 3.5)

1. **Package manager: npm workspaces** — no strong reason to switch
   away from the npm/`package-lock.json` already established in Phase
   2, per the restructuring brief's own instruction to keep the
   existing package manager absent a strong reason to change.
2. **`apps/web/src/services/simulation/*` was NOT moved to
   `apps/simulation/`** — the working, client-side simulator is tightly
   coupled to `apps/web`'s UI components (`LiveTelemetryPanel`, the
   dashboard status bar import it directly). Moving it would break the
   running app for zero benefit until a real MQTT/backend layer exists
   to move it *to*. `apps/simulation/` was created as an empty boundary
   for the **future, standalone** MQTT-publishing service instead, with
   this distinction documented in three places
   (`apps/simulation/README.md`,
   [`architecture/SIMULATION_ARCHITECTURE_V3.md`](architecture/SIMULATION_ARCHITECTURE_V3.md)
   §0, and here) so it can't be missed by a future agent.
3. **`packages/shared` and `packages/api-contracts` were seeded with
   real content but NOT wired into `apps/web`'s imports** — `apps/web`
   still defines its own local types in `mock-data.ts`/`lib/services/*`.
   Reconciling them is deliberately deferred, documented in both
   packages' READMEs, to avoid a drive-by behavioral change during a
   pure restructuring pass.
4. **`packages/database`, `packages/config`, `packages/ui` were left
   as README-only scaffolds** — `database` is blocked on the backend
   framework decision (ORM choice depends on it); `config`/`ui` have no
   second consumer yet to justify extracting anything, and creating
   speculative shared abstractions was explicitly discouraged in the
   brief ("do not over-engineer").
5. **`docs/migration/MIGRATION_PLAN.md` was preserved unmodified**
   (with a preface note added) rather than bulk-path-updated like every
   other doc — it's a frozen point-in-time Phase 1 record; rewriting
   its `src/...` references to `apps/web/src/...` would misrepresent
   what the repository actually looked like at that point in history.
6. **Did not fix the pre-existing lint findings** (see "Known issues"
   #1) — flagged, not silently fixed nor silently ignored.

## Pending decisions (carried over from Phase 3, still open)

1. **Backend framework: FastAPI vs. NestJS** — see
   [`architecture/BACKEND_ARCHITECTURE_V3.md`](architecture/BACKEND_ARCHITECTURE_V3.md).
   Still the single most important blocking decision in the project.
   Now additionally gates: what goes in `apps/api/`, what ORM
   `packages/database/` uses, and what `infrastructure/docker/` /
   `infrastructure/redis/` actually need to contain.
2. Whether `docs/architecture/` or `docs/database/` should be the
   canonical database-docs location (Phase 3 finding, unchanged).

## Important files

- [`../CLAUDE.md`](../CLAUDE.md) — master instruction file, updated this
  session with the monorepo structure and boundary rules
- [`../CHANGELOG.md`](../CHANGELOG.md) — new this session, detailed
  session-by-session log
- [`architecture/SOFTWARE_ARCHITECTURE_V3.md` §1a](architecture/SOFTWARE_ARCHITECTURE_V3.md#1a-repository-structure-monorepo-added-phase-35) — the monorepo layout, canonical description
- `apps/web/README.md` — frontend-specific getting-started (moved out
  of the old root `README.md`, which is now the monorepo entry point)
- Every `apps/*/README.md` and `packages/*/README.md` — per-workspace
  boundary rules and current (empty/scaffold) status

## Validation status

All performed and passing except where noted:

| Check | Result |
|---|---|
| `npm install` (root) | ✅ 8 workspaces linked correctly |
| `npm run typecheck` (apps/web) | ✅ clean |
| `npm run typecheck --workspace=packages/shared` | ✅ clean |
| `npm run typecheck --workspace=packages/api-contracts` | ✅ clean |
| `npm run build:web` | ✅ clean, all 19 routes, identical to pre-move |
| `npm run dev:api` / `build:simulation` (placeholders) | ✅ print status, exit 0 |
| `next dev` live smoke test, all 18 real routes + 1 unknown-path 404 | ✅ all correct |
| `npm run lint` (apps/web) | ⚠️ 12 errors + 8 warnings — pre-existing, see "Known issues" #1 |

## Last known good commit

At the time this document was written, Phase 3.5's changes were
staged/committed locally (see `git log -1`) but **not pushed** —
per this phase's explicit instruction not to push without authorization.
The last known good, pushed-to-remote commit is `65c21d1` ("docs: Phase
3 — establish permanent engineering documentation & agent system").
Check `git log` and `git status` directly for the exact current state
rather than trusting a specific hash written here, since this document
can go stale.

## Next step

1. **Human review + explicit authorization to push** the Phase 3.5
   commit — withheld per instruction.
2. Once pushed: get the backend framework decision made (blocks
   everything downstream — `apps/api`, `packages/database`,
   `infrastructure/docker`, `infrastructure/redis`).
3. Unblocked in parallel: fix the pre-existing lint findings
   (frontend agent), establish a baseline test suite (testing agent).

## AI Handover Protocol — read this every time

Per this project's standing instruction: any new AI agent beginning
work on VEXSUL must first read, in order: (1) `../CLAUDE.md`, (2) this
file, (3) [`../CHANGELOG.md`](../CHANGELOG.md), (4)
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md),
(5) the relevant architecture document(s) for the task, (6) the
relevant [`../.claude/agents/`](../.claude/agents/) instructions, (7)
recent `git log`. Then **inspect the actual code** before making
changes — never assume a feature is complete merely because
documentation says so, and never assume the repository is in the state
a previous conversation implies without checking `git status` first.

**Continuation rule:** if the previous session stopped mid-task, do not
restart from scratch. Determine what was completed, what remains, which
files changed, whether the existing implementation actually works, and
continue from that point. This document, this session, is itself an
example of following that rule — Phase 3.5 was picked up mid-restructuring
rather than redone.

**End-of-session rule:** before ending any session, update this file,
[`../CHANGELOG.md`](../CHANGELOG.md), and
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md),
record unresolved issues and the exact next task, and commit to git
with a descriptive message — leave the repository recoverable by a
completely different agent. Never use `git reset --hard`, `git clean
-fd`, or `git checkout -- .` without explicit human authorization.
