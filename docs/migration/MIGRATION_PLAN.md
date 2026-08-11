# VEXSUL Frontend Migration Plan

**Source:** `OxiasTheFirst/vexsul-industrial-intelligence-cloud-platform` (branch `main`)
**Target:** `OxiasTheFirst/VEXSUL-IAIP` (currently empty)
**Status:** Phase 1 — Inspection & Assessment complete. **Awaiting approval to implement.**
**Author:** Migration assessment produced by Claude (frontend architect role), Aug 2026.

> **Path note (added during Phase 3.5 monorepo restructuring):** every
> `src/...` path below reflects the repository layout **at the time this
> assessment was written** — i.e. the source prototype's own layout, and
> the target layout as originally planned (a single Next.js app at the
> repo root). As of Phase 3.5, the migrated frontend lives at
> `apps/web/src/...` instead of `src/...` — see
> [`../../CLAUDE.md`](../../CLAUDE.md) and
> [`../architecture/FRONTEND_ARCHITECTURE_V3.md`](../architecture/FRONTEND_ARCHITECTURE_V3.md)
> for the current structure. This document is preserved as a historical
> record of the Phase 1 assessment and is intentionally **not**
> rewritten to match later restructuring — do the path translation
> mentally (prefix `apps/web/`) when reading it today.

---

## 0. Executive Summary

The source repo is **not a generic Vite SPA** — it's a **Lovable-generated TanStack Start application** (SSR framework built on TanStack Router + Vite + Nitro), already fairly close in spirit to Next.js App Router (both are React SSR frameworks with file-based/segment-based routing, server rendering, and a root shell). This makes the migration more mechanical than risky.

Key findings that materially shape the plan:

- **No Framer Motion, no Supabase, no NestJS/Prisma/Postgres/MQTT anywhere in the source.** All "animation" is done via Tailwind v4 `@utility`/`@keyframes` in `styles.css` plus a couple of `requestAnimationFrame`-driven React components. All "backend" is a deliberately mocked simulation/platform layer with a documented REST contract for a not-yet-built FastAPI service. This confirms the user's instruction: those systems belong to a **later phase** and nothing here forces us to add them now.
- The app is **entirely client-driven mock data** (`src/lib/mock-data.ts`, `src/services/simulation/*`) — there is no real API to integrate today. Migration is a pure frontend/UI port.
- Design system is Tailwind v4 CSS-first (`@theme inline` in `styles.css`, no `tailwind.config.ts`), with a well-defined dark industrial theme (CSS custom properties, `--vx-*` tokens). This transfers to Next.js almost verbatim.
- Routing is TanStack Router's **file-based flat-file convention** (`app.assets.$id.tsx` etc.), not TanStack Router's newer directory convention — this maps cleanly to Next.js App Router folder segments.
- Auth, RBAC, realtime, and API-client layers are already abstracted behind clean interfaces (`src/lib/platform/*`) designed for a "simulation → live" swap. This abstraction should be preserved as-is; only the transport wiring changes.
- No test suite currently exists in the source repo.

---

## 1. Current Architecture

