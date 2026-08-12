/**
 * VEXSUL platform runtime configuration.
 * Architecture V3 · Volume 4 (Backend) + Volume 6 (DevOps).
 * Backend framework decision: NestJS — see
 * docs/architecture/BACKEND_ARCHITECTURE_V3.md.
 *
 * All backend endpoints are resolved here so the frontend can be pointed at a
 * real NestJS deployment, a staging environment, or the local simulation
 * runtime without touching feature code.
 */

export type DataSourceMode = "simulation" | "live";

export const platformConfig = {
  /** REST base — NestJS API (`apps/api`), versioned per Volume 4 (`/api/v1`). */
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  /** WebSocket channel used for telemetry fan-out to the dashboard. */
  websocketUrl: process.env.NEXT_PUBLIC_WS_URL ?? "",
  /** MQTT broker (ESP32 / simulator ingest). Empty until hardware phase. */
  mqttUrl: process.env.NEXT_PUBLIC_MQTT_URL ?? "",
  /**
   * `simulation` drives every telemetry widget from the local simulation
   * engine. `live` switches the exact same hooks to MQTT/WebSocket transport.
   */
  dataSource: (process.env.NEXT_PUBLIC_DATA_SOURCE as DataSourceMode | undefined) ?? "simulation",
  /** Telemetry publish interval in ms (simulation + UI throttling). */
  telemetryIntervalMs: Number(process.env.NEXT_PUBLIC_TELEMETRY_INTERVAL_MS ?? 2000),
  tenantHeader: "X-Vexsul-Company",
} as const;

/** MQTT / WebSocket topic namespace — Volume 5, section "MQTT Topics". */
export const topics = {
  telemetry: "vexsul/telemetry",
  deviceStatus: "vexsul/device/status",
  deviceAlerts: "vexsul/device/alerts",
  simulation: "vexsul/simulation",
  workOrders: "vexsul/workorders",
  maintenance: "vexsul/maintenance",
} as const;

export type Topic = (typeof topics)[keyof typeof topics];
