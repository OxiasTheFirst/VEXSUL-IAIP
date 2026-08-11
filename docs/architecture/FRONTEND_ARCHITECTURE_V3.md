# VEXSUL — Frontend Architecture (V3)

Status: **Volume 3 (planned) reconciled against the actual `VEXSUL-IAIP`
implementation.** Volume 3 (`VEXSUL_Architecture_V3_Volume_3_Frontend_Architecture.docx`)
describes intent at a fairly high level; this document describes what is
**actually built and running today**, which is more specific than — and
in every material respect consistent with — Volume 3.

## 0. Monorepo location (added Phase 3.5)

This entire document describes **`apps/web/`** — as of Phase 3.5, the
frontend is one workspace in the VEXSUL monorepo, not the repository
root. Every path below is relative to `apps/web/` unless stated
otherwise (i.e. "`src/lib/services/*`" below means
`apps/web/src/lib/services/*`). See
[`SOFTWARE_ARCHITECTURE_V3.md` §1a](SOFTWARE_ARCHITECTURE_V3.md#1a-repository-structure-monorepo-added-phase-35)
for the full monorepo layout. Boundary rule: `apps/web` must never
access PostgreSQL or any database directly, and must never contain
backend (NestJS/FastAPI) logic — it talks to `apps/api` over HTTP only,
once that exists.

## 1. Stack (as built)

| Layer | Volume 3 (planned) | VEXSUL-IAIP (actual, `apps/web/package.json`) |
|---|---|---|
| Framework | Next.js 15 | **Next.js 16.3.0**, App Router, Turbopack |
| UI library | React | React 19.2.8 |
| Language | TypeScript | TypeScript 5, strict mode |
| Styling | Tailwind CSS | Tailwind CSS v4 (CSS-first config — no `tailwind.config.ts`, see `apps/web/src/app/globals.css`) |
| Components | shadcn/ui | shadcn/ui `new-york` style, 46 primitives in `apps/web/src/components/ui/` |
| Animation | Framer Motion | Installed, not yet layered on (CSS animation preserved from source prototype; see [Outstanding](#7-outstanding-vs-volume-3) below) |
| Server state | TanStack Query | Installed and provisioned in `apps/web/src/app/providers.tsx`; not yet used by any page (all data currently comes from synchronous/promise-based mock services, not real network calls) |
| Forms | React Hook Form | Used throughout — every dialog/form in the app |
| Validation | Zod | Paired with React Hook Form via `@hookform/resolvers/zod` throughout |
| Charts | Recharts | v2.15.4 (pinned — v3 has breaking type changes against the shadcn chart primitives), used on dashboard/analytics/reports |

The version delta (Next 15 → 16) is flagged in
[`SOFTWARE_ARCHITECTURE_V3.md` §8](SOFTWARE_ARCHITECTURE_V3.md#8-open-conflict-backend-framework)
and is a pragmatic Phase 2 decision, not a silent architecture change.

## 2. Directory structure (actual)

```
apps/web/
  package.json                  @vexsul/web — its own dependency tree
  next.config.ts / tsconfig.json / components.json / eslint.config.mjs
  src/
    app/                          Next.js App Router routes
      layout.tsx                  Root layout — fonts (<link> tags), metadata, <Providers>
      providers.tsx                TanStack QueryClientProvider + Sonner <Toaster>
      page.tsx                     "/"            marketing landing page
      not-found.tsx / error.tsx / global-error.tsx
      login/  otp/  company-select/                auth flow (3 screens)
      app/                          "/app"          the console shell
        layout.tsx                  sidebar / top nav / bottom nav / FAB — client component,
                                     matchMedia-driven responsive collapse
        page.tsx                     "/app"          dashboard (desktop + mobile variants)
        analytics/ assets/ company/ devices/ help/ maintenance/
        notifications/ reports/ settings/ users/ work-orders/    (page.tsx each)
        assets/[id]/                 digital equipment passport — 10 tabs, dynamic route
    components/
      ui/                          shadcn/Radix primitives (46 files, all "use client")
      vexsul/                      domain components — see §4
    lib/
      mock-data.ts                  all seed/demo data (equipment, work orders, users,
                                     notifications, branches, company, KPI series…)
      platform/                     auth.ts, config.ts, endpoints.ts, http.ts, rbac.ts, realtime.ts
      services/                     equipment-service.ts, work-order-service.ts, user-service.ts,
                                     notification-service.ts, report-service.ts
      utils.ts                      cn() — clsx + tailwind-merge
    services/simulation/           engine.ts, scenarios.ts, sensors.ts — telemetry simulation
    hooks/                          use-mobile.tsx, use-telemetry.ts
```

(Everything under `src/` is byte-for-byte what Phase 2 built — only its
parent location changed in Phase 3.5, from the repo root to `apps/web/`.)

## 3. Routing (App Router)

All 18 routes from the source prototype are implemented 1:1 (see
[`../migration/MIGRATION_PROGRESS.md`](../migration/MIGRATION_PROGRESS.md)
for the full per-route table). `/app/*` uses a plain nested folder (not
a route group) because `/app` is a real, visible URL segment — see
Next's route-groups documentation, which was consulted during migration.
`/app/assets/[id]` is the one dynamic segment in the app.

**No route guard exists yet.** `/app/*` is reachable without a session.
This matches the source prototype's behavior exactly and was an
explicit, documented decision during migration (see
`docs/migration/MIGRATION_PLAN.md`), not an oversight. Adding one is a
small, localized change to `apps/web/src/app/app/layout.tsx` once real
authentication exists.

## 4. Component architecture

- **`components/ui/*`** — shadcn/Radix primitives. Generic, no VEXSUL
  domain knowledge. All carry `"use client"` since virtually every one
  wraps a Radix primitive with internal state/refs.
- **`components/vexsul/*`** — domain components. Notably:
  - `app-sidebar.tsx` / `top-nav.tsx` / `bottom-nav.tsx` / `quick-fab.tsx` — the responsive shell chrome
  - `page-header.tsx` — breadcrumb + title + actions slot, used by every console page
  - `create-work-order-dialog.tsx` — shared across dashboard, work orders, and the asset passport, with an optional pre-selected asset
  - `report-builder-dialog.tsx` — the full report generation workflow (template → scope → generate → preview → export)
  - `chart-kit.tsx` — shared Recharts tooltip style + legend dot, to avoid pages importing from each other's route module
  - `nav-config.ts` — the single source of truth for sidebar/bottom-nav navigation items, including which items are genuinely wired (`to:` present) vs. intentionally unbuilt (`soon: true` — carried over unchanged from the source prototype)

Server vs. client components: any component using `useState`, event
handlers, `window`/`document`, or a Radix primitive is `"use client"`.
Pure presentational components with no interactivity (`kpi-card.tsx`,
`status-chip.tsx`, `logo.tsx`, `record-card.tsx`, `nav-config.ts`) are
plain server components — no directive needed.

## 5. State management & data flow

**Today:** no real network layer exists. Every page calls a function
from `apps/web/src/lib/services/*`, each of which:
1. Reads from (and, for create/update actions, mutates) an in-memory
   store seeded from `mock-data.ts`.
2. Returns a `Promise` with a simulated network delay (150–700ms
   depending on the action's apparent weight — e.g. "generate report"
   is deliberately slower than "list notifications").

This means every page already has the `async`/loading-state shape a
real API integration needs — swapping a service's internals for real
`fetch`/`http.ts` calls requires **zero component changes**, only
changes inside `apps/web/src/lib/services/*`.

**TanStack Query** is provisioned (`QueryClientProvider` wraps the whole
app in `providers.tsx`) but not yet used — pages currently call services
directly inside `useEffect`/event handlers rather than through
`useQuery`/`useMutation`. This is flagged as outstanding work, not a
design decision to avoid TanStack Query permanently.

## 6. Forms, validation, and the report/work-order workflows

Every dialog in the app (Create Work Order, Register Asset, Schedule
Maintenance, Invite User, New Role, Add Branch, Provision Device,
Generate API Key, Report Builder, Login) uses React Hook Form +
`zodResolver`. This was a deliberate upgrade over the source
prototype, which used plain uncontrolled inputs with no validation.

The **Report Builder** (`report-builder-dialog.tsx` +
`lib/services/report-service.ts`) is the most complete example of the
target architecture: 6 report templates, scoped by date range and
branch, a real loading state, a generated summary + data table preview,
and a working CSV export — architected so the same UI will work
unchanged once `report-service.ts`'s `generate()`/`exportReport()`
call a real backend instead of assembling from `mock-data.ts`.

## 7. Outstanding vs. Volume 3

Tracked honestly (see also
[`../migration/MIGRATION_PROGRESS.md`](../migration/MIGRATION_PROGRESS.md)):

- **Framer Motion** is installed but not layered on top of the
  preserved CSS animations (fade-in, pulse, hover elevation all work;
  Volume 3's "subtle transitions… animated counters… page transitions"
  are only partially Framer-Motion-driven today — animated counters
  exist via `components/vexsul/animated-number.tsx`, a custom
  `requestAnimationFrame` implementation, not Framer Motion).
- **TanStack Query** is provisioned but not consumed (§5).
- **`next/font`** is not used — fonts load via `<link>` tags in
  `app/layout.tsx`, a deliberate Phase 1 decision to minimize visual
  risk during migration, not a Volume 3 deviation in outcome (same
  fonts render), only in mechanism.
- **No automated tests** — no Vitest/RTL/Playwright yet.
- **No route guard**, as noted in §3.
- **`packages/shared` and `packages/api-contracts` are not yet consumed**
  — added in Phase 3.5 as scaffolding; `apps/web`'s local types in
  `mock-data.ts`/`lib/services/*` still define their own equivalents.
  See those packages' own READMEs for the reconciliation plan.

## See also

- [`SOFTWARE_ARCHITECTURE_V3.md`](SOFTWARE_ARCHITECTURE_V3.md)
- [`../product/BRAND_GUIDELINES.md`](../product/BRAND_GUIDELINES.md)
- [`../migration/MIGRATION_PLAN.md`](../migration/MIGRATION_PLAN.md) / [`../migration/MIGRATION_PROGRESS.md`](../migration/MIGRATION_PROGRESS.md)
