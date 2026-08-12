# VEXSUL Documentation

This is the permanent engineering knowledge system for VEXSUL. It's
meant to be understandable by human developers, Claude Code, future AI
coding agents, and the software/simulation/hardware teams alike.

**Start at [`../CLAUDE.md`](../CLAUDE.md)** if you're an AI agent about
to make a change. Start at [`DEVELOPMENT_STATE.md`](DEVELOPMENT_STATE.md)
if you just want to know where the project currently stands. As of
Phase 3.5, this is a **monorepo** — see
[`../README.md`](../README.md) and
[`architecture/SOFTWARE_ARCHITECTURE_V3.md` §1a](architecture/SOFTWARE_ARCHITECTURE_V3.md#1a-repository-structure-monorepo-added-phase-35)
for the `apps/*`/`packages/*` layout before assuming any path below is
still at the repository root.

## ℹ️ Backend framework: resolved (NestJS)

The backend framework was an open conflict (FastAPI vs. NestJS)
through Phase 3.5. It's now resolved — **NestJS** is authoritative. See
[`architecture/BACKEND_ARCHITECTURE_V3.md`](architecture/BACKEND_ARCHITECTURE_V3.md)
for the full decision record, referenced from [`../CLAUDE.md`](../CLAUDE.md) and
[`architecture/SOFTWARE_ARCHITECTURE_V3.md`](architecture/SOFTWARE_ARCHITECTURE_V3.md).
**The decision is resolved; implementation has not started** — read
that document before starting any backend work regardless.

## Map — what to read for what kind of work

| I'm working on... | Read this |
|---|---|
| The frontend (Next.js pages/components) | [`architecture/FRONTEND_ARCHITECTURE_V3.md`](architecture/FRONTEND_ARCHITECTURE_V3.md) |
| The backend (once unblocked) | [`architecture/BACKEND_ARCHITECTURE_V3.md`](architecture/BACKEND_ARCHITECTURE_V3.md) |
| Database schema | [`architecture/DATABASE_ARCHITECTURE_V3.md`](architecture/DATABASE_ARCHITECTURE_V3.md), [`architecture/DATABASE_RELATIONSHIPS_V3.md`](architecture/DATABASE_RELATIONSHIPS_V3.md), [`database/DATABASE_DOCUMENT_INDEX.md`](database/DATABASE_DOCUMENT_INDEX.md) |
| A REST endpoint | [`architecture/API_SPECIFICATION_V3.md`](architecture/API_SPECIFICATION_V3.md) |
| IoT / hardware | [`architecture/IOT_ARCHITECTURE_V3.md`](architecture/IOT_ARCHITECTURE_V3.md) |
| Simulation | [`architecture/SIMULATION_ARCHITECTURE_V3.md`](architecture/SIMULATION_ARCHITECTURE_V3.md) |
| Product scope / "should this feature exist" | [`product/PRD.md`](product/PRD.md) |
| Visual design / colors / spacing | [`product/BRAND_GUIDELINES.md`](product/BRAND_GUIDELINES.md) |
| "How do I contribute" | [`development/DEVELOPMENT_WORKFLOW.md`](development/DEVELOPMENT_WORKFLOW.md), [`development/CODING_STANDARDS.md`](development/CODING_STANDARDS.md), [`development/GIT_WORKFLOW.md`](development/GIT_WORKFLOW.md) |
| "What's already been built / migrated" | [`migration/MIGRATION_PLAN.md`](migration/MIGRATION_PLAN.md), [`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md) |
| "Where did we leave off" | [`DEVELOPMENT_STATE.md`](DEVELOPMENT_STATE.md) |
| Choosing/briefing a specialized AI agent | [`../.claude/agents/`](../.claude/agents/) |

## Folder structure

```
docs/
  README.md                    you are here
  DEVELOPMENT_STATE.md         current state, for a fresh agent to read first
  architecture/
    SOFTWARE_ARCHITECTURE_V3.md      system-wide overview + THE conflict
    FRONTEND_ARCHITECTURE_V3.md      what's actually built (Next.js)
    BACKEND_ARCHITECTURE_V3.md       future backend — both candidate stacks
    API_SPECIFICATION_V3.md          REST contract (framework-agnostic)
    DATABASE_ARCHITECTURE_V3.md      all 7 diagram modules, consolidated
    DATABASE_RELATIONSHIPS_V3.md     how the modules connect
    IOT_ARCHITECTURE_V3.md           hardware/MQTT (future)
    SIMULATION_ARCHITECTURE_V3.md    software mirror of the above (partially built)
  product/
    PRD.md
    BRAND_GUIDELINES.md
  development/
    DEVELOPMENT_WORKFLOW.md
    CODING_STANDARDS.md
    GIT_WORKFLOW.md
  migration/
    MIGRATION_PLAN.md            Phase 1 assessment (Lovable/TanStack -> Next.js)
    MIGRATION_PROGRESS.md        per-route completion tracking, updated every session
  database/
    DATABASE_DOCUMENT_INDEX.md   index of the 9 supplied source documents
    DATABASE_ARCHITECTURE_V3.md  pointer -> ../architecture/DATABASE_ARCHITECTURE_V3.md
    DATABASE_RELATIONSHIPS.md    pointer -> ../architecture/DATABASE_RELATIONSHIPS_V3.md
```

The two files in `database/` are deliberately thin pointers rather than
duplicated content — this documentation task was given two slightly
different folder conventions for database docs (`docs/architecture/` in
one instruction set, `docs/database/` in another), and rather than
maintain the same content in two places where it could silently drift
out of sync, the canonical version lives in `docs/architecture/` and
`docs/database/` points to it. Flagged for human review in case
`docs/database/` should instead be the canonical location.

## How this documentation was built

Phase 3 of the VEXSUL project: after the frontend migration (Phases 1–2,
see `migration/`) was complete, this documentation system was built by
reading the uploaded Architecture V3 Volumes 1–6, the Master Database
Relationship specification, and 7 database diagram exports, then
cross-checking every claim against the actual shipped code rather than
restating the source documents blindly. Every place where the uploaded
documents disagree with each other, or with this project's own working
assumptions, is flagged explicitly rather than silently resolved — see
the conflict list in
[`../CLAUDE.md`](../CLAUDE.md#conflict-rule).

Phase 3.5 (monorepo restructuring) followed — see
[`../CHANGELOG.md`](../CHANGELOG.md) for exactly what moved, and
[`DEVELOPMENT_STATE.md`](DEVELOPMENT_STATE.md) for the current
snapshot. Every path in this documentation tree that used to read
`src/...` now reads `apps/web/src/...`, updated at that time — except
[`migration/MIGRATION_PLAN.md`](migration/MIGRATION_PLAN.md), which is
a frozen historical record and was deliberately left describing the
pre-monorepo layout (with a preface note explaining the translation)
rather than rewritten.
