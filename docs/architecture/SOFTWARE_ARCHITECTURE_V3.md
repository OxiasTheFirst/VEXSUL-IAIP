# VEXSUL — Software Architecture (V3)

Status: **Consolidated from Architecture V3 · Volume 1** (uploaded
`VEXSUL_Architecture_V3_Volume_1_Software_Architecture_Specification.docx`,
version 3.0, Draft), cross-checked against the current `VEXSUL-IAIP`
codebase. This document is an index/summary — the uploaded Volume
documents remain the detailed source of truth; see
[`docs/database/DATABASE_DOCUMENT_INDEX.md`](../database/DATABASE_DOCUMENT_INDEX.md)
for where each source document lives.

> ⚠️ **This document contains one unresolved architectural conflict.**
> See [§8 Backend Framework Conflict](#8-open-conflict-backend-framework)
> before doing any backend work. Do not silently pick a side.

## 1. Vision

VEXSUL is an Industrial Asset Intelligence Platform that digitizes,
monitors, manages, and optimizes industrial equipment across warehouses,
factories, logistics centers, construction sites, and manufacturing
facilities. It unifies asset management, maintenance management, work
orders, digital equipment passports, IoT connectivity, simulation,
analytics, predictive maintenance, and role-based access control in one
cloud platform. (Volume 1 §1)

## 1a. Repository structure (monorepo, added Phase 3.5)

`VEXSUL-IAIP` is an npm-workspaces monorepo, restructured this way
specifically so the codebase doesn't become one large, hard-to-navigate
application as backend/simulation/database work starts:

```
apps/
  web/            Next.js frontend — fully built (this is what Phase 2 produced)
  api/            Backend boundary only — NOT implemented (blocked, see §8 below)
  simulation/     Future standalone MQTT simulator boundary — NOT implemented.
                  The CURRENT working simulator lives inside
                  apps/web/src/services/simulation/, unchanged.
packages/
  shared/         Genuinely shared TS types (EquipmentStatus, UserRole, etc.)
  api-contracts/  Draft DTOs shared between apps/web and apps/api
  database/       Future ORM schema — empty, blocked on §8's decision
  config/         Empty — no second app yet to justify shared config
  ui/             Empty — no second UI surface yet to justify shared components
infrastructure/
  docker/ mqtt/ redis/ deployment/    Scaffolding only
```

See [`../development/DEVELOPMENT_WORKFLOW.md`](../development/DEVELOPMENT_WORKFLOW.md)
and [`../../CHANGELOG.md`](../../CHANGELOG.md) "Phase 3.5" for the full
restructuring record, and each `apps/*`/`packages/*` directory's own
`README.md` for its specific boundary rules.

## 2. Objectives (Volume 1 §2)

Centralize industrial asset information; digitize maintenance
operations; enable IoT integration; support RFID/NFC/QR identification;
provide real-time operational visibility; deliver analytics for
decision-making; scale from simulation to live industrial deployments.

## 3. Scope (Volume 1 §3)

**In scope:** web application, mobile-responsive interface, equipment
management, device management, maintenance, work orders, analytics,
reporting, user management, notifications, simulation, RFID/NFC/QR,
digital equipment passport.

**Future scope:** AI predictive maintenance, native mobile apps,
multi-tenant SaaS, fleet optimization, digital twin visualization, GIS
mapping, ERP integration.

## 4. High-level architecture (Volume 1 §4)

```
Users
  ├── Administrators
  ├── Managers
  ├── Technicians
  ├── Operators
  └── Auditors
      │
      ▼
Frontend (Next.js)  ◄── THIS REPOSITORY (VEXSUL-IAIP) — implemented
      │
      ▼
API Gateway
      │
┌─────────────┐
│ Backend Core│  ◄── not yet implemented — see §8 conflict
└─────────────┘
      │
      ├── Auth        ├── Work Orders     ├── Notifications
      ├── Assets       ├── Reports         ├── Simulation
      ├── Devices      ├── Analytics       └── Telemetry
      ├── Maintenance
      │
      ▼
PostgreSQL
      │
      ▼
MQTT Broker
      │
      ▼
ESP32 / RFID / NFC / Sensors
```

## 5. Core software modules (Volume 1 §5)

| Module | Responsibility |
|---|---|
| Authentication | Login, registration, password reset, MFA (future), session management |
| Dashboard | KPIs, fleet overview, maintenance status, alerts, analytics snapshot, quick actions |
| Asset Management | Register equipment, categories, locations, ownership, QR generation, passport creation |
| Device Management | ESP32, RFID/NFC readers, GPS modules, battery/temperature/vibration sensors |
| Digital Equipment Passport | Permanent digital identity per asset — specs, documents, images, QR/RFID/NFC, maintenance timeline, connected devices, telemetry, analytics |
| Work Orders | Lifecycle: Create → Assign → In Progress → Inspection → Completed → Archived |
| Maintenance | Preventive, corrective, predictive, emergency |
| Reports | PDF/Excel/CSV — equipment, maintenance, costs, performance, technician activity |
| Analytics | Fleet utilization, downtime, equipment health, MTBF, MTTR, maintenance cost, availability |
| Notifications | In-app, email, SMS (future), push (future); Info/Warning/Critical priority |

**Frontend implementation status:** every module above has a working UI
in `VEXSUL-IAIP` today, backed by an in-memory mock service layer (see
[`FRONTEND_ARCHITECTURE_V3.md`](FRONTEND_ARCHITECTURE_V3.md)). No module
has a real backend yet.

## 6. Authentication & RBAC (Volume 1 §8)

Roles: Super Admin, Company Admin, Manager, Technician, Operator,
Auditor, Viewer. Permissions are enforced on both backend and frontend;
every request must be validated before accessing equipment, telemetry,
or reports.

**Frontend implementation note:** `apps/web/src/lib/platform/rbac.ts` implements
this matrix and additionally defines a **`supervisor`** role (between
Manager and Technician) that does not appear in Volume 1's role list.
This was carried over from the source Lovable prototype's navigation
config during the frontend migration and is a **minor, flagged
deviation** — not a silent redesign. Recommend Volume 1 be updated to
include `supervisor`, or the frontend role list be trimmed to match
Volume 1 exactly, once reviewed.

## 7. Security, performance, logging (Volume 1 §11–13)

- **Security:** JWT auth, refresh tokens, password hashing, RBAC, audit
  logs, API rate limiting, HTTPS, input validation, secure file uploads.
- **Performance targets:** dashboard load < 2s; API response < 300ms
  (target); real-time updates < 1s event-to-UI under simulation
  conditions; scale to thousands of assets through modular scaling.
- **Logging:** user actions, auth events, equipment changes, device
  status, errors, telemetry ingestion, audit trails.

None of this is implemented yet — these are backend/infra targets for
Phase 4+.

## 8. OPEN CONFLICT: backend framework

**This is the most important thing in this document.** Two different,
mutually exclusive backend stacks currently exist in this project's own
instructions, and this document does not resolve which one is correct.

| Source | Backend framework | Language | DB access | Cache | Jobs | MQTT broker |
|---|---|---|---|---|---|---|
| **Architecture V3 · Volumes 1, 4, 6** (uploaded `.docx`, the pre-existing "source of truth" documents) | **FastAPI** | Python | SQLAlchemy + Alembic | Redis — explicitly marked **"(future)"**, not current | *not mentioned anywhere in Volumes 1/4/6* | generic "MQTT Broker" (EMQX not named) |
| **Phase 3 prompt instructions** (this documentation task) + earlier session instructions used while building the frontend | **NestJS** | TypeScript | **Prisma** | **Redis** (current, not future) | **BullMQ** | **EMQX** (named specifically) |

Evidence this is a real, pre-existing conflict and not something
introduced by this documentation pass:

- Volume 1 §7 "Backend Architecture": *"Framework: FastAPI"*, with core
  services (Auth, User, Company, Asset, Device, Maintenance, Work Order,
  Analytics, Notification, Simulation, Telemetry, Reporting) exposing
  REST APIs.
- Volume 4 "Technology Stack": *"FastAPI, Python, PostgreSQL,
  SQLAlchemy, Alembic, Redis (future), MQTT Broker, WebSocket, Docker."*
- Volume 6 "Target Infrastructure": *"Backend: Docker + FastAPI."*
- The frontend code already written against this contract carries the
  same assumption: `apps/web/src/lib/platform/endpoints.ts`'s header comment
  reads *"Handlers are not implemented yet; the shapes below are the
  integration contract for the FastAPI team,"* and
  `apps/web/src/lib/platform/config.ts` describes the REST base as *"FastAPI
  service, versioned per Volume 4."* These comments were written during
  the frontend migration, before this documentation phase, directly
  against the uploaded Volume 4 spec.
- Conversely, this documentation task's own brief states as fact *"The
  project currently intends to use: BACKEND: NestJS… ORM: Prisma…
  CACHE: Redis… BACKGROUND JOBS: BullMQ… MQTT BROKER: EMQX,"* and the
  project's `README.md` (written earlier in this same session, before
  the Volume documents were supplied) already describes a
  `Next.js → NestJS → Prisma → PostgreSQL → Redis/BullMQ → EMQX → IoT`
  pipeline.

