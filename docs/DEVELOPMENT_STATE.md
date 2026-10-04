# VEXSUL — Development State

**Read this first if you're picking up this project fresh, with no
access to prior conversations.** This document exists specifically so
that's possible. It's a snapshot — cross-check it against `git log`,
[`../CHANGELOG.md`](../CHANGELOG.md), and
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md)
before trusting it blindly, per the Continuation Rule below.

## Current phase

**SOURCE RECOVERY AND ARCHITECTURE RECOVERY COMPLETED.**
A definitive system audit and architecture recovery was performed to accurately reflect the system state and address authentication 401s.
Scope audited and recovered:
- The `TelemetryGateway` `JWT_SECRET` mismatch was verified as a genuine defect and preserved. It now correctly resolves `JWT_ACCESS_SECRET`.
- Unwanted architecture-violating synchronous fallbacks in `telemetry-queue.module.ts` were reverted, restoring the BullMQ asynchronous event-driven architecture.
- Unwanted simulator modifications in `simulator.ts` pointing to hardcoded physical devices and using HTTP fallbacks were reverted.
- Unauthorized device database seeding and indiscriminate global password resets (from test scripts) were reverted. Test accounts were officially set to `password123` via `PasswordUtil`, while `oxiashub@gmail.com` remains with the unrecoverable test hash.
- The obsolete Prisma diagnostic scripts and scratch files were intentionally deleted.

**Verification Status:**
- **VERIFIED:** frontend/backend typecheck and builds pass; queue/simulator bypasses removed; test accounts secured.
- **VERIFIED:** successful login, protected API workflows, tenant isolation, API infrastructure resilience in degraded state. BullMQ architecture, consumer/producer source code logic, and telemetry persistence logic exist correctly in source without synchronous fallbacks.
- **BLOCKED:** Phase 5.6.1 (Real Redis/BullMQ Runtime Acceptance) is BLOCKED. Localhost:6379 is unavailable, Docker is not installed, and no safe local Redis instance is available. Real runtime BullMQ processing cannot be verified. Browser automation also previously encountered a Playwright driver download problem.
- **FUTURE/DEFERRED:** AWS provisioning, certificates, physical IoT hardware, Phase 6, typography changes.
- **Core Platform & Industrial Assets Database Schema (`packages/database/prisma/schema.prisma`)**:
  - Core Platform models: `companies`, `sites`, `roles`, `permissions`, `role_permissions`, `users`
  - Industrial Assets models: `equipment_categories`, `equipment`, `equipment_passports`, `device_types`, `devices`, `telemetry`, `sensor_readings`
  - Business Intelligence models: `alerts`, `notifications`, `reports`, `report_exports`, `analytics_snapshots`
  - Industrial Assets enums: `equipment_status`, `equipment_health`, `device_status`, `communication_protocol`
  - Core Platform enums: `company_status`, `user_status`
- **Authentication & RBAC NestJS Modules (`apps/api/src/modules/auth/`, `users/`, `roles/`)**:
  - `AuthModule`: `login`, `register`, `refresh`, `otp/verify`, `me`, `logout`
  - `UsersModule`: `GET /users`, `GET /users/:id`, `POST /users` (invite/create)
  - `RolesModule`: `GET /roles`, `GET /permissions`
  - Security Infrastructure: `JwtUtil` (HS256), `PasswordUtil` (PBKDF2 SHA-512), `JwtAuthGuard`, `PermissionsGuard`, `@RequirePermissions`, `@CurrentUser`, `@Public`
- **Equipment NestJS Module (`apps/api/src/modules/equipment/`)**:
  - `EquipmentModule` registered in `AppModule`
  - `EquipmentController`: `GET /api/v1/equipment` (with filtering and pagination), `GET /api/v1/equipment/:id`, `POST /api/v1/equipment`
  - `EquipmentCategoriesController`: `GET /api/v1/equipment-categories`
  - `EquipmentService`: database querying, mapping, relationship aggregation, exception handling
  - DTOs: `CreateEquipmentDto`, `QueryEquipmentDto`, `EquipmentResponse`, `EquipmentCategoryResponse`
- **Foundation & Infrastructure**:
  - NestJS bootstrap with `/api/v1` prefix, ConfigModule, lazy PrismaService, Health check (`GET /api/v1/health`)
  - VEXSUL branding & logo integration in `apps/web`
  - Redis & BullMQ Queues infrastructure foundation (`QueuesModule`, `@nestjs/bullmq`)
  - AWS IoT Core integration and WebSockets Gateway via `Socket.IO`
  - Notifications & Alerts event-driven triggers
  - Reporting & Analytics infrastructure and models
  - Dedicated Simulation engine setup in `apps/simulation`
  - Phase 4 Validation & Hardening successfully resolved Prisma access, WebSockets tenant-isolation logic, and RBAC implementations.

