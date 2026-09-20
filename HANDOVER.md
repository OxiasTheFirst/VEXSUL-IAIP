# VEXSUL — Project Handover

**Read this document to immediately orient yourself on the current state of the VEXSUL codebase and know exactly what to do next.**

## Project Overview
VEXSUL is an Industrial Asset Intelligence Platform (IAIP). The platform manages industrial equipment, work orders, telemetry from IoT sensors (via MQTT), and operational analytics. It is structured as an enterprise-grade modular monolith, built to handle multi-tenant (company/site) data securely.

## Architecture
- **Frontend**: Next.js 16 App Router (React), deployed as `apps/web`. Uses Tailwind CSS and shadcn/ui.
- **Backend**: NestJS (TypeScript), deployed as `apps/api`. Uses a modular monolith architecture.
- **Database**: PostgreSQL, managed via Prisma ORM (`packages/database`).
- **Authentication**: Custom JWT-based authentication (HS256) with PBKDF2 (SHA-512) password hashing. Uses a custom `authStore` on the frontend that injects `Bearer` tokens and `X-Vexsul-Company` tenant isolation headers.
- **Authorization/RBAC**: Role-based access control. Implemented on the backend via `@RequirePermissions()` decorators referencing roles (e.g. `company_admin`, `technician`) and explicit permissions (e.g., `user.read`, `equipment.write`).
- **Major services/modules**: Core Platform (Auth, Users, Roles), Industrial Assets (Equipment, Passports, Devices, Telemetry), Maintenance (Work Orders), Notifications, Analytics/Reports, Simulation.
- **External integrations**: AWS IoT Core (authoritative over EMQX) and Amazon S3 (for storage) are architecturally selected.
- **Data flow**: The Next.js frontend calls the NestJS `/api/v1` backend endpoints. The backend uses Prisma to perform CRUD against PostgreSQL. Devices will push telemetry to AWS IoT Core, bridging to the backend via BullMQ, and the backend pushes real-time WebSocket updates to the frontend.

## Current State
- **Completed phases**: 
  - Phase 1: Migration Assessment
  - Phase 2: Next.js Frontend Migration
  - Phase 3 & 3.5: Architecture Docs, Agent System, Monorepo Restructuring
  - Phase 3.6: Backend Framework Decision (NestJS selected)
  - Phase 4: Backend Implementation (Auth, Assets, Maintenance, Telemetry, Reports, Simulation)
  - Phase 5: Frontend Integration (Mock Data Purge, Reports/Analytics UI, WebSocket Telemetry)
- **Current phase**: Phase 5.6.1 Real Redis/BullMQ Runtime Acceptance (BLOCKED). Frontend integrates dynamically with user, company, dashboard, and notification endpoints, and the API successfully boots locally in degraded mode, but real asynchronous telemetry cannot be tested yet.
- **In-progress work**: None. The codebase is verified against its current degraded baseline, but real runtime telemetry processing remains blocked.
- **Remaining phases**: Phase 6 (Cloud Infrastructure & Deployment).
- **External Services**: PostgreSQL is available locally. Redis is currently unavailable locally (localhost:6379 is closed, Docker is not installed). The NestJS backend boots gracefully without it by bypassing BullMQ initialization dynamically, but **Real Redis/BullMQ runtime acceptance is currently BLOCKED**.

## Recent Changes
- **Regression Diagnosis & Cache Fix**: Diagnosed a reported 404 issue on dashboard routes (`/app/assets`, `/app/company`). Confirmed the routes are intact and working correctly on the server side (`200 OK`). The root cause was a stale Next.js client-side router cache (`.next` directory) causing chunk mismatches during `<Link>` navigation. The cache was purged via `Remove-Item -Recurse -Force apps/web/.next`.
- **Phase 5.6 Data Integrity**: Fixed cross-tenant data leakage by enforcing tenant-scoped database validation in backend equipment/device services, replaced hardcoded UI site lists with dynamic fetching (`GET /api/v1/companies/me/sites`), and cleared frontend caches explicitly upon user logout.
- **Phase 5.6 Bug Fixes**: Fixed `apiRequest` error swallowing, fixed dashboard data persistence on company updates by properly syncing the session, wired up real `/api/v1/health` for the sidebar pipeline status, and implemented independent scrolling for the sidebar and dashboard layouts.
- **API Envelope Fix**: Fixed a silent data persistence bug in `GET /api/v1/companies/me` and `PATCH /api/v1/companies/me` by wrapping their responses in a `{ data: ... }` envelope, ensuring compatibility with the frontend REST expectation.
- `apps/web/src/lib/services/report-service.ts`: Connected Reports UI to real NestJS backend endpoints (`GET /reports`, `GET /reports/analytics/snapshots`).
- `apps/web/src/lib/platform/realtime.ts`: Integrated WebSocket hookup for live telemetry and alerts from `telemetry.gateway.ts`.
- **Hardening & Validation**: Completed rigorous Phase 5.5 UI validation, permanently deleting `mock-data.ts` and confirming clean `npm run typecheck` across `apps/web`.
- **Routing & API Fixes**: Resolved HTTP 500 errors caused by missing PostgreSQL tables (via `prisma db push`) and fixed 404 Next.js route errors (via clearing `.next` cache).

