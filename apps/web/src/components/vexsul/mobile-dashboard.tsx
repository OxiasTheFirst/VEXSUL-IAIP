"use client";

import Link from "next/link";
import { lazy, Suspense, useState } from "react";
import { Activity, AlertTriangle, ArrowRight, Bell, Boxes, CalendarDays, CheckCircle2, ChevronDown, ClipboardList, FileBarChart2, HardHat, PowerOff, QrCode, Wrench } from "lucide-react";
import { AnimatedNumber, Heartbeat } from "./animated-number";
import { StatusChip } from "./status-chip";
import { cn } from "@/lib/utils";
import { type Priority, type WorkOrderStatus } from "@/lib/types";

const workOrders = [
  { id: "WO-2026-01184", title: "Hydraulic leak — mast cylinder", equipment: "FLK-04022", assignee: "Chioma Nwosu", priority: "high" as Priority, status: "in_progress" as WorkOrderStatus, created: "2026-07-22", eta: "2026-07-27" },
  { id: "WO-2026-01185", title: "Load moment sensor recalibration", equipment: "CRN-30014", assignee: "Esther Udo", priority: "critical" as Priority, status: "pending" as WorkOrderStatus, created: "2026-07-24", eta: "2026-07-26" },
  { id: "WO-2026-01186", title: "Quarterly PM — 500h service", equipment: "FLK-04021", assignee: "Adebayo Ogunleye", priority: "medium" as Priority, status: "pending" as WorkOrderStatus, created: "2026-07-25", eta: "2026-07-30" },
  { id: "WO-2026-01187", title: "Coolant temperature threshold", equipment: "GEN-11002", assignee: "Ibrahim Musa", priority: "high" as Priority, status: "pending" as WorkOrderStatus, created: "2026-07-23", eta: "2026-07-29" },
  { id: "WO-2026-01188", title: "Bearing replacement — drive axle", equipment: "MFG-88014", assignee: "Samuel Adeyemi", priority: "medium" as Priority, status: "in_progress" as WorkOrderStatus, created: "2026-07-21", eta: "2026-07-28" },
  { id: "WO-2026-01189", title: "Firmware update — telematics module", equipment: "WHE-22011", assignee: "Amina Bello", priority: "low" as Priority, status: "completed" as WorkOrderStatus, created: "2026-07-18", eta: "2026-07-20" },
  { id: "WO-2026-01190", title: "Battery cell diagnostic", equipment: "FLK-04030", assignee: "Chinedu Okafor", priority: "medium" as Priority, status: "pending" as WorkOrderStatus, created: "2026-07-25", eta: "2026-07-31" },
];

const activity = [
  { at: "10:42", user: "Chioma Nwosu", action: "closed sub-task", target: "WO-2026-01184 · Seal replacement" },
  { at: "10:31", user: "System", action: "raised critical alert on", target: "CRN-30014 (Load moment >108%)" },
  { at: "09:58", user: "Adebayo Ogunleye", action: "uploaded 3 photos to", target: "WO-2026-01186" },
  { at: "09:12", user: "Ibrahim Musa", action: "requested parts for", target: "WO-2026-01187 · Coolant hose kit" },
  { at: "08:47", user: "Esther Udo", action: "acknowledged", target: "WO-2026-01185" },
  { at: "08:20", user: "Amina Bello", action: "signed off", target: "PM checklist · WHE-22011" },
];
import { reportService, type AnalyticsSnapshot } from "@/lib/services/report-service";
import { notificationService, type Notification } from "@/lib/services/notification-service";
import { useEffect } from "react";

const MobileCharts = lazy(() => import("./mobile-charts"));

/* ---------------------------------------------------------------- section */

function Section({
  title,
  note,
  action,
  children,
  defaultOpen = true,
  collapsible = true,
}: {
  title: string;
  note?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  collapsible?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="overflow-hidden vx-card">
      <div className="flex min-h-14 items-center gap-2 px-4">
        <button
          type="button"
          onClick={() => collapsible && setOpen((v) => !v)}
          aria-expanded={collapsible ? open : undefined}
          className="-mx-2 flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-md px-2 text-left"
        >
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold text-foreground">{title}</span>
            {note && <span className="block truncate text-[11px] text-muted-foreground">{note}</span>}
          </span>
          {collapsible && (
            <ChevronDown
              className={cn("ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300", open && "rotate-180")}
            />
          )}
        </button>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border p-3">{children}</div>
        </div>
      </div>
    </section>
  );
}

function ViewAll({ to, label = "View all" }: { to: string; label?: string }) {
  return (
    <Link
      href={to}
      className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-[12px] font-semibold text-primary active:bg-primary/10"
    >
      {label} <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  );
}

/* ------------------------------------------------------------- dashboard */

