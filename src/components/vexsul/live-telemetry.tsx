"use client";

/**
 * Live telemetry panel — Architecture V3 · Volume 5.
 * Reads exclusively through `useTelemetry`, so switching the platform data
 * source from `simulation` to `live` requires zero changes here.
 */
import { Activity, AlertTriangle, Radio } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useTelemetry } from "@/hooks/use-telemetry";
import { isSensorAlarming, type SensorReading } from "@/services/simulation/sensors";
import { scenarioList, type ScenarioId } from "@/services/simulation/scenarios";
import { AnimatedNumber } from "@/components/vexsul/animated-number";

export const tooltipStyleLocal = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 10,
  fontSize: 11,
  color: "var(--foreground)",
} as const;

function SensorTile({ reading }: { reading: SensorReading }) {
  const alarming = isSensorAlarming(reading);
  const pct = Math.min(100, Math.max(0, ((reading.value - reading.min) / (reading.max - reading.min)) * 100));
  return (
    <div className={`rounded-md border p-3 ${alarming ? "border-destructive/40 bg-destructive/8" : "border-border bg-background"}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[10px] uppercase tracking-wider text-muted-foreground">{reading.label}</p>
        {alarming && <AlertTriangle className="h-3 w-3 shrink-0 text-destructive" />}
      </div>
      <p className={`text-mono mt-1 text-lg font-semibold ${alarming ? "text-destructive" : "text-foreground"}`}>
        <AnimatedNumber value={reading.value} decimals={reading.unit === "mm/s" ? 2 : reading.value % 1 === 0 ? 0 : 1} />
        <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">{reading.unit}</span>
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-[color:var(--surface-2)]">
        <div className={`h-full rounded-full ${alarming ? "bg-destructive" : "bg-primary"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function LiveTelemetryPanel({ equipmentId, category }: { equipmentId: string; category: string }) {
  const { frame, history, alerts, setScenario, connected } = useTelemetry(equipmentId, category);
  const readings = frame ? Object.values(frame.readings) : [];
  const tempKey = readings.find((r) => r.sensor === "temperature")?.sensor;
  const vibKey = readings.find((r) => r.sensor === "vibration")?.sensor;

  return (
    <div className="space-y-4">
      <div className="vx-card vx-card-hover bg-card p-4 ring-1 ring-inset ring-border sm:p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:justify-between">
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-semibold">Live sensor stream</h3>
            <p className="text-[11px] text-muted-foreground">
              Device {frame?.deviceId ?? "—"} · {connected ? "streaming" : "connecting"} · health {frame?.health ?? "—"}%
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground">
            <span className={`h-1.5 w-1.5 rounded-full ${connected ? "animate-pulse bg-[color:var(--success)]" : "bg-muted-foreground"}`} />
            {frame?.state ?? "offline"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {readings.map((r) => (
            <SensorTile key={r.sensor} reading={r} />
          ))}
          {readings.length === 0 && Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-[86px] rounded-md" />)}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="vx-card bg-card p-4 ring-1 ring-inset ring-border sm:p-5">
          <h4 className="text-[13px] font-semibold">Temperature trend</h4>
          <div className="mt-3 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="lt-temp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="t" stroke="var(--muted-foreground)" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} minTickGap={24} />
                <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={30} domain={["auto", "auto"]} />
                <Tooltip contentStyle={tooltipStyleLocal} />
                <Area type="monotone" dataKey={tempKey ?? "temperature"} stroke="var(--primary)" strokeWidth={2} fill="url(#lt-temp)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="vx-card bg-card p-4 ring-1 ring-inset ring-border sm:p-5">
          <h4 className="text-[13px] font-semibold">Vibration signature</h4>
          <div className="mt-3 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="t" stroke="var(--muted-foreground)" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} minTickGap={24} />
                <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} width={30} domain={["auto", "auto"]} />
                <Tooltip contentStyle={tooltipStyleLocal} />
                <Line type="monotone" dataKey={vibKey ?? "vibration"} stroke="var(--warning)" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="vx-card bg-card p-4 ring-1 ring-inset ring-border sm:p-5">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-primary" />
          <h4 className="text-[13px] font-semibold">Simulation scenarios</h4>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">Inject an operational condition into the virtual twin to validate alerting end to end.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {scenarioList.map((s) => (
            <button
              key={s.id}
              onClick={() => setScenario(s.id as ScenarioId)}
              title={s.description}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                frame?.scenario === s.id
                  ? "border-primary/50 bg-primary/15 text-primary"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="vx-card bg-card ring-1 ring-inset ring-border">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3 sm:px-5">
          <Activity className="h-4 w-4 text-muted-foreground" />
          <h4 className="text-[13px] font-semibold">Device alerts</h4>
        </div>
        {alerts.length === 0 ? (
          <p className="px-5 py-6 text-[12px] text-muted-foreground">No active alerts on this device.</p>
        ) : (
          <ul className="divide-y divide-border">
            {alerts.map((a) => (
              <li key={a.id + a.raisedAt} className="flex items-start gap-3 px-4 py-3 sm:px-5">
                <span
                  className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                    a.severity === "critical" ? "bg-destructive" : a.severity === "warning" ? "bg-[color:var(--warning)]" : "bg-primary"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-[13px] font-medium">{a.message}</p>
                  <p className="text-mono text-[10px] text-muted-foreground">
                    {a.deviceId} · {new Date(a.raisedAt).toLocaleTimeString("en-NG", { hour12: false })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
