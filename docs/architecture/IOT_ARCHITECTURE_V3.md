# VEXSUL — IoT Architecture (V3)

Status: **Future physical architecture — not implemented.** Consolidated
from `VEXSUL_Architecture_V3_Volume_5_Simulation_IoT_Architecture.docx`
(IoT portions; see [`SIMULATION_ARCHITECTURE_V3.md`](SIMULATION_ARCHITECTURE_V3.md)
for the simulation portions of the same source document). No hardware,
MQTT client, or EMQX integration exists in this repository — by design,
per this phase's scope boundary. The backend that will own this module
(`apps/api`) is confirmed to be NestJS — see
[`BACKEND_ARCHITECTURE_V3.md`](BACKEND_ARCHITECTURE_V3.md).

## Intended data flow (Volume 5)

```
Device
  │
  v
MQTT
  │
  v
EMQX
  │
  v
NestJS IoT/MQTT module      ← apps/api, per the resolved backend
  │                            framework decision (see BACKEND_ARCHITECTURE_V3.md)
  v
Telemetry service
  │
  v
PostgreSQL (via Prisma)
  │
  v
WebSocket
  │
  v
Next.js dashboard            ← this repository, already built
```

The broker is named as **EMQX** in this phase's instructions and is now
confirmed as part of the authoritative backend stack (see
[`BACKEND_ARCHITECTURE_V3.md` §2](BACKEND_ARCHITECTURE_V3.md#2-authoritative-backend-stack));
Volume 5 itself only said *"MQTT Broker"* generically, without naming a
specific product — not a contradiction, just less specific.

## Hardware components (Volume 5)

ESP32 · RFID Reader · NFC Reader · QR Labels · GPS Module · Temperature
Sensor · Vibration Sensor · Battery Monitor · Relay Module.

## MQTT topics (Volume 5 — proposed)

```
vexsul/telemetry
vexsul/device/status
vexsul/device/alerts
vexsul/simulation
vexsul/workorders
vexsul/maintenance
```

These are the topic names the simulation engine should also target once
it moves from pure client-side generation to a real MQTT publisher — see
[`SIMULATION_ARCHITECTURE_V3.md`](SIMULATION_ARCHITECTURE_V3.md).

## Device identity & authentication

Per `VEXSUL_MASTER_DATABASE_RELATIONSHIP.docx` §4 (Industrial Assets)
and §7 (Identity & Access): every device belongs to exactly one
equipment (`devices.equipment_id`), identified by `mac_address` and a
`device_code`. `devices.mqtt_topic` (see
[`DATABASE_ARCHITECTURE_V3.md` §2](DATABASE_ARCHITECTURE_V3.md#2-industrial-assets))
stores the specific topic a device publishes to — implying per-device
topic scoping under the `vexsul/telemetry` namespace above (exact
sub-topic convention, e.g. `vexsul/telemetry/{device_code}`, is not
specified in the source material and should be confirmed before
implementation — marked **UNCONFIRMED**).

RFID/NFC device-adjacent identity (as opposed to IoT sensor devices)
follows the validation chain documented in
[`DATABASE_RELATIONSHIPS_V3.md` §6](DATABASE_RELATIONSHIPS_V3.md#6-identity--access):
user exists → RFID active → equipment active → maintenance status →
authorization, in that order.

## Supported sensors (Volume 5)

Battery · Temperature · Humidity · Vibration · Current · Voltage · GPS ·
Runtime Hours · Speed · Load Cell.

Cross-referenced against `sensor_readings`
(`DATABASE_ARCHITECTURE_V3.md` §2) and the frontend's
`apps/web/src/services/simulation/sensors.ts`, which implements exactly this set
(`battery, temperature, humidity, vibration, current, voltage, gps,
runtime_hours, speed, load` — "load" corresponding to Volume 5's "Load
Cell"). No deviation found here — this is one of the cleanest
alignments between the uploaded architecture and the shipped frontend.

## Supported equipment (Volume 5)

Forklifts · Generators · Conveyors · Cranes · Industrial Vehicles ·
Warehouse Assets. Matches `equipment_categories` in
[`DATABASE_ARCHITECTURE_V3.md`](DATABASE_ARCHITECTURE_V3.md) and the
categories already used in `apps/web/src/lib/mock-data.ts` (Forklift, Generator,
Crane, Warehouse, Manufacturing, AGV) — the frontend additionally has
"Manufacturing" and "AGV," not listed in Volume 5, flagged for Volume 5
to be updated or the frontend categories to be trimmed once reviewed.

## Transition to production (Volume 5)

Replace simulated devices with ESP32 hardware **while preserving APIs,
MQTT topics, database schema, and frontend components.** This is the
central design constraint of the whole simulation-first approach — see
[`SIMULATION_ARCHITECTURE_V3.md`](SIMULATION_ARCHITECTURE_V3.md).

## See also

- [`SIMULATION_ARCHITECTURE_V3.md`](SIMULATION_ARCHITECTURE_V3.md)
- [`DATABASE_ARCHITECTURE_V3.md` §2](DATABASE_ARCHITECTURE_V3.md#2-industrial-assets)
- [`BACKEND_ARCHITECTURE_V3.md`](BACKEND_ARCHITECTURE_V3.md) — NestJS (`apps/api`) owns the MQTT/IoT module
