/**
 * Telemetry shapes — from docs/architecture/DATABASE_ARCHITECTURE_V3.md §2
 * (`telemetry`, `sensor_readings` tables). Matches the sensor set already
 * implemented in apps/web/src/services/simulation/sensors.ts.
 */

export type SensorKind =
  | "battery"
  | "temperature"
  | "humidity"
  | "vibration"
  | "current"
  | "voltage"
  | "gps"
  | "runtime_hours"
  | "speed"
  | "load";

export type TelemetryReading = {
  equipmentId: string;
  deviceId: string;
  recordedAt: string; // ISO 8601 UTC
  battery?: number;
  voltage?: number;
  current?: number;
  vibration?: number;
  temperature?: number;
  humidity?: number;
  speed?: number;
  runtimeHours?: number;
  latitude?: number;
  longitude?: number;
};

export type SensorReading = {
  telemetryId: string;
  sensorName: string;
  sensorType: SensorKind;
  sensorValue: number;
  sensorUnit: string;
  thresholdMin?: number;
  thresholdMax?: number;
  alertTriggered: boolean;
  recordedAt: string;
};
