# VEXSUL — Industrial Intelligence Cloud

The frontend for VEXSUL's asset, maintenance and IoT-telemetry console: a
single control plane for managing industrial equipment (forklifts,
generators, cranes, warehouse and manufacturing machinery), work orders,
technicians, maintenance schedules and reporting across a multi-branch,
multi-tenant organisation.

This repository (`VEXSUL-IAIP`) is the **production Next.js rebuild** of the
original Lovable/TanStack Start prototype
(`vexsul-industrial-intelligence-cloud-platform`). The rebuild preserves the
original's visual identity, information architecture and interactions while
moving to a conventional, framework-native Next.js App Router codebase. See
[`docs/migration/MIGRATION_PLAN.md`](docs/migration/MIGRATION_PLAN.md) for the full assessment
and [`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md) for what's
done versus outstanding.

## Stack

- **Next.js 16** (App Router, Turbopack, React 19, TypeScript)
- **Tailwind CSS v4** (CSS-first config — see `src/app/globals.css`, no `tailwind.config.ts`)
- **shadcn/ui** (`new-york` style) on **Radix UI** primitives
- **TanStack Query** for server-state plumbing (ready for the future API; today wraps the mock services)
- **React Hook Form + Zod** for every form in the app
- **Recharts** for all charts (dashboard, analytics, reports)
- **Lucide** icons, **Sonner** toasts, **Vaul** drawers

## Directory structure

```
src/
  app/                     App Router routes
    layout.tsx             Root layout — fonts, metadata, <Providers>
    page.tsx                /            marketing landing page
    login/ otp/ company-select/          auth flow
    app/                     /app         the console (protected shell)
      layout.tsx             sidebar / top nav / bottom nav / FAB shell
      page.tsx                /app         dashboard (desktop + mobile)
      analytics/ assets/ company/ devices/ help/ maintenance/
      notifications/ reports/ settings/ users/ work-orders/
      assets/[id]/            digital equipment passport (10 tabs)
  components/
    ui/                     shadcn/Radix primitives (46 files)
    vexsul/                 domain components (sidebar, nav, dialogs, cards…)
  lib/
    mock-data.ts            all seed/demo data
    platform/                auth, RBAC, HTTP client, realtime, endpoint map
    services/                 clean service boundary (equipment, work orders,
                              users, notifications, reports) — UI never
                              touches mock-data directly
  services/simulation/       telemetry simulation engine (unchanged from source)
  hooks/                     use-mobile, use-telemetry
```

## Getting started

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # production build + typecheck
npm run start     # serve the production build
```

No environment variables are required to run the app — it runs entirely
against the local simulation/mock layer out of the box. Copy `.env.example`
to `.env.local` if you want to override the defaults (see below).

## Environment variables

All variables are `NEXT_PUBLIC_*` because `lib/platform/config.ts` reads them
in client components. None are required for local development.

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `/api/v1` | REST base once the FastAPI/NestJS backend exists |
| `NEXT_PUBLIC_WS_URL` | *(empty)* | WebSocket channel for live telemetry fan-out |
| `NEXT_PUBLIC_MQTT_URL` | *(empty)* | MQTT broker, hardware integration phase only |
| `NEXT_PUBLIC_DATA_SOURCE` | `simulation` | `simulation` \| `live` — swaps every telemetry hook's transport |
| `NEXT_PUBLIC_TELEMETRY_INTERVAL_MS` | `2000` | Simulated telemetry publish interval |

## Mock services & simulation

Nothing in this app talks to a real backend yet — see
[Backend integration](#backend-integration) below. Two layers stand in for
it:

- **`src/lib/services/*`** — `equipmentService`, `workOrderService`,
  `userService`, `notificationService`, `reportService`. Each returns
  `Promise`s from an in-memory store seeded from `mock-data.ts`, with a
  simulated network delay. Every "create"/"generate"/"invite" action in the
  UI goes through one of these, so swapping to real HTTP calls later is a
  change to these files only — no component changes required.
- **`src/services/simulation/*`** — the telemetry simulation engine
  (per-sensor value generation, scenario presets). Powers `LiveTelemetryPanel`
  and the dashboard's live status bar. Ported unchanged from the source
  prototype.

## Authentication

Auth is fully mocked (see `lib/platform/auth.ts` — a `sessionStorage`-backed
`authStore`). The flow is real and click-through: `/login` (React Hook Form +
Zod validated) → `/otp` → `/company-select` (writes the mock session) →
`/app`. There is currently **no route guard** — `/app/*` is reachable
without a session, matching the source prototype's behaviour exactly. Adding
a guard is a one-line addition to `src/app/app/layout.tsx` once real auth
exists.

## Backend integration (future work)

The intended production architecture is:

```
Next.js  →  NestJS  →  Prisma  →  PostgreSQL
                    →  Redis / BullMQ
                    →  EMQX (MQTT)  →  IoT devices
```

None of that exists yet by design — this repository is scoped to the
**frontend migration only**. `lib/platform/endpoints.ts` documents the REST
contract every service is already written against, so wiring up the real
backend is a matter of replacing each service's mock implementation with an
`api.get/post(...)` call — the exported function signatures don't change.

## Testing

No automated test suite exists yet (the source prototype had none either).
Recommended next step: Vitest + React Testing Library for components and
services, Playwright for the auth → dashboard → work order → report
end-to-end path. Tracked as outstanding in `docs/migration/MIGRATION_PROGRESS.md`.

## Git workflow

Commits are scoped per feature/module (`feat: migrate <module>`,
`fix: <bug>`, `docs: <doc>`) rather than one large commit — see `git log` for
the full migration history. Continue that convention for new work: one
logical change per commit, build-verified before committing.
