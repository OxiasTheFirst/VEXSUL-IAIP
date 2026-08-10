"use client";

import { PageHeader } from "@/components/vexsul/page-header";
import { KpiCard } from "@/components/vexsul/kpi-card";
import { tooltipStyle } from "@/components/vexsul/chart-kit";
import { Activity, Clock, DollarSign, Gauge, TrendingUp, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const utilization = [
  { branch: "Apapa DC-1", util: 87 },
  { branch: "Ikeja DC-2", util: 82 },
  { branch: "Onitsha Yard", util: 74 },
  { branch: "Port Harcourt Terminal", util: 68 },
  { branch: "Ogun Plant", util: 91 },
];

const costTrend = Array.from({ length: 12 }).map((_, i) => ({
  m: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"][i],
  actual: 200 + Math.round(Math.sin(i / 2) * 40) + i * 6,
  budget: 240 + i * 4,
}));

const health = [
  { s: "Hydraulics", v: 84 },
  { s: "Electrical", v: 92 },
  { s: "Powertrain", v: 71 },
  { s: "Brakes", v: 88 },
  { s: "Cooling", v: 63 },
  { s: "Structural", v: 95 },
];

export default function Analytics() {
  return (
    <div>
      <PageHeader
        eyebrow="Insights"
        title="Fleet analytics"
        description="Cross-branch reliability, cost and utilization — for planners and reliability engineers."
      />
      <div className="space-y-4 p-4 lg:p-6">
        <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="MTBF" value="184h" delta="+12h" icon={Clock} accent="success" />
          <KpiCard label="MTTR" value="3h 42m" delta="-14m" trend="down" icon={Activity} accent="success" />
          <KpiCard label="Utilization" value="80.4%" delta="+2.1%" icon={Gauge} />
          <KpiCard label="Cost per hour" value="₦6.82" delta="-₦0.31" trend="down" icon={DollarSign} accent="gold" />
          <KpiCard label="Predicted failures (30d)" value="9" delta="-3" trend="down" icon={TrendingUp} accent="warning" />
          <KpiCard label="Active technicians" value="58" delta="+3" icon={Users} />
          <KpiCard label="OEE" value="82.1%" delta="+0.7%" icon={Gauge} accent="success" />
          <KpiCard label="Alerts / 100 assets" value="4.1" delta="-0.5" trend="down" icon={Activity} />
        </div>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
          <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border xl:col-span-2">
            <div className="mb-3">
              <h3 className="text-[14px] font-semibold">Maintenance cost · actual vs budget</h3>
              <p className="text-[11px] text-muted-foreground">Trailing 12 months · thousand NGN</p>
            </div>
            <div className="h-56 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={costTrend}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="m" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={35} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="actual" stroke="oklch(0.598 0.223 262)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="budget" stroke="oklch(0.744 0.135 84)" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border">
            <div className="mb-3">
              <h3 className="text-[14px] font-semibold">Component health</h3>
              <p className="text-[11px] text-muted-foreground">Fleet-wide subsystem index</p>
            </div>
            <div className="h-56 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={health}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="s" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <Radar dataKey="v" stroke="oklch(0.598 0.223 262)" fill="oklch(0.598 0.223 262)" fillOpacity={0.25} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border">
          <div className="mb-3">
            <h3 className="text-[14px] font-semibold">Branch utilization</h3>
            <p className="text-[11px] text-muted-foreground">Percent of asset-hours in productive use</p>
          </div>
          <div className="h-56 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={utilization} margin={{ left: 40 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis dataKey="branch" type="category" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={130} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="util" radius={[0, 4, 4, 0]} maxBarSize={22}>
                  {utilization.map((_, i) => (
                    <Cell key={i} fill="oklch(0.598 0.223 262)" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
