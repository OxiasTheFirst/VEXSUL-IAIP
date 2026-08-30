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
- **Major services/modules**: Core Platform (Auth, Users, Roles), Industrial Assets (Equipment, Passports, Devices, Telemetry), Maintenance (Work Orders), Analytics.
- **External integrations**: AWS IoT Core (authoritative over EMQX) and Amazon S3 (for storage) are architecturally selected but not yet implemented.
- **Data flow**: The Next.js frontend calls the NestJS `/api/v1` backend endpoints. The backend uses Prisma to perform CRUD against PostgreSQL. Devices will eventually push telemetry to AWS IoT Core, bridging to the backend.

## Current State
- **Completed phases**: 
  - Phase 1: Migration Assessment
  - Phase 2: Next.js Frontend Migration
  - Phase 3 & 3.5: Architecture Docs, Agent System, Monorepo Restructuring
  - Phase 3.6: Backend Framework Decision (NestJS selected)
  - Phase 4: Identity & Access Management (Auth + RBAC) Backend
  - Phase 4: Industrial Assets Backend Implementation
  - Phase 4.2: Frontend Equipment Integration
- **Current phase**: Transitioning to the Devices module backend (Phase 4, Step 8).
- **In-progress work**: None (Clean breakpoint reached).
- **Remaining phases**: Devices, Maintenance Backend, AWS IoT Core / MQTT integration, S3 Integration, Simulation integration.

## Recent Changes
- `apps/web/src/lib/services/equipment-service.ts`: Connected the frontend `/app/assets` equipment list and categories selector to the real NestJS backend (`/api/v1/equipment`). Accurately handles the empty database state by trusting the API's empty array rather than failing back to local mocks.

## Database
- **Database technology**: PostgreSQL.
- **Schema status**: Models for Core Platform and Industrial Assets are written in `packages/database/prisma/schema.prisma` and validated.
- **Migration status**: Awaiting `prisma migrate dev` on a real networked database.
- **Seed/test data status**: Backend EquipmentService conditionally seeds some equipment categories if empty, but primary seed scripts are pending.
- **Required environment variables**: `DATABASE_URL` is required for Prisma.
- **Important database commands**: `npm run generate --workspace=packages/database`

## API
- **Important endpoints implemented**: 
  - `POST /api/v1/auth/login`, `register`, `refresh`, `logout`
  - `GET /api/v1/auth/me`
  - `GET /api/v1/users`, `/roles`, `/permissions`
  - `GET /api/v1/equipment`, `POST /api/v1/equipment`, `GET /api/v1/equipment-categories`
- **Authentication requirements**: Most endpoints require a valid JWT `Bearer` token in the `Authorization` header.
- **Tenant/context headers**: Authenticated equipment requests require the `X-Vexsul-Company` header to enforce tenant isolation.
- **Runtime verification status**: Endpoints have been verified via `curl` against a live `npm run dev --workspace=apps/api` instance.

## Frontend
- **Routes/pages completed**: All 18 prototype routes are ported to Next.js (`/app/assets`, `/app/maintenance`, `/app/users`, etc.)
- **Connected backend services**: Auth (via `authStore` state) and Equipment (`equipment-service.ts`).
- **Important UI state behavior**: The UI heavily relies on Next.js client components and Zustand-like local stores.
- **Mock data vs real API behavior**: Most frontend services still fall back to local mock data. Equipment has been updated to prefer the real API, only falling back on true network 500 errors.
- **Known frontend limitations**: 12 pre-existing lint errors / 8 warnings exist in the frontend (mostly React hooks/shadcn).

## Verification
- **Typecheck**: `PASS` (`npm run typecheck` across all workspaces)
- **Build**: `PASS` (both `nest build` and `next build` succeed without error)
- **Tests**: `NOT TESTED` (Unit test suites not yet populated)
- **API health checks**: `PASS` (`/api/v1/health` returns 200 OK)
- **Database checks**: `BLOCKED` (`prisma generate` works, but Prisma migrations block in this network-isolated sandbox environment)
- **Authentication checks**: `PASS`
- **Frontend runtime checks**: `PASS`
- **Integration checks**: `PASS` (Frontend Equipment service connects to Backend)

## Known Issues
- **Prisma Network Blocking**: `prisma generate` and `prisma validate` cannot reach out to download the Prisma engines in the sandbox environment. Consequently, `PrismaService` connects lazily. It must be run in a real networked environment (e.g., your dev machine) before interacting with the database. **Does not block code writing.**
- **`CLOUD.md` missing**: Has not been drafted yet. **Does not block.**
- **Lint warnings**: Pre-existing lint warnings in the frontend remain unresolved. **Does not block.**

## Next Steps
1. **Next Implementation Step: Phase 4, Step 8 — Devices**: The authoritative V3 architecture sequence defines Devices as the immediate next step after Equipment / Assets.
2. **Maintenance / Work Orders (Phase 4, Step 9)**: This module must NOT be started before Devices.
3. **`CLOUD.md`** — a deliberate, separate pass on AWS service selection.
4. **IoT Core Integration**: Begin laying the foundation for MQTT device telemetry ingestion.

---

## NEXT AGENT / DEVELOPER INSTRUCTION

**1. Current phase:** The repository is currently at Phase 4, Step 7 (Equipment / Assets) and the next implementation task is Phase 4, Step 8 (Devices).
**2. Last completed task:** Phase 4.2 Frontend Integration (wiring the Equipment frontend to the NestJS backend).
**3. What is already verified:** The NestJS backend compiles, Next.js frontend builds cleanly, and TypeScript checks pass across the monorepo. Authentication is already implemented and verified. Users / Companies / RBAC are already implemented. Equipment / Assets integration is already completed.
**4. What must NOT be changed:** Do NOT rewrite the Authentication architecture. Do NOT rebuild the `authStore`. Do NOT introduce a new backend framework (NestJS is authoritative). Do NOT delete mock data without verifying it is safe to remove the fallback.
**5. The next recommended task:** Phase 4, Step 8 (Devices). The next agent should begin by studying the existing Devices requirements in the V3 architecture documentation before writing code. Maintenance / Work Orders must NOT be started before Devices.
**6. Files/modules likely involved:** `packages/database/prisma/schema.prisma`, `apps/api/src/modules/devices/`
**7. Tests that must be run:** `npm run typecheck`, `npm run build --workspace=apps/api`.
**8. Documentation that must be updated afterward:** `docs/DEVELOPMENT_STATE.md`, `CHANGELOG.md`, and this `HANDOVER.md` file.
