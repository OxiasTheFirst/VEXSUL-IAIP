# Migration Progress

Tracks the Next.js migration of VEXSUL from the Lovable/TanStack Start
prototype (`vexsul-industrial-intelligence-cloud-platform`) into this
repository, against the plan in [`MIGRATION_PLAN.md`](MIGRATION_PLAN.md).

Last updated: end of Phase 4 Identity & Access Management milestone (NestJS Auth + Users + Roles/Permissions modules + JWT + RBAC). Frontend migration status (Phase 2): **all 18
source routes ported, building, and functionally wired** — located at
`apps/web/` since Phase 3.5, unaffected by Phase 4 backend work except
for the logo/icon swap. Remaining work is listed under
[Outstanding](#outstanding) below.

## Phase 4 update (Identity & Access Management milestone)

- **Backend API (`apps/api/src/modules/auth/`, `users/`, `roles/`)**:
  - `AuthModule`: Implemented `AuthController` and `AuthService` supporting `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/auth/refresh`, `/api/v1/auth/otp/verify`, `/api/v1/auth/me`, and `/api/v1/auth/logout`.
  - `UsersModule`: Implemented `UsersController` and `UsersService` for `/api/v1/users` (list with filtering/pagination), `/api/v1/users/:id`, and `/api/v1/users` (invite/create).
  - `RolesModule`: Implemented `RolesController`, `PermissionsController`, and `RolesService` for `/api/v1/roles` and `/api/v1/permissions`.
  - Security Infrastructure: Built `JwtUtil` (HS256 access + refresh tokens), `PasswordUtil` (PBKDF2 SHA-512 hashing), `JwtAuthGuard` (bearer token validation + user context resolution), and `PermissionsGuard` (server-side RBAC enforcement with wildcard support for `super_admin` / `company_admin`).
- **Verification**: Complete monorepo builds, NestJS builds, TypeScript typechecking, and applet compilation passed cleanly with zero errors.

## Phase 4 update (Industrial Assets milestone)

- **Database**: Extended `packages/database/prisma/schema.prisma` with all 7 Industrial Assets models (`equipment_categories`, `equipment`, `equipment_passports`, `device_types`, `devices`, `telemetry`, `sensor_readings`) and 4 enums (`equipment_status`, `equipment_health`, `device_status`, `communication_protocol`). Validated via `prisma validate`.
- **Backend API**: Created `apps/api/src/modules/equipment/` with `EquipmentController` (`/api/v1/equipment`, `/api/v1/equipment/:id`), `EquipmentCategoriesController` (`/api/v1/equipment-categories`), `EquipmentService`, and comprehensive DTOs.
- **Verification**: Verified NestJS compilation, type checking, and HTTP routing.

## Phase 4 update (backend foundation + logo integration)

Backend implementation has begun: `apps/api` is a real, booting NestJS
app (`GET /api/v1/health` verified live), `packages/database` has a
Prisma schema for the Core Platform module. Business modules, auth,
and AWS IoT Core/S3 integration are not started. The real VEXSUL logo
replaced the placeholder mark across the frontend. This is the first
Phase 4 entry — everything before this section remains the Phase 1–3.6
record for the **frontend migration and documentation phases**, not
backend work. Full detail:
[`../../CHANGELOG.md`](../../CHANGELOG.md) "Phase 4" and
[`../DEVELOPMENT_STATE.md`](../DEVELOPMENT_STATE.md).

## Phase 3.6 update (backend architecture decision resolved)

The backend framework conflict flagged in Phase 3 (see the Phase 3
update below) is **resolved**: NestJS is authoritative, per an explicit
decision from the VEXSUL team. Full record:
[`../architecture/BACKEND_ARCHITECTURE_V3.md`](../architecture/BACKEND_ARCHITECTURE_V3.md).
This is a documentation/architecture change only — no backend
implementation started, no application routes/features changed. See
[`../CHANGELOG.md`](../CHANGELOG.md) "Phase 3.6" for the complete file
list.

## Phase 3.5 update (monorepo restructuring)

The repository is now an npm-workspaces monorepo
(`apps/web`, `apps/api`, `apps/simulation`, `packages/*`,
`infrastructure/*`). The frontend moved from the repo root to
`apps/web/` — same code, verified working identically post-move
(`npm run build:web` clean, all 19 routes, live route smoke test
passed). No route/feature status below changed as a result — this
section is a pointer, not a rewrite of the table. See
[`../CHANGELOG.md`](../CHANGELOG.md) "Phase 3.5" and
[`../DEVELOPMENT_STATE.md`](../DEVELOPMENT_STATE.md) for full detail,
including one new finding: `npm run lint` (run for the first time this
session) surfaced 12 pre-existing errors + 8 warnings across 15 files,
unrelated to the restructuring — see those documents for the complete
list.

## Phase 3 update (documentation & project intelligence)

Phase 3 added the full `docs/` architecture/product/development
documentation tree, `CLAUDE.md`, and `.claude/agents/*.md` — see
[`../DEVELOPMENT_STATE.md`](../DEVELOPMENT_STATE.md) for the detailed
session record (files created, decisions made, next task) and
[`../architecture/BACKEND_ARCHITECTURE_V3.md`](../architecture/BACKEND_ARCHITECTURE_V3.md)
for the one major open conflict discovered (backend framework:
FastAPI vs. NestJS) that blocked Phase 4 until Phase 3.6 resolved it
(see the Phase 3.6 update above). No application code
changed in Phase 3 — this section supplements, not replaces, the
Phase 2 record below.

## Completed routes

| Route | Status | Notes |
|---|---|---|
| `/` (landing) | ✅ | Ported verbatim |
| `/login` | ✅ | Rewired to real React Hook Form + Zod validation |
| `/otp` | ✅ | Kept source's custom auto-advance 6-box input |
| `/company-select` | ✅ | Writes a real mock session via `authStore` |
| `/app` (dashboard) | ✅ | Desktop + mobile; all quick actions wired |
| `/app/analytics` | ✅ | |
| `/app/assets` | ✅ | Full filter/selection/export/registration |
| `/app/assets/[id]` | ✅ | All 10 tabs; QR reissue, print-to-PDF, work order creation |
| `/app/company` | ✅ | Add branch dialog, manage/remove branch |
| `/app/devices` | ✅ | Provision device dialog |
| `/app/help` | ✅ | Static, ported 1:1 |
| `/app/maintenance` | ✅ | Real month navigation, schedule dialog |
| `/app/notifications` | ✅ | Wired to `notificationService`, working filters |
| `/app/reports` | ✅ | Full report builder workflow (see below) |
| `/app/settings` | ✅ | Real tabs, toggles, API key management |
| `/app/users` | ✅ | Wired to `userService`, invite + role dialogs |
| `/app/work-orders` | ✅ | Full filter/selection/export suite |

All 18 routes from the source `src/routes/` tree exist here and build
successfully (`npm run build` — 4 public/auth routes + 14 console routes,
matching the source 1:1). No route was dropped.

## Architecture delivered

- **Foundation**: Next.js 16 App Router, Tailwind v4 (tokens ported 1:1 from
  source `styles.css`), all 46 shadcn/ui + Radix primitives, TypeScript
  strict mode, Turbopack.
- **Navigation**: every `@tanstack/react-router` `Link`/`useRouterState`/
  `useParams`/`createFileRoute` usage converted to `next/link` +
  `next/navigation` equivalents. Verified via `grep` — zero references to
  `@tanstack/react-router`, `import.meta`, `VITE_*`, or `vite.config.*`
  remain anywhere in `apps/web/src/` (path updated during the Phase 3.5
  monorepo restructuring — this route/navigation work happened before
  that move, when the app lived at the repo root).
- **Service layer**: `apps/web/src/lib/services/*` (equipment, work orders, users,
  notifications, reports) — a clean boundary the UI calls instead of
  touching `mock-data.ts` directly, so the real backend can be dropped in
  later without component changes.
- **Report Builder**: a genuine multi-step workflow (template → scope →
  generate → loading → preview → CSV export), not a placeholder button —
  see `components/vexsul/report-builder-dialog.tsx`.
- **Every interactive element from the brief's audit is wired to a real
  action** — dialogs backed by RHF + Zod, working filters/search/sort,
  CSV exports, bulk selection, toasts confirming state changes. Where a
  genuine backend capability doesn't exist yet (native PDF/XLSX rendering,
  real document storage, billing portal), the UI is honest about the
  limitation in the confirming toast rather than faking success.
