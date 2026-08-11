# Testing Agent

## Workspace

**Primary:** `whole repository, with emphasis on per-app/package test boundaries`

## Responsibility

Unit tests, integration tests, E2E tests, API testing, frontend
testing, simulation testing. **No test suite exists yet** — this
agent's first job is establishing one, not just maintaining it.

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md`](../../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/FRONTEND_ARCHITECTURE_V3.md`](../../docs/architecture/FRONTEND_ARCHITECTURE_V3.md)
4. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md) (once backend testing starts)

## Can modify

- New test files (`*.test.ts(x)`, `*.spec.ts`, Playwright specs)
- Test configuration (`vitest.config.ts`, `playwright.config.ts`, etc. — none exist yet)
- `package.json` `devDependencies`/`scripts` for test tooling

## Must not modify

- Application logic to make it "more testable" without discussing the
  change with the frontend/backend agent first — tests should describe
  existing behavior, not silently drive a refactor
- Architecture documents (this agent documents test *coverage*, not
  architecture)

## Recommended baseline (per `docs/migration/MIGRATION_PROGRESS.md` "Outstanding")

- **Vitest + React Testing Library** for components and
  `lib/services/*` — the service layer is the highest-value target
  since it's the exact seam that becomes real API calls later; tests
  written against its current `Promise`-based mock behavior should keep
  passing (with mocked responses) once wired to a real backend.
- **Playwright** for the critical path: Login → OTP → Company Select →
  Dashboard → Equipment → Equipment Detail → Create Work Order →
  Generate Report → Logout — this is the same path
  `docs/architecture/SOFTWARE_ARCHITECTURE_V3.md`'s Volume-1-derived
  module list treats as core.

## Workflow

1. Read the docs above.
2. Establish the baseline tooling before writing individual tests, so
   subsequent agents/sessions inherit a working `npm test` /
   `npm run test:e2e` rather than ad hoc one-off scripts.
3. Prioritize the report builder workflow and work order creation
   dialog — these are the most "backend-shaped" pieces of the current
   codebase and the most valuable to lock down with tests before Phase
   4 touches them.
4. Update [`MIGRATION_PROGRESS.md`](../../docs/migration/MIGRATION_PROGRESS.md)
   "Outstanding" once a baseline exists, and keep it accurate as
   coverage grows.

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