| Layer | Details |
|---|---|
| Framework | **TanStack Start** (`@tanstack/react-start` v1.168) — SSR framework, not plain CSR Vite |
| Build tool | Vite 8, via `@lovable.dev/vite-tanstack-config` wrapper (injects TanStack devtools, `tanstackStart`, `viteReact`, `tailwindcss`, `tsConfigPaths`, Nitro w/ Cloudflare target, path alias `@/*`, sandbox detection) |
| Server runtime | Nitro (built for Cloudflare Workers by default), custom `src/server.ts` wrapper that catches h3-swallowed SSR errors and renders a fallback HTML error page |
| Routing | `@tanstack/react-router` v1.170, **file-based**, flat naming convention (`app.assets.$id.tsx`), auto-generated `src/routeTree.gen.ts` |
| Language | TypeScript 5.8, strict mode |
| UI | React 19.2, shadcn/ui ("new-york" style, Radix primitives), Tailwind CSS v4 (CSS-first config) |
| Icons | lucide-react |
| Charts | Recharts (Area/Bar/Pie/Line) |
| Forms | Plain HTML `<form>` + uncontrolled inputs (no React Hook Form / Zod validation wired up yet) |
| Server state | `@tanstack/react-query` v5, instantiated per-router in `router.tsx`, provided via root route context |
| Client state | Local component `useState`/`useEffect`; a tiny hand-rolled in-memory pub/sub bus for "realtime" data |
| Data source | 100% mocked — `src/lib/mock-data.ts` (static fixtures) + `src/services/simulation/*` (a `setInterval`-driven telemetry simulator) |
| Auth | Mocked JWT session store (`src/lib/platform/auth.ts`) backed by `sessionStorage`; no real login/refresh endpoint wired (`refresh()` always returns `false`, commented "backend not deployed") |
| API client | `src/lib/platform/http.ts` — typed `fetch` wrapper with Bearer + tenant header injection, single-flight refresh, `ApiError`; `src/lib/platform/endpoints.ts` documents the full future FastAPI contract but nothing calls it yet |
| Realtime | `src/lib/platform/realtime.ts` — `RealtimeTransport` interface with `SimulationTransport` (default, in-process) and `LiveTransport` (WebSocket, dormant, activates when `VITE_DATA_SOURCE=live`) |
| RBAC | `src/lib/platform/rbac.ts` — 8 roles, permission matrix, `can()`/`canAny()` helpers |
| Animation | **No animation library.** CSS `@keyframes` (`vex-fade-in`, `vex-shimmer`) + Tailwind utilities (`animate-ping`, `animate-pulse`, `tw-animate-css` for Radix accordion/dialog states) + a couple of hand-rolled `requestAnimationFrame` React components (`AnimatedNumber`, count-up KPI values) |
| Fonts | Google Fonts via `<link>` tag in root route head: Inter (body) + IBM Plex Sans (display) |
| Error handling | Lovable-specific error reporting pipeline (`src/lib/lovable-error-reporting.ts`, `src/lib/error-capture.ts`, `src/lib/error-page.ts`) — captures SSR/client errors and posts them back to Lovable's platform |
| Assets | Minimal — only `public/favicon.ico`. No local images; all iconography is `lucide-react`, all illustration is inline SVG (e.g. the operations map) |
| Package manager | Bun (`bun.lock`, `bunfig.toml`) |
| Lint/format | ESLint 9 flat config + Prettier, `eslint-plugin-prettier` |
| Tests | **None present** |

### Route inventory (file → purpose)

| File | Route | Purpose |
|---|---|---|
| `routes/index.tsx` | `/` | Public marketing/landing page |
| `routes/login.tsx` | `/login` | Login (mock form, redirects to `/otp`) |
| `routes/otp.tsx` | `/otp` | OTP verification step |
| `routes/company-select.tsx` | `/company-select` | Tenant/company picker after login |
| `routes/app.tsx` | `/app/*` | **Authenticated shell**: sidebar, top nav, bottom nav (mobile), mobile drawer, quick-action FAB, wraps all `/app/*` children in `<Outlet/>` |
| `routes/app.index.tsx` | `/app` | Command Center dashboard (KPIs, charts, operations map, recent records) |
| `routes/app.analytics.tsx` | `/app/analytics` | Analytics page |
| `routes/app.assets.tsx` | `/app/assets` | Assets layout wrapper (`<Outlet/>` only) |
| `routes/app.assets.index.tsx` | `/app/assets` | Assets list |
| `routes/app.assets.$id.tsx` | `/app/assets/:id` | Asset detail — live telemetry panel, work orders, specs |
| `routes/app.maintenance.tsx` | `/app/maintenance` | Maintenance plans/logs |
| `routes/app.work-orders.tsx` | `/app/work-orders` | Work orders list |
| `routes/app.devices.tsx` | `/app/devices` | IoT devices (Beta tag) |
| `routes/app.users.tsx` | `/app/users` | Users & roles admin |
| `routes/app.company.tsx` | `/app/company` | Company settings |
| `routes/app.settings.tsx` | `/app/settings` | App settings |
| `routes/app.reports.tsx` | `/app/reports` | Reports |
| `routes/app.notifications.tsx` | `/app/notifications` | Notifications |
| `routes/app.help.tsx` | `/app/help` | Help & support |
| `routes/__root.tsx` | (shell) | HTML shell, meta/OG tags, fonts, QueryClientProvider, 404 + error boundaries |