**Strictly Not Started / Protected**:
- Amazon S3 document storage integration

## Current status

- **`apps/web`** — fully functional Next.js 16 App Router frontend with real VEXSUL branding, running on port 3000.
  - Phase 4.2 Equipment & Asset Management integration is complete. `/app/assets` routes seamlessly interact with the real NestJS API.
  - Phase 5: Fully purged `mock-data.ts`.
  - Phase 5: Real-time telemetry is hooked up to WebSockets on `vexsul/telemetry` and `vexsul/alert`.
  - Phase 5: Reports and Analytics dashboards populate dynamically from API snapshot routes.
- **`apps/api`** — real, booting NestJS application. Verified live routes:
  - `GET /api/v1/health` -> HTTP 200 `{"status":"ok",...}`
  - `POST /api/v1/health/queue-verification` -> active (adds test job to BullMQ)
  - `POST /api/v1/auth/login` -> active
  - `POST /api/v1/auth/register` -> active
  - `POST /api/v1/auth/refresh` -> active
  - `POST /api/v1/auth/otp/verify` -> active
  - `GET /api/v1/auth/me` -> active (JWT protected)
  - `POST /api/v1/auth/logout` -> active (JWT protected)
  - `GET /api/v1/users` -> active (RBAC: `user.read`)
  - `GET /api/v1/users/:id` -> active (RBAC: `user.read`)
  - `POST /api/v1/users` -> active (RBAC: `user.write`)
  - `GET /api/v1/roles` -> active (RBAC: `user.read`)
  - `GET /api/v1/permissions` -> active (RBAC: `user.read`)
  - `GET /api/v1/equipment` -> mapped and active (fully integrated with frontend)
  - `GET /api/v1/equipment/:id` -> mapped and active
  - `POST /api/v1/equipment` -> mapped and active
  - `GET /api/v1/equipment-categories` -> mapped and active (fully integrated with frontend)
  - `GET /api/v1/devices` -> active
  - `GET /api/v1/maintenance/plans` -> active
  - `GET /api/v1/work-orders` -> active
  - `GET /api/v1/telemetry/:equipmentId/history` -> active
  - `GET /api/v1/telemetry/:deviceId/sensors` -> active
  - `GET /api/v1/notifications` -> active (RBAC: `notification.read`)
  - `PATCH /api/v1/notifications/:id/read` -> active (RBAC: `notification.read`)
  - `POST /api/v1/reports` -> active (RBAC: `report.write`)
  - `GET /api/v1/reports` -> active (RBAC: `report.read`)
  - `POST /api/v1/reports/analytics/snapshot` -> active (RBAC: `report.write`)
  - `GET /api/v1/reports/analytics/snapshots` -> active (RBAC: `report.read`)
- **`apps/api` IoT Infrastructure** -> active:
  - `IotModule` (MQTT connection logic with graceful degradation)
  - `TelemetryQueueModule` (`@nestjs/bullmq` integration for telemetry ingestion)
  - `WebsocketsModule` (Socket.IO telemetry broadcast and JWT auth gateway, hardened for tenant UUID isolation)
- **`packages/database`** — Prisma schema updated with all Core Platform, Industrial Assets, and Business Intelligence models and enums. Validated locally via `prisma validate`.
- **`packages/api-contracts` & `packages/shared`** — shared types and contracts intact.
- **`apps/simulation`** — Node.js IoT simulator implemented and configured to publish to MQTT.

## Completed work (cumulative, all phases)

