# VEXSUL — Simulation Architecture (V3)

Status: **Partially implemented.** Consolidated from
`VEXSUL_Architecture_V3_Volume_5_Simulation_IoT_Architecture.docx`
(simulation portions), cross-checked against the actually-shipped
`apps/web/src/services/simulation/*` in this repository. See
[`IOT_ARCHITECTURE_V3.md`](IOT_ARCHITECTURE_V3.md) for the IoT/hardware
portions of the same source document.

## 0. Monorepo location (added Phase 3.5) — two different things share the word "simulation"

**`apps/web/src/services/simulation/`** — the code described throughout
this document below — is the **current, working, client-side**
simulator. It is not going anywhere; Phase 3.5 did not move it.

**`apps/simulation/`** is a separate, currently-empty workspace for the
**future, standalone** simulation service (see
[`SOFTWARE_ARCHITECTURE_V3.md` §1a](SOFTWARE_ARCHITECTURE_V3.md#1a-repository-structure-monorepo-added-phase-35)
and `apps/simulation/README.md`) that will eventually publish over
MQTT/EMQX to mimic real hardware, replacing (or running alongside) the
in-browser generator once a backend exists. Don't confuse the two when
reading "simulation" elsewhere in the docs — check which path is meant.

## Objectives (Volume 5)

Validate software before hardware deployment · simulate industrial
operations · generate realistic telemetry · support Digital Equipment
Passports · reduce development risk.

## Target architecture (Volume 5)

```
Simulation Engine
      |
      v
Virtual Equipment
      |
      v
Virtual Sensors
      |
      v
MQTT Broker            ← NOT YET CONNECTED. Today the simulation
      |                   runs entirely client-side in the browser;
      v                   nothing is published to any broker.
Telemetry Service
      |
      v
PostgreSQL
      |
      v
WebSocket
      |
      v
Dashboard               ← this repository, already built and consuming
                           the simulation directly, in-process
```

## What's actually implemented today

`apps/web/src/services/simulation/` — three files, all client-side, no network
calls, no persistence:

| File | Role |
|---|---|
| `engine.ts` | `sensorsFor(category)` — maps an equipment category to its relevant sensor set (e.g. a Forklift gets battery/vibration/runtime; a Generator gets voltage/current/temperature). |
| `sensors.ts` | `sensorSpecs` — a spec per `SensorKind` (label, unit, min/max, baseline, volatility, warn thresholds) and `VirtualSensor`, a stateful per-sensor signal generator using deterministic pseudo-random drift so charts look organic but reproducible per seed. |
| `scenarios.ts` | Named scenario presets (see below). |

Consumed by `components/vexsul/live-telemetry.tsx`
(`LiveTelemetryPanel`), which renders on the asset passport page's
Overview and Live Telemetry tabs, and by the dashboard's live status
bar (`Heartbeat`/`AnimatedNumber` components).

**This is the "Digital Twin" concept from Volume 5 already working in
miniature** — every simulated equipment/sensor value is generated
client-side using the same category→sensor mapping the real IoT layer
will eventually use — but it is **not yet a session/event-sourced
system** backed by the `simulation_sessions`/`simulation_events` tables
in [`DATABASE_ARCHITECTURE_V3.md` §6](DATABASE_ARCHITECTURE_V3.md#6-simulation-engine).
There is no "start simulation session" action, no persisted event log,
and no MQTT publish step — the frontend generates values directly in
the browser on a timer, matching `NEXT_PUBLIC_TELEMETRY_INTERVAL_MS`
(`apps/web/src/lib/platform/config.ts`, default 2000ms).

## Simulation modules (Volume 5 — target, not all built)

Equipment Simulator · Device Simulator · Sensor Simulator ✅ (built,
see `sensors.ts`) · Operator Simulator · Maintenance Simulator · Alert
Generator · Failure Simulator · Telemetry Generator ✅ (built, via
`VirtualSensor`).

## Simulation scenarios (Volume 5 — target list)

Normal operation · Low battery · High temperature · Sensor failure ·
Motor overload · Maintenance due · RFID unauthorized access · Device
offline · GPS movement · Emergency shutdown.

**Frontend implementation status:** `apps/web/src/services/simulation/scenarios.ts`
should be checked directly for the exact current scenario list before
extending it — this document does not restate its contents verbatim to
avoid drifting out of sync with the code; treat the file itself as
authoritative for "what scenarios exist today," and this Volume 5 list
as "what scenarios are eventually expected to exist."

## Data isolation rule

Per `VEXSUL_MASTER_DATABASE_RELATIONSHIP.docx` §12: simulation sessions
should generate telemetry, alerts, work orders, and notifications
**without modifying production records**, and simulation data must
**never mix with production data**. This rule does not yet apply in
practice — because there is no backend, there is no "production data"
for simulation data to accidentally mix with. It becomes load-bearing
the moment Phase 4 connects a real database: simulation-originated rows
must be tagged/partitioned (e.g. via `simulation_session_id` foreign
keys or a separate schema) so they can never be queried alongside real
telemetry by mistake.

## Transition to production (Volume 5)

> Replace simulated devices with ESP32 hardware while preserving APIs,
> MQTT topics, database schema, and frontend components.

This is why `apps/web/src/lib/platform/config.ts`'s `dataSource: "simulation" |
"live"` flag exists — the intent (already reflected in the frontend's
own code comments) is that flipping this one flag, once a real backend
exists, swaps every telemetry-consuming component from the client-side
simulator to the real MQTT/WebSocket pipeline **without changing any
component code**. `LiveTelemetryPanel` and the dashboard's status bar
are already written against this abstraction — they call into
`sensorsFor`/`VirtualSensor` today, and would call into a real
`telemetryService` (not yet created — see
[`API_SPECIFICATION_V3.md`](API_SPECIFICATION_V3.md) `/telemetry/live`)
once `dataSource` flips to `"live"`.

## See also

- [`IOT_ARCHITECTURE_V3.md`](IOT_ARCHITECTURE_V3.md) — the hardware side of this same source document
- [`DATABASE_ARCHITECTURE_V3.md` §6](DATABASE_ARCHITECTURE_V3.md#6-simulation-engine)
- `apps/web/src/services/simulation/*`, `apps/web/src/lib/platform/config.ts`, `apps/web/src/lib/platform/realtime.ts`