`src/components/vexsul/nav-config.ts` is the **canonical nav map** — 4 groups (Overview, Operations, Intelligence, Administration), several items marked `soon: true` (Site Map, Technicians, IoT Telemetry, Predictive AI, Asset Passport) — these are nav placeholders with no route yet, not missing pages.

### Component inventory

- `src/components/ui/*` — 39 shadcn/ui primitives (accordion → tooltip), standard Radix wrappers, unmodified from shadcn conventions apart from theme tokens.
- `src/components/vexsul/*` — 16 domain components: `app-sidebar` (+ `MobileNavDrawer`), `top-nav`, `bottom-nav`, `quick-fab`, `kpi-card`, `status-chip`, `record-card`, `page-header`, `animated-number` (+ `Heartbeat`), `operations-map` (hand-built inline-SVG Nigeria map), `live-telemetry`, `mobile-dashboard`, `mobile-charts`, `logo`, `nav-config`.

---

## 2. Target Architecture

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript, strict mode (carry over `tsconfig.json` compiler options) |
| UI | React 19, shadcn/ui ("new-york", same `components.json` conventions), Tailwind CSS v4 |
| Icons | lucide-react |
| Charts | Recharts (unchanged) |
| Forms | React Hook Form + Zod resolvers (`@hookform/resolvers`) — **new**, replaces today's uncontrolled/unvalidated forms on Login, OTP, Company Select, Settings, and any create/edit forms |
| Server state | TanStack Query v5 (client-side data fetching/caching; Next.js Server Components handle initial data where it makes sense) |
| Animation | Framer Motion added **as a complement**, not a replacement, for the specific interactions that benefit from spring/gesture physics (sidebar collapse, mobile drawer, FAB menu, route transitions, dialog/sheet enter-exit). All existing CSS-driven motion (fade-in, shimmer skeletons, ping heartbeats, `AnimatedNumber` count-up) stays as-is — it works today, is already Tailwind/CSS-native, and rewriting it in Framer Motion adds risk without visual benefit. Framer Motion fills genuine gaps (layout animations, gesture-driven drawers) rather than replacing what already works.
- Realtime/state/auth/RBAC abstractions (`platform/*`, `services/simulation/*`) ported near-verbatim as client-only modules.

---

## 3. Current Dependencies

**Runtime (`dependencies`):** `@hookform/resolvers`, 24× `@radix-ui/react-*`, `@tailwindcss/vite`, `@tanstack/react-query`, `@tanstack/react-router`, `@tanstack/react-start`, `@tanstack/router-plugin`, `class-variance-authority`, `clsx`, `cmdk`, `date-fns`, `embla-carousel-react`, `input-otp`, `lucide-react`, `react`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-resizable-panels`, `recharts`, `sonner`, `tailwind-merge`, `tailwindcss`, `tw-animate-css`, `vaul`, `vite-tsconfig-paths`, `zod`.

**Dev (`devDependencies`):** `@eslint/js`, `@lovable.dev/vite-tanstack-config`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `eslint`, `eslint-config-prettier`, `eslint-plugin-prettier`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`, `nitro`, `prettier`, `typescript`, `typescript-eslint`, `vite`.

Note: `react-hook-form` and `@hookform/resolvers` and `zod` are **already installed** in the source but essentially unused today (forms are plain HTML) — the target architecture activates them properly rather than introducing them fresh.

## 4. Dependencies to Keep

All Radix primitives, `class-variance-authority`, `clsx`, `cmdk`, `date-fns`, `embla-carousel-react`, `input-otp`, `lucide-react`, `react-day-picker`, `react-hook-form`, `@hookform/resolvers`, `react-resizable-panels`, `recharts`, `sonner`, `tailwind-merge`, `tailwindcss` (v4), `tw-animate-css`, `vaul`, `zod`, `@tanstack/react-query`, `react`, `react-dom`. These are framework-agnostic (or Next.js-compatible) and directly reusable.

## 5. Dependencies to Replace

