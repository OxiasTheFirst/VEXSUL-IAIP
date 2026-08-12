"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Filter, Info, Settings2 } from "lucide-react";
import { PageHeader } from "@/components/vexsul/page-header";
import { notificationService, type Notification } from "@/lib/services/notification-service";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

const iconMap: Record<Notification["severity"], typeof AlertTriangle> = {
  critical: AlertTriangle,
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle2,
};
const toneMap: Record<Notification["severity"], string> = {
  critical: "bg-destructive/12 text-destructive ring-destructive/30",
  warning: "bg-[color:var(--warning)]/12 text-[color:var(--warning)] ring-[color:var(--warning)]/25",
  info: "bg-primary/10 text-primary ring-primary/25",
  success: "bg-[color:var(--success)]/10 text-[color:var(--success)] ring-[color:var(--success)]/25",
};

const severities: Notification["severity"][] = ["critical", "warning", "info", "success"];

export default function Notif() {
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [items, setItems] = useState<Notification[] | null>(null);
  const [activeSeverities, setActiveSeverities] = useState<Notification["severity"][]>(severities);

  useEffect(() => {
    notificationService.list().then(setItems);
  }, []);

  const list = useMemo(() => {
    if (!items) return [];
    const byTab = tab === "unread" ? items.filter((n) => !n.read) : items;
    return byTab.filter((n) => activeSeverities.includes(n.severity));
  }, [items, tab, activeSeverities]);

  const counts = useMemo(() => {
    const source = items ?? [];
    return {
      critical: source.filter((n) => n.severity === "critical").length,
      warning: source.filter((n) => n.severity === "warning").length,
      info: source.filter((n) => n.severity === "info").length,
      ackRate: source.length ? Math.round((source.filter((n) => n.read).length / source.length) * 100) : 0,
    };
  }, [items]);

  const markRead = async (id: string) => {
    await notificationService.markRead(id);
    setItems((prev) => prev && prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = async () => {
    await notificationService.markAllRead();
    setItems((prev) => prev && prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  return (
    <div>
      <PageHeader
        eyebrow="Alert Center"
        title="Notifications"
        description="Real-time system, maintenance and safety alerts across every branch."
        actions={
          <>
            <Link
              href="/app/settings"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium hover:bg-[color:var(--surface-2)]"
            >
              <Settings2 className="h-3.5 w-3.5" /> Preferences
            </Link>
            <button
              onClick={markAllRead}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Mark all read
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-[1fr_320px] lg:p-6">
        <div className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border">
          <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
            <div className="flex items-center gap-1">
              {(["all", "unread"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`relative px-3 py-1.5 text-[12px] font-medium capitalize ${tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {t}
                  {tab === t && <span className="absolute inset-x-2 -bottom-3 h-0.5 rounded bg-primary" />}
                </button>
              ))}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground">
                  <Filter className="h-3 w-3" /> Filter
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                {severities.map((s) => (
                  <DropdownMenuCheckboxItem
                    key={s}
                    checked={activeSeverities.includes(s)}
                    onCheckedChange={(checked) =>
                      setActiveSeverities((prev) => (checked ? [...prev, s] : prev.filter((x) => x !== s)))
                    }
                    onSelect={(e) => e.preventDefault()}
                    className="capitalize"
                  >
                    {s}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <ul className="divide-y divide-border">
            {items === null &&
              Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="flex items-start gap-3 px-5 py-4">
                  <Skeleton className="h-8 w-8 shrink-0 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </li>
              ))}
            {items !== null && list.length === 0 && (
              <li className="px-5 py-8 text-center text-[12px] text-muted-foreground">No notifications match the current filters.</li>
            )}
            {list.map((n) => {
              const Icon = iconMap[n.severity];
              return (
                <li
                  key={n.id}
                  onClick={() => !n.read && markRead(n.id)}
                  className={`flex cursor-pointer items-start gap-3 px-5 py-4 transition-colors hover:bg-[color:var(--surface)] ${!n.read ? "bg-primary/[0.03]" : ""}`}
                >
                  <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ring-1 ring-inset ${toneMap[n.severity]}`}>
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-foreground">{n.title}</p>
                    <p className="text-[11px] text-muted-foreground">{n.meta}</p>
                  </div>
                  {!n.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="space-y-4">
          <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Today</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-md bg-[color:var(--surface)] p-3 ring-1 ring-inset ring-border">
                <p className="text-mono text-lg font-semibold text-destructive">{counts.critical}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Critical</p>
              </div>
              <div className="rounded-md bg-[color:var(--surface)] p-3 ring-1 ring-inset ring-border">
                <p className="text-mono text-lg font-semibold text-[color:var(--warning)]">{counts.warning}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Warnings</p>
              </div>
              <div className="rounded-md bg-[color:var(--surface)] p-3 ring-1 ring-inset ring-border">
                <p className="text-mono text-lg font-semibold text-primary">{counts.info}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Info</p>
              </div>
              <div className="rounded-md bg-[color:var(--surface)] p-3 ring-1 ring-inset ring-border">
                <p className="text-mono text-lg font-semibold">{counts.ackRate}%</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Ack rate</p>
              </div>
            </div>
          </div>
          <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Channels</p>
            <ul className="mt-3 space-y-2 text-[12px]">
              {[
                { l: "In-app", v: true },
                { l: "Email digest", v: true },
                { l: "SMS · critical only", v: true },
                { l: "PagerDuty webhook", v: false },
                { l: "Microsoft Teams", v: true },
              ].map((r) => (
                <li key={r.l} className="flex items-center justify-between">
                  <span>{r.l}</span>
                  <span className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${r.v ? "bg-primary" : "bg-[color:var(--surface-2)]"}`}>
                    <span className={`h-3 w-3 rounded-full bg-background transition-transform ${r.v ? "translate-x-3" : ""}`} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
