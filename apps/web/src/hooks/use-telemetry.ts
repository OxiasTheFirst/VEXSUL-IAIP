"use client";

/**
 * Telemetry hooks — the single UI-facing entry point for live equipment data.
 * Backed by the simulation engine today, by MQTT/WebSocket in production.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { topics } from "@/lib/platform/config";
import { realtime } from "@/lib/platform/realtime";
import { simulationEngine, type DeviceAlert, type TelemetryFrame } from "@/services/simulation/engine";
import type { ScenarioId } from "@/services/simulation/scenarios";

export type TelemetryHistoryPoint = { t: string } & Record<string, number | string>;

export function useTelemetry(equipmentId: string, category: string, historyLength = 40) {
  const [frame, setFrame] = useState<TelemetryFrame | null>(null);
  const [history, setHistory] = useState<TelemetryHistoryPoint[]>([]);
  const [alerts, setAlerts] = useState<DeviceAlert[]>([]);
  const idRef = useRef(equipmentId);

  useEffect(() => {
    idRef.current = equipmentId;
    setHistory([]);
    setAlerts([]);
    simulationEngine.register(equipmentId, category);
    simulationEngine.start();

    const offTelemetry = realtime.subscribe<TelemetryFrame>(topics.telemetry, ({ payload }) => {
      if (payload.equipmentId !== idRef.current) return;
      setFrame(payload);
      setHistory((prev) => {
        const point: TelemetryHistoryPoint = {
          t: new Date(payload.recordedAt).toLocaleTimeString("en-NG", { hour12: false, minute: "2-digit", second: "2-digit" }),
        };
        for (const reading of Object.values(payload.readings)) point[reading.sensor] = reading.value;
        return [...prev, point].slice(-historyLength);
      });
    });

    const offAlerts = realtime.subscribe<DeviceAlert>(topics.deviceAlerts, ({ payload }) => {
      if (payload.equipmentId !== idRef.current) return;
      setAlerts((prev) => (prev.some((a) => a.id === payload.id) ? prev : [payload, ...prev].slice(0, 6)));
    });

    return () => {
      offTelemetry();
      offAlerts();
    };
  }, [equipmentId, category, historyLength]);

  const setScenario = useMemo(
    () => (scenario: ScenarioId) => simulationEngine.setScenario(equipmentId, scenario),
    [equipmentId],
  );

  return { frame, history, alerts, setScenario, connected: frame !== null };
}
