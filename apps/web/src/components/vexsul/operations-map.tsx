"use client";

import { useState } from "react";
export type EquipmentStatus = "operational" | "maintenance" | "offline" | "critical";

const sites = [
  { id: "S1", name: "Apapa DC-1", type: "Distribution Centre", city: "Apapa · Lagos", assets: 214, alerts: 2, status: "operational" as EquipmentStatus, x: 17, y: 74 },
  { id: "S2", name: "Ikeja DC-2", type: "Warehouse", city: "Ikeja · Lagos", assets: 188, alerts: 0, status: "operational" as EquipmentStatus, x: 19, y: 68 },
  { id: "S3", name: "Ogun Plant", type: "Manufacturing", city: "Abeokuta · Ogun", assets: 312, alerts: 1, status: "maintenance" as EquipmentStatus, x: 24, y: 63 },
  { id: "S4", name: "Ibadan Hub", type: "Distribution Centre", city: "Ibadan · Oyo", assets: 96, alerts: 0, status: "operational" as EquipmentStatus, x: 26, y: 56 },
  { id: "S5", name: "Onitsha Yard", type: "Industrial Site", city: "Onitsha · Anambra", assets: 156, alerts: 1, status: "operational" as EquipmentStatus, x: 52, y: 66 },
  { id: "S6", name: "Aba Works", type: "Manufacturing", city: "Aba · Abia", assets: 74, alerts: 0, status: "operational" as EquipmentStatus, x: 60, y: 74 },
  { id: "S7", name: "Port Harcourt Terminal", type: "Port Terminal", city: "Port Harcourt · Rivers", assets: 244, alerts: 3, status: "critical" as EquipmentStatus, x: 57, y: 84 },
  { id: "S8", name: "Kaduna Depot", type: "Fleet Depot", city: "Kaduna · Kaduna", assets: 62, alerts: 0, status: "operational" as EquipmentStatus, x: 44, y: 30 },
  { id: "S9", name: "Kano North", type: "Warehouse", city: "Kano · Kano", assets: 58, alerts: 1, status: "maintenance" as EquipmentStatus, x: 52, y: 16 },
];
import { Heartbeat } from "./animated-number";
import { MapPin, Radio } from "lucide-react";

const toneFor = (s: string) =>
  s === "critical" ? "var(--destructive)" : s === "maintenance" ? "var(--warning)" : "var(--success)";

/** Industrial Operations Map — stylised Nigeria footprint with live site nodes. */
export function OperationsMap() {
  const [active, setActive] = useState(sites[0].id);
  const current = sites.find((s) => s.id === active) ?? sites[0];

  return (
    <div className="overflow-hidden vx-card vx-card-hover bg-card ring-1 ring-inset ring-border">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div>
          <h3 className="flex items-center gap-2 text-[14px] font-semibold">
            Industrial operations map
            <span className="inline-flex items-center gap-1.5 rounded border border-border bg-[color:var(--surface)] px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              <Heartbeat /> live
            </span>
          </h3>
          <p className="text-[11px] text-muted-foreground">9 active sites across Nigeria · telemetry streaming</p>
        </div>
        <div className="hidden items-center gap-3 text-[11px] text-muted-foreground sm:flex">
          <Legend color="var(--success)" label="Operational" />
          <Legend color="var(--warning)" label="Maintenance" />
          <Legend color="var(--destructive)" label="Critical" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr]">
        <div className="bg-grid relative aspect-[4/3] border-b border-border lg:aspect-auto lg:min-h-[340px] lg:border-b-0 lg:border-r">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
            {/* Stylised Nigeria outline */}
            <path
              d="M12 62 L14 44 L20 30 L30 22 L40 16 L52 10 L64 14 L72 24 L78 34 L74 46 L78 58 L70 72 L62 86 L50 90 L38 84 L26 80 L16 72 Z"
              fill="color-mix(in oklab, var(--primary) 8%, transparent)"
              stroke="color-mix(in oklab, var(--primary) 45%, transparent)"
              strokeWidth="0.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {sites.map((s) => {
            const isActive = s.id === active;
            return (
              <button
                key={s.id}
                onMouseEnter={() => setActive(s.id)}
                onClick={() => setActive(s.id)}
                className="group absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                aria-label={s.name}
              >
                <span
                  className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full opacity-30"
                  style={{ background: toneFor(s.status), animationDuration: "2.6s" }}
                />
                <span
                  className="relative block rounded-full ring-2 ring-background transition-transform group-hover:scale-125"
                  style={{
                    background: toneFor(s.status),
                    width: isActive ? 12 : 9,
                    height: isActive ? 12 : 9,
                    boxShadow: `0 0 0 4px color-mix(in oklab, ${toneFor(s.status)} 18%, transparent)`,
                  }}
                />
                <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded border border-border bg-popover px-1.5 py-0.5 text-[9px] text-foreground opacity-0 transition-opacity group-hover:opacity-100">
                  {s.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col">
          <div className="border-b border-border bg-[color:var(--surface)] p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{current.type}</p>
                <p className="text-[14px] font-semibold">{current.name}</p>
                <p className="flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="h-3 w-3" /> {current.city}</p>
              </div>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: toneFor(current.status) }} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Metric label="Assets" value={current.assets.toLocaleString()} />
              <Metric label="Open alerts" value={String(current.alerts)} tone={current.alerts > 0 ? "warn" : undefined} />
            </div>
          </div>
          <ul className="max-h-[260px] flex-1 divide-y divide-border overflow-y-auto">
            {sites.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => setActive(s.id)}
                  className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-[color:var(--surface)] ${s.id === active ? "bg-[color:var(--surface)]" : ""}`}
                >
                  <Radio className="h-3.5 w-3.5" style={{ color: toneFor(s.status) }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-medium">{s.name}</span>
                    <span className="block truncate text-[10px] text-muted-foreground">{s.city}</span>
                  </span>
                  <span className="text-mono text-[11px] text-muted-foreground">{s.assets}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: "warn" }) {
  return (
    <div className="rounded-md border border-border bg-background px-2.5 py-2">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`text-mono text-[15px] font-semibold ${tone === "warn" ? "text-[color:var(--warning)]" : ""}`}>{value}</p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} /> {label}
    </span>
  );
}
