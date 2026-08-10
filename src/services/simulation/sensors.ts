/**
 * Virtual sensor models — Architecture V3 · Volume 5 ("Supported Sensors").
 *
 * Each sensor is a small stateful signal generator: it owns a baseline, a
 * drift model and realistic bounds, so telemetry widgets never receive
 * hardcoded values. The emitted `SensorReading` shape matches the
 * `sensor_readings` table in Volume 2.
 */

export type SensorKind =
  | "battery" | "temperature" | "humidity" | "vibration"
  | "current" | "voltage" | "gps" | "runtime_hours" | "speed" | "load";

export type SensorReading = {
  sensor: SensorKind;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  warnAbove?: number;
  warnBelow?: number;
  recordedAt: number;
};

type SensorSpec = {
  label: string;
  unit: string;
  min: number;
  max: number;
  baseline: number;
  volatility: number;
  decimals: number;
  warnAbove?: number;
  warnBelow?: number;
};

export const sensorSpecs: Record<SensorKind, SensorSpec> = {
  battery:       { label: "Battery",       unit: "%",    min: 0,   max: 100,  baseline: 84,   volatility: 0.35, decimals: 0, warnBelow: 25 },
  temperature:   { label: "Temperature",   unit: "°C",   min: 18,  max: 130,  baseline: 71,   volatility: 1.6,  decimals: 1, warnAbove: 95 },
  humidity:      { label: "Humidity",      unit: "%RH",  min: 25,  max: 98,   baseline: 68,   volatility: 1.1,  decimals: 0, warnAbove: 90 },
  vibration:     { label: "Vibration",     unit: "mm/s", min: 0,   max: 12,   baseline: 1.8,  volatility: 0.22, decimals: 2, warnAbove: 6 },
  current:       { label: "Current",       unit: "A",    min: 0,   max: 240,  baseline: 96,   volatility: 6,    decimals: 1, warnAbove: 190 },
  voltage:       { label: "Voltage",       unit: "V",    min: 180, max: 260,  baseline: 232,  volatility: 2.2,  decimals: 1, warnBelow: 200 },
  gps:           { label: "GPS drift",     unit: "m",    min: 0,   max: 40,   baseline: 4,    volatility: 1.4,  decimals: 1 },
  runtime_hours: { label: "Runtime",       unit: "h",    min: 0,   max: 99999,baseline: 0,    volatility: 0,    decimals: 1 },
  speed:         { label: "Travel speed",  unit: "km/h", min: 0,   max: 22,   baseline: 7.4,  volatility: 1.3,  decimals: 1 },
  load:          { label: "Load cell",     unit: "kg",   min: 0,   max: 4500, baseline: 1750, volatility: 180,  decimals: 0 },
};

/** Deterministic-ish pseudo random so charts look organic but stable per seed. */
function noise(seed: number, step: number) {
  const x = Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

export class VirtualSensor {
  private step = 0;
  private value: number;

  constructor(
    readonly kind: SensorKind,
    private readonly seed: number,
    /** Multiplies the baseline — used by scenarios (e.g. overheating = 1.35). */
    private stress = 1,
  ) {
    this.value = sensorSpecs[kind].baseline * stress;
  }

  setStress(stress: number) {
    this.stress = stress;
  }

  read(): SensorReading {
    const spec = sensorSpecs[this.kind];
    this.step += 1;
    const target = spec.baseline * this.stress;
    const wander = noise(this.seed, this.step) * spec.volatility * 2;
    const pull = (target - this.value) * 0.18;
    this.value = Math.min(spec.max, Math.max(spec.min, this.value + pull + wander));
    const factor = 10 ** spec.decimals;
    return {
      sensor: this.kind,
      label: spec.label,
      unit: spec.unit,
      value: Math.round(this.value * factor) / factor,
      min: spec.min,
      max: spec.max,
      warnAbove: spec.warnAbove,
      warnBelow: spec.warnBelow,
      recordedAt: Date.now(),
    };
  }
}

export function isSensorAlarming(reading: SensorReading) {
  if (reading.warnAbove !== undefined && reading.value >= reading.warnAbove) return true;
  if (reading.warnBelow !== undefined && reading.value <= reading.warnBelow) return true;
  return false;
}
