# VEXSUL — API Specification (V3)

Status: **Contract definition — not yet implemented.** This is the
integration contract the frontend (`src/lib/platform/endpoints.ts` and
`src/lib/services/*`) is already written against. It is framework-
agnostic — valid whether [Candidate A or B](BACKEND_ARCHITECTURE_V3.md)
wins. All paths are relative to `NEXT_PUBLIC_API_BASE_URL` (default
`/api/v1`, see `src/lib/platform/config.ts`).

Every endpoint below requires authentication (a valid access token)
unless marked **Public**. Every write endpoint requires the RBAC
permission noted, matching `src/lib/platform/rbac.ts`'s `Permission`
union — see [`BACKEND_ARCHITECTURE_V3.md` §4](BACKEND_ARCHITECTURE_V3.md#4-what-both-candidates-agree-on)
for the shared business rules (audit logging, soft delete, immutable
maintenance history) that apply across all of these.

## Authentication

| Method | Path | Purpose | Auth | Permission |
|---|---|---|---|---|
| POST | `/auth/login` | Email + password + company code → session | Public | — |
| POST | `/auth/register` | Register a new company/admin | Public | — |
| POST | `/auth/refresh` | Exchange refresh token for new access token | Refresh token | — |
| POST | `/auth/logout` | Invalidate session | Session | — |
| POST | `/auth/otp/verify` | Verify 2FA code (post-login step) | Partial session | — |
| GET | `/auth/me` | Current user + role + company | Session | — |

Errors: `401` invalid credentials, `403` account suspended, `422`
validation, `429` rate-limited. Matches the frontend's login → OTP →
company-select flow (`src/app/login`, `/otp`, `/company-select`).

## Companies & Sites

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/companies` | List companies (super admin only) | `company.read` |
| GET | `/companies/{id}` | Company detail | `company.read` |
| GET | `/companies/{id}/sites` | Branches/sites under a company | `company.read` |
| POST | `/companies/{id}/sites` | Add a branch | `company.write` |

Frontend reference: `/app/company` page, `equipmentService`-adjacent
`branches` data in `mock-data.ts`.

## Users, Roles & Permissions

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/users` | List users (filterable by site/role) | `user.read` |
| GET | `/users/{id}` | User detail | `user.read` |
| POST | `/users` | Invite user | `user.write` |
| GET | `/roles` | List roles | `user.read` |
| GET | `/permissions` | List permissions | `user.read` |

Frontend reference: `/app/users`, `src/lib/services/user-service.ts`
(`list`, `get`, `invite`).

## Equipment

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/equipment` | List equipment (filter: status, branch, search) | `asset.read` |
| POST | `/equipment` | Register new asset | `asset.write` |
| GET | `/equipment/{id}` | Asset detail | `asset.read` |
| GET | `/equipment-categories` | Category list (Forklift, Generator, Crane…) | `asset.read` |

Frontend reference: `/app/assets`, `/app/assets/[id]`,
`src/lib/services/equipment-service.ts`.

## Digital Equipment Passport

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/passport/{equipmentId}` | Passport identity, lifecycle, compliance | `passport.read` |
| GET | `/passport/{equipmentId}/documents` | Attached documents | `passport.read` |
| GET | `/passport/{equipmentId}/inspections` | Inspection history | `inspection.read` |
| GET | `/passport/{equipmentId}/timeline` | Chronological event timeline | `passport.read` |

Frontend reference: `/app/assets/[id]` — Overview, Documents,
Inspections, Timeline tabs.

## Identity resolution (RFID/NFC/QR)

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/identity/qr/{code}` | Resolve a scanned QR to its equipment passport | `passport.read` |
| GET | `/identity/rfid/{uid}` | Resolve an RFID card UID | `passport.read` |
| GET | `/identity/nfc/{uid}` | Resolve an NFC tag UID | `passport.read` |

Per `VEXSUL_MASTER_DATABASE_RELATIONSHIP.docx` §7: validate user exists,
RFID/NFC/QR active, equipment active, maintenance status, and
authorization — in that order — before granting access. Not yet
implemented in the frontend beyond the static QR-pattern display and
"Reissue QR passport" action on the asset passport page.

## Devices

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/devices` | List IoT devices | `device.read` |
| GET | `/devices/{id}` | Device detail | `device.read` |
| GET | `/device-types` | Device type catalogue | `device.read` |
| GET | `/devices/{id}/status` | Live device status | `device.read` |

Frontend reference: `/app/devices`.

## Telemetry

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/telemetry/live` | Live telemetry stream (upgrades to WebSocket) | `telemetry.read` |
| GET | `/telemetry/{equipmentId}/history` | Historical telemetry | `telemetry.read` |
| GET | `/telemetry/{deviceId}/sensors` | Sensor readings for a device | `telemetry.read` |

Frontend reference: `components/vexsul/live-telemetry.tsx`,
`services/simulation/engine.ts`. See
[`IOT_ARCHITECTURE_V3.md`](IOT_ARCHITECTURE_V3.md) for the full pipeline.

## Maintenance

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/maintenance/plans` | Preventive maintenance plans | `maintenance.read` |
| GET | `/maintenance/logs` | Maintenance log history | `maintenance.read` |
| GET/POST | `/maintenance/schedule` | Calendar schedule (get/add) | `maintenance.read` / `maintenance.write` |

Frontend reference: `/app/maintenance`.

## Work Orders

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/work-orders` | List (filter: status, priority) | `workorder.read` |
| POST | `/work-orders` | Create | `workorder.write` |
| GET | `/work-orders/{id}` | Detail | `workorder.read` |
| POST | `/work-orders/{id}/assign` | Assign technician | `workorder.assign` |
| POST | `/work-orders/{id}/close` | Close (not yet in `endpoints.ts` — add when built) | `workorder.close` |

Frontend reference: `/app/work-orders`, dashboard quick actions,
`src/lib/services/work-order-service.ts` (`list`, `get`, `create`, `assign`).

## Inspections

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/inspections` | List | `inspection.read` |
| GET | `/inspections/{id}` | Detail | `inspection.read` |

Frontend reference: `/app/assets/[id]` Inspections tab (currently static
mock data — no dedicated `/app/inspections` route exists yet in either
source or target).

## Analytics

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/analytics/dashboard` | Dashboard KPI aggregate | `analytics.read` |
| GET | `/analytics/availability` | Fleet availability series | `analytics.read` |
| GET | `/analytics/cost` | Cost breakdown | `analytics.read` |
| GET | `/analytics/predictive` | Predictive maintenance signals (future feature) | `analytics.read` |

Frontend reference: `/app`, `/app/analytics`.

## Reports

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/reports` | List generated reports | `report.read` |
| POST | `/reports/generate` | Generate a report from a template + scope | `report.export` |
| GET | `/reports/{id}/export` | Export as PDF/Excel/CSV | `report.export` |

Frontend reference: `/app/reports`,
`src/lib/services/report-service.ts` — already implements the full
`generate()`/`exportReport()` contract against mock data; this is the
most "backend-ready" service in the codebase.

## Notifications

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/notifications` | List | *(implicit — own notifications)* |
| POST | `/notifications/{id}/read` | Mark read | *(implicit)* |

Frontend reference: `/app/notifications`,
`src/lib/services/notification-service.ts`.

## Simulation

| Method | Path | Purpose | Permission |
|---|---|---|---|
| POST | `/simulation/start` | Start a simulation session | `simulation.control` |
| POST | `/simulation/stop` | Stop a session | `simulation.control` |
| GET/POST | `/simulation/scenario` | List/select scenarios | `simulation.control` |
| GET | `/simulation/devices` | List virtual devices in session | `simulation.control` |

See [`SIMULATION_ARCHITECTURE_V3.md`](SIMULATION_ARCHITECTURE_V3.md).
Currently fully client-side in the frontend
(`src/services/simulation/*`) — these endpoints don't exist yet because
the simulation runs entirely in-browser today.

## Audit

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/activity-logs` | User activity feed (login, scan, CRUD) | `audit.read` |
| GET | `/audit-logs` | Immutable record change log | `audit.read` |

## Response conventions (proposed, not yet implemented)

- Success envelope: `{ data: T, meta?: { page, pageSize, total } }`
- Error envelope: `{ error: { code: string, message: string, details?: unknown } }`
- Pagination: `?page=1&pageSize=25`, cursor-based for telemetry history
- All timestamps ISO 8601 UTC
- All IDs UUID v4

## See also

- [`BACKEND_ARCHITECTURE_V3.md`](BACKEND_ARCHITECTURE_V3.md) — which framework implements this
- [`DATABASE_ARCHITECTURE_V3.md`](DATABASE_ARCHITECTURE_V3.md) — the tables behind each resource
- `src/lib/platform/endpoints.ts` — the exact frontend-side contract this document mirrors
