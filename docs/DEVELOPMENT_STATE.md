# VEXSUL — Development State

**Read this first if you're picking up this project fresh, with no
access to prior conversations.** This document exists specifically so
that's possible. It's a snapshot — cross-check it against `git log`,
[`../CHANGELOG.md`](../CHANGELOG.md), and
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md)
before trusting it blindly, per the Continuation Rule below.

## Current phase

**Phase 3.6: Backend Architecture Decision Resolved** — complete. The
backend framework conflict (FastAPI vs. NestJS), open since Phase 3
and still unresolved through Phase 3.5, is now resolved: **NestJS is
authoritative**, per an explicit decision from the VEXSUL team. This is
a documentation/architecture change — **no backend implementation has
started.** Phase 4 (actual implementation) is not yet authorized.

## Current status

`VEXSUL-IAIP` is an npm-workspaces monorepo (`apps/*`, `packages/*`,
`infrastructure/*`, established Phase 3.5). The frontend (`apps/web`)
is fully migrated and functional against mock data. The backend
(`apps/api`) is an empty architectural boundary with its framework now
decided (NestJS) but zero lines of implementation. Documentation across
the entire `docs/` tree, `CLAUDE.md`, and `.claude/agents/*.md` is
internally consistent — no file still presents FastAPI/NestJS as an
open question.

## Completed work (cumulative, all phases)

- **Phase 1:** Migration assessment,
  [`migration/MIGRATION_PLAN.md`](migration/MIGRATION_PLAN.md).
- **Phase 2:** All 18 source routes migrated to Next.js 16 App Router.
- **Phase 3:** Full `docs/` tree, `CLAUDE.md`, 10 agent files built
  from the uploaded Architecture V3 Volumes. Discovered and documented
  (not yet resolved) the backend framework conflict.
- **Phase 3.5:** Restructured into the monorepo shape above. See
  [`../CHANGELOG.md`](../CHANGELOG.md) "Phase 3.5."
- **Phase 3.6 (this session):** Resolved the backend framework conflict
  — NestJS confirmed authoritative. Rewrote
  [`architecture/BACKEND_ARCHITECTURE_V3.md`](architecture/BACKEND_ARCHITECTURE_V3.md)
  (status UNRESOLVED → RESOLVED, full decision record, authoritative
  stack table, preserved the superseded FastAPI candidate for
  traceability rather than deleting it). Updated every other document
  and agent file that referenced the conflict — see
  [`../CHANGELOG.md`](../CHANGELOG.md) "Phase 3.6" for the complete,
  file-by-file record (not repeated here to avoid the two documents
  drifting out of sync). Updated three frontend code comments
  (`config.ts`, `endpoints.ts`, `equipment-service.ts`) from "FastAPI"
  to "NestJS" — comment-only, explicitly authorized, no logic changed,
  re-verified with a clean typecheck + build.

## Work in progress

None — Phase 3.6 is complete as of this snapshot.

## Known issues

Carried over from Phase 3.5, unchanged this session (out of scope for
a documentation-only phase):

1. **`npm run lint` (apps/web) reports 12 errors + 8 warnings across 15
   files** — pre-existing application-code lint debt, unrelated to any
   restructuring or documentation work. Full list in
   [`../CHANGELOG.md`](../CHANGELOG.md) "Phase 3.5." Next owner:
   frontend agent.
2. **Nested workspace script arg-passthrough is unreliable**
   (`npm run dev:web -- -p 3321` fails; use
   `npm run dev --workspace=apps/web -- -p 3321` instead). Inherent npm
   workspaces limitation, not a bug introduced here.

## Architectural decisions made this session (Phase 3.6)

