"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { PageHeader } from "@/components/vexsul/page-header";
import { KpiCard } from "@/components/vexsul/kpi-card";
import { StatusChip } from "@/components/vexsul/status-chip";
import { AnimatedNumber, Heartbeat } from "@/components/vexsul/animated-number";
import { OperationsMap } from "@/components/vexsul/operations-map";
import { RecordCard } from "@/components/vexsul/record-card";
import { MobileDashboard } from "@/components/vexsul/mobile-dashboard";
import { CreateWorkOrderDialog } from "@/components/vexsul/create-work-order-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { tooltipStyle, LegendDot } from "@/components/vexsul/chart-kit";

import { workOrderService, type WorkOrder } from "@/lib/services/work-order-service";
import { userService, type PlatformUser } from "@/lib/services/user-service";
import { authStore, type Session } from "@/lib/platform/auth";

// Removed static arrays
import { reportService, type AnalyticsSnapshot } from "@/lib/services/report-service";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Download,
  Filter,
  TrendingUp,
  Users,
  Wallet,
  PowerOff,
  PlusCircle,
  QrCode,
  FileBarChart2,
  CalendarDays,
  ArrowRight,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const chartColors = {
  primary: "oklch(0.598 0.223 262)",
  gold: "oklch(0.744 0.135 84)",
  success: "oklch(0.72 0.18 148)",
  warning: "oklch(0.77 0.16 71)",
  danger: "oklch(0.637 0.221 25)",
  muted: "oklch(0.377 0.017 250)",
};

function SectionLabel({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-border pb-1.5 pt-2">
      <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</h2>
      <span className="text-[11px] text-muted-foreground/80">{note}</span>
    </div>
  );
}