export function MobileDashboard() {
  const [snapshot, setSnapshot] = useState<AnalyticsSnapshot | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    reportService.getLatestSnapshot().then(setSnapshot);
    notificationService.list().then(setNotifications);
  }, []);

  return (
    <div className="animate-fade-in space-y-3 p-3 pb-6">
      {/* Greeting */}
      <header className="px-1 pt-2">
        <p className="text-mono text-[10px] uppercase tracking-[0.16em] text-primary">Command Center · Apapa DC-1</p>
        <h1 className="mt-1 text-[22px] font-semibold leading-tight text-foreground">Good morning, Esther</h1>
        <p className="mt-1 flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <Heartbeat /> Live telemetry · synced 12s ago
        </p>
      </header>

      {/* 1 — Operations overview (swipeable KPIs) */}
      <div className="-mx-3 overflow-x-auto px-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex snap-x snap-mandatory gap-3">
            {[
              { l: "Equipment Running", v: snapshot?.activeAssets ?? 0, i: CheckCircle2, tone: "success" as const },
              { l: "Equipment Offline", v: snapshot?.assetsUnderMaintenance ?? 0, i: PowerOff, tone: "danger" as const },
              { l: "Maintenance Due", v: snapshot?.assetsUnderMaintenance ?? 0, i: Wrench, tone: "warning" as const },
              { l: "Critical Alerts", v: snapshot?.criticalAlerts ?? 0, i: AlertTriangle, tone: "danger" as const },
              { l: "Technicians Online", v: 12, i: HardHat, tone: "primary" as const },
              { l: "Work Orders Today", v: snapshot?.openWorkOrders ?? 0, i: ClipboardList, tone: "primary" as const },
            ].map((k) => (
              <article
                key={k.l}
                className="w-[9.5rem] shrink-0 snap-start vx-card p-4"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-md ring-1 ring-inset",
                      k.tone === "success" && "bg-[color:var(--success)]/12 text-[color:var(--success)] ring-[color:var(--success)]/25",
                      k.tone === "warning" && "bg-[color:var(--warning)]/12 text-[color:var(--warning)] ring-[color:var(--warning)]/25",
                      k.tone === "danger" && "bg-destructive/12 text-destructive ring-destructive/25",
                      k.tone === "primary" && "bg-primary/12 text-primary ring-primary/25",
                    )}
                  >
                    <k.i className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <Heartbeat tone={k.tone} />
                </div>
                <p className="text-mono mt-3 text-[24px] font-semibold leading-none text-foreground">
                  <AnimatedNumber value={k.v} />
                </p>
                <p className="mt-1.5 text-[11px] leading-tight text-muted-foreground">{k.l}</p>
              </article>
            ))}
        </div>
      </div>

      {/* 2 — Quick actions */}
      <Section title="Quick Actions" note="Most frequent tasks">
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { l: "Create Work Order", i: ClipboardList, to: "/app/work-orders" },
            { l: "Register Equipment", i: Boxes, to: "/app/assets" },
            { l: "Scan QR Passport", i: QrCode, to: "/app/assets" },
            { l: "Generate Report", i: FileBarChart2, to: "/app/reports" },
          ].map((a) => (
            <Link
              key={a.l}
              href={a.to}
              className="flex min-h-[5.25rem] flex-col justify-between rounded-xl border border-border bg-[color:var(--surface-2)] p-3 transition-transform active:scale-[0.98]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/12 text-primary ring-1 ring-inset ring-primary/25">
                <a.i className="h-4.5 w-4.5" strokeWidth={1.75} />
              </span>
              <span className="text-[12px] font-medium leading-tight text-foreground">{a.l}</span>
            </Link>
          ))}
        </div>
      </Section>

      {/* 3 — Equipment summary */}
      <Section title="Equipment Summary" note="Fleet posture" action={<ViewAll to="/app/assets" />}>
        <div className="mb-3 rounded-lg bg-[color:var(--surface-2)] p-3">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Equipment Health</span>
            <span className="text-mono text-[15px] font-semibold text-[color:var(--success)]">
              <AnimatedNumber value={snapshot?.uptimePercentage ?? 0} decimals={1} suffix="%" />
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-[color:var(--success)]" style={{ width: `${snapshot?.uptimePercentage ?? 0}%` }} />
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-2">
          {[
            { l: "Online", v: snapshot?.activeAssets ?? 0, c: "text-[color:var(--success)]" },
            { l: "Offline", v: snapshot?.assetsUnderMaintenance ?? 0, c: "text-destructive" },
            { l: "Due", v: snapshot?.assetsUnderMaintenance ?? 0, c: "text-[color:var(--warning)]" },
          ].map((s) => (
            <div key={s.l} className="rounded-lg border border-border bg-[color:var(--surface-2)] p-3 text-center">
              <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.l}</dt>
              <dd className={cn("text-mono mt-1 text-[18px] font-semibold", s.c)}>
                <AnimatedNumber value={s.v} />
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* 4 — Active work orders */}
      <Section title="Active Work Orders" note="Latest 5" action={<ViewAll to="/app/work-orders" />}>
        <ul className="space-y-2.5">
          {workOrders.slice(0, 5).map((w) => (
            <li key={w.id}>
              <Link
                href="/app/work-orders"
                className="block rounded-xl border border-border bg-[color:var(--surface-2)] p-3 transition-transform active:scale-[0.99]"
              >
                <div className="flex items-center gap-2">
                  <StatusChip tone={w.priority === "critical" ? "critical-p" : w.priority} dot={false} />
                  <StatusChip tone={w.status} dot={false} />
                  <span className="text-mono ml-auto shrink-0 text-[10px] text-muted-foreground">{w.id.slice(-5)}</span>
                </div>
                <p className="mt-2 text-[13px] font-medium leading-snug text-foreground">{w.title}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  <span className="text-mono text-primary">{w.equipment}</span>
                  <span>{w.assignee}</span>
                  <span className="ml-auto inline-flex items-center gap-1">
                    <CalendarDays className="h-3 w-3" /> {w.eta}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/app/work-orders"
          className="mt-3 flex min-h-12 items-center justify-center rounded-xl border border-border bg-[color:var(--surface-2)] text-[13px] font-semibold text-foreground active:bg-[color:var(--surface)]"
        >
          View All Work Orders
        </Link>
      </Section>

      {/* 5 — Maintenance */}
      <Section title="Maintenance" note="Next 7 days" action={<ViewAll to="/app/maintenance" label="Schedule" />}>
        <div className="grid grid-cols-3 gap-2">
          {[
            { l: "Upcoming", v: 74, i: CalendarDays, c: "text-primary" },
            { l: "Overdue", v: 9, i: AlertTriangle, c: "text-destructive" },
            { l: "Completed", v: 18, i: CheckCircle2, c: "text-[color:var(--success)]" },
          ].map((m) => (
            <div key={m.l} className="rounded-lg border border-border bg-[color:var(--surface-2)] p-3">
              <m.i className={cn("h-4 w-4", m.c)} strokeWidth={1.75} />
              <p className="text-mono mt-2 text-[18px] font-semibold text-foreground">
                <AnimatedNumber value={m.v} />
              </p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.l}</p>
            </div>
          ))}
        </div>
        <Link
          href="/app/maintenance"
          className="mt-3 flex min-h-12 items-center justify-center rounded-xl border border-border bg-[color:var(--surface-2)] text-[13px] font-semibold text-foreground active:bg-[color:var(--surface)]"
        >
          View Schedule
        </Link>
      </Section>

      {/* 6 — Notifications */}
      <Section title="Notifications" note={`${notifications.filter((n) => n.status !== "read").length} unread`} action={<ViewAll to="/app/notifications" />}>
        <ul className="space-y-2">
          {notifications.slice(0, 4).map((n) => {
            const isRead = n.status === "read";
            return (
              <li
                key={n.id}
                className={cn(
                  "flex gap-2.5 rounded-lg border p-3",
                  isRead ? "border-border bg-[color:var(--surface-2)]" : "border-primary/30 bg-primary/[0.07]",
                )}
              >
                <Bell className={cn("mt-0.5 h-4 w-4 shrink-0", isRead ? "text-muted-foreground" : "text-primary")} strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className={cn("text-[12.5px] leading-snug", isRead ? "text-muted-foreground" : "font-medium text-foreground")}>{n.title}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{n.message}</p>
                </div>
                {!isRead && <span className="ml-auto mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />}
              </li>
            );
          })}
        </ul>
        <Link
          href="/app/notifications"
          className="mt-3 flex min-h-12 items-center justify-center rounded-xl border border-border bg-[color:var(--surface-2)] text-[13px] font-semibold text-foreground active:bg-[color:var(--surface)]"
        >
          View All Notifications
        </Link>
      </Section>

      {/* 7 — Analytics snapshot (lazy) */}
      <Section title="Analytics Snapshot" note="Availability · Maintenance trend" defaultOpen={false} action={<ViewAll to="/app/analytics" />}>
        <Suspense fallback={<div className="skeleton h-44 rounded-lg" />}>
          <MobileCharts />
        </Suspense>
      </Section>

      {/* 8 — Recent activity */}
      <Section title="Recent Activity" note="Operational events" defaultOpen={false}>
        <ol className="relative space-y-3 pl-4">
          <span className="absolute left-[3px] top-1 h-[calc(100%-0.5rem)] w-px bg-border" />
          {activity.slice(0, 5).map((a, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-4 top-1.5 h-[7px] w-[7px] rounded-full bg-primary ring-4 ring-[color:var(--surface)]" />
              <p className="text-[12.5px] leading-snug text-foreground">
                <span className="font-medium">{a.user}</span> <span className="text-muted-foreground">{a.action}</span> {a.target}
              </p>
              <p className="text-mono mt-0.5 text-[10px] text-muted-foreground">{a.at}</p>
            </li>
          ))}
        </ol>
        <button
          type="button"
          className="mt-3 flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-[color:var(--surface-2)] text-[13px] font-semibold text-foreground active:bg-[color:var(--surface)]"
        >
          <Activity className="h-4 w-4" /> View Timeline
        </button>
      </Section>
    </div>
  );
}