| Current | Replace with | Reason |
|---|---|---|
| `@tanstack/react-router` + `@tanstack/react-start` + `@tanstack/router-plugin` | Next.js App Router (built-in) | Explicit requirement; App Router's segment folders replace file-based route naming |
| `@tailwindcss/vite` | `@tailwindcss/postcss` (or Next's native Tailwind v4 integration) | Vite-specific plugin; Next uses PostCSS pipeline |
| `vite-tsconfig-paths` | Not needed | Next.js resolves `tsconfig.json` `paths` natively |
| `vite`, `@vitejs/plugin-react`, `nitro`, `@lovable.dev/vite-tanstack-config` | Next.js CLI/build system | Vite/Nitro/Lovable build tooling has no role once the app is a Next.js app |
| Bun lockfile / `bunfig.toml` | npm or pnpm (confirm preference) or keep Bun as package manager if desired — Bun *can* run Next.js fine, this is a preference call, not a hard requirement | Flagging as a decision point, not forcing a change |

**New additions (per required target stack):** `next`, `framer-motion`.

## 6. Dependencies to Remove

- `@lovable.dev/vite-tanstack-config` — Lovable/Vite-only build wrapper, no Next.js equivalent needed.
- `src/lib/lovable-error-reporting.ts`, `src/lib/error-capture.ts`, `src/lib/error-page.ts`, `src/server.ts`, `src/start.ts` — Lovable-platform-specific SSR error pipeline and Nitro/h3-specific error normalization. Next.js has its own `error.tsx` / `global-error.tsx` conventions and doesn't run on h3/Nitro, so this whole subsystem is dead weight. (We should ask whether Lovable error reporting should be replaced with an equivalent — e.g. Sentry — in a later phase; not assumed here.)
- `.lovable/project.json`, `AGENTS.md` (Lovable sync notice) — Lovable-project metadata, not applicable once the app lives outside Lovable's editor.
- `src/routeTree.gen.ts` — TanStack Router codegen artifact, replaced by Next.js's own file-system routing (nothing to generate).

---

## 7. "TanStack Router Migration Strategy" (→ Next.js App Router)

Since the user's instruction explicitly says "Do NOT use TanStack Router" and asks for a *route mapping* section, this covers moving off TanStack Router entirely onto Next.js App Router:

1. **Root shell.** `routes/__root.tsx` → split across `app/layout.tsx` (HTML shell, fonts, metadata via Next's `Metadata` API instead of the `head()` route option, global providers) and `app/error.tsx` / `app/not-found.tsx` (replacing `errorComponent` / `notFoundComponent`).
2. **QueryClientProvider.** Move into a small client component (`app/providers.tsx`, `"use client"`) instantiating `QueryClient` with `useState` (the standard Next.js App Router TanStack Query pattern, replacing the per-router instantiation in `router.tsx`).
3. **File-based flat routes → nested folders.** TanStack's flat dot-notation (`app.assets.$id.tsx`) maps directly to nested App Router segments:
   - `app.tsx` → `app/(console)/layout.tsx` (or `app/app/layout.tsx` depending on final URL — see route mapping below) — the sidebar/topnav/bottomnav/FAB shell.
   - `app.index.tsx` → `app/(console)/page.tsx`
   - `app.assets.tsx` (Outlet-only wrapper) → `app/(console)/assets/layout.tsx`
   - `app.assets.index.tsx` → `app/(console)/assets/page.tsx`
   - `app.assets.$id.tsx` → `app/(console)/assets/[id]/page.tsx`, `useParams()` → the `params` prop (Next 15+ passes `params` as a Promise in Server Components; if this page stays a client component, use the `use()` hook or lift param reading into a thin server page that passes the id down).
   - Every other `app.<name>.tsx` → `app/(console)/<name>/page.tsx`.
4. **Top-level auth routes.** `index.tsx`, `login.tsx`, `otp.tsx`, `company-select.tsx` → `app/page.tsx`, `app/login/page.tsx`, `app/otp/page.tsx`, `app/company-select/page.tsx`.
5. **Navigation primitives.** `<Link to="...">` from `@tanstack/react-router` → `next/link` `<Link href="...">`. `useNavigate()` → `useRouter()` from `next/navigation` (`router.push(...)`). `useParams()` → Next's `useParams()` (from `next/navigation`) in client components.
6. **Route context (`queryClient` via `createRootRouteWithContext`)** → React context provider in `app/providers.tsx`, no router-level context needed.
7. **`head()` metadata** → Next `generateMetadata()` / static `metadata` export per route segment (title, description, OG/Twitter tags carry over 1:1 from `__root.tsx`).
8. **Preloading/scroll restoration** (`defaultPreloadStaleTime`, `scrollRestoration: true` in `router.tsx`) → Next.js handles prefetching and scroll restoration natively; no equivalent config needed, but scroll-restoration behavior should be spot-checked against the current UX during QA.
9. **`routeTree.gen.ts`** → deleted; no codegen step in App Router.

### Route mapping table

| Source route (TanStack) | Target route (Next.js App Router) |
|---|---|
| `/` | `/` |
| `/login` | `/login` |
| `/otp` | `/otp` |
| `/company-select` | `/company-select` |
| `/app` (layout) | `/app` segment group layout (or promote to `(console)` route group) |
| `/app` (index) | `/app` |
| `/app/analytics` | `/app/analytics` |
| `/app/assets` | `/app/assets` |
| `/app/assets/:id` | `/app/assets/[id]` |
| `/app/maintenance` | `/app/maintenance` |
| `/app/work-orders` | `/app/work-orders` |
| `/app/devices` | `/app/devices` |
| `/app/users` | `/app/users` |
| `/app/company` | `/app/company` |
| `/app/settings` | `/app/settings` |
| `/app/reports` | `/app/reports` |
| `/app/notifications` | `/app/notifications` |
| `/app/help` | `/app/help` |
| *(404)* | `app/not-found.tsx` |
| *(SSR/render error)* | `app/error.tsx` |

URL paths stay **identical** — no user-facing URL changes, only the underlying file organization changes.

---

## 8. Component Migration Strategy

1. **`components/ui/*` (shadcn primitives):** near-zero-risk copy-paste. Regenerate via `shadcn` CLI against the Next.js project (using the existing `components.json` config — style `new-york`, base color `slate`, css-variables on, `""` prefix) to guarantee current shadcn/Next-compatible internals, then diff against the source versions to reconcile any project-specific tweaks before keeping the source styling.
2. **`components/vexsul/*` (domain components):** ported with minimal changes, but every component that touches `window`, `matchMedia`, `sessionStorage`, `requestAnimationFrame`, or React state driven by intervals must be explicitly marked `"use client"` at the top of the file (App Router defaults to Server Components). Concretely, this means: `app-sidebar.tsx`, `bottom-nav.tsx`, `quick-fab.tsx`, `animated-number.tsx`, `operations-map.tsx`, `live-telemetry.tsx`, `mobile-dashboard.tsx`, `mobile-charts.tsx`, `top-nav.tsx` (uses drawer state) all become client components. `logo.tsx`, `status-chip.tsx`, `page-header.tsx`, `record-card.tsx`, `kpi-card.tsx` are likely safe as Server Components if they take no interactive state, but should default to client where in doubt to avoid subtle hydration bugs, then be optimized back to server components later.
3. **Route-level components (former route files):** each `routes/app.X.tsx` becomes `app/(console)/X/page.tsx`. Anything using `useState`/`useEffect`/hooks needs `"use client"` at the top (nearly all of them, since this is a live-data dashboard).
4. **Hooks (`src/hooks/*`):** `use-mobile.tsx`, `use-telemetry.ts` port unchanged into `hooks/` (both are already client-only, browser-API-dependent).
5. **No visual redesign.** Every component's JSX/Tailwind classes/CSS variables are ported verbatim. This is a structural/framework port, not a restyle.

## 9. State Management Strategy

- **Server/async state:** TanStack Query, same as today. `QueryClientProvider` moves from router context to a `"use client"` provider in `app/providers.tsx`, wrapping `{children}` in `app/layout.tsx`.
- **Local/UI state:** unchanged — component-local `useState`/`useEffect` (sidebar collapse, drawer open, active map site, etc.).
- **Cross-cutting client state (auth session, realtime bus):** the existing hand-rolled stores (`authStore` in `platform/auth.ts`, `LocalBus` in `platform/realtime.ts`) are simple, dependency-free, and already SSR-safe (they guard on `typeof window === "undefined"`). No reason to introduce Zustand/Redux/Jotai — port them as-is into client-only modules.
- **Forms:** newly wired to React Hook Form + Zod schemas per form (Login, OTP, Company Select, Settings, any create/edit dialogs), replacing the current uncontrolled `<form>` + `defaultValue` pattern. This satisfies the target stack requirement and is a genuine improvement (validation, error states) without touching visual design.

## 10. API Integration Strategy

No live API exists yet — this phase preserves the mock/simulation setup:

- `src/lib/mock-data.ts` and `src/services/simulation/*` port unchanged into the Next.js app (client-only; the simulation engine's `setInterval` loop must not run during SSR — guard with `"use client"` + effect-scoped start/stop, matching current behavior).
- `src/lib/platform/config.ts`, `endpoints.ts`, `http.ts`, `rbac.ts`, `realtime.ts` port near-verbatim. `config.ts`'s `import.meta.env` (Vite-specific) becomes `process.env.NEXT_PUBLIC_*` (Next's env convention for client-exposed vars) — see §13.
- `platformConfig.dataSource` (`"simulation" | "live"`) keeps working exactly as designed: this whole abstraction exists precisely so that swapping to a real backend later requires zero UI changes — that property should be explicitly preserved and tested during migration (i.e., don't accidentally hardcode "simulation" anywhere).
- No FastAPI/NestJS/Postgres integration is introduced in this phase, consistent with instructions — `endpoints.ts` remains a documented contract for a future phase.

## 11. Authentication Strategy

- Current auth is **entirely mocked** — no real login, no real token issuance, forms navigate straight through regardless of input.
- Port `authStore` (session shape, `sessionStorage` persistence, subscribe/emit pattern) unchanged into the Next.js app as a client-only module.
- Route protection: currently there is no route guard at all — `/app/*` is reachable directly with no session check. Recommend (as a discussion point, not an assumption) adding a lightweight client-side guard in the `(console)` layout that redirects to `/login` if `authStore.getSession()` is null, matching the *intent* already implied by `rbac.ts`/`auth.ts` without inventing new backend behavior. This can be deferred if the user prefers to keep current behavior (no guard) for now — flagging for a decision, not assuming.
- No Supabase, NextAuth, Clerk, or similar is introduced — none exists in source, and instructions say not to add systems not already present.

## 12. Environment Variable Migration

| Source (Vite, `import.meta.env`) | Target (Next.js, `process.env`) | Notes |
|---|---|---|
| `VITE_API_BASE_URL` | `NEXT_PUBLIC_API_BASE_URL` | Client-exposed, must keep `NEXT_PUBLIC_` prefix |
| `VITE_WS_URL` | `NEXT_PUBLIC_WS_URL` | Client-exposed |
| `VITE_MQTT_URL` | `NEXT_PUBLIC_MQTT_URL` | Client-exposed, currently unused (empty until hardware phase) |
| `VITE_DATA_SOURCE` | `NEXT_PUBLIC_DATA_SOURCE` | Client-exposed |
| `VITE_TELEMETRY_INTERVAL_MS` | `NEXT_PUBLIC_TELEMETRY_INTERVAL_MS` | Client-exposed |

No `.env` file exists in the source repo (none committed, correctly gitignored) — so there's nothing sensitive to carry over; this is purely a naming-convention swap in `platform/config.ts`, plus a fresh `.env.example` in the target repo documenting these five vars with their defaults.

## 13. Asset Migration

Minimal — the whole app is icon-font/SVG/CSS driven:
- `public/favicon.ico` → copy as-is to Next.js `public/` (or migrate to Next's `app/icon.ico` convention).
- Google Fonts (Inter, IBM Plex Sans) currently loaded via `<link>` tags in `__root.tsx` head — recommend switching to `next/font/google` for automatic self-hosting/optimization (zero visual change, better performance, no added dependency). Flagging as a recommended upgrade, not a requirement — can also keep the `<link>` approach unchanged if preferred.
- No other local images/illustrations exist — the operations map, KPI cards, etc. are all inline SVG/CSS, so there is no image-asset migration risk.

## 14. Styling Migration

- `src/styles.css` (Tailwind v4 CSS-first config: `@theme inline`, `:root` custom properties, `@utility` blocks, `@keyframes`) ports **verbatim** into the Next.js app's global stylesheet (e.g. `app/globals.css`), imported once in `app/layout.tsx`.
- Tailwind v4 works with Next.js via `@tailwindcss/postcss` — confirm the target repo's `postcss.config.js`/`mjs` wires this in (no `tailwind.config.ts` needed, consistent with the current CSS-first setup).
- `components.json` (shadcn config) ports unchanged — same style (`new-york`), same aliases (`@/components`, `@/lib`, `@/ui`, `@/hooks`), same CSS file pointer (updated path if `globals.css` differs from `styles.css`).
- All `--vx-*` brand tokens, chart colors, sidebar tokens, shadow tokens, and the `bg-ambient`/`vx-card`/`vx-button-primary` utilities transfer 1:1 — this is the visual identity and nothing here should change.

## 15. Responsive Behavior Preservation

- `useIsMobile()` (768px breakpoint via `matchMedia`) and the `AppLayout`'s `1280px` wide-breakpoint check (icon rail vs full sidebar) port unchanged as client-side hooks/effects.
- Mobile-specific components (`MobileNavDrawer`, `BottomNav`, `MobileDashboard`, `mobile-charts.tsx`, `QuickActionFab`) port unchanged — they're pure React/Tailwind, no framework coupling.
- Because these all depend on `window`/`matchMedia` at mount, they must render consistently between SSR and first client paint — recommend keeping current pattern (state starts `undefined`/default, resolves after mount) to avoid hydration mismatches, since that's already how `use-mobile.tsx` and `app.tsx`'s `isWide` state are written.

## 16. Animation Preservation

- All existing CSS-driven animation (`vex-fade-in`, `vex-shimmer` skeleton, Tailwind `animate-ping`/`animate-pulse`, `tw-animate-css` for Radix state transitions, `prefers-reduced-motion` handling) ports unchanged in `globals.css` — zero behavior change.
- `AnimatedNumber`'s `requestAnimationFrame` count-up and `Heartbeat`'s pulsing dot port unchanged as client components.
- Framer Motion is added only where it provides genuine capability the current CSS approach doesn't have well (e.g., the sidebar collapse/expand width transition, mobile drawer slide/gesture-dismiss, FAB expand menu, dialog/sheet enter-exit if not already covered by Radix + `tw-animate-css`). Each such addition should be treated as a deliberate, reviewed enhancement — not a blanket rewrite — to avoid regressing the "premium enterprise" feel the design brief calls for.

## 17. Testing Strategy

No tests exist in the source today, so there's no test suite to port — this is a green-field decision for the target repo:
- Recommend introducing **Vitest + React Testing Library** for component/unit tests (fast, works well with Next.js + TypeScript) and **Playwright** for a small smoke-test suite covering the route map above (each `/app/*` route renders, sidebar nav works, mobile breakpoint collapses correctly) — this catches the exact class of regression a router migration risks (broken links, missing pages, layout not wrapping children).
- Testing strategy/tooling choice should be confirmed with the user before implementation, since it's new scope not present in source.

## 18. Risks

1. **Hydration mismatches** — the app leans heavily on `window`/`matchMedia`/`sessionStorage` for layout and auth state; App Router's stricter server/client boundary makes it easy to introduce hydration warnings if `"use client"` boundaries aren't placed carefully. Mitigation: audit every ported component for browser-API usage before/during port, mark client components explicitly, keep the existing "resolve after mount" pattern.
2. **`useParams()` semantics differ** between TanStack Router and Next.js (dynamic segment access, and in Next 15+, `params` is async in Server Components). The asset detail page (`app.assets.$id.tsx`, 422 lines, richest page in the app) is the highest-touch conversion and should be migrated early and tested thoroughly.
3. **Simulation engine lifecycle** — `simulationEngine.start()`/interval-based telemetry must only run client-side and must be properly cleaned up on unmount/navigation, or Next's fast client-side navigation (no full page reload) could leave duplicate intervals running across route changes if effect cleanup isn't 1:1 preserved.
4. **Tailwind v4 + Next.js wiring** is newer/less battle-tested than the classic `tailwind.config.ts` + Next combo — worth a small spike/proof-of-concept (`npx create-next-app` + Tailwind v4 + one ported page) before committing to full migration, to catch any PostCSS/plugin friction early.
5. **Metadata/OG image URL** in `__root.tsx` currently points to a Lovable-hosted preview image (`pub-....r2.dev/.../lovable.app-....png`) — this should be replaced with a proper VEXSUL-owned asset before/during migration rather than carried over as-is (flagging, not deciding for the user).
6. **No route guard today** — if the user wants `/app/*` actually protected during this migration (vs. preserving current "no guard" behavior 1:1), that's new scope requiring a decision (see §11).
7. **Package manager choice** (Bun vs npm/pnpm) affects lockfile and CI setup — needs a decision before scaffolding the target repo.

## 19. Recommended Migration Order

1. **Spike:** scaffold a bare Next.js App Router + TypeScript + Tailwind v4 + shadcn/ui project in `VEXSUL-IAIP`, confirm the styling pipeline renders `styles.css` correctly with one trivial page. De-risks item 4 above before any real porting.
2. **Foundation:** port `styles.css` → `globals.css`, `components.json`, `tsconfig.json` paths, root layout (`app/layout.tsx`) with fonts + metadata, `app/providers.tsx` (QueryClientProvider).
3. **Design system:** port all 39 `components/ui/*` shadcn primitives, verify against a throwaway page that exercises each.
4. **Platform layer:** port `lib/platform/*`, `services/simulation/*`, `lib/mock-data.ts`, `hooks/*` unchanged (client-only), swap env var names.
5. **App shell:** port `AppSidebar`, `TopNav`, `BottomNav`, `MobileNavDrawer`, `QuickActionFab`, `nav-config.ts` → build `app/(console)/layout.tsx`.
6. **Public/auth routes:** `/`, `/login`, `/otp`, `/company-select` (also where React Hook Form + Zod get introduced first, on the smallest pages, before tackling the dashboard).
7. **Dashboard:** `/app` (Command Center) — highest-value, highest-complexity page (KPIs, charts, operations map, recent records).
8. **Remaining console pages**, in ascending complexity: help → notifications → company → settings → devices → users → reports → maintenance → work-orders → analytics → assets (list) → **assets/[id]** last (largest, most stateful page, benefits from every pattern established by earlier pages).
9. **404/error boundaries**, metadata polish, OG image replacement.
10. **QA pass:** side-by-side visual diff against the live source app for every route, responsive breakpoints (mobile/tablet/desktop), reduced-motion behavior, and a manual click-through of every nav item including `soon: true` placeholders.
11. **(Optional, pending confirmation)** introduce Vitest/RTL/Playwright smoke tests; introduce route guard; introduce `next/font`.

---

## Summary for approval

**What I found:** a clean, well-architected Lovable/TanStack Start app with a fully mocked backend, no Framer Motion or Supabase in use today, and a thoughtfully abstracted platform layer clearly designed for a future real backend. Nothing exotic, no hidden state managers, no test debt to carry, minimal assets.

**What needs to change:** the routing framework (TanStack Router → Next.js App Router) and its build tooling (Vite/Nitro → Next.js), Lovable-specific error-reporting/sync plumbing (removed), env var naming convention, and activating React Hook Form + Zod on forms that currently don't validate.

**What can remain:** virtually the entire design system (`styles.css`, shadcn config, all UI/domain components), all business/domain logic (mock data, simulation engine, RBAC, auth store, API client, realtime abstraction), Recharts usage, and all existing CSS-based animation.

**Risks:** hydration-boundary discipline, `useParams`/dynamic segment differences (biggest on the asset detail page), simulation-engine lifecycle on client-side navigation, and Tailwind v4's newer integration path with Next.js — all manageable with the spike-first order above.

**Proposed sequence:** spike → foundation/design-system → platform layer → app shell → auth routes → dashboard → remaining console pages (simple → complex) → polish/QA.

**Open decisions for you before implementation starts:**
- Package manager for the target repo (Bun / npm / pnpm)?
- Add a client-side `/app/*` route guard now, or preserve today's "no guard" behavior?
- Replace the Lovable-hosted OG/preview image now, or leave a placeholder?
- Introduce `next/font` for Google Fonts, or keep the `<link>` tag approach?
- Testing tooling (Vitest + RTL + Playwright) — in scope for this migration, or a later phase?

Waiting for your go-ahead (and answers to the above where relevant) before starting Phase 2 (implementation).