- **Recharts 0×0 warning**: root-caused (dashboard mounted both mobile and
  desktop chart trees, one hidden via `display:none`) and fixed
  architecturally by mounting only the active variant via `useIsMobile()` —
  see commit `8222e79`.

## Known, deliberate deviations from source

These are documented decisions, not oversights:

1. **Fake pagination replaced with accurate counts.** Source hard-coded
   "Showing 1–8 of 1,284" / "page 161" on Assets and Work Orders against
   only ~12 mock rows. Replaced with an accurate "Showing X of Y" against
   the real in-memory list, per the "don't fake it" instruction.
2. **No `/app/*` route guard**, matching source's behaviour exactly (open
   decision from Phase 1, resolved as "keep no-guard"). One-line addition
   to `apps/web/src/app/app/layout.tsx` when real auth lands.
3. **PDF/document downloads are honestly-scoped placeholders.** Passport
   "Download" PDF uses `window.print()` (a real, working save-as-PDF path).
   Per-document downloads on the asset passport generate a real `.txt` file
   explaining that live document storage ships later — a working download,
   not a dead button, but not pretending to serve a real PDF that doesn't
   exist server-side.
4. **`/app/company`'s Nigeria-only company data** had the HQ listed as
   Netherlands in source (data inconsistency); corrected to Lagos, Nigeria
   during migration to match the rest of the app's Nigeria-only context.

