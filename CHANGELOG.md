# VEXSUL Changelog

Human/AI-readable log of significant development sessions, per this
project's AI Handover Protocol. For per-route/per-feature detail, see
[`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md).
For a full snapshot of current state, see
[`docs/DEVELOPMENT_STATE.md`](docs/DEVELOPMENT_STATE.md).

## Phase 6D.3.5-6D.4.1 — Production Preflight & Audits

**Objective:** Verify application readiness for deployment, implement environment hooks, and audit AWS infrastructure for provisioning.

**Findings:**
- **Dockerization (6D.3.5):** Added multi-stage `apps/api/Dockerfile` prioritizing Prisma staging.
- **Backend Infrastructure Refactoring (6D.3.6):** Integrated TLS for `QueuesModule` and `main.ts` conditionally via `REDIS_TLS`. Updated `IotModule` to support direct PEM string injection via `AWS_IOT_KEY_PEM`, etc., circumventing local file writes. Extended `HealthController` with an active `$queryRaw` readiness probe.
- **Production Verification (6D.3.7):** Verified API builds, configuration safety, and structural architectural alignment cleanly.
- **AWS Infrastructure Preflight (6D.4.1):** Blocked due to AWS CLI authentication failure (`NoCredentials`). Account discovery could not proceed.

**Status:** IMPLEMENTATION COMPLETE, PROVISIONING BLOCKED. Codebase is clean. AWS provisioning is pending proper AWS credential configuration.


## Phase 6D.3.3 — Prisma Baseline Generation

**Objective:** Generate a fresh Prisma baseline migration from the current authoritative `schema.prisma` using a completely disposable PostgreSQL database.

**Findings:**
- **Disposable Database Creation:** Provisioned a local disposable PostgreSQL database (`vexsul_temp_baseline`).
- **Baseline Migration:** Ran `prisma migrate dev --name init` against the disposable database.
- **Verification:** Verified the generated `migration.sql` creates all expected tables, enums, native PostgreSQL types, foreign keys, and indexes per `schema.prisma`. Verified `vexsul_temp_baseline` successfully initialized the schema.
- **Commit:** Cleaned up the disposable database and created a focused commit for `packages/database/prisma/migrations` (`chore: restore prisma migration baseline`).
- **Safety Maintained:** The existing development database was strictly NOT modified.

**Status:** IMPLEMENTATION COMPLETE. The baseline Prisma migration is restored to version control. Phase 6D.3.4 (Prisma Production Strategy/Dockerization) is NEXT.

## Phase 6D.3.2 — Prisma Migration History Recovery

**Objective:** Determine whether the original `20260815053431_init` migration recorded in the dev database can be safely recovered from Git history before generating a replacement.

**Findings:**
- **Git History Search:** Searched all Git history and unreachable objects for `20260815053431_init` and `prisma/migrations`.
- **Result:** The migration was NOT FOUND in Git history. It was never committed and is completely unrecoverable.
- **Baseline Strategy Confirmed:** The fallback strategy (Option A) to generate a new initial migration against a fresh, disposable PostgreSQL database is confirmed as the necessary and safest path forward. No changes were made to the development database.

**Status:** INVESTIGATION COMPLETE. Phase 6D.3.3 is READY.

## Phase 6D.3.1 — Prisma Migration Baseline Audit

**Objective:** Determine the safest exact strategy for introducing Prisma Migrate to the existing project without modifying the database or codebase.

**Findings:**
- **Repository State:** `packages/database/prisma/migrations/` is completely missing from the repository.
- **Database State:** The local development database contains a single `_prisma_migrations` record (`20260815053431_init`). This mismatch means running `prisma migrate dev` directly against the dev DB could trigger a destructive reset.
- **Schema State:** Contains core platform and industrial asset models, 12 mapped enums, and dependencies on native PostgreSQL types (`@db.Uuid`, `@db.Decimal`).
- **Baseline Strategy:** The safest approach (Option A) is to generate the initial migration (`prisma migrate dev --name init`) against a **completely fresh, temporary PostgreSQL database**. This protects the existing dev data while producing the necessary SQL files for production (`prisma migrate deploy`).

**Status:** AUDIT COMPLETE. Phase 6D.3.2 is READY.

## Phase 6D.2 — Production Infrastructure Architecture & Network Design Audit (FINALIZATION)

**Objective:** Inspect the existing repository and produce the final, implementation-ready architecture for Phase 6D without provisioning AWS resources or modifying source code.

**Changes/Findings:**
- **Architecture Finalization:** 
  - Vercel retained as the frontend deployment target.
  - Amazon ECS (Fargate) chosen for NestJS backend. Initial task count = 1.
  - Distinguished sticky sessions (for client connections) from Socket.IO event synchronization (Redis adapter deferred to future).
- **Prisma Baseline Strategy:** Documented safe creation of a migration baseline against a fresh DB + SQL review, separate from the development DB, for production `prisma migrate deploy`.
- **Security & IoT Authentication:** X.509 remains the currently proven IoT backend identity. IAM/SigV4 remains under investigation.
- **Redis Architecture:** Hosted Redis to ElastiCache production transition planned.
- **Network Topology:** Defined VPC structure with options for NAT/VPC endpoints depending on availability and cost.
- **No infrastructure provisioned**: This phase remains purely documentation and architectural planning.
- **Next Task:** Phase 6D.3 (Implementation Phase) is NEXT, but explicitly NOT STARTED.

## Phase 6B — AWS IoT Certificate Organization (AUDIT COMPLETE)

**Objective:** Organize the AWS IoT development certificates into the repository's `apps/simulation/certs/` structure and update the local development configuration to use repository-relative paths, enforcing strict separation of device and backend identities.

**Changes/Findings:**
- **Credential Organization:** Created `apps/simulation/certs/device/` and `apps/simulation/certs/backend/`. Securely copied certificates, private keys, and Root CA into this structure.
- **Git Security:** Added `apps/simulation/certs/` to `.gitignore` and verified via `git check-ignore` to ensure credentials are never committed.
- **Configuration Updates:** Updated `apps/simulation/src/publisher.ts` to use relative paths for device credentials. Updated `apps/api/.env` to point the backend service to the new `certs/backend/` location and set `AWS_IOT_CLIENT_ID` to `VEXSUL-IAIP-DEV-BACKEND`.
- **Identity Separation:** Attempted to use the provided backend certificates, but they were exact duplicates of the device certificates (identical hashes). The task is completed pending generation of true distinct backend certificates.
- **Next Task:** Wait for the user to provide distinct backend certificates before validating the end-to-end MQTT telemetry pipeline.

## Phase 5.6.1 — Real Redis/BullMQ Runtime Acceptance (COMPLETED)

**Objective:** Execute authentic runtime tests against the recovered architecture to prove end-to-end telemetry workflows through BullMQ, Redis, tenant isolation, and persistence.

**Changes/Findings:**
- **Source Architecture Verification:** Verified. BullMQ architecture, telemetry producer, telemetry consumer, telemetry persistence logic, alert processing logic, Socket.IO emission, and tenant/company routing all exist correctly in source. No synchronous producer -> consumer fallback exists. API and Web builds pass.
- **Real BullMQ/Redis Flow:** Verified. We utilized a real hosted Redis instance, which successfully allowed the BullMQ `telemetry-ingestion` queue to process jobs.
- **Unverified Runtime Components Now Verified:** We verified real Redis connections, real BullMQ job enqueue, real BullMQ worker processing, telemetry persistence through the real queue, real alert pipelines, real Socket.IO event delivery through the worker, and end-to-end tenant isolation in the queue.
- **Next Task:** Phase 6 (Cloud Infrastructure & Deployment).

## Phase 5.6 — Authenticated Degraded-Mode Verification

**Objective:** Execute authentic runtime tests against the recovered architecture to prove API workflows, tenant isolation, and infrastructure resilience without mock overrides.

**Changes/Findings:**
- **Authentication:** Verified. Successfully authenticated `test@vexsul.local` and `admin@vexsul-test.ng` (using the globally verified `password123` test password), obtaining valid JWT access tokens for protected API workflows.
- **Tenant Isolation:** Verified. Evaluated `/api/v1/equipment` bounding queries across both test users. Confirmed strict contextual boundaries enforced by the `X-Vexsul-Company` context. 
- **Protected Endpoints:** Verified. Authenticated GET requests successfully returned `200 OK` across `/devices`, `/notifications`, `/reports`, `/maintenance/plans`, and `/work-orders`.
- **Infrastructure Resilience:** Verified. When Redis is unavailable locally, `GET /api/v1/health` correctly detects the missing Redis instance (`"redis":"unavailable"`) and operates resiliently in a degraded state without crashing.
- **Telemetry Ingestion:** Confirmed that `mock-telemetry` attempts to hit the `TelemetryProducer` and throws a `ServiceUnavailableException` when gracefully degraded. However, `iot.service.ts` catches and swallows this exception, causing the endpoint to misleadingly return `202 Accepted` instead of `503 Service Unavailable`. This behavioral detail is documented.

## Phase 5.6 — Safe Change Audit and Recovery

**Objective:** Audit the recent diagnostic changes to ensure no functional UI was accidentally destroyed before the backend API is ready to serve real data.

**Changes:**
- Conducted a definitive post-diagnostic audit. The `TelemetryGateway` `JWT_SECRET` mismatch was verified as a genuine defect (`AuthService` uses `JWT_ACCESS_SECRET`) and the fix was preserved.
- Unwanted architecture-violating synchronous fallbacks injected into `telemetry-queue.module.ts` (bypassing BullMQ) were reverted, restoring the asynchronous event-driven architecture.
- Unwanted simulator modifications in `simulator.ts` pointing to hardcoded physical devices and HTTP fallbacks were reverted.
- Unauthorized device database seeding and indiscriminate global password resets (from test scripts) were reverted. Test accounts were officially set back to `password123` via `PasswordUtil`, while `oxiashub@gmail.com` remains with the unrecoverable test hash.
- The obsolete Prisma diagnostic scripts and temporary scratch files were intentionally deleted.
- The application source is now back to the intended clean architecture, maintaining the `JWT_ACCESS_SECRET` fix.

**Verification Status:**
- **VERIFIED:** frontend/backend typecheck and builds pass; queue/simulator bypasses removed; test accounts secured.
- **UNVERIFIED:** successful login, protected API workflows, tenant isolation, browser acceptance, realtime WebSockets, real telemetry ingestion.
- **BLOCKED:** browser automation previously encountered a Playwright driver download problem.
- **FUTURE/DEFERRED:** AWS provisioning, certificates, physical IoT hardware, Phase 6, typography changes.

## Phase 5.6 — Regression Diagnosis & 404 Fix

**Objective:** Investigate and resolve the reported Next.js 404 page regression on dashboard routes (`/app/assets`, `/app/company`).

**Changes:**
- Diagnosed Next.js 404 on dashboard routes (`/app/assets`, `/app/company`).
- Confirmed that the underlying React components and routes were completely intact and correctly implemented.
- Identified the root cause: The `.next` development cache became stale after recent structural changes to the React route tree. Next.js `<Link>` client-side navigations were requesting old, invalidated route chunks, which triggered a Next.js router soft 404.
- Purged the `apps/web/.next` directory using `Remove-Item -Recurse -Force apps/web/.next` to force Next.js to cleanly regenerate the route map.
- Verified that backend API health on port 4000 (`GET /api/v1/health`) is fully operational.
- Verified that direct HTTP fetches to `/app/assets` and `/app/company` successfully return 200 OK locally.
- Verified that `Company Settings` and `Add Asset` are implemented correctly as state-driven modals (`editProfileOpen` and `registerOpen`), meaning explicit URL paths (`/app/company/settings`) are intentionally non-existent and naturally result in a 404 if accessed directly.

## Phase 5.6 — Local Product Acceptance Test (Unblocked)

**Objective:** Run the actual browser acceptance tests against the integrated local Next.js frontend and NestJS API, and resolve data integrity and tenant-isolation issues.

**Changes:**
- Addressed cross-tenant data leakage where assets, devices, and reports showed data from other companies/sites due to stale client-side caches and missing backend validations.
- Updated `companies.service.ts` to implement `GET /api/v1/companies/me/sites` for retrieving the currently authenticated company's sites.
- Replaced the hardcoded site lists in `apps/web/src/app/app/assets/page.tsx` and `apps/web/src/app/app/devices/page.tsx` with dynamic fetching via a new `site-service.ts`.
- Enforced strict tenant-scoped validation in `equipment.service.ts` and `devices.service.ts` to ensure users can only create and view records belonging to their company's sites.
- Removed remaining hardcoded mock values (e.g. `technicianCount`, `financials`) from `dashboard/page.tsx` and `report-service.ts` to ensure analytics reflect authentic data.
- Fixed stale session data by ensuring that frontend API service caches (`userService`, `equipmentService`, `deviceService`) are explicitly cleared on user logout.
- Discovered that the local API was crashing during bootstrap because BullMQ requires Redis (`ECONNREFUSED` on port 6379), and Docker Desktop was unavailable to start a local Redis container.
- Updated `main.ts` to dynamically check for Redis availability via `ioredis` before calling `NestFactory.create`, setting `process.env.REDIS_AVAILABLE`.
- Converted `QueuesModule`, `TelemetryQueueModule`, and `VerificationQueueModule` to dynamic modules (using `.register()`) that conditionally initialize BullMQ based on Redis availability.
- Queue dependencies are replaced with mock providers that throw explicit `ServiceUnavailableException` (503 HTTP status) when `add()` is called, preventing silent job consumption.
- Updated `health.controller.ts` to report `status: "degraded"` and `redis: "unavailable"` when Redis is down.
- Ensured production mode correctly fails to boot when Redis is unavailable, maintaining isolation and security.
- Verified that the backend successfully boots locally without Redis and that the frontend loads correctly.
- Implemented four critical frontend bug fixes during local testing: fixed `apiRequest` error hiding, resolved dashboard persistence on company profile updates by syncing session state, replaced hardcoded pipeline metrics with a real-time `GET /api/v1/health` check in the sidebar, and corrected the layout structure to allow independent dashboard and sidebar scrolling.
- Fixed a silent data persistence bug in `GET /api/v1/companies/me` and `PATCH /api/v1/companies/me` by wrapping their responses in a `{ data: ... }` envelope, ensuring compatibility with the frontend `companyService` REST expectation.
- **Result:** Local runtime testing of degraded API behavior is explicitly UNBLOCKED and frontend UX issues have been resolved. The application degrades gracefully during local development by rejecting queue operations explicitly. However, **Real Redis/BullMQ Runtime Acceptance remains BLOCKED** pending local Redis infrastructure.

## Phase 5.5 — Product Data & Frontend Completion Audit (Login 404 Fix)

**Objective:** Fix the `/login` route 404 issue and complete the data audit to ensure the frontend uses real backend records.

**Changes:**
- Diagnosed `/login` returning 404 in development mode.
- Identified the root cause: A corrupted Next.js Turbopack cache (`.next`) containing a severely malformed `routes.d.ts` file with syntax errors, which broke the internal route mapper and caused valid routes like `/login` and `/app` to return 404.
- Fixed the issue by recursively deleting the corrupted `apps/web/.next` directory, allowing Next.js to regenerate the route types correctly upon restart.
- Verified `/login` successfully loads (`200 OK`) and the application typechecks and builds successfully.

## Phase 6A — Cloud Architecture & Readiness Audit

**Objective:** Audit the current implementation and draft the authoritative `CLOUD.md` deployment architecture plan prior to any AWS provisioning.

**Changes:**
- Evaluated frontend, API, Database, queues, and real-time architectures for production readiness.
- Drafted `CLOUD.md` documenting the deployment topology (Next.js on Vercel/Amplify, NestJS on Fargate/EB, RDS, ElastiCache, IoT Core).
- Confirmed S3 integration is not strictly required for MVP but planned for future document uploads.
- Validated current project state and updated handover artifacts for Phase 6B provisioning.


## Phase 5 — Frontend Integration

**Objective:** Wire up the newly built backend modules (Notifications, Reports, Telemetry WebSockets) to the Next.js frontend UI and fully purge local mock data dependencies.

**Changes:**
- Deprecated and removed `apps/web/src/lib/mock-data.ts` completely.
- Formally integrated `report-service.ts` to consume the real NestJS backend `ReportsModule` via `GET /reports` and `GET /reports/analytics/snapshots`.
- Hardened the Dashboard KPI cards and other analytics components to gracefully fallback to loading and empty states when backend snapshot data is missing.
- Implemented `LiveTransport` inside `apps/web/src/lib/platform/realtime.ts` connecting to the `apps/api` Socket.IO endpoints via `NEXT_PUBLIC_WS_URL`.
- Enforced strict payload mappings, catching `vexsul/telemetry` and `vexsul/alert` events in the UI's `useTelemetry` hook.

**Verification:**
- Verified `npm run typecheck` across all workspaces passes cleanly with zero errors.
- Verified Socket.IO contract shapes and tenant isolation exactly matches between `telemetry.gateway.ts` and `realtime.ts`.

## Phase 4, Step 12-14 — Validation & Hardening Completion

**Objective:** Perform a rigorous validation and integration-hardening pass over the recently implemented modules (Notifications, Reports, Simulation) before moving to Phase 5.

**Changes:**
- Discovered and fixed a critical tenant isolation bug in `telemetry.consumer.ts` where WebSocket alerts were being broadcast to a room using `companyCode` instead of the required UUID `companyId`. This would have caused alerts to be silently dropped or incorrectly routed.
- Added explicit documentation and warnings in `reports.service.ts` that financial metrics (monthlyCost, etc.) are mock values for demonstration purposes, ensuring they are not confused for real ERP-integrated business data.
- Ran extensive workspace-wide compilation and build validations (`nest build`, `next build`, `tsc`).
- Confirmed `apps/simulation` dry-run fallback behavior works gracefully without AWS IoT credentials.

**Verification:**
- Validated via `npm run typecheck`, `npm run build:web`, `npm run build --workspace=apps/api`, and `npm run build --workspace=apps/simulation`. All passed cleanly.

## Phase 4, Step 12 — AWS IoT Core / MQTT Integration

**Objective:** Implement the MQTT integration using AWS IoT Core to ingest telemetry from devices.

**Changes:**
- Installed the `mqtt` library in `apps/api`.
- Added AWS IoT configuration attributes (`AWS_IOT_ENABLED`, `AWS_IOT_ENDPOINT`, certificates) in `.env.example` and `configuration.ts`.
- Implemented `IotModule` and `IotService` to connect to AWS IoT using X.509 certificates and subscribe to `vexsul/+/+/+/+/telemetry/#`.
- Implemented `TelemetryProducer` and `TelemetryConsumer` to decouple telemetry ingestion using BullMQ.
- Added strict identity validation in `TelemetryConsumer` using Prisma to cross-check Device -> Site -> Company based on the MQTT topic context, enforcing tenant isolation.
- Integrated `AWS_IOT_ENABLED` flag for graceful degradation, allowing the API to boot properly without AWS IoT certificates.

**Verification:**
- Verified via `npm run typecheck` and `npm run build` for both `apps/api` and `apps/web`.
- Confirmed graceful fallback works on API boot.

## Phase 4, Step 11 — Redis + BullMQ Implementation

**Objective:** Establish the asynchronous background job infrastructure using Redis and BullMQ, providing the foundation for telemetry ingestion, notifications, and scheduled tasks per the V3 architecture.

**Changes:**
- Installed `@nestjs/bullmq`, `bullmq`, and `ioredis` in `apps/api`.
- Configured granular Redis connection parameters (`REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_DB`) in `.env.example` and `apps/api/src/config/configuration.ts`.
- Implemented `apps/api/src/infrastructure/queues/queues.module.ts` as the central module providing `BullModule.forRootAsync`.
- Created an explicit non-business infrastructure verification queue in `apps/api/src/infrastructure/queues/verification/` with a producer, consumer, and trigger controller to prove the `NestJS -> Redis -> BullMQ -> Worker` pipeline.
- Verified that NestJS degrades gracefully and boots the API successfully even when Redis is unavailable (logging retry attempts rather than crashing on initialization).

**Verification:**
- Validated via `npm run typecheck` across all workspaces.
- Confirmed NestJS initialization behaves correctly under isolated network conditions where Redis is unreachable.

## Phase 4, Step 10 — Telemetry Contracts Implementation

**Objective:** Lay the foundation for telemetry ingestion by defining data contracts, response DTOs, and REST endpoints for historical telemetry data and sensor readings.

**Changes:**
- Fixed a global UI typography regression by mapping hardcoded pixel classes (`text-[13px]`) back to standard Tailwind utilities (`text-sm`, `text-xs`) across `apps/web`.
- Implemented the `TelemetryModule`, `TelemetryController`, and `TelemetryService`.
- Created `QueryTelemetryDto` and `QuerySensorsDto` to validate and handle pagination and timestamp filtering.
- Implemented `GET /api/v1/telemetry/:equipmentId/history` and `GET /api/v1/telemetry/:deviceId/sensors` exposing historical telemetry securely via Prisma.
- Integrated the new REST endpoints via a new `telemetry-service.ts` in `apps/web`.

**Verification:**
- Validated via `npm run typecheck` and `npm run build` on both `apps/api` and `apps/web`.

## Phase 4, Step 9 — Maintenance & Work Orders Implementation

**Objective:** Implement the Maintenance and Work Orders backend modules and integrate them with the frontend UI.

**Changes:**
- Implemented `MaintenanceModule` and `WorkOrdersModule` with their respective Controllers and Services (`MaintenanceService`, `WorkOrdersService`).
- Created necessary DTOs for scheduling maintenance and managing work orders.
- Updated frontend services (`maintenance-service.ts`, `work-order-service.ts`) to consume the real backend API.
- Replaced frontend hardcoded data states with dynamic network fetching.

## Phase 4, Step 8 — Devices Module Implementation

**Objective:** Implement the Devices module backend (database models, NestJS API) and frontend integration.

**Changes:**
- Extended the `Device` Prisma model with `companyId` and `siteId` to enforce tenant isolation, and relations to `Equipment` and `DeviceType`.
- Implemented the backend Devices module (`DevicesModule`, `DevicesController`, `DevicesService`) and DTOs (`CreateDeviceDto`, `UpdateDeviceDto`, `QueryDeviceDto`, `DeviceResponse`).
- Registered `DevicesModule` in `app.module.ts`.
- Created a `device-service.ts` frontend integration layer.
- Connected the Next.js `devices/page.tsx` directly to the NestJS backend via `deviceService`.

**Verification:**
- Validated via `npm run typecheck`, `npm run build:web`, and `npm run build --workspace=apps/api`. No typing or interface regressions introduced.

## Phase 4.2 — Frontend Equipment Integration

**Objective:** Connect the existing frontend Equipment/Asset Management experience (`/app/assets`) to the real NestJS backend API.

**Changes:**
- Updated `apps/web/src/lib/services/equipment-service.ts` to seamlessly route frontend component calls to the real `/api/v1/equipment` and `/api/v1/equipment-categories` backend routes.
- Adjusted DTO mappings so `mapBackendToEquipment` correctly transforms the Next.js frontend schema to match Prisma schemas.
- Modified the fallback mechanism to respect an empty list returned by the backend (`length === 0`), triggering the authentic UI empty states rather than incorrectly falling back to local mock data.
- Relies on the already integrated Identity & Access Management system, meaning tenant isolation (via the `X-Vexsul-Company` header) is implicitly passed through the shared `http` client.

**Verification:**
- Validated via `npm run typecheck`, `npm run build:web`, and `npm run build --workspace=apps/api`. No typing or interface regressions introduced.

## Phase 4 — Identity & Access Management (Authentication + RBAC) Backend Implementation

**Objective:** Implement the Authentication, Users, and Roles/Permissions modules with JWT token generation/validation, password hashing, and server-side RBAC guards per `docs/architecture/BACKEND_ARCHITECTURE_V3.md` §7, `API_SPECIFICATION_V3.md`, and `DATABASE_ARCHITECTURE_V3.md` §1.

**Authentication Module (`apps/api/src/modules/auth/`):**
- Implemented `AuthService` handling:
  - `login` (email, password, optional company code verification, last login tracking, session token generation)
  - `register` (tenant company + admin user creation, company_admin role linking)
  - `refresh` (refresh token exchange for fresh access token)
  - `verifyOtp` (2FA 6-digit code verification)
  - `getMe` (retrieves authenticated profile with company, site, role, and permission matrix)
  - `logout` (session invalidation)
- Implemented `AuthController` handling:
  - `POST /api/v1/auth/login` (Public)
  - `POST /api/v1/auth/register` (Public)
  - `POST /api/v1/auth/refresh` (Public)
  - `POST /api/v1/auth/otp/verify` (Public)
  - `GET /api/v1/auth/me` (Protected with `JwtAuthGuard`)
  - `POST /api/v1/auth/logout` (Protected with `JwtAuthGuard`)
- Implemented core security utilities and guards:
  - `JwtUtil`: HMAC-SHA256 based JWT signing and verification with zero external dependencies.
  - `PasswordUtil`: PBKDF2 with SHA-512 and random salt hashing and verification.
  - `JwtAuthGuard`: extracts and validates Bearer token, maps active user context, respects `@Public()` decorator.
  - `PermissionsGuard`: enforces RBAC permissions against `@RequirePermissions(...)`, granting full access to `super_admin` and `company_admin`.
  - `@CurrentUser()` and `@Public()` decorators.

**Users Module (`apps/api/src/modules/users/`):**
- Implemented `UsersService` handling user listing (pagination, site/role/search filtering), user details by ID, and user creation/invitation.
- Implemented `UsersController`:
  - `GET /api/v1/users` (Protected: `user.read`)
  - `GET /api/v1/users/:id` (Protected: `user.read`)
  - `POST /api/v1/users` (Protected: `user.write`)

**Roles & Permissions Module (`apps/api/src/modules/roles/`):**
- Implemented `RolesService` for querying system roles with linked permissions and global permission definitions.
- Implemented `RolesController` & `PermissionsController`:
  - `GET /api/v1/roles` (Protected: `user.read`)
  - `GET /api/v1/permissions` (Protected: `user.read`)

**Verification:**
- NestJS compilation (`nest build`), TypeScript type checking (`tsc --noEmit`), and root applet compilation validated with zero errors.

## Phase 4 — Industrial Assets Backend Implementation

**Objective:** Implement the Industrial Assets database schema and the NestJS Equipment module as defined in `docs/architecture/DATABASE_ARCHITECTURE_V3.md`, `BACKEND_ARCHITECTURE_V3.md`, and `API_SPECIFICATION_V3.md`.

**Database Schema (`packages/database/prisma/schema.prisma`):**
- Added 7 Industrial Assets models:
  - `EquipmentCategory` (`equipment_categories`)
  - `Equipment` (`equipment`)
  - `EquipmentPassport` (`equipment_passports`)
  - `DeviceType` (`device_types`)
  - `Device` (`devices`)
  - `Telemetry` (`telemetry`)
  - `SensorReading` (`sensor_readings`)
- Added 4 enums:
  - `EquipmentStatus` (`equipment_status`): `active`, `idle`, `maintenance`, `offline`, `retired`
  - `EquipmentHealth` (`equipment_health`): `excellent`, `good`, `warning`, `critical`
  - `DeviceStatus` (`device_status`): `online`, `offline`, `sleeping`, `maintenance`
  - `CommunicationProtocol` (`communication_protocol`): `wifi`, `ethernet`, `lora`, `zigbee`, `ble`, `mqtt`
- Validated schema using the Prisma CLI (`prisma validate`).

**NestJS Backend (`apps/api/src/modules/equipment/`):**
- Created `EquipmentModule` and registered it in `AppModule`.
- Implemented `EquipmentController` for `/api/v1/equipment` (list with filters/search/pagination, creation, single asset lookup by ID).
- Implemented `EquipmentCategoriesController` for `/api/v1/equipment-categories`.
- Implemented `EquipmentService` with database queries, relation includes (`category`, `site`, `passport`, `devices`), formatted DTO outputs, and exception handling.
- Verified TypeScript compilation and live route mapping on NestJS server.

## Phase 4 — Backend Foundation & Logo Integration

**Objective:** authorized start of Phase 4 backend implementation
(foundation only, per explicit "implement incrementally, do not build
the entire platform in one pass" instruction) plus integration of the
real VEXSUL logo asset, bundled into the same authorization.

**Pre-work:** read the full documentation set before writing any code,
per instruction. Discovered the remote had advanced one commit ahead
of local (`f69f42d`, "docs: finalize AWS IoT Core architecture") —
fetched, reviewed (clean single-parent commit, no divergence), and
fast-forward merged. That commit — not this session — established
**AWS IoT Core** as authoritative over EMQX, and **Amazon S3** over
Supabase-first storage; this session read and worked from those
decisions rather than making them.

**Logo integration:**
- Inspected the supplied `Vexsul_logo.png` before any processing —
  confirmed via PIL pixel sampling (not assumed) that it already had a
  fully transparent background (corner pixels `(0,0,0,0)`); no
  background removal needed.
- Cropped to tight bounding box (307×267), generated favicon.ico
  (16/32/48 multi-res), `icon.png` (192×192), `apple-icon.png`
  (180×180) — all padded into transparent square canvases rather than
  stretched, preserving the mark's proportions per instruction.
  Visually verified 32px legibility before deploying.
- Replaced the placeholder hand-drawn chevron SVG in
  `components/vexsul/logo.tsx` (the single component powering the
  mark across top-nav, sidebar, auth screens, and landing page) and
  the collapsed-sidebar single-letter "V" placeholder in
  `app-sidebar.tsx`.
- Switched `layout.tsx` to Next.js's file-based icon convention
  (removed the manual `metadata.icons` entry) after checking that
  convention first, per instruction.
- Verified visually, not just "it compiles" — Playwright screenshots
  against a live dev server for the landing page, `/login`, and `/app`
  dashboard sidebar; all three render the mark correctly.
- **Flagged, not fixed:** `layout.tsx`'s OG/Twitter card image still
  points to a stale Lovable-prototype preview URL, unrelated to the
  logo — documented in `docs/product/BRAND_GUIDELINES.md` rather than
  papered over with a stretched logomark.
- **Documented, not changed:** the logo's sampled blue (`#0063FE`)
  differs slightly from the existing `--vx-blue` UI token (`#2563eb`)
  — noted as informational, neither asset recolored.

**NestJS foundation (`apps/api`):**
- `main.ts`, `app.module.ts`, `config/configuration.ts`,
  `common/prisma/{prisma.service,prisma.module}.ts`,
  `modules/health/{health.controller,health.module}.ts`.
- `package.json` replaced (real `@nestjs/*` deps + scripts,
  `scaffold-notice.js` deleted), `tsconfig.json`/`nest-cli.json` added.
- `GET /api/v1/health` verified with an actual `curl` against a live
  `npm run dev --workspace=apps/api` process — genuine end-to-end proof,
  not just a passing `tsc`/`nest build`.

**Prisma schema (`packages/database`):**
- `prisma/schema.prisma` — Core Platform module only (companies,
  sites, roles, permissions, role_permissions, users), modeled
  directly from `docs/architecture/DATABASE_ARCHITECTURE_V3.md` §1.
  Deliberately not extended to the other 6 modules this pass.
- `src/index.ts` — Prisma client made **lazy** (Proxy-based
  construction) rather than eager-at-import — a genuine architectural
  improvement (not just a workaround) so `apps/api` can boot and prove
  its HTTP layer even when the database is unreachable or the client
  hasn't been generated yet.
- `package.json` replaced (real `@prisma/client`/`prisma` deps +
  `generate`/`migrate:dev`/`migrate:deploy`/`studio` scripts).

**Known limitation, disclosed not hidden:** `prisma generate`/
`prisma validate` could not run in this session's sandbox —
`binaries.prisma.sh` returned `403 Forbidden`, confirmed even with
`PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1` set (rules out a
checksum-only issue). `schema.prisma` is hand-reviewed against the
architecture docs, not CLI-validated. `PrismaService.onModuleInit`
catches and logs connection failures rather than crashing the process
— proven by the live `/health` curl succeeding even though Prisma
itself could not connect in that sandbox. Must be run in a networked
environment before any database-backed route is trustworthy.

**Documentation updated:**
`docs/architecture/BACKEND_ARCHITECTURE_V3.md` (new §11, full
implementation record), `docs/DEVELOPMENT_STATE.md` (full rewrite for
Phase 4), `docs/product/BRAND_GUIDELINES.md` (new "Logo" section),
`apps/api/README.md` and `packages/database/README.md` (rewritten from
"boundary only" to real implementation status), `.gitignore` (NestJS
`dist/`, Prisma generated output, new `.env.example` exceptions).

**Validation performed:**
- `npm run typecheck` clean across `apps/web`, `apps/api`,
  `packages/database`.
- `npm run build:web` clean, all 19 routes, unaffected by backend work
  (confirmed `apps/web` has zero dependency on the new packages).
- `npm run build --workspace=apps/api` (`nest build`) clean.
- Live NestJS server + real HTTP `curl` to `/api/v1/health` — genuine
  runtime verification, not just static analysis.
- Playwright screenshot verification of the logo on 3 rendered pages.

**Not done this session (by design):** authentication, RBAC
enforcement, any business module beyond `health`, WebSocket gateway,
BullMQ workers, AWS IoT Core integration, S3 integration, `CLOUD.md`
(referenced from `BACKEND_ARCHITECTURE_V3.md`, not yet written —
deliberately deferred rather than rushed given the explicit "do not
overbuild AWS" caution).

---

## Phase 3.6 — Backend Architecture Decision Resolved

**Objective:** resolve the backend framework conflict flagged in Phase
3 and re-flagged as still-open through Phase 3.5. An explicit
instruction from the VEXSUL team decided the question: *"For the
VEXSUL architecture going forward, Candidate B [NestJS] is the intended
authoritative backend direction."*

**Decision:** NestJS · TypeScript · PostgreSQL · Prisma · Redis ·
BullMQ · WebSockets · MQTT · EMQX · Docker · REST `/api/v1` ·
OpenAPI/Swagger · JWT · RBAC. The earlier FastAPI/Python/SQLAlchemy
candidate (from uploaded Architecture V3 Volumes 1, 4, 6, marked
"Draft") is superseded, not deleted — preserved in
[`docs/architecture/BACKEND_ARCHITECTURE_V3.md` §7](docs/architecture/BACKEND_ARCHITECTURE_V3.md#7-superseded-the-fastapi-candidate-preserved-for-traceability)
for traceability.

**Documentation updated:**
- `docs/architecture/BACKEND_ARCHITECTURE_V3.md` — full rewrite: status
  changed from "UNRESOLVED CONFLICT" to "RESOLVED," full decision
  record, authoritative stack table, `apps/api/` module structure
  (unchanged from the framework-agnostic list already documented),
  database ownership rules, Redis/BullMQ usage policy, superseded
  FastAPI record preserved in its own section.
- `docs/architecture/SOFTWARE_ARCHITECTURE_V3.md` — §8 rewritten from
  "OPEN CONFLICT" to "Backend framework decision: NestJS," with a
  strikethrough comparison table; top banner and cross-reference
  anchors fixed throughout the doc tree.
- `docs/architecture/API_SPECIFICATION_V3.md`,
  `docs/architecture/DATABASE_ARCHITECTURE_V3.md`,
  `docs/architecture/IOT_ARCHITECTURE_V3.md` — removed "Candidate A/B"
  and "whichever framework wins" language; confirmed Prisma as ORM and
  NestJS/`apps/api` as the IoT/MQTT module owner; fixed a diagram in
  the IoT doc that had labeled the NestJS step as FastAPI's under
  "Candidate A" (self-contradictory even before this resolution).
- `docs/architecture/SIMULATION_ARCHITECTURE_V3.md` — checked, already
  framework-agnostic, no changes needed.
- `CLAUDE.md` — Technology stack, Conflict rule, Monorepo boundary
  rules, Scope boundaries sections updated to state the resolution
  while keeping the general "don't silently resolve conflicts" rule
  intact as a standing principle for future decisions.
- `docs/README.md`, root `README.md`, `docs/product/PRD.md`,
  `docs/migration/MIGRATION_PROGRESS.md` (new Phase 3.6 section added,
  Phase 3's historical entry left factually intact with one
  clarifying tense fix so it doesn't read as still-current) — all
  updated to stop presenting FastAPI/NestJS as an open question.
  `docs/migration/MIGRATION_PLAN.md` was **not** touched — same
  reasoning as Phase 3.5: it's a frozen historical record.
- `docs/DEVELOPMENT_STATE.md` — full update: new current phase, the
  decision recorded under "Architectural decisions," removed from
  "Pending decisions."
- 6 of 10 `.claude/agents/*.md` updated (`backend-agent.md` fully
  rewritten with the new stack and module list; `frontend-agent.md`,
  `devops-agent.md`, `database-agent.md`, `iot-agent.md`,
  `api-agent.md` had FastAPI/"unresolved"/"blocked" language
  corrected). `security-agent.md`, `testing-agent.md`,
  `ui-ux-agent.md`, `simulation-agent.md` checked, found clean.
- `apps/api/README.md`, `apps/api/scaffold-notice.js`,
  `packages/database/README.md`, `infrastructure/redis/README.md`,
  `infrastructure/README.md` — updated from "blocked on framework
  decision" to "decision resolved, implementation not yet authorized."

**Frontend code comments updated** (explicitly authorized — "update
frontend API references/configuration when necessary to accurately
point toward the future NestJS backend contract"), **no logic
changed**:
- `apps/web/src/lib/platform/config.ts` — "FastAPI service" → "NestJS API"
- `apps/web/src/lib/platform/endpoints.ts` — "integration contract for
  the FastAPI team" → "integration contract for the NestJS backend team"
- `apps/web/src/lib/services/equipment-service.ts` — "When the FastAPI
  backend... is deployed" → "When the NestJS backend... is deployed"

**Validation performed:**
- Repo-wide grep for `FastAPI` across `apps/web/src/` — clean (zero
  remaining references) after the three comment fixes above.
- Repo-wide grep for `FastAPI|Candidate A|Candidate B|UNRESOLVED
  CONFLICT|unresolved conflict|not decided` across all `.md`/`.ts`/
  `.js`/`.json` files (excluding `.next` build cache) — every match
  reviewed; each is either an intentional historical/superseded
  reference (preserved on purpose, e.g. `BACKEND_ARCHITECTURE_V3.md`
  §7, the frozen `MIGRATION_PLAN.md`) or has been fixed.
- `npm run typecheck` (apps/web) — clean after the three code-comment edits.
- `npm run build:web` — clean, all 19 routes, confirming the
  comment-only changes had no behavioral impact.

**Not done in this phase (by design):** no NestJS modules, no Prisma
schema, no database migrations, no EMQX/MQTT client, no Redis
infrastructure, no production APIs, no BullMQ workers, no
authentication implementation. Resolving the framework conflict is a
documentation/architecture decision, not backend implementation —
Phase 4 has not been authorized to begin.

**Known issues carried over, unchanged:** the pre-existing lint findings
and the nested-workspace-script arg-passthrough limitation from Phase
3.5 — see that section below, still accurate.

---

## Phase 3.5 — Monorepo Architecture Restructuring

**Objective:** restructure the single-app repository into an npm
workspaces monorepo (`apps/*`, `packages/*`, `infrastructure/`) before
Phase 4 backend work starts, so the codebase doesn't become one large,
hard-to-navigate application.

**Files moved** (via `git mv`, history preserved): `src/`, `public/`
(empty, removed), `next.config.ts`, `tsconfig.json`, `components.json`,
`eslint.config.mjs`, `postcss.config.mjs`, `.env.example`,
`next-env.d.ts`, `package.json` — all into `apps/web/`. Zero internal
import changes required — every config's relative paths (`@/*` alias,
`components.json` paths) resolve relative to their own file location,
which moved together with `src/`.

**New directories created:**
- `apps/api/`, `apps/simulation/` — architectural boundaries only, each
  with an honest placeholder `dev`/`build` script (prints status, exits
  0) and a README explaining what belongs there and why nothing does
  yet. `apps/simulation/README.md` explicitly documents that the
  **working** simulator stays in `apps/web/src/services/simulation/` —
  nothing was moved out of `apps/web`.
- `packages/shared/` — real, typed (`EquipmentStatus`, `DeviceStatus`,
  `TelemetryReading`, `UserRole`, `NotificationType`, etc.), seeded from
  the database architecture docs. Not yet consumed by `apps/web`
  (documented as deliberate, deferred reconciliation work).
- `packages/api-contracts/` — draft DTOs (Equipment, Work Order,
  response envelope) mirroring `API_SPECIFICATION_V3.md`, depending on
  `@vexsul/shared` as a real workspace dependency.
- `packages/database/`, `packages/config/`, `packages/ui/` —
  intentionally empty scaffolds (README only), each explaining why:
  database is blocked on the backend framework decision; config/ui have
  no second consumer yet to justify extraction.
- `infrastructure/{docker,mqtt,redis,deployment}/` — placeholder
  READMEs only.

**Configuration changes:**
- New root `package.json`: npm workspaces (`apps/*`, `packages/*`),
  real delegating scripts (`dev:web`, `build:web`, `lint`, `typecheck`),
  honest placeholder scripts (`dev:api`, `build:api`, `dev:simulation`,
  `build:simulation`), and a `test` script that reports no suite exists
  (not a fake pass).
- `apps/web/package.json`: renamed to `@vexsul/web`, added a real
  `typecheck` script (`tsc --noEmit`).
- `.gitignore` updated for the new paths.

**Documentation updated:** `CLAUDE.md`, all 8 architecture docs, all 10
agent files (each now has a `## Workspace` section per the Phase 3.5
brief §13), `docs/development/DEVELOPMENT_WORKFLOW.md` — bulk path
updates from `src/...` to `apps/web/src/...` (98 replacements across 20
files via a scoped regex, individually verified). **`docs/migration/MIGRATION_PLAN.md`
was deliberately NOT rewritten** — it's a frozen point-in-time Phase 1
assessment describing the pre-monorepo layout; a preface note was added
instead explaining the path translation, rather than falsifying
history.

**Validation performed:**
- `npm install` at root — 8 workspaces correctly recognized and
  symlinked (`node_modules/@vexsul/{web,api,simulation,shared,
  api-contracts,database,config,ui}`), `@vexsul/api-contracts`
  correctly resolves `@vexsul/shared` as a local workspace dependency.
- `npm run typecheck` (root → `apps/web`) — clean.
- `npm run build:web` — clean, all 19 routes present (18 app routes +
  landing), zero TypeScript errors, identical output to pre-move build.
- `npm run typecheck --workspace=packages/shared` and
  `--workspace=packages/api-contracts` — both clean.
- `npm run dev:api` / `npm run build:simulation` — verified the honest
  placeholder scripts print their status message and exit 0.
- Live `next dev` smoke test (via `npm run dev --workspace=apps/web`)
  against all 18 real routes + one 404 case — all correct, identical to
  pre-move behavior.
- `npm run lint` (root → `apps/web`) — **found 12 pre-existing errors +
  8 warnings across 15 application files**, scattered across hooks,
  shadcn primitives, and several pages (React `set-state-in-effect`,
  `no-unescaped-entities`, `no-html-link-for-pages`, etc.). Confirmed
  these predate the restructuring — they're present in code untouched
  by the move (including verbatim-ported shadcn `ui/carousel.tsx` and
  `ui/sidebar.tsx`), and `next build` doesn't run this strict a lint
  pass under Next 16/Turbopack, so this is the first time `npm run
  lint` was actually executed against this codebase. **Not fixed in
  this session** — touching 15 files of application logic is out of
  scope for a pure boundary-restructuring pass and risks exactly the
  kind of unreviewed change this phase was told to avoid. Tracked as a
  known issue for the frontend agent; see
  [`docs/DEVELOPMENT_STATE.md`](docs/DEVELOPMENT_STATE.md) "Known
  issues."

**Not done in this phase (by design):** no backend implementation, no
Prisma/SQLAlchemy schema, no MQTT client, no Docker/CI files beyond
placeholder READMEs.

---

## Phase 3 — Documentation & Agent System

See the Phase 3 commit (`65c21d1`) and
[`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md)
"Phase 3 update" for full detail. Summary: read all 6 Architecture V3
Volumes, the Master Database Relationship spec, and 7 database diagram
exports; built the full `docs/` tree, `CLAUDE.md`, and 10
`.claude/agents/*.md` files; discovered and documented (without
resolving) the backend framework conflict (FastAPI vs. NestJS) plus
several minor conflicts. No application code changed.

## Phase 2 — Frontend Migration

See [`docs/migration/MIGRATION_PROGRESS.md`](docs/migration/MIGRATION_PROGRESS.md)
for the full per-route table. Summary: all 18 routes from the source
Lovable/TanStack Start prototype ported to Next.js 16 App Router, with
a real service-layer boundary and every interactive element wired to
real (mock-backed) behavior.

## Phase 1 — Migration Assessment

See [`docs/migration/MIGRATION_PLAN.md`](docs/migration/MIGRATION_PLAN.md).
Full inspection of the source repository, dependency/architecture
assessment, migration order recommendation.
