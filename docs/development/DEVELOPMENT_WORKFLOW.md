# VEXSUL — Development Workflow

Status: process definition for how VEXSUL is built from here forward.
No existing workflow document to reconcile against — this is new.

## Flow

```
Feature request
      |
      v
Research               — read the relevant architecture doc(s) first (see table below)
      |
      v
Architecture review     — does this fit existing module boundaries? If it requires
      |                    a new table/endpoint/component pattern, flag it — don't
      |                    silently extend the architecture (see CLAUDE.md "Conflict Rule")
      v
Implementation
      |
      v
Testing                 — build must pass (`npm run build`); manually verify the
      |                    change in the running app; add automated tests where the
      |                    testing infrastructure exists (see CODING_STANDARDS.md)
      v
Code review
      |
      v
Pull request
      |
      v
Merge
      |
      v
Deployment
```

## Which document to read before which kind of work

| Work | Read first |
|---|---|
| Any frontend page/component | [`architecture/FRONTEND_ARCHITECTURE_V3.md`](../architecture/FRONTEND_ARCHITECTURE_V3.md), [`product/BRAND_GUIDELINES.md`](../product/BRAND_GUIDELINES.md) |
| Backend (once Phase 4 starts) | [`architecture/BACKEND_ARCHITECTURE_V3.md`](../architecture/BACKEND_ARCHITECTURE_V3.md) — **resolve the framework conflict first** |
| Database schema | [`architecture/DATABASE_ARCHITECTURE_V3.md`](../architecture/DATABASE_ARCHITECTURE_V3.md), [`architecture/DATABASE_RELATIONSHIPS_V3.md`](../architecture/DATABASE_RELATIONSHIPS_V3.md) |
| Any REST endpoint | [`architecture/API_SPECIFICATION_V3.md`](../architecture/API_SPECIFICATION_V3.md) |
| IoT/hardware | [`architecture/IOT_ARCHITECTURE_V3.md`](../architecture/IOT_ARCHITECTURE_V3.md) |
| Simulation | [`architecture/SIMULATION_ARCHITECTURE_V3.md`](../architecture/SIMULATION_ARCHITECTURE_V3.md) |
| Product/feature scope questions | [`product/PRD.md`](../product/PRD.md) |

## Before modifying architecture

1. Read the relevant architecture document(s) above.
2. Check whether the change is additive (fits existing module
   boundaries) or structural (changes a relationship, adds a new
   module, changes a technology choice).
3. If structural: **do not implement it directly.** Document the
   proposed change, the reason, and its impact, and get it reviewed —
   per `CLAUDE.md`'s Conflict Rule. This applies equally to human
   developers and AI agents.
4. Once approved, update the relevant architecture document **in the
   same change** that implements it, so the docs never drift out of
   sync with the code — this project's biggest existing gap (see the
   backend framework conflict) came from architecture and
   implementation-adjacent decisions being made in different places at
   different times without cross-referencing each other.

## Session handoff

Every meaningful development session must end with
[`../migration/MIGRATION_PROGRESS.md`](../migration/MIGRATION_PROGRESS.md)
and [`../DEVELOPMENT_STATE.md`](../DEVELOPMENT_STATE.md) updated — see
those documents' own headers for exactly what they must contain. This
is not optional: per this project's AI Handover Protocol, no AI session
can assume it will be the one to continue the work tomorrow.

## See also

- [`CODING_STANDARDS.md`](CODING_STANDARDS.md)
- [`GIT_WORKFLOW.md`](GIT_WORKFLOW.md)
- [`../../CLAUDE.md`](../../CLAUDE.md)
