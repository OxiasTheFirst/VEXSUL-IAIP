"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
const availabilitySeries = Array.from({ length: 24 }, (_, i) => {
  const base = 92 + Math.sin(i / 2.6) * 3.4;
  return {
    t: `${String(i).padStart(2, "0")}:00`,
    availability: Number((base + (i % 5 === 0 ? 1.2 : 0)).toFixed(1)),
    utilization: Number((base - 12 + Math.cos(i / 3.1) * 5).toFixed(1)),
    alerts: i % 7 === 0 ? 3 : i % 4 === 0 ? 1 : 0,
  };
});

const maintenanceTrend = [
  { m: "Jan", planned: 210, unplanned: 44 },
  { m: "Feb", planned: 232, unplanned: 51 },
  { m: "Mar", planned: 258, unplanned: 39 },
  { m: "Apr", planned: 271, unplanned: 47 },
  { m: "May", planned: 290, unplanned: 41 },
  { m: "Jun", planned: 304, unplanned: 36 },
  { m: "Jul", planned: 316, unplanned: 28 },
];

const colors = {
  primary: "oklch(0.598 0.223 262)",
  gold: "oklch(0.744 0.135 84)",
};

/** Compact, touch-friendly charts for the mobile dashboard (lazy loaded). */
export default function MobileCharts() {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-[11px] uppercase tracking-wider text-muted-foreground">Fleet availability · 24h</p>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={availabilitySeries} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="mAvail" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors.primary} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={colors.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 9 }} interval={5} stroke="currentColor" className="text-muted-foreground" />
              <YAxis domain={[80, 100]} tick={{ fontSize: 9 }} stroke="currentColor" className="text-muted-foreground" />
              <Tooltip
                contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 11 }}
              />
              <Area type="monotone" dataKey="availability" stroke={colors.primary} fill="url(#mAvail)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <p className="mb-2 text-[11px] uppercase tracking-wider text-muted-foreground">Planned vs unplanned maintenance</p>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={maintenanceTrend} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" vertical={false} />
              <XAxis dataKey="m" tick={{ fontSize: 9 }} stroke="currentColor" className="text-muted-foreground" />
              <YAxis tick={{ fontSize: 9 }} stroke="currentColor" className="text-muted-foreground" />
              <Tooltip
                cursor={{ fill: "var(--surface-2)" }}
                contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 11 }}
              />
              <Bar dataKey="planned" fill={colors.primary} radius={[3, 3, 0, 0]} />
              <Bar dataKey="unplanned" fill={colors.gold} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
