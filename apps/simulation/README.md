# `apps/simulation` — VEXSUL Standalone Simulation Service (boundary only)

This directory is an intentional, empty architectural boundary for the
**future, standalone** simulation service. It does not contain the
simulation code that currently powers the app — see below.

## ⚠️ Important: this is not where the working simulator lives today

The simulation engine that actually generates telemetry for the
dashboard and asset passport pages right now lives at
**`apps/web/src/services/simulation/`** (`engine.ts`, `scenarios.ts`,
`sensors.ts`) — it runs entirely client-side, in the browser, with no
network calls and no persistence. **Nothing has been moved out of
`apps/web`.** That code stays exactly where it is; moving it here would
break `apps/web`'s `LiveTelemetryPanel` and dashboard status bar, which
import it directly, for no benefit until a real MQTT/backend layer
exists to move it *to*.

This directory (`apps/simulation`) is where the **future, standalone**
simulation service will live — the one that publishes over MQTT/EMQX to
mimic real hardware, per
[`docs/architecture/SIMULATION_ARCHITECTURE_V3.md`](../../docs/architecture/SIMULATION_ARCHITECTURE_V3.md):

```
apps/simulation (this, future)
      |
      v
MQTT
      |
      v
EMQX
      |
      v
apps/api (backend, not yet implemented)
      |
      v
Database
      |
      v
WebSocket/API
      |
      v
apps/web (already built)
```

## Before writing anything here

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/SIMULATION_ARCHITECTURE_V3.md`](../../docs/architecture/SIMULATION_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/IOT_ARCHITECTURE_V3.md`](../../docs/architecture/IOT_ARCHITECTURE_V3.md)
4. [`../../.claude/agents/simulation-agent.md`](../../.claude/agents/simulation-agent.md)

## Migration path (once this app is real)

`apps/web/src/lib/platform/config.ts`'s `dataSource: "simulation" |
"live"` flag is the intended single switch-over point: once this app
publishes real MQTT messages that `apps/api` ingests, `apps/web` flips
that flag and its components read from the real pipeline instead of the
local `apps/web/src/services/simulation/*` generator — no component
changes needed, per
[`SIMULATION_ARCHITECTURE_V3.md`](../../docs/architecture/SIMULATION_ARCHITECTURE_V3.md).
The generation *logic* in `apps/web/src/services/simulation/` (category
→ sensor mapping, value ranges, warn thresholds) is the reference
implementation this app should port from — don't redesign it from
scratch.

## Boundary rules

- Must not contain dashboard UI.
- Must not directly manipulate the production database — publishes via
  MQTT to `apps/api`, same as real hardware would.
- Must remain isolated from production data once persisted (see the
  Master Database Relationship spec's isolation rule, restated in
  [`DATABASE_RELATIONSHIPS_V3.md` §8](../../docs/architecture/DATABASE_RELATIONSHIPS_V3.md#8-simulation-engine)).

## Current state

`package.json` has `dev`/`build` scripts that print this same notice
and exit cleanly — a real, honest placeholder, not a fake implementation.