## Database
- **Database technology**: PostgreSQL.
- **Schema status**: Models for Core Platform, Industrial Assets, Operations, and Business Intelligence are written in `packages/database/prisma/schema.prisma` and validated.
- **Migration status**: Awaiting `prisma migrate dev` on a real networked database.
- **Seed/test data status**: Backend EquipmentService conditionally seeds some equipment categories if empty, but primary seed scripts are pending.
- **Required environment variables**: `DATABASE_URL` is required for Prisma.
- **Important database commands**: `npx prisma format`, `npx prisma validate`, `npx prisma generate` in `packages/database`.

## API
- **Important endpoints implemented**: 
  - `POST /api/v1/auth/login`, `register`, `refresh`, `logout`
  - `GET /api/v1/auth/me`
  - `GET /api/v1/users`, `/roles`, `/permissions`
  - `GET /api/v1/equipment`, `POST /api/v1/equipment`, `GET /api/v1/equipment-categories`
  - `GET /api/v1/devices`
  - `GET /api/v1/maintenance/plans`
  - `GET /api/v1/work-orders`
  - `GET /api/v1/telemetry/:equipmentId/history`
  - `GET /api/v1/telemetry/:deviceId/sensors`
  - `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`
  - `GET /api/v1/reports`, `POST /api/v1/reports`, `GET /reports/analytics/snapshots`
- **Authentication requirements**: Most endpoints require a valid JWT `Bearer` token in the `Authorization` header.
- **Tenant/context headers**: Authenticated equipment requests require the `X-Vexsul-Company` header to enforce tenant isolation.
- **Runtime verification status**: Endpoints have been verified via typechecks and architectural alignment.

## Frontend
- **Routes/pages completed**: All 18 prototype routes are ported to Next.js (`/app/assets`, `/app/maintenance`, `/app/users`, etc.)
- **Connected backend services**: Auth, Equipment, Reports, and Live Telemetry (WebSocket).
- **Mock Data**: Fully purged. `mock-data.ts` was deleted. Dashboard handles empty/loading states.
- **Known frontend limitations**: 12 pre-existing lint errors / 8 warnings exist in the frontend (mostly React hooks/shadcn).

## Verification
- **Typecheck**: `PASS` (`npm run typecheck` across all workspaces passes cleanly)
- **Build**: `PASS` (both `nest build` and `next build` succeed without error)
- **Tests**: `NOT TESTED` (Unit test suites not yet populated)
- **API health checks**: `PASS` (API boots locally, `GET /api/v1/health` succeeds, reporting Redis as unavailable dynamically).
- **Database checks**: `PASS` (`prisma validate` succeeds; schema is valid)
- **Integration checks**: `PASS` (WebSocket contracts match frontend endpoints)

## Known Issues
- **Lint warnings**: Pre-existing lint warnings in the frontend remain unresolved. **Does not block.**

## Next Steps
1. **Next Implementation Step: Phase 5.6.1 continuation**: Provide a safe real local Redis runtime, then rerun the end-to-end BullMQ acceptance test. Do NOT begin AWS IoT or Phase 6B yet. Do not recommend architectural changes (no sync fallbacks, no Postgres BullMQ).

---

## NEXT AGENT / DEVELOPER INSTRUCTION

**1. Current phase:** Phase 5.6.1 Real Redis/BullMQ Runtime Acceptance (BLOCKED).
**2. Last completed task:** Audited the BullMQ architecture. Verified that the source code correctly implements the asynchronous telemetry flow (Producer -> Queue -> Redis -> Consumer -> Prisma -> Socket.IO) without synchronous fallbacks. However, real runtime verification is BLOCKED because Redis is unavailable locally.
**3. What is already verified:** VERIFIED: BullMQ architecture exists in source; telemetry producer uses the BullMQ queue; no synchronous producer -> consumer fallback exists; telemetry consumer, persistence, alert processing, Socket.IO emission, and tenant routing logic exists in source. API/web builds pass. API degraded mode without Redis boots successfully.
**4. What is unverified/blocked:** BLOCKED: real Redis connection, real BullMQ job enqueue, Redis job storage, real BullMQ worker processing, telemetry persistence through the real queue, real alert pipeline, real Socket.IO event delivery through the worker, and end-to-end tenant isolation runtime testing. FUTURE/DEFERRED: AWS provisioning, certificates, physical IoT hardware, Phase 6.
**5. The next recommended task:** Phase 5.6.1 continuation — provide a safe real local Redis runtime, then rerun the end-to-end BullMQ acceptance test.
**6. Files/modules likely involved:** `apps/api/src/modules/auth/`, database seed scripts.
**7. Commands used for verification:** `git status`, `git diff --name-status`, `git diff --stat`.
**8. Documentation that must be updated afterward:** `docs/DEVELOPMENT_STATE.md`, `CHANGELOG.md`, and this `HANDOVER.md` file.