**Resolution:** none applied. Per this task's own instruction — *"Do not
silently replace previously established architecture… flag it for
review"* — [`BACKEND_ARCHITECTURE_V3.md`](BACKEND_ARCHITECTURE_V3.md)
documents **both** candidate stacks side by side rather than picking
one, and no backend code will be written against either until a human
makes this call. **This requires an explicit decision from the VEXSUL
team before Phase 4 (backend implementation) begins.**

A secondary, minor version note: Volume 3 specifies **Next.js 15**; the
actually-shipped `VEXSUL-IAIP` frontend runs **Next.js 16.3.0** (see
`package.json`). This was a pragmatic choice made during the Phase 2
migration (the framework's current stable major at the time) and is
flagged here rather than silently assumed correct — recommend Volume 3
be updated to reflect 16 once reviewed, or the frontend be pinned back
to 15 if there's a specific reason for that version.

## 9. Deployment layers (Volume 6, summarized)

See [`DEVOPS_DEPLOYMENT_SECURITY`](../migration/MIGRATION_PLAN.md) and
Volume 6 for full detail. Target: frontend on Vercel; backend
containerized via Docker; PostgreSQL; S3-compatible object storage; MQTT
broker; Redis (future); monitoring stack; reverse proxy; HTTPS
everywhere. None of this infrastructure exists yet — frontend-only
repository today.

## 10. Team responsibilities (Volume 1 §15)

Frontend team (UI, responsive design, dashboard, user workflows) ·
Backend team (APIs, business logic, auth, telemetry, reporting) ·
Simulation team (sensor simulation, event generation, test scenarios) ·
Hardware team (ESP32 firmware, RFID/NFC integration, sensor
connectivity) · QA team (functional, performance, integration testing).

## See also

- [`FRONTEND_ARCHITECTURE_V3.md`](FRONTEND_ARCHITECTURE_V3.md) — what's actually built
- [`BACKEND_ARCHITECTURE_V3.md`](BACKEND_ARCHITECTURE_V3.md) — the conflict, in full
- [`DATABASE_ARCHITECTURE_V3.md`](DATABASE_ARCHITECTURE_V3.md)
- [`IOT_ARCHITECTURE_V3.md`](IOT_ARCHITECTURE_V3.md) / [`SIMULATION_ARCHITECTURE_V3.md`](SIMULATION_ARCHITECTURE_V3.md)
- [`../product/PRD.md`](../product/PRD.md)
