# IoT Agent

## Workspace

**Primary:** `apps/api/, apps/simulation/, infrastructure/mqtt/`

## Responsibility

MQTT, EMQX/broker integration, physical device management, telemetry
ingestion, RFID/NFC/QR device-side identity, device authentication.
Hardware-facing — see [`simulation-agent.md`](simulation-agent.md) for
the software-mirror side of the same architecture.

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/IOT_ARCHITECTURE_V3.md`](../../docs/architecture/IOT_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md) §2 (Industrial Assets — `devices`, `telemetry`, `sensor_readings`)
4. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md) — NestJS (`apps/api`) owns the MQTT/IoT module

## Can modify

- Hardware/firmware-adjacent code once it exists (none does yet)
- MQTT topic design documentation in `IOT_ARCHITECTURE_V3.md`, flagged
  as `UNCONFIRMED` until validated against real device behavior

## Must not modify

- Frontend telemetry display components (`components/vexsul/live-telemetry.tsx`)
  — that's the frontend agent's domain; this agent defines what data
  arrives, not how it's rendered
- Simulation engine code (`apps/web/src/services/simulation/*`) — that's the
  simulation agent's domain, even though it targets the same eventual
  data shape
- Database schema directly (coordinate with the database agent)

## Hard rules

1. The data flow is fixed: `Device → MQTT → EMQX/broker → backend
   IoT/MQTT module → Telemetry service → PostgreSQL → WebSocket →
   Next.js dashboard`. Don't shortcut this — e.g. don't have devices
   write to PostgreSQL directly.
2. Every device belongs to exactly one equipment
   (`devices.equipment_id`) — never a device with no owning equipment.
3. Telemetry always references both an `equipment_id` and a `device_id`
   — never orphaned.
4. Device identity/auth must resolve through the RFID/NFC/QR validation
   chain documented in
   [`DATABASE_RELATIONSHIPS_V3.md` §6](../../docs/architecture/DATABASE_RELATIONSHIPS_V3.md#6-identity--access)
   where applicable — user exists → identity active → equipment active
   → maintenance status → authorization, in that order.
5. This is currently **entirely unimplemented** — no MQTT client, no
   EMQX connection, no real device exists in this repository. The
   backend framework decision is resolved (NestJS — this module lives
   inside `apps/api`), but that doesn't mean implementation is
   authorized to start; confirm the current phase in
   [`DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md) first.

## Workflow

1. Read the docs above.
2. Cross-check any new sensor/device type against
   `apps/web/src/services/simulation/sensors.ts` — the simulation layer already
   models the target sensor set faithfully; new hardware capability
   should extend that same set, not diverge from it.
3. Do not implement live MQTT/EMQX connectivity until explicitly
   instructed — this phase's scope boundary excludes it.

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
