# VEXSUL — Development State

**Read this first if you're picking up this project fresh, with no
access to prior conversations.** This document exists specifically so
that's possible. It's a snapshot — if it's more than a few sessions old,
cross-check it against `git log` and
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md)
before trusting it blindly, per the Continuation Rule below.

## Current phase

**Phase 3: Documentation & Project Intelligence** — just completed.
Phase 1 (migration assessment) and Phase 2 (full frontend migration to
Next.js) are done. Phase 4 (backend implementation) has **not started**
and is **blocked** on one decision — see "Blocking issue" below.

## Current task

None in progress — Phase 3 documentation was just completed in this
session. The repository is in a clean, committed state.

## Completed work (cumulative, all phases)

- **Phase 1:** Full inspection of the source Lovable/TanStack Start
  prototype, migration assessment, `docs/migration/MIGRATION_PLAN.md`.
- **Phase 2:** Complete migration of all 18 source routes into this
  Next.js 16 App Router application, with a real service-layer
  boundary, working forms (React Hook Form + Zod) throughout, and every
  interactive element wired to real (mock-backed) behavior. See
  [`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md)
  for the exhaustive per-route table.
- **Phase 3 (this session):** Read all 6 Architecture V3 Volumes, the
  Master Database Relationship spec, and 7 database diagram exports.
  Built the full `docs/` documentation tree, `CLAUDE.md`, and 10
  `.claude/agents/*.md` files. Discovered and documented one major
  unresolved conflict (backend framework) and several minor ones (see
  below) rather than silently resolving any of them.

## Files created this session (Phase 3)

```
CLAUDE.md
docs/README.md
docs/DEVELOPMENT_STATE.md                      (this file)
docs/architecture/SOFTWARE_ARCHITECTURE_V3.md
docs/architecture/FRONTEND_ARCHITECTURE_V3.md
docs/architecture/BACKEND_ARCHITECTURE_V3.md
docs/architecture/API_SPECIFICATION_V3.md
docs/architecture/DATABASE_ARCHITECTURE_V3.md
docs/architecture/DATABASE_RELATIONSHIPS_V3.md
docs/architecture/IOT_ARCHITECTURE_V3.md
docs/architecture/SIMULATION_ARCHITECTURE_V3.md
docs/product/PRD.md
docs/product/BRAND_GUIDELINES.md
docs/development/DEVELOPMENT_WORKFLOW.md
docs/development/CODING_STANDARDS.md
docs/development/GIT_WORKFLOW.md
docs/database/DATABASE_DOCUMENT_INDEX.md
docs/database/DATABASE_ARCHITECTURE_V3.md      (pointer)
docs/database/DATABASE_RELATIONSHIPS.md        (pointer)
.claude/agents/frontend-agent.md
.claude/agents/backend-agent.md
.claude/agents/database-agent.md
.claude/agents/api-agent.md
.claude/agents/iot-agent.md
.claude/agents/simulation-agent.md
.claude/agents/ui-ux-agent.md
.claude/agents/security-agent.md
.claude/agents/testing-agent.md
.claude/agents/devops-agent.md
```

## Files modified this session

- `docs/MIGRATION_PLAN.md` → moved to `docs/migration/MIGRATION_PLAN.md`
- `docs/MIGRATION_PROGRESS.md` → moved to `docs/migration/MIGRATION_PROGRESS.md`
- `README.md` — path references updated for the moved migration docs

No application code (`src/**`) was touched this session — this was a
documentation-only phase, as instructed.

## Features completed

See [`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md)
for the full per-route table. Summary: all 18 routes (4 auth/marketing +
14 console) are built, functional against mock services, and pass
`npm run build`.

## Features remaining

- Real backend (blocked — see below)
- Automated tests (none exist)
- Framer Motion animation polish pass (installed, not layered on)
- TanStack Query actually consumed by pages (installed, not used)
- `next/font` migration (cosmetic, deliberately deferred)
- Full device-by-device responsive QA sweep

## Known bugs

None currently tracked. `npm run build` passes cleanly as of the last
commit in this session.

## Known limitations

- No authentication is real — `sessionStorage`-mocked, no route guard
  on `/app/*` (intentional, matches source prototype).
- No document storage — asset passport document downloads are honestly
  labeled placeholder `.txt` files.
- No real telemetry — the simulation engine runs entirely client-side,
  nothing is persisted or published to MQTT.
- Reports export to CSV only, not native PDF/XLSX.

## Architectural decisions made this session

1. **Documented, did not resolve,** the backend framework conflict
   (FastAPI per uploaded Architecture V3 Volumes 1/4/6 vs. NestJS per
   this documentation task's own brief and earlier session
   instructions). See
   [`architecture/BACKEND_ARCHITECTURE_V3.md`](architecture/BACKEND_ARCHITECTURE_V3.md).
   **This is the single most important open item in the whole project
   right now.**
2. Resolved a folder-location instruction conflict (`docs/architecture/`
   vs. `docs/database/` for the database docs) by making
   `docs/architecture/` canonical and `docs/database/` a set of thin
   pointers — see [`README.md`](README.md) "Folder structure" for the
   reasoning, flagged for human review.
3. Flagged (not fixed) a corrupted/duplicated filename among the
   supplied database diagram PDFs (Diagram 4, Identity & Access) — see
   [`database/DATABASE_DOCUMENT_INDEX.md`](database/DATABASE_DOCUMENT_INDEX.md).
4. Flagged several minor schema-vs-mock-data reconciliation gaps
   (equipment status enum granularity, work order status enum
   granularity, report type taxonomy, the frontend's extra `supervisor`
   role) — documented inline in the relevant architecture docs, not
   silently changed in either direction.
5. Corrected an unverified claim during drafting (an early draft of
   `BRAND_GUIDELINES.md` asserted a "light theme decision" that, on
   verification against `migration/MIGRATION_PLAN.md`, wasn't actually
   present in this project's own history) — worth noting as a reminder
   to verify claims against the actual repo rather than trusting
   recalled context, per the Continuation Rule below.

## Dependencies added this session

None — documentation-only phase, no `package.json` changes.

## Environment variables required

No new ones. See `README.md` / `.env.example` for the existing
`NEXT_PUBLIC_*` set (all optional, app runs fully mocked without any of
them set).

## Tests performed this session

- N/A (documentation-only phase). Last code-touching session ended with
  a full `npm run build` pass across all 18 routes and a `next dev`
  smoke test of every route including edge cases (unknown path → 404,
  unknown asset id → graceful fallback) — see
  [`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md)
  "Verification performed."

## Tests that still need to be performed

- Everything in [`../.claude/agents/testing-agent.md`](../.claude/agents/testing-agent.md)
  "Recommended baseline" — no automated tests exist yet at all.

## Exact next recommended task

**Get a human decision on the backend framework conflict** (§
[`architecture/BACKEND_ARCHITECTURE_V3.md`](architecture/BACKEND_ARCHITECTURE_V3.md))
before any Phase 4 backend work starts. This is the single blocking
item for everything downstream (database agent, API agent, IoT agent,
security agent, devops agent all reference it as a precondition).

While that's pending, unblocked next steps in rough priority order:
1. Establish a baseline test suite (testing agent) — highest
   value-for-effort item that doesn't depend on the backend decision.
2. Layer Framer Motion onto the existing CSS animation (UI/UX agent) —
   a purely additive frontend polish task.
3. Wire TanStack Query into the pages that currently call services
   directly in `useEffect` (frontend agent) — makes the eventual
   real-API swap even smoother.

## AI Handover Protocol — read this every time

Per this project's standing instruction: any new AI agent beginning
work on VEXSUL must first read, in order: (1) `../CLAUDE.md`, (2) this
file, (3)
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md),
(4) the relevant architecture document(s) for the task, (5) the
relevant [`.claude/agents/`](../.claude/agents/) instructions, (6)
recent `git log`. Then **inspect the actual code** before making
changes — never assume a feature is complete merely because
documentation says so.

**Continuation rule:** if the previous session stopped mid-task, do not
restart from scratch. Determine what was completed, what remains, which
files changed, whether the existing implementation actually works, and
continue from that point.

**End-of-session rule:** before ending any session, update this file
and `migration/MIGRATION_PROGRESS.md`, record unresolved issues and the
exact next task, and commit to git with a descriptive message — leave
the repository recoverable by a completely different agent.