## Outstanding

Tracked honestly rather than silently deferred:

- [ ] **Automated tests.** No Vitest/RTL component tests, no Playwright
      e2e coverage yet. Source had none either, but the brief calls for a
      baseline to be established. Recommended path in `README.md`.
- [ ] **Framer Motion polish pass.** All CSS-based animation from source
      (fade-in, pulse, hover elevation) is preserved and working; the
      brief's "premium, controlled" Framer Motion enhancement layer
      (sidebar width transitions, dialog spring physics, staggered list
      entrances) has not been layered on top yet. `framer-motion` is
      installed and ready.
- [ ] **`next/font` migration.** Fonts currently load via `<link>` tags in
      `app/layout.tsx` (matches source, zero visual risk — an explicit
      Phase 1 decision). Switching to `next/font/google` is a drop-in,
      zero-visual-change perf improvement, not yet done.
- [ ] **Full manual responsive QA sweep.** Every page uses the same
      responsive Tailwind classes ported from source (`xs:`/`sm:`/`md:`/
      `lg:`/`xl:` breakpoints, mobile-first RecordCard vs. desktop table
      splits, etc.), and the dev server was spot-checked, but a systematic
      pass across the exact breakpoints listed in the brief (1920/1440/
      1280/1024/768/430/414/390/375/360) has not been performed
      device-by-device.
- [ ] **Sidebar "Soon" items** (Site Map, Technicians, IoT Telemetry,
      Predictive AI, Asset Passport as a standalone nav entry) remain
      unbuilt — they were already marked `soon: true` in source's
      `nav-config.ts` and were never functional routes in the original
      Lovable/TanStack build either, so this is not a regression.

## Verification performed this phase

- `npm run build` — clean (TypeScript strict, zero errors) after every
  single-route commit and once at the end covering all 18 routes.
- `npm run dev` + `curl` smoke test against every route (200s) plus a
  known-bad path (`/nonexistent-page-xyz` → 404) and an unknown asset id
  (`/app/assets/DOES-NOT-EXIST-ID` → 200, falls back gracefully).
- Raw SSR HTML inspected for `/app` to confirm sidebar nav hrefs, chart
  containers, and quick-action links all resolve correctly.
- Repo-wide `grep` for `tanstack` (only the intentional `@tanstack/react-query`
  import remains), `import.meta`, `VITE_`, `vite.config`, `createFileRoute`,
  `useRouterState`, and literal `<Link to=` JSX — all clean.
- `nav-config.ts` and every shell component's hard-coded `/app/*` links
  cross-checked against the actual route tree — no dead links.