1. **Backend framework: NestJS, resolved.** See
   [`architecture/BACKEND_ARCHITECTURE_V3.md` §1](architecture/BACKEND_ARCHITECTURE_V3.md#1-the-decision)
   for the full decision record — who decided, when, and exactly what
   was decided. This is the single most consequential decision recorded
   in this project's documentation history; everything backend-shaped
   was blocked on it.
2. **The superseded FastAPI candidate was preserved, not deleted** —
   per explicit instruction not to discard useful architectural
   information merely because it came from the non-chosen candidate.
   Lives in
   [`architecture/BACKEND_ARCHITECTURE_V3.md` §7](architecture/BACKEND_ARCHITECTURE_V3.md#7-superseded-the-fastapi-candidate-preserved-for-traceability).
3. **`docs/migration/MIGRATION_PLAN.md` was again left unmodified** —
   consistent with the Phase 3.5 precedent, frozen historical records
   don't get rewritten when later decisions change the picture; only
   living/tracking documents (`MIGRATION_PROGRESS.md`,
   `DEVELOPMENT_STATE.md`, `CHANGELOG.md`) get updated, via new
   appended entries, not edits to old ones.
4. **Comment-only frontend code changes were made**, not deferred —
   the instructing task explicitly authorized updating "frontend API
   references/configuration when necessary to accurately point toward
   the future NestJS backend contract." Scoped narrowly to three doc
   comments; zero behavioral/logic changes, verified by a clean
   typecheck and build afterward.

## Pending decisions (carried over, updated)

1. ~~Backend framework: FastAPI vs. NestJS~~ — **RESOLVED this
   session.** No longer pending.
2. Whether `docs/architecture/` or `docs/database/` should be the
   canonical database-docs location (Phase 3 finding, unchanged, still
   open — low priority, doesn't block anything).

## Important files

- [`../CLAUDE.md`](../CLAUDE.md) — updated this session, no longer
  presents the backend framework as undecided
- [`../CHANGELOG.md`](../CHANGELOG.md) — "Phase 3.6" has the complete
  file-by-file change record
- [`architecture/BACKEND_ARCHITECTURE_V3.md`](architecture/BACKEND_ARCHITECTURE_V3.md) — the decision record, now the canonical backend reference
- [`../.claude/agents/backend-agent.md`](../.claude/agents/backend-agent.md) — fully rewritten with the authoritative stack

## Validation status

| Check | Result |
|---|---|
| Repo-wide grep for stale FastAPI/"unresolved"/"Candidate" language | ✅ every match reviewed; each is either intentional (historical/superseded record) or fixed |
| `npm run typecheck` (apps/web) | ✅ clean, after the 3 comment edits |
| `npm run build:web` | ✅ clean, all 19 routes, confirms comment-only edits had no behavioral impact |
| `git status` / `git diff --stat` reviewed before commit | ✅ |

No backend/database/Prisma/NestJS commands were run — nothing to
validate there yet, by design (Phase 4 not started).

## Last known good commit

Check `git log` directly rather than trusting a specific hash written
here, since this document can go stale. At the time of writing, this
session's changes were committed on top of the Phase 3.5 commit
(`e301c5c` at last check) with a new commit documenting the backend
decision resolution.

## Next step

1. **Phase 4 authorization** — the architectural question is settled;
   actual NestJS/Prisma implementation still requires an explicit go-ahead
   before the backend agent starts writing code in `apps/api/`.
2. Unblocked in parallel, whenever convenient: fix the pre-existing
   lint findings (frontend agent), establish a baseline test suite
   (testing agent).
3. Low priority: resolve the `docs/architecture/` vs `docs/database/`
   canonical-location question from Phase 3.

## AI Handover Protocol — read this every time

Per this project's standing instruction: any new AI agent beginning
work on VEXSUL must first read, in order: (1) `../CLAUDE.md`, (2) this
file, (3) [`../CHANGELOG.md`](../CHANGELOG.md), (4)
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md),
(5) the relevant architecture document(s) for the task, (6) the
relevant [`../.claude/agents/`](../.claude/agents/) instructions, (7)
recent `git log`. Then **inspect the actual code** before making
changes — never assume a feature or decision is final merely because
documentation says so at a glance; read the cited evidence.

**Continuation rule:** if the previous session stopped mid-task, do not
restart from scratch. Determine what was completed, what remains, which
files changed, and continue from that point — this session is itself an
example, having been resumed mid-edit from a tool-limit cutoff.

**End-of-session rule:** before ending any session, update this file,
[`../CHANGELOG.md`](../CHANGELOG.md), and
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md),
record unresolved issues and the exact next task, and commit to git
with a descriptive message. Never use `git reset --hard`, `git clean
-fd`, or `git checkout -- .` without explicit human authorization.
## Final IoT Architecture Decision

As of Phase 3.6 architecture finalization, AWS IoT Core is the
authoritative production IoT platform for VEXSUL.

The application backend remains NestJS.

The authoritative stack is:

- Next.js
- NestJS
- PostgreSQL
- Prisma
- Redis
- BullMQ
- WebSockets
- AWS IoT Core
- MQTT over TLS
- Amazon S3
- Docker

EMQX is superseded and must not be reintroduced as the production
MQTT broker without an explicit architecture decision.

FastAPI is superseded as the backend framework.

Phase 4 implementation has NOT started.