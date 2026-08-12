/**
 * Simulation scenarios — Architecture V3 · Volume 5 ("Simulation Scenarios").
 * A scenario adjusts sensor stress factors and the device state so the UI can
 * be validated against every operational condition before hardware exists.
 */
import type { SensorKind } from "./sensors";

export type ScenarioId =
  | "normal"
  | "low_battery"
  | "high_temperature"
  | "sensor_failure"
  | "motor_overload"
  | "maintenance_due"
  | "rfid_unauthorized"
  | "device_offline"
  | "gps_movement"
  | "emergency_shutdown";

export type Scenario = {
  id: ScenarioId;
  label: string;
  description: string;
  severity: "info" | "warning" | "critical";
  /** Multipliers applied to the sensor baselines. */
  stress: Partial<Record<SensorKind, number>>;
  deviceState?: "online" | "degraded" | "offline";
  alert?: string;
};

export const scenarios: Record<ScenarioId, Scenario> = {
  normal: {
    id: "normal", label: "Normal operation", severity: "info",
    description: "Nominal duty cycle across all virtual sensors.",
    stress: {}, deviceState: "online",
  },
  low_battery: {
    id: "low_battery", label: "Low battery", severity: "warning",
    description: "Traction battery discharging below the safe operating band.",
    stress: { battery: 0.22, voltage: 0.86 }, deviceState: "online",
    alert: "Battery state of charge below 25%",
  },
  high_temperature: {
    id: "high_temperature", label: "High temperature", severity: "critical",
    description: "Hydraulic and coolant temperatures exceeding threshold.",
    stress: { temperature: 1.42, current: 1.18 }, deviceState: "degraded",
    alert: "Coolant temperature above 95°C",
  },
  sensor_failure: {
    id: "sensor_failure", label: "Sensor failure", severity: "warning",
    description: "Vibration channel reporting implausible values.",
    stress: { vibration: 0.02 }, deviceState: "degraded",
    alert: "Vibration sensor not reporting",
  },
  motor_overload: {
    id: "motor_overload", label: "Motor overload", severity: "critical",
    description: "Drive current and vibration above rated duty.",
    stress: { current: 1.95, vibration: 3.4, temperature: 1.25 }, deviceState: "degraded",
    alert: "Drive motor current above rated load",
  },
  maintenance_due: {
    id: "maintenance_due", label: "Maintenance due", severity: "warning",
    description: "Runtime hours crossed the preventive maintenance interval.",
    stress: { vibration: 1.6 }, deviceState: "online",
    alert: "500-hour preventive maintenance interval reached",
  },
  rfid_unauthorized: {
    id: "rfid_unauthorized", label: "Unauthorized RFID access", severity: "critical",
    description: "Unregistered operator card presented at the equipment reader.",
    stress: {}, deviceState: "online",
    alert: "Unauthorized RFID card presented",
  },
  device_offline: {
    id: "device_offline", label: "Device offline", severity: "critical",
    description: "Edge controller lost connectivity to the broker.",
    stress: {}, deviceState: "offline",
    alert: "Edge device offline — last seen 4 min ago",
  },
  gps_movement: {
    id: "gps_movement", label: "GPS movement", severity: "info",
    description: "Asset moving between yard zones.",
    stress: { gps: 4.2, speed: 1.7 }, deviceState: "online",
  },
  emergency_shutdown: {
    id: "emergency_shutdown", label: "Emergency shutdown", severity: "critical",
    description: "Operator triggered E-stop; all drives de-energised.",
    stress: { current: 0.02, speed: 0.01, vibration: 0.05 }, deviceState: "degraded",
    alert: "Emergency stop activated",
  },
};

export const scenarioList = Object.values(scenarios);
