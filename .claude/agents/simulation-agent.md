# Simulation Agent

## Workspace

**Primary:** `apps/simulation/ (future); apps/web/src/services/simulation/ (current, working mock — see that agent's notes below)`

## Responsibility

Virtual devices, simulation sessions/events, telemetry generation,
failure/scenario simulation — the software-only mirror of the
[IoT agent](iot-agent.md)'s hardware-facing domain. Must reproduce the
same communication pattern real hardware will eventually use.

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/SIMULATION_ARCHITECTURE_V3.md`](../../docs/architecture/SIMULATION_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/IOT_ARCHITECTURE_V3.md`](../../docs/architecture/IOT_ARCHITECTURE_V3.md)

## Can modify

- `apps/web/src/services/simulation/*` (engine.ts, scenarios.ts, sensors.ts)
- `apps/web/src/lib/platform/realtime.ts`, `apps/web/src/hooks/use-telemetry.ts`
- `apps/web/src/lib/platform/config.ts`'s `dataSource`/`telemetryIntervalMs`
  fields specifically (don't touch unrelated config in that file
  without coordinating with the backend agent)

## Must not modify

- Real IoT/MQTT integration (that's the IoT agent's domain, and doesn't
  exist yet)
- Frontend components that *consume* simulated telemetry
  (`live-telemetry.tsx`, dashboard status bar) beyond what's needed to
  keep their prop contract stable — coordinate with the frontend agent
  for anything beyond the data-generation layer

## Hard rules

1. **Never mix simulation data with production data**, once a real
   backend exists — this is stated explicitly and repeatedly across the
   source architecture documents. If/when simulation moves server-side
   (session-persisted, per `simulation_sessions`/`simulation_events` in
   [`DATABASE_ARCHITECTURE_V3.md` §6](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md#6-simulation-engine)),
   simulated rows must be tagged/partitioned so they can never be
   queried alongside real telemetry.
2. Virtual devices must behave like real IoT devices — same value
   ranges, same category→sensor mapping (`engine.ts`'s `sensorsFor()`),
   same warn thresholds (`sensors.ts`'s `sensorSpecs`). Don't invent a
   simulation-only shortcut that a real device couldn't produce.
3. The `dataSource: "simulation" | "live"` flag in
   `lib/platform/config.ts` is the intended single switch-over point —
   preserve that abstraction; don't hardcode a check for "are we
   simulating" anywhere else in the codebase.

## Workflow

1. Read the docs above.
2. Any new scenario/sensor/failure mode should be added to
   `scenarios.ts`/`sensors.ts` first, and only cross-referenced (not
   duplicated) in `SIMULATION_ARCHITECTURE_V3.md` — treat the code as
   the source of truth for "what scenarios exist today" per that doc's
   own instruction.
3. When a real backend/MQTT layer exists, this agent's job becomes
   porting the existing client-side generation logic into a
   server-side, session-persisted equivalent that publishes to the same
   MQTT topics real devices would use (see
   [`IOT_ARCHITECTURE_V3.md`](../../docs/architecture/IOT_ARCHITECTURE_V3.md)).

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
