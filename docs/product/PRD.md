# VEXSUL — Product Requirements Document

Status: synthesized from Architecture V3 Volume 1 (§1–3, "Vision,"
"Objectives," "Scope") and cross-checked against what is actually built
in `VEXSUL-IAIP` today.

## Problem

Industrial operators running warehouses, factories, logistics centers,
construction sites, and manufacturing facilities — particularly in the
Nigerian/African industrial context — lack a unified system to track
equipment health, maintenance, work orders, and technician activity
across multiple sites. Asset records, maintenance history, and IoT
telemetry are typically fragmented across spreadsheets, paper logs, and
disconnected point tools.

## Vision

VEXSUL is an Industrial Asset Intelligence Platform that centralizes
asset management, maintenance management, work orders, digital
equipment passports, IoT connectivity, simulation, analytics, and
role-based access control into one cloud platform — scaling from
software-only simulation today to full physical IoT deployment later,
without re-architecting.

## Target users

| Role | Needs |
|---|---|
| **System Administrator / Super Admin** | Cross-company oversight, platform configuration |
| **Company Admin** | Full control of their organisation's workspace, branches, users, billing |
| **Manager** | Fleet-wide visibility, approve work orders, read analytics/reports |
| **Supervisor** | Assign work orders, oversee a site's technicians |
| **Technician** | Execute work orders, log maintenance, submit inspections |
| **Operator** | Day-to-day equipment use, view passport, submit inspections |
| **Auditor** | Read-only access to audit logs, compliance records, reports |
| **Viewer** | Read-only dashboards and reports |

(Role list per `src/lib/platform/rbac.ts`, reconciled against Volume 1's
Super Admin/Company Admin/Manager/Technician/Operator/Auditor/Viewer —
see the `supervisor` note in
[`SOFTWARE_ARCHITECTURE_V3.md` §6](../architecture/SOFTWARE_ARCHITECTURE_V3.md#6-authentication--rbac).)

## Key features

### MVP (built in this repository, frontend-only, mock-data-backed)

- **Authentication flow** — login, OTP verification, company selection
- **Dashboard** — live status bar, KPI grids, fleet availability chart,
  operations map, maintenance trend, work orders table, activity
  stream, technician performance, cost breakdown, downtime chart
  (desktop + purpose-built mobile layout, not a shrunk desktop view)
- **Equipment management** — registry with filters/search/bulk export,
  category summary, list/grid views, asset registration
- **Digital Equipment Passport** — per-asset page with 10 tabs
  (Overview, Live Telemetry, Sensors & Devices, Maintenance, Work
  Orders, Inspections, Documents, Compliance, Timeline, Audit), QR
  passport display + reissue
- **Maintenance** — calendar scheduling with real month navigation
- **Work orders** — full lifecycle UI, filtering, bulk actions, creation
  dialog reused across dashboard/work-orders/passport
- **Reports** — 6-template report builder (scope by date range +
  branch, generate, preview, CSV export)
- **Notifications** — severity-filtered feed, mark-read
- **Analytics** — MTBF/MTTR/utilization/OEE, cost trend, component
  health radar, branch utilization
- **Users & roles** — invite flow, role creation
- **Company/branches** — add/manage/remove branches
- **Devices** — IoT device registry, provisioning dialog
- **Settings** — workspace, security toggles, API key management,
  billing, notification channels, integrations

### Future features (Volume 1 §3, not yet built)

AI predictive maintenance · native mobile apps · multi-tenant SaaS ·
fleet optimization · digital twin visualization · GIS mapping · ERP
integration.

### Explicitly out of scope for the current phase

Real backend (NestJS/FastAPI — see
[`BACKEND_ARCHITECTURE_V3.md`](../architecture/BACKEND_ARCHITECTURE_V3.md)
conflict), PostgreSQL, Prisma/SQLAlchemy, Redis, BullMQ, MQTT/EMQX,
hardware integration, production infrastructure.

## Industrial equipment management

Register equipment, assign categories/locations/ownership, generate QR,
create passport — see
[`DATABASE_ARCHITECTURE_V3.md` §2](../architecture/DATABASE_ARCHITECTURE_V3.md#2-industrial-assets).

## Digital equipment passport

Permanent digital identity per asset containing specifications,
documents, images, QR code, RFID UID, NFC UID, maintenance timeline,
connected devices, telemetry, analytics. Already fully built in the
frontend UI (`/app/assets/[id]`); backed by mock data pending Phase 4.

## Maintenance, work orders, inspections

Maintenance types: preventive, corrective, predictive, emergency. Work
order lifecycle: Create → Assign → In Progress → Inspection → Completed
→ Archived (Volume 1 §5). The currently-built frontend's
`WorkOrderStatus` (`open, in_progress, pending_parts, completed,
cancelled`) is a simplified subset of this — see
[`DATABASE_ARCHITECTURE_V3.md` §3](../architecture/DATABASE_ARCHITECTURE_V3.md#3-operations)
for the flagged reconciliation note.

## Telemetry & RFID/NFC/QR

See [`IOT_ARCHITECTURE_V3.md`](../architecture/IOT_ARCHITECTURE_V3.md)
and [`SIMULATION_ARCHITECTURE_V3.md`](../architecture/SIMULATION_ARCHITECTURE_V3.md).

## Notifications, reports, analytics

See feature list above — all built in the frontend against mock
services designed to be swapped for real API calls without UI changes.

## Simulation

Simulation must reproduce the same communication pattern intended for
real hardware, so the platform can be validated and demoed before any
physical device exists. See
[`SIMULATION_ARCHITECTURE_V3.md`](../architecture/SIMULATION_ARCHITECTURE_V3.md).

## Future: predictive maintenance

Listed in Volume 1 as future scope; `/app/analytics` already has a
"Predicted failures (30d)" KPI card in the UI as a placeholder for this
capability, currently populated with static mock data.

## See also

- [`../architecture/SOFTWARE_ARCHITECTURE_V3.md`](../architecture/SOFTWARE_ARCHITECTURE_V3.md)
- [`BRAND_GUIDELINES.md`](BRAND_GUIDELINES.md)
- [`../migration/MIGRATION_PROGRESS.md`](../migration/MIGRATION_PROGRESS.md) — exact feature completion status