- **Phase 1:** Migration assessment.
- **Phase 2:** All 18 source routes migrated to Next.js 16 App Router.
- **Phase 3:** Full `docs/` tree, `CLAUDE.md`, 10 agent files.
- **Phase 3.5:** Monorepo restructuring (`apps/*`, `packages/*`, `infrastructure/*`).
- **Phase 3.6:** Backend framework conflict resolved — NestJS.
- **Phase 4 (Foundation & Industrial Assets):**
  1. Bootstrapped NestJS backend (`apps/api`) with configuration, lazy Prisma service, health check.
  2. Integrated authoritative VEXSUL logo assets across `apps/web`.
  3. Extended Prisma schema with all 7 Industrial Assets models and 4 enums; validated via Prisma CLI.
  4. Implemented NestJS Equipment module (`EquipmentModule`, `EquipmentController`, `EquipmentCategoriesController`, `EquipmentService`, DTOs) according to `API_SPECIFICATION_V3.md` and `BACKEND_ARCHITECTURE_V3.md`.
  5. Verified live routing, compilation, and monorepo typecheck.
  6. **Phase 4.2 Frontend Integration**: successfully connected the Next.js `equipment-service` to the NestJS API.
  7. **Phase 4, Step 8 Devices**: Implemented NestJS Devices module (`DevicesModule`, `DevicesController`, `DevicesService`, DTOs). Extended Prisma schema with `companyId` and `siteId` on Device. Integrated the frontend `devices/page.tsx` with the new `device-service`.
  8. **Phase 4, Step 9 Maintenance & Work Orders**: Implemented `MaintenanceModule` and `WorkOrdersModule`, integrating API with the frontend `maintenance-service.ts` and `work-order-service.ts`.
  9. **Phase 4, Step 10 Telemetry Contracts**: Implemented the `TelemetryModule` for REST endpoints to fetch historical telemetry and sensor readings, providing the data contracts (`telemetry.dto.ts`) prior to MQTT ingestion.
  10. **Phase 4, Step 11 Redis + BullMQ**: Established the `@nestjs/bullmq` foundation, QueuesModule, and implemented a minimal infrastructure verification queue. Verified NestJS boot resilience when Redis is unavailable.
  11. **Phase 4, Step 12 AWS IoT Core / MQTT Integration**: Implemented `IotModule` and `TelemetryQueueModule`. Subscribed to `vexsul/+/+/+/+/telemetry/#` and wired up a BullMQ producer/consumer flow with Prisma transaction logic for incoming data. Integrated graceful degradation using the `AWS_IOT_ENABLED` feature flag.
  12. **Phase 4, Step 12-14 Validation & Hardening**: Implemented Notifications & Alerts, Reports & Analytics, and Simulation. Performed rigorous compilation validation fixing Prisma access layers, missing permissions in RBAC, and isolating WebSockets.
- **Phase 5 (Frontend Integration):**
  1. Safely eliminated `apps/web/src/lib/mock-data.ts` and hardened the UI components across dashboards, assets, and reports to handle loading and empty states properly.
  2. Wired up `reportService` to actual `ReportsModule` snapshot endpoints.
  3. Formally connected `platformConfig` via `realtime.ts` to `apps/api` Socket.IO endpoints, ensuring matching telemetry payload shapes and isolating rooms per tenant.
- **Phase 5.5 (Product Data & Frontend Completion Audit):**
  1. Fixed HTTP 500 API errors by ensuring the database schema was synchronized via `prisma db push`.
  2. Fixed Next.js 404 route resolution issues by clearing corrupted `.next` cache.
  3. Verified the frontend correctly displays and gracefully handles actual data from the backend.
- **Phase 5.6 (Local Product Acceptance Test - UNBLOCKED):**
  1. Conducted automated verification builds (`npm run build` & `typecheck` for both web and api).
  2. The missing local Redis instance issue (port 6379 closed) was resolved by making Redis and BullMQ queues gracefully optional during local development (`process.env.REDIS_AVAILABLE`). The backend no longer crashes with `ECONNREFUSED` and boots successfully locally.
  3. Validated PostgreSQL listener (port 5432 ok).
  4. Local API health (`GET /api/v1/health`) and frontend boot (`http://localhost:3000/login`) have been fully verified.
  5. Implemented critical frontend bug fixes during local testing: 
     - Fixed `apiRequest` to ensure full API error context (status, payload) is logged and not swallowed as `{}`.
     - Fixed dashboard data persistence by ensuring session context is explicitly updated when the company profile is edited.
     - Replaced hardcoded pipeline SLA numbers with real-time `GET /api/v1/health` status in the sidebar.
     - Fixed independent viewport scrolling for the dashboard layout, so the sidebar remains fixed.
     - Fixed a silent data persistence bug in `GET /api/v1/companies/me` and `PATCH /api/v1/companies/me` by wrapping their responses in a `{ data: ... }` envelope, ensuring compatibility with the frontend REST expectation.
  6. Addressed cross-tenant data leakage by enforcing tenant-scoped database validation in `equipment.service.ts` and `devices.service.ts`.
  7. Replaced the hardcoded site list in frontend assets and devices pages with dynamic fetching via `GET /api/v1/companies/me/sites`.
  8. Purged the remaining mock analytics metrics from `dashboard/page.tsx` and explicitly cleared frontend session caches on user logout to prevent old company data from persisting.
  9. **Regression Diagnosis & Cache Fix:** Investigated a false 404 routing error reported in the Next.js browser client. Discovered that recent React route structure changes desynced the Turbopack `.next` client-side chunk cache, causing `<Link>` to incorrectly route to a 404. Purged the `.next` development cache and verified that the underlying Next.js routes (`/app/assets`, `/app/company`) compile successfully and return HTTP 200 on direct fetches.

## Current status
## Current status
Phase 6D.1 Production Architecture Audit is **COMPLETE**.
Phase 6D.2 Production Infrastructure Architecture & Network Design Audit is **COMPLETE** after the finalization correction.

