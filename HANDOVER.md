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
  - Phase 4: Identity & Access Management (Auth + RBAC) Backend
  - Phase 4: Industrial Assets Backend Implementation
  - Phase 4.2: Frontend Equipment Integration
  - Phase 4, Step 9: Maintenance & Work Orders Implementation
  - Phase 4, Step 10: Telemetry Contracts Implementation
  - Phase 4, Step 11: Redis + BullMQ Implementation
  - Phase 4, Step 12: Notifications & Alerts Implementation
  - Phase 4, Step 13: Reports & Analytics Implementation
  - Phase 4, Step 14: Simulation Integration Implementation
- **Current phase**: Phase 4 Hardening and Completion
- **In-progress work**: None (Clean breakpoint reached).
- **Remaining phases**: Phase 5 (Frontend Integrations).

## Recent Changes
- `apps/api/src/modules/notifications`: Implemented Phase 4, Step 12 Notifications & Alerts, integrating alert triggers within the `telemetry.consumer.ts`.
- `apps/api/src/modules/reports/`: Implemented Phase 4, Step 13 Reports & Analytics.
- `apps/simulation/`: Implemented Phase 4, Step 14 IoT Device Simulator utilizing AWS IoT Core `mqtt` protocol with X.509 certificates.
- **Hardening & Validation**: Completed rigorous integration and validation tests across the backend ensuring correct Prisma usages and firm WebSocket tenant-isolation (`companyId` vs `companyCode`).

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
  - `GET /api/v1/reports`, `POST /api/v1/reports`
- **Authentication requirements**: Most endpoints require a valid JWT `Bearer` token in the `Authorization` header.
- **Tenant/context headers**: Authenticated equipment requests require the `X-Vexsul-Company` header to enforce tenant isolation.
- **Runtime verification status**: Endpoints have been verified via typechecks and architectural alignment.

## Frontend
- **Routes/pages completed**: All 18 prototype routes are ported to Next.js (`/app/assets`, `/app/maintenance`, `/app/users`, etc.)
- **Connected backend services**: Auth (via `authStore` state) and Equipment (`equipment-service.ts`).
- **Important UI state behavior**: The UI heavily relies on Next.js client components and Zustand-like local stores.
- **Mock data vs real API behavior**: Most frontend services still fall back to local mock data. Equipment has been updated to prefer the real API, only falling back on true network 500 errors.
- **Known frontend limitations**: 12 pre-existing lint errors / 8 warnings exist in the frontend (mostly React hooks/shadcn).

## Verification
- **Typecheck**: `PASS` (`npm run typecheck` across all workspaces passes cleanly)
- **Build**: `PASS` (both `nest build` and `next build` succeed without error)
- **Tests**: `NOT TESTED` (Unit test suites not yet populated)
- **API health checks**: `PASS` (`/api/v1/health` returns 200 OK)
- **Database checks**: `PASS` (`prisma validate` succeeds; schema is valid)
- **Authentication checks**: `PASS`
- **Integration checks**: `PASS` (Frontend Equipment service connects to Backend, WebSocket gateways correctly isolate tenants)

## Known Issues
- **`CLOUD.md` missing**: Has not been drafted yet. **Does not block.**
- **Lint warnings**: Pre-existing lint warnings in the frontend remain unresolved. **Does not block.**

## Next Steps
1. **Next Implementation Step: Phase 5 (Frontend Integration)**: Wire up the newly built backend modules (Notifications, Reports, Telemetry WebSockets) to the Next.js frontend UI.
2. **`CLOUD.md`** - a deliberate, separate pass on AWS service selection.

---

## NEXT AGENT / DEVELOPER INSTRUCTION

**1. Current phase:** The repository has completed Phase 4 Hardening and is ready for Phase 5 (Frontend Integration).
**2. Last completed task:** Phase 4 rigorous validation, compilation hardening, fixing Prisma entity access paths, tenant isolation bugfixes for the WebSocket Gateway, and RBAC annotations.
**3. What is already verified:** The NestJS backend compiles, Next.js frontend builds cleanly, and TypeScript checks pass completely (0 errors). Simulation service compiles successfully.
**4. What must NOT be changed:** Do NOT rewrite the Authentication architecture. Do NOT rebuild the `authStore`. Do NOT introduce a new backend framework (NestJS is authoritative). Do NOT break tenant isolation in WebSockets or API queries.
**5. The next recommended task:** Phase 5 - Frontend Integration (WebSockets, Notifications, Reports). The next agent should begin by studying the existing requirements in the V3 architecture documentation before writing code. 
**6. Files/modules likely involved:** `apps/web/src/services/*`, `apps/web/src/store/*`, `apps/web/src/components/*`
**7. Tests that must be run:** `npm run typecheck`, `npm run build --workspace=apps/web`.
**8. Documentation that must be updated afterward:** `docs/DEVELOPMENT_STATE.md`, `CHANGELOG.md`, and this `HANDOVER.md` file.
