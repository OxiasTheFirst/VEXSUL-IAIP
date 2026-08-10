# VEXSUL — Git Workflow

Status: **Volume 6's intended branching model, reconciled against
actual practice so far** (which has been simpler — see §3).

## Branches (Volume 6, "Git Workflow")

| Branch | Purpose |
|---|---|
| `main` | Production |
| `develop` | Integration |
| `feature/*` | New features |
| `bugfix/*` | Bug fixes |
| `release/*` | Release staging |
| `hotfix/*` | Urgent production fixes |

## Commit conventions

Conventional-commit-style prefixes, as already used throughout this
repository's history: `feat: `, `fix: `, `docs: `, `refactor: `,
`chore: `. Each commit message's body explains *what* changed and,
critically, *why* — every commit in this repo's history so far includes
a rationale paragraph, not just a one-line summary. Keep doing that; it
is what makes `git log` usable as a secondary source of truth alongside
`docs/migration/MIGRATION_PROGRESS.md`.

## Pull requests, code review, merge strategy

Not yet exercised in this project (see §3). Intended shape once a team
is collaborating: PR per `feature/*`/`bugfix/*` branch into `develop`,
at least one reviewer approval, squash or rebase merge (not left
undecided — recommend the team pick one explicitly rather than mixing),
`release/*` branches cut from `develop` for staging/QA, merged to `main`
and tagged on release.

## Release strategy (Volume 6)

Semantic versioning · release notes · rollback plan · smoke testing ·
post-release monitoring. Not yet applicable — no release has been cut.

## 3. Flagged deviation: actual practice so far

Every commit in this repository's history to date (the full Phase 1–3
migration and documentation work) has been made **directly to `main`**,
with no `develop` branch, no `feature/*` branches, and no pull requests
— because this work was done by a single AI agent in a continuous
session with a human reviewing output between turns, not by a team
needing branch isolation. This is a **reasonable, explainable
deviation** from Volume 6's intended model for a solo/AI-driven build
phase, not a rejection of the model — but it is flagged here rather than
silently presented as if `develop`/`feature/*` branches were already in
use.

**Recommendation:** once a second contributor (human or AI agent working
concurrently) joins active development, switch to the Volume 6 model
immediately — create `develop`, branch every new change off it, and
stop committing directly to `main`. Until then, direct-to-`main` with
descriptive, rationale-bearing commits remains acceptable for solo
continuation work, per the AI Handover Protocol's own preference for a
"recoverable state" over process ceremony.

## See also

- [`DEVELOPMENT_WORKFLOW.md`](DEVELOPMENT_WORKFLOW.md)
- [`CODING_STANDARDS.md`](CODING_STANDARDS.md)
- `git log` in the repository itself — the actual record