The production deployment strategy has been finalized and documented in `docs/architecture/PHASE_6D_PRODUCTION_DEPLOYMENT_STRATEGY.md`. The target infrastructure comprises Amazon ECS (Fargate) for the NestJS backend, **Vercel** for the Next.js frontend, Amazon RDS (PostgreSQL), Amazon ElastiCache (Redis with TLS), AWS IoT Core, and AWS Secrets Manager. 

We formulated a Prisma baseline strategy utilizing a fresh DB for generating initial migrations to preserve development DB history. Furthermore, we established an initial ECS task count of 1, distinguished sticky sessions from event synchronization, and preserved X.509 certificates as the proven IoT backend identity. No infrastructure was provisioned.

## Known issues

1. **`CLOUD.md` and Deployment Strategy finalized**: We have drafted the AWS architecture and the final implementation plan, but actual AWS provisioning and codebase changes remain unstarted.
2. **`npm run lint` (apps/web) still reports the same pre-existing
   findings** from Phase 3.5 (12 errors + 8 warnings, 15 files) —
   unrelated to this session, unchanged, not addressed.
3. **Nested workspace script arg-passthrough** limitation, unchanged
   from Phase 3.5 (`npm run dev:web -- -p X` doesn't forward correctly;
   use `npm run dev --workspace=apps/web -- -p X` instead — this
   applies to `dev:api` too, discovered again this session).

## Validation status

| Check | Result |
|---|---|
| `npm run typecheck` — apps/web, apps/api, packages/database | ✅ all clean |
| `npm run build:web` | ✅ clean, all 19 routes |
| `npm run build --workspace=apps/api` (`nest build`) | ✅ clean |
| `prisma validate` | ✅ Successful, Prisma schema validates properly in sandbox environment |
| Live NestJS server + real `curl` to `/api/v1/health` | ✅ PASS | API boots locally. `redis: "unavailable"` is dynamically reported. Genuine HTTP verification succeeds. |
| Live Next.js frontend boot (`GET /login`) | ✅ PASS | Frontend boots and serves HTML successfully. |

## Next step

1. **Phase 6D.3 Implementation Phase (IN PROGRESS)**:
   - **Phase 6D.3.1 (Prisma Baseline Audit)**: **COMPLETE**.
   - **Phase 6D.3.2 (Prisma Migration History Recovery)**: **COMPLETE**.
   - **Phase 6D.3.3 (Prisma Baseline Generation)**: **COMPLETE**.
   - **Phase 6D.3.4 (Prisma Migration Strategy & Validation Audit)**: **COMPLETE**.
   - **Phase 6D.3.5 (Dockerization & ECS Environment Config)**: **COMPLETE**. Created `apps/api/Dockerfile` with a multi-stage build, optimized for Prisma generation and migrations.
   - **Phase 6D.3.6 (Backend Refactoring for Infrastructure)**: **COMPLETE**. Updated `QueuesModule` and `main.ts` with `REDIS_TLS` for ElastiCache. Upgraded `HealthController` with an active Prisma readiness check (`/health/ready`). Refactored `IotModule` to directly accept Secrets Manager environment variables (`AWS_IOT_KEY_PEM`, etc.) bypassing file writes.
   - **Phase 6D.3.7 (Production Readiness Verification)**: **COMPLETE**. Read-only verification of the changes.

2. **Phase 6D.4 AWS Infrastructure Provisioning**:
   - **Phase 6D.4.1 (AWS Provisioning Preflight & Account Audit)**: **BLOCKED**. AWS CLI is installed but authentication failed (`NoCredentials`). Read-only preflight was attempted but stopped. No infrastructure was provisioned or created.
## AI Handover Protocol — read this every time

Per this project's standing instruction: any new AI agent beginning
work on VEXSUL must first read, in order: (1) `../CLAUDE.md`, (2) this
file, (3) [`../CHANGELOG.md`](../CHANGELOG.md), (4)
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md),
(5) the relevant architecture document(s) for the task, (6) the
relevant [`../.claude/agents/`](../.claude/agents/) instructions, (7)
recent `git log`. Then **inspect the actual code** before making
changes — never assume a feature or decision is final merely because
documentation says so at a glance; verify against the running code, as
this session did (e.g. actually curling `/health` rather than trusting
that `nest build` succeeding meant the app could boot).

**Continuation rule:** if the previous session stopped mid-task, do not
restart from scratch. Determine what was completed, what remains, which
files changed, and continue from that point.

**End-of-session rule:** before ending any session, update this file,
[`../CHANGELOG.md`](../CHANGELOG.md), and
[`migration/MIGRATION_PROGRESS.md`](migration/MIGRATION_PROGRESS.md),
record unresolved issues and the exact next task, and commit to git
with a descriptive message. Never use `git reset --hard`, `git clean
-fd`, or `git checkout -- .` without explicit human authorization.
Never force-push.

