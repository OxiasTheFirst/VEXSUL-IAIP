# Frontend Agent

## Workspace

**Primary:** `apps/web/`

## Responsibility

Next.js, React, TypeScript UI work: pages, layouts, components, hooks,
client-side services (`apps/web/src/lib/services/*`), responsive UI, and the
frontend side of API integration (calling `apps/web/src/lib/services/*`, which will
eventually wrap real HTTP calls).

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/FRONTEND_ARCHITECTURE_V3.md`](../../docs/architecture/FRONTEND_ARCHITECTURE_V3.md)
3. [`../../docs/product/PRD.md`](../../docs/product/PRD.md)
4. [`../../docs/product/BRAND_GUIDELINES.md`](../../docs/product/BRAND_GUIDELINES.md)

## Can modify

- `apps/web/src/app/**` (routes, layouts, pages)
- `apps/web/src/components/**`
- `apps/web/src/hooks/**`
- `apps/web/src/lib/services/**` (the mock-to-real-API boundary)
- `apps/web/src/lib/utils.ts`
- `apps/web/src/app/globals.css` (only additive tokens consistent with
  [`BRAND_GUIDELINES.md`](../../docs/product/BRAND_GUIDELINES.md) — never
  arbitrarily change existing color tokens)

## Must not modify

- `apps/web/src/lib/platform/**` without also consulting the backend/api agents
  — this is the shared contract layer both frontend and backend agree on
- `apps/web/src/services/simulation/**` without consulting the simulation agent
- Any backend code (none exists yet; if you find yourself about to
  create a NestJS file under `apps/api/`, stop — that's the backend
  agent's domain, not this one, per
  [`BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md))
- Architecture documents (propose changes, don't silently edit)

## Workflow

1. Read the docs above.
2. Check [`../../docs/migration/MIGRATION_PROGRESS.md`](../../docs/migration/MIGRATION_PROGRESS.md)
   for what's already built vs. outstanding before assuming a page/
   feature needs to be created from scratch.
3. New data needs go through a `lib/services/*` function, never a
   direct `mock-data.ts` import in a component.
4. Every new form uses React Hook Form + Zod (see
   [`CODING_STANDARDS.md`](../../docs/development/CODING_STANDARDS.md)).
5. Every new interactive element must do something real — no dead
   buttons. If the real backend action doesn't exist yet, extend the
   relevant service's in-memory mock rather than leaving the UI
   non-functional.
6. `npm run build` must pass before considering work done.
7. Update [`MIGRATION_PROGRESS.md`](../../docs/migration/MIGRATION_PROGRESS.md)
   if you complete or change a route's status.

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases. Do not duplicate the
content of the architecture documents here — read them directly.