function exportDashboardSnapshot(snapshot: AnalyticsSnapshot | null) {
  if (!snapshot) {
    toast.error("Dashboard data is still loading");
    return;
  }
  const rows = [
    ["Metric", "Value"],
    ["Total Equipment", String(snapshot.totalAssets)],
    ["Online", String(snapshot.activeAssets)],
    ["Offline", String(snapshot.assetsUnderMaintenance)], // Mapping offline to maintenance for now
    ["Maintenance Due", String(snapshot.assetsUnderMaintenance)],
    ["Open Work Orders", String(snapshot.openWorkOrders)],
    ["Completed This Month", String(snapshot.completedWorkOrders)],
    ["Technicians", "N/A"], // Technicians count not stored in snapshot directly
    ["Monthly Cost (₦)", String(snapshot.monthlyCost)],
    ["Availability %", String(snapshot.uptimePercentage)],
  ];
  const csv = rows.map((r) => r.map((c) => JSON.stringify(c)).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `vexsul-dashboard-snapshot-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast.success("Dashboard snapshot exported");
}

export default function Dashboard() {
  // Render only the active variant. Rendering both trees simultaneously
  // (one hidden via `display:none`) mounts every Recharts
  // ResponsiveContainer in the hidden tree against a 0×0 ancestor, which
  // is exactly what triggers Recharts' "width(0) and height(0)" warning.
  // `useIsMobile` starts `false` (matching the server render, so there is
  // no hydration mismatch) and flips post-mount once the real viewport is
  // known, at which point only the correct dashboard — and its charts —
  // ever mounts.
  const isMobile = useIsMobile();
  return isMobile ? <MobileDashboard /> : <DesktopDashboard />;
}

function DesktopDashboard() {
  const [activeKinds, setActiveKinds] = useState<string[]>([]);
  const [snapshot, setSnapshot] = useState<AnalyticsSnapshot | null>(null);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [technicians, setTechnicians] = useState<PlatformUser[]>([]);
  const [session, setSession] = useState<Session | null>(null);

  // Analytics states
  const [maintenanceTrend, setMaintenanceTrend] = useState<any[]>([]);
  const [downtimeSeries, setDowntimeSeries] = useState<any[]>([]);
  const [availabilitySeries, setAvailabilitySeries] = useState<any[]>([]);
  const [costBreakdown, setCostBreakdown] = useState<any[]>([]);
  const [statusDistribution, setStatusDistribution] = useState<any[]>([]);

  useEffect(() => {
    setSession(authStore.getSession() ?? authStore.hydrate());
    const unsub = authStore.subscribe(setSession);
    
    reportService.getLatestSnapshot().then(setSnapshot);
    reportService.getDashboardAnalytics().then((data) => {
      if (data) {
        setMaintenanceTrend(data.maintenanceTrend || []);
        setDowntimeSeries(data.downtimeSeries || []);
        setAvailabilitySeries(data.availabilitySeries || []);
        setCostBreakdown(data.costBreakdown || []);
        setStatusDistribution(data.statusDistribution || []);
      }
    });
    workOrderService.list().then(setWorkOrders).catch(() => {});
    userService.list().then(setTechnicians).catch(() => {});

    return unsub;
  }, []);

  const visibleActivity: any[] = [];
  const activityKinds: string[] = [];
  const activeCompany = session?.user?.company;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={`Operations Command Center ${activeCompany ? `· ${activeCompany.name}` : ""}`}
        title={`Good morning, ${session?.user?.firstName || "User"}`}
        description={`${snapshot?.totalAssets || 0} assets under management.`}
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-2 py-1 text-[11px] text-muted-foreground">
              <Heartbeat /> Live telemetry
            </span>
            <span className="text-mono text-[11px] text-muted-foreground">Last sync 12s ago</span>
          </>
        }
        actions={
          <>
            <button
              onClick={() => toast.info("Jul 1 – Jul 26", { description: "Custom date range picking arrives with the analytics backend." })}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium text-foreground transition-colors hover:bg-[color:var(--surface-2)]"
            >
              <CalendarDays className="h-3.5 w-3.5" /> Jul 1 – Jul 26
            </button>
            <button
              onClick={() => exportDashboardSnapshot(snapshot)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium text-foreground transition-colors hover:bg-[color:var(--surface-2)]"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
          </>
        }
      />

      <div className="space-y-4 p-4 lg:p-6">
        {/* Live status bar */}
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-border ring-1 ring-inset ring-border lg:grid-cols-4">
          {[
            { l: "Assets running", v: snapshot?.activeAssets ?? 0, tone: "success" as const },
            { l: "Critical alerts", v: snapshot?.criticalAlerts ?? 0, tone: "danger" as const },
            { l: "Technicians online", v: technicians.length, tone: "primary" as const },
            { l: "Avg response", v: 0, suffix: " min", tone: "warning" as const },
          ].map((s) => (
            <div key={s.l} className="flex items-center gap-3 bg-[color:var(--surface)] px-4 py-3">
              <Heartbeat tone={s.tone} />
              <div className="min-w-0">
                <p className="truncate text-[10px] uppercase tracking-wider text-muted-foreground">{s.l}</p>
                <p className="text-mono text-[17px] font-semibold">
                  <AnimatedNumber value={s.v} suffix={s.suffix} />
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 gap-2 xs:grid-cols-2 lg:grid-cols-4">
          <CreateWorkOrderDialog
            trigger={
              <button className="group flex items-center gap-2.5 rounded-md border border-border bg-[color:var(--surface)] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-[color:var(--surface-2)]">
                <div className="grid h-8 w-8 place-items-center rounded-md bg-primary/12 text-primary ring-1 ring-inset ring-primary/25">
                  <ClipboardList className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <span className="flex-1 text-[12px] font-medium">Create Work Order</span>
                <PlusCircle className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-primary" />
              </button>
            }
          />
          {[
            { l: "Register Asset", i: Boxes, href: "/app/assets" },
            { l: "Scan QR Passport", i: QrCode, href: "/app/assets" },
            { l: "Generate Report", i: FileBarChart2, href: "/app/reports" },
          ].map((a) => (
            <Link
              key={a.l}
              href={a.href}
              className="group flex items-center gap-2.5 rounded-md border border-border bg-[color:var(--surface)] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-[color:var(--surface-2)]"
            >
              <div className="grid h-8 w-8 place-items-center rounded-md bg-primary/12 text-primary ring-1 ring-inset ring-primary/25">
                <a.i className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <span className="flex-1 text-[12px] font-medium">{a.l}</span>
              <PlusCircle className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-primary" />
            </Link>
          ))}
        </div>

        {/* Fleet health KPIs */}
        <SectionLabel title="Fleet health" note="Real-time asset posture" />
        <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Total Equipment" numeric={snapshot?.totalAssets ?? 0} delta="" trend="up" icon={Boxes} hint="Across all branches" />
          <KpiCard label="Online" numeric={snapshot?.activeAssets ?? 0} live delta="" trend="up" icon={CheckCircle2} accent="success" hint={`${snapshot?.uptimePercentage ?? 0}% availability`} />
          <KpiCard label="Offline" numeric={snapshot?.assetsUnderMaintenance ?? 0} delta="" trend="down" icon={PowerOff} hint="Offline units" />
          <KpiCard label="Maintenance Due" numeric={snapshot?.assetsUnderMaintenance ?? 0} live delta="" trend="up" icon={AlertTriangle} accent="warning" hint="Next 7 days" />
        </div>

        {/* Work & cost KPIs */}
        <SectionLabel title="Work & cost" note="Month to date · Naira" />
        <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Open Work Orders" numeric={snapshot?.openWorkOrders ?? 0} delta="" trend="up" icon={ClipboardList} hint={`${snapshot?.criticalAlerts ?? 0} critical`} />
          <KpiCard label="Completed" numeric={snapshot?.completedWorkOrders ?? 0} delta="" trend="up" icon={Activity} accent="success" hint="Month to date" />
          <KpiCard label="Technicians" numeric={technicians.length} delta="" trend="up" icon={Users} hint="Total users" />
          <KpiCard label="Monthly Cost" numeric={(snapshot?.monthlyCost ?? 0) / 1_000_000} decimals={2} prefix="₦" suffix="m" delta="" trend="down" icon={Wallet} accent="gold" hint="Month to date" />
        </div>

        {/* Command hero chart */}
        <div className="overflow-hidden vx-card vx-card-hover bg-card ring-1 ring-inset ring-border">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <div>
              <h3 className="flex items-center gap-2 text-[14px] font-semibold">
                Fleet availability <Heartbeat />
              </h3>
              <p className="text-[11px] text-muted-foreground">Availability vs utilization · trailing 24 hours</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <LegendDot color={chartColors.primary} label="Availability %" />
              <LegendDot color={chartColors.gold} label="Utilization %" />
              <span className="text-mono rounded border border-border bg-[color:var(--surface)] px-1.5 py-0.5 text-foreground">{snapshot?.uptimePercentage ?? 0}%</span>
            </div>
          </div>
          <div className="h-56 p-2 sm:h-64 sm:p-4">
            {availabilitySeries.length === 0 ? (
              <div className="grid h-full place-items-center rounded-lg border border-dashed border-border text-[12px] text-muted-foreground">No data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={availabilitySeries}>
                  <defs>
                    <linearGradient id="avail" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartColors.primary} stopOpacity={0.5} />
                      <stop offset="100%" stopColor={chartColors.primary} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} interval={3} />
                  <YAxis domain={[60, 100]} stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={32} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="value" stroke={chartColors.primary} strokeWidth={2} fill="url(#avail)" />
                  <Line type="monotone" dataKey="utilization" stroke={chartColors.gold} strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Operations map */}
        <OperationsMap />

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
          <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border xl:col-span-2">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-[14px] font-semibold">Maintenance trend</h3>
                <p className="text-[11px] text-muted-foreground">Planned vs unplanned interventions · 7 months</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                <LegendDot color={chartColors.primary} label="Planned" />
                <LegendDot color={chartColors.gold} label="Unplanned" />
              </div>
            </div>
            <div className="h-56 sm:h-64">
              {maintenanceTrend.length === 0 ? (
                <div className="grid h-full place-items-center rounded-lg border border-dashed border-border text-[12px] text-muted-foreground">No data available</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={maintenanceTrend}>
                    <defs>
                      <linearGradient id="planned" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColors.primary} stopOpacity={0.45} />
                        <stop offset="100%" stopColor={chartColors.primary} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="unplanned" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColors.gold} stopOpacity={0.35} />
                        <stop offset="100%" stopColor={chartColors.gold} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
                    <XAxis dataKey="name" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="preventive" stroke={chartColors.primary} strokeWidth={2} fill="url(#planned)" />
                    <Area type="monotone" dataKey="corrective" stroke={chartColors.gold} strokeWidth={2} fill="url(#unplanned)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border">
            <div className="mb-4">
              <h3 className="text-[14px] font-semibold">Equipment status</h3>
              <p className="text-[11px] text-muted-foreground">Fleet-wide distribution</p>
            </div>
            <div className="h-40">
              {statusDistribution.length === 0 ? (
                <div className="grid h-full place-items-center rounded-lg border border-dashed border-border text-[12px] text-muted-foreground">No data available</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusDistribution} dataKey="value" innerRadius={48} outerRadius={70} paddingAngle={2} stroke="none">
                      {statusDistribution.map((_, i) => (
                        <Cell key={i} fill={[chartColors.success, chartColors.warning, chartColors.muted][i]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="mt-2 space-y-1.5">
              {statusDistribution.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between text-[12px]">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="h-2 w-2 rounded-sm" style={{ background: [chartColors.success, chartColors.warning, chartColors.muted][i] }} />
                    {s.name}
                  </div>
                  <span className="text-mono font-medium text-foreground">{s.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
          {/* Priority work orders */}
          <div className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border xl:col-span-2">
            <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
              <div>
                <h3 className="text-[14px] font-semibold">Priority work orders</h3>
                <p className="text-[11px] text-muted-foreground">Requires attention today</p>
              </div>
              <Link href="/app/work-orders" className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="md:hidden">
              {workOrders.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">No open work orders</div>
              ) : (
                workOrders.slice(0, 5).map((w) => (
                  <RecordCard
                    key={w.id}
                    eyebrow={w.workOrderNumber || w.id}
                    title={w.title}
                    meta={w.equipment?.assetCode || w.equipmentId}
                    status={<StatusChip tone={(w.priority === "critical" ? "critical-p" : w.priority) as any} />}
                    fields={[
                      { label: "Technician", value: w.assignedUser ? `${w.assignedUser.firstName} ${w.assignedUser.lastName}` : "Unassigned" },
                      { label: "Status", value: <StatusChip tone={w.status as any} /> },
                      { label: "ETA", value: <span className="text-mono">{w.scheduledDate ? new Date(w.scheduledDate).toLocaleDateString() : "TBD"}</span> },
                    ]}
                  />
                ))
              )}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="px-5 py-2 font-medium">Order</th>
                    <th className="px-3 py-2 font-medium">Asset</th>
                    <th className="px-3 py-2 font-medium">Technician</th>
                    <th className="px-3 py-2 font-medium">Priority</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-5 py-2 font-medium">ETA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {workOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-6 text-center text-[12px] text-muted-foreground">No work orders found.</td>
                    </tr>
                  ) : (
                    workOrders.slice(0, 5).map((w) => (
                      <tr key={w.id} className="transition-colors hover:bg-[color:var(--surface)]">
                        <td className="px-5 py-3">
                          <div className="text-mono text-[11px] text-muted-foreground">{w.workOrderNumber || w.id}</div>
                          <div className="mt-0.5 truncate font-medium text-foreground">{w.title}</div>
                        </td>
                        <td className="px-3 py-3 text-mono text-[11px] text-muted-foreground">{w.equipment?.assetCode || w.equipmentId}</td>
                        <td className="px-3 py-3 text-muted-foreground">{w.assignedUser ? `${w.assignedUser.firstName} ${w.assignedUser.lastName}` : "Unassigned"}</td>
                        <td className="px-3 py-3">
                          <StatusChip tone={(w.priority === "critical" ? "critical-p" : w.priority) as any} />
                        </td>
                        <td className="px-3 py-3">
                          <StatusChip tone={w.status as any} />
                        </td>
                        <td className="px-5 py-3 text-mono text-[11px] text-muted-foreground">{w.scheduledDate ? new Date(w.scheduledDate).toLocaleDateString() : "TBD"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity */}
          <div className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border">
            <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
              <h3 className="flex items-center gap-2 text-[14px] font-semibold">
                Activity stream <Heartbeat tone="primary" />
              </h3>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="text-muted-foreground hover:text-foreground" aria-label="Filter activity">
                    <Filter className="h-3.5 w-3.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {activityKinds.map((kind) => (
                    <DropdownMenuCheckboxItem
                      key={kind}
                      checked={activeKinds.includes(kind)}
                      onCheckedChange={(checked) =>
                        setActiveKinds((prev) => (checked ? [...prev, kind] : prev.filter((k) => k !== kind)))
                      }
                      onSelect={(e) => e.preventDefault()}
                    >
                      {kind}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <ul className="divide-y divide-border">
              {visibleActivity.length === 0 && (
                <li className="px-5 py-6 text-center text-[12px] text-muted-foreground">No activity matches the current filter.</li>
              )}
              {visibleActivity.map((a, i) => (
                <li key={i} className="flex items-start gap-3 px-5 py-3 transition-colors hover:bg-[color:var(--surface)]">
                  <div className="text-mono w-10 shrink-0 pt-0.5 text-[10px] text-muted-foreground">{a.at}</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] leading-snug text-foreground">
                      <span className="font-semibold">{a.user}</span> <span className="text-muted-foreground">{a.action}</span>{" "}
                      <span className="text-mono text-[11px]">{a.target}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Technicians + cost */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
          <div className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border xl:col-span-2">
            <div className="border-b border-border px-4 py-3 sm:px-5">
              <h3 className="text-[14px] font-semibold">Technician performance</h3>
              <p className="text-[11px] text-muted-foreground">Closed work orders and SLA compliance · month to date</p>
            </div>
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-2 font-medium">Technician</th>
                  <th className="px-3 py-2 font-medium">Branch</th>
                  <th className="px-3 py-2 font-medium">Closed</th>
                  <th className="px-3 py-2 font-medium">SLA</th>
                  <th className="px-5 py-2 font-medium">Avg time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {technicians.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-6 text-center text-[12px] text-muted-foreground">No technicians found.</td>
                  </tr>
                ) : (
                  technicians.slice(0, 5).map((t) => (
                    <tr key={t.id} className="transition-colors hover:bg-[color:var(--surface)]">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="grid h-6 w-6 place-items-center rounded bg-primary/12 text-[10px] font-bold text-primary ring-1 ring-inset ring-primary/25">
                            {t.name ? t.name.substring(0, 2).toUpperCase() : "U"}
                          </span>
                          <span className="font-medium">{t.name || "Unknown User"}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-muted-foreground">Main</td>
                      <td className="px-3 py-3 text-mono">-</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[color:var(--surface-2)]">
                            <div className="h-full bg-[color:var(--success)]" style={{ width: "100%" }} />
                          </div>
                          <span className="text-mono text-[11px]">100%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-mono text-[11px] text-muted-foreground">-</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border">
            <div className="mb-4">
              <h3 className="text-[14px] font-semibold">Cost breakdown</h3>
              <p className="text-[11px] text-muted-foreground">Month to date · ₦ millions</p>
            </div>
            <div className="h-56">
              {costBreakdown.length === 0 ? (
                <div className="grid h-full place-items-center rounded-lg border border-dashed border-border text-[12px] text-muted-foreground">No data available</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={costBreakdown} layout="vertical" margin={{ left: 8 }}>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" horizontal={false} />
                    <XAxis type="number" stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={72} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`₦${v}`, "Spend"]} />
                    <Bar dataKey="value" fill={chartColors.gold} radius={[0, 4, 4, 0]} maxBarSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Downtime */}
        <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold">Downtime analysis</h3>
              <p className="text-[11px] text-muted-foreground">Weekly unavailability hours · trailing 8 weeks</p>
            </div>
            <div className="flex items-center gap-1 text-[12px] text-[color:var(--success)]">
              <TrendingUp className="h-3.5 w-3.5 rotate-180" /> -34% vs previous period
            </div>
          </div>
          <div className="h-56">
            {downtimeSeries.length === 0 ? (
              <div className="grid h-full place-items-center rounded-lg border border-dashed border-border text-[12px] text-muted-foreground">No data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={downtimeSeries}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="hours" fill={chartColors.primary} radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
