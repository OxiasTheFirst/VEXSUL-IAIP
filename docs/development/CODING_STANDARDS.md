# VEXSUL — Coding Standards

Status: describes the conventions already followed by the shipped
`VEXSUL-IAIP` frontend, extended to cover the not-yet-built backend so
Phase 4 starts consistent rather than retrofitted.

## TypeScript

- Strict mode on (`tsconfig.json`). No new `any` without a comment
  explaining why it's unavoidable.
- Prefer inferred types from `zod` schemas (`z.infer<typeof schema>`)
  over hand-written duplicate interfaces — every form in the codebase
  already follows this pattern (see any `*-dialog.tsx` in
  `components/vexsul/`).
- Domain types live next to the data they describe:
  service-returned types are exported from their service file (e.g.
  `export type Equipment = (typeof equipment)[number]` in
  `equipment-service.ts`), not duplicated in a global `types.ts`.

## React / Next.js

- **Server components by default.** Only add `"use client"` when the
  component genuinely needs state, effects, event handlers, or a
  client-only browser API — see
  [`FRONTEND_ARCHITECTURE_V3.md` §4](../architecture/FRONTEND_ARCHITECTURE_V3.md#4-component-architecture)
  for which existing components are which and why.
- Use `next/link` and `next/navigation` (`useRouter`, `usePathname`,
  `useParams`) — never any router-agnostic routing library.
- Dynamic route params are async (`Promise<{ id: string }>`) in server
  components/pages under Next 16; use the synchronous `useParams()`
  hook only in client components (see `app/app/assets/[id]/page.tsx`
  for the current, correct client-side pattern).
- One page/layout per route folder (`page.tsx`, `layout.tsx`); shared
  UI extracted into `components/vexsul/*`, not duplicated across routes.

## Styling

- Tailwind utility classes inline; no new CSS files. Design tokens only
  — never hardcode a hex color that duplicates an existing `--vx-*`
  token (see [`BRAND_GUIDELINES.md`](../product/BRAND_GUIDELINES.md)).
- `cn()` (`lib/utils.ts`, `clsx` + `tailwind-merge`) for all conditional
  class composition.

## Forms & validation

- Every form: React Hook Form + `zodResolver`. No uncontrolled forms
  without validation, no manual `useState`-per-field forms — this was
  an explicit upgrade made during Phase 2 migration and should not
  regress.
- Validation error messages are user-facing copy, not raw Zod error
  strings — write them explicitly in the schema (`.min(1, "...")`) as
  already done throughout.

## Services (the mock-to-real-API boundary)

- UI code **never** imports `mock-data.ts` directly for anything that
  will eventually be a real API call — it goes through
  `src/lib/services/*`. This is the single most important convention
  in the codebase for making Phase 4 tractable: when a service's
  internals change from an in-memory store to a real `fetch`/`http.ts`
  call, no component should need to change.
- Every service function returns a `Promise`, even today's synchronous
  mock implementations — so call sites are already written in the
  `async`/loading-state shape a real network call needs.
- New services follow the existing naming pattern:
  `src/lib/services/{domain}-service.ts`, exporting a
  `{domain}Service` object with `list`/`get`/`create`/... methods and
  an `endpointsContract` reference into `platform/endpoints.ts`.

## Naming

- Files: `kebab-case.tsx`. Components: `PascalCase`. Hooks: `useCamelCase`.
- Service methods: verbs (`list`, `get`, `create`, `assign`, `markRead`)
  — not REST-verb-shaped names like `getEquipmentList`.

## Error handling

- Frontend: every mutating action shows a `sonner` toast on
  success/failure — never a silent no-op. See any dialog's `onSubmit`
  for the pattern.
- Backend (Phase 4, once the framework is decided — see
  [`BACKEND_ARCHITECTURE_V3.md`](../architecture/BACKEND_ARCHITECTURE_V3.md)):
  consistent error envelope per
  [`API_SPECIFICATION_V3.md`](../architecture/API_SPECIFICATION_V3.md)
  "Response conventions."

## Comments & documentation

- File-header comments on non-obvious modules explain *why*, not *what*
  — see `lib/platform/config.ts` or `lib/services/report-service.ts`
  for the existing style: short, references the relevant architecture
  doc/volume, explains the mock-to-real swap point.
- Don't restate what the code obviously does.

## Environment variables

- All frontend env vars are `NEXT_PUBLIC_*` (see
  [`FRONTEND_ARCHITECTURE_V3.md`](../architecture/FRONTEND_ARCHITECTURE_V3.md)
  and the root `.env.example`) because they're read in client
  components. Backend env vars (Phase 4) should not be prefixed this
  way — keep the distinction clear once a backend exists, since a
  `NEXT_PUBLIC_*`-prefixed secret would leak to the browser bundle.

## Testing (aspirational — no suite exists yet)

Vitest + React Testing Library for components/services, Playwright for
the auth → dashboard → work order → report end-to-end path. See
[`../migration/MIGRATION_PROGRESS.md`](../migration/MIGRATION_PROGRESS.md)
"Outstanding."

## Avoid unnecessary abstraction

Per this phase's own instruction: don't introduce a generic
"repository," "factory," or DI layer speculatively. The existing
`lib/services/*` pattern is the one deliberate abstraction layer in this
codebase, and it exists for a concrete reason (the mock-to-real swap) —
don't add another layer on top of it without an equally concrete reason.

## See also

- [`DEVELOPMENT_WORKFLOW.md`](DEVELOPMENT_WORKFLOW.md)
- [`GIT_WORKFLOW.md`](GIT_WORKFLOW.md)
- [`../architecture/FRONTEND_ARCHITECTURE_V3.md`](../architecture/FRONTEND_ARCHITECTURE_V3.md)
