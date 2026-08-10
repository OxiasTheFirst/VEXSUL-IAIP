/**
 * Simulation engine — Architecture V3 · Volume 5.
 *
 * Owns virtual equipment + virtual devices, ticks their sensors on a fixed
 * interval and publishes frames onto the same topics the MQTT broker will use
 * in production (`vexsul/telemetry`, `vexsul/device/status`, …).
 *
 * Replacing this with real hardware means pointing `platformConfig.dataSource`
 * at `live` — every consuming component stays identical.
 */
import { platformConfig, topics } from "@/lib/platform/config";
import { realtime } from "@/lib/platform/realtime";
import { VirtualSensor, type SensorKind, type SensorReading, isSensorAlarming } from "./sensors";
import { scenarios, type ScenarioId } from "./scenarios";

export type TelemetryFrame = {
  equipmentId: string;
  deviceId: string;
  scenario: ScenarioId;
  state: "online" | "degraded" | "offline";
  readings: Record<SensorKind, SensorReading>;
  health: number;
  recordedAt: number;
};

export type DeviceAlert = {
  id: string;
  equipmentId: string;
  deviceId: string;
  severity: "info" | "warning" | "critical";
  message: string;
  raisedAt: number;
};

/** Sensor loadout per equipment category (Volume 5, "Supported Equipment"). */
const loadouts: Record<string, SensorKind[]> = {
  Forklift: ["battery", "temperature", "vibration", "current", "voltage", "speed", "load", "runtime_hours", "gps"],
  Generator: ["temperature", "voltage", "current", "vibration", "runtime_hours", "humidity"],
  Crane: ["load", "vibration", "temperature", "current", "runtime_hours", "gps"],
  Motor: ["temperature", "vibration", "current", "voltage", "runtime_hours"],
  "Warehouse AGV": ["battery", "speed", "temperature", "vibration", "gps", "runtime_hours"],
  default: ["temperature", "vibration", "current", "voltage", "runtime_hours"],
};

export function sensorsFor(category: string): SensorKind[] {
  return loadouts[category] ?? loadouts["default"]!;
}

class VirtualEquipment {
  private sensors: VirtualSensor[];
  scenario: ScenarioId = "normal";

  constructor(
    readonly equipmentId: string,
    readonly deviceId: string,
    readonly category: string,
    seed: number,
  ) {
    this.sensors = sensorsFor(category).map((kind, i) => new VirtualSensor(kind, seed + i * 7));
  }

  setScenario(id: ScenarioId) {
    this.scenario = id;
    const { stress } = scenarios[id];
    for (const sensor of this.sensors) sensor.setStress(stress[sensor.kind] ?? 1);
  }

  tick(): TelemetryFrame {
    const scenario = scenarios[this.scenario];
    const readings = {} as Record<SensorKind, SensorReading>;
    let alarming = 0;
    for (const sensor of this.sensors) {
      const reading = sensor.read();
      readings[reading.sensor] = reading;
      if (isSensorAlarming(reading)) alarming += 1;
    }
    const state = scenario.deviceState ?? "online";
    const health =
      state === "offline" ? 0 : Math.max(8, Math.round(100 - alarming * 17 - (state === "degraded" ? 14 : 0)));
    return {
      equipmentId: this.equipmentId,
      deviceId: this.deviceId,
      scenario: this.scenario,
      state,
      readings,
      health,
      recordedAt: Date.now(),
    };
  }
}

class SimulationEngine {
  private fleet = new Map<string, VirtualEquipment>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private latest = new Map<string, TelemetryFrame>();
  private seed = 1;

  /** Registers (or returns) a virtual twin for an equipment record. */
  register(equipmentId: string, category: string): VirtualEquipment {
    let twin = this.fleet.get(equipmentId);
    if (!twin) {
      twin = new VirtualEquipment(equipmentId, `DEV-${equipmentId.replace(/\D/g, "").slice(-5) || this.seed}`, category, this.seed++);
      this.fleet.set(equipmentId, twin);
    }
    return twin;
  }

  setScenario(equipmentId: string, scenario: ScenarioId) {
    this.fleet.get(equipmentId)?.setScenario(scenario);
  }

  getSnapshot(equipmentId: string) {
    return this.latest.get(equipmentId);
  }

  start() {
    if (this.timer || typeof window === "undefined") return;
    this.publish();
    this.timer = setInterval(() => this.publish(), platformConfig.telemetryIntervalMs);
  }

  stop() {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
  }

  get running() {
    return this.timer !== null;
  }

  private publish() {
    for (const twin of this.fleet.values()) {
      const frame = twin.tick();
      this.latest.set(twin.equipmentId, frame);
      realtime.publish(topics.telemetry, frame);
      realtime.publish(topics.deviceStatus, {
        deviceId: frame.deviceId,
        equipmentId: frame.equipmentId,
        state: frame.state,
        lastSeen: frame.recordedAt,
      });

      const scenario = scenarios[twin.scenario];
      if (scenario.alert) {
        const alert: DeviceAlert = {
          id: `${twin.equipmentId}-${scenario.id}`,
          equipmentId: twin.equipmentId,
          deviceId: frame.deviceId,
          severity: scenario.severity,
          message: scenario.alert,
          raisedAt: frame.recordedAt,
        };
        realtime.publish(topics.deviceAlerts, alert);
      }
    }
  }
}

export const simulationEngine = new SimulationEngine();
