"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useEffect, useState } from "react";
import { VexsulLogo } from "./logo";
import { cn } from "@/lib/utils";
import { Heartbeat } from "./animated-number";
import { navGroups, type NavItem } from "./nav-config";
import { notificationService } from "@/lib/services/notification-service";
import { workOrderService } from "@/lib/services/work-order-service";
import { api } from "@/lib/platform/http";

function useHealthStatus() {
  const [status, setStatus] = useState<string | null>(null);
  useEffect(() => {
    api.get<{ status: string }>('/health')
      .then(res => setStatus(res?.status ?? "unavailable"))
      .catch(() => setStatus("unavailable"));
  }, []);
  return status;
}

function useIsActive() {
  const pathname = usePathname();
  return (to: string, exact?: boolean) => (exact ? pathname === to : pathname === to || pathname.startsWith(to + "/"));
}

/** Permanent sidebar — full on desktop, icon rail when collapsed (tablet). */
export function AppSidebar({
  collapsed = false,
  onToggleCollapse,
}: {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}) {
  const [badges, setBadges] = useState<Record<string, string>>({});
  const healthStatus = useHealthStatus();

  useEffect(() => {
    Promise.all([
      notificationService.list(),
      workOrderService.list({ status: "pending" }),
    ]).then(([notes, wos]) => {
      const unread = notes.filter((n) => n.status !== "read").length;
      const woCount = wos.length;
      
      const newBadges: Record<string, string> = {};
      if (unread > 0) newBadges["Notifications"] = unread.toString();
      if (woCount > 0) newBadges["Work Orders"] = woCount.toString();
      
      setBadges(newBadges);
    });
  }, []);

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-out md:flex",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div className={cn("flex h-14 items-center border-b border-sidebar-border", collapsed ? "justify-center px-2" : "px-4")}>
        <Link href="/app" className="flex items-center overflow-hidden" aria-label="VEXSUL home">
          {collapsed ? (
            <span className="grid h-8 w-8 place-items-center">
              <Image src="/vexsul-mark.png" alt="VEXSUL" width={28} height={24} className="h-auto w-7" />
            </span>
          ) : (
            <VexsulLogo />
          )}
        </Link>
      </div>

      <nav className={cn("flex-1 overflow-y-auto py-4", collapsed ? "px-2" : "px-3")} aria-label="Main">
        <NavGroups collapsed={collapsed} badges={badges} />
      </nav>

      <div className={cn("border-t border-sidebar-border", collapsed ? "p-2" : "p-3")}>
        {!collapsed && healthStatus && (
          <div className="mb-3 rounded-md bg-[color:var(--surface)] p-3 ring-1 ring-inset ring-border/70">
            <div className="flex items-center gap-2">
              <Heartbeat />
              <span className="text-[11px] font-medium text-muted-foreground">System Status</span>
            </div>
            <p className="mt-1 text-xs text-foreground capitalize">{healthStatus === "ok" ? "All ingestion pipelines operational" : `Pipelines ${healthStatus}`}</p>
          </div>
        )}

        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "mb-1 flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <><PanelLeftClose className="h-4 w-4" /> Collapse</>}
          </button>
        )}

        <Link
          href="/login"
          aria-label="Sign out"
          className={cn(
            "flex items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground",
            collapsed && "justify-center px-0",
          )}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && "Sign out"}
        </Link>
      </div>
    </aside>
  );
}

/** Mobile slide-out navigation drawer with backdrop. */
export function MobileNavDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  useEffect(() => {
    onClose();
    // close after navigation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const [badges, setBadges] = useState<Record<string, string>>({});
  const healthStatus = useHealthStatus();

  useEffect(() => {
    if (!open) return;
    Promise.all([
      notificationService.list(),
      workOrderService.list({ status: "pending" }),
    ]).then(([notes, wos]) => {
      const unread = notes.filter((n) => n.status !== "read").length;
      const woCount = wos.length;
      
      const newBadges: Record<string, string> = {};
      if (unread > 0) newBadges["Notifications"] = unread.toString();
      if (woCount > 0) newBadges["Work Orders"] = woCount.toString();
      
      setBadges(newBadges);
    });
  }, [open]);

  return (
    <div className={cn("md:hidden", !open && "pointer-events-none")} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[min(86vw,20rem)] flex-col border-r border-sidebar-border bg-sidebar shadow-2xl transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-sidebar-border px-4">
          <Link href="/app" className="flex items-center" onClick={onClose}>
            <VexsulLogo />
          </Link>
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="grid h-11 w-11 place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
          <NavGroups onNavigate={onClose} touch badges={badges} />
        </nav>

        <div className="shrink-0 border-t border-sidebar-border p-3">
          {healthStatus && (
            <div className="mb-3 flex items-center gap-2 rounded-md bg-[color:var(--surface)] p-3 ring-1 ring-inset ring-border/70">
              <Heartbeat />
              <span className="text-[11px] text-muted-foreground capitalize">
                {healthStatus === "ok" ? "All pipelines operational" : `Pipelines ${healthStatus}`}
              </span>
            </div>
          )}
          <Link
            href="/login"
            onClick={onClose}
            className="flex min-h-12 items-center gap-2 rounded-md px-2.5 text-[13px] font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </Link>
        </div>
      </div>
    </div>
  );
}

function NavGroups({ collapsed, onNavigate, touch, badges = {} }: { collapsed?: boolean; onNavigate?: () => void; touch?: boolean; badges?: Record<string, string> }) {
  const isActive = useIsActive();
  return (
    <>
      {navGroups.map((g) => (
        <div className="mb-5" key={g.label}>
          {!collapsed && (
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">{g.label}</p>
          )}
          {collapsed && <div className="mx-2 mb-2 border-t border-sidebar-border" />}
          <div className="space-y-0.5">
            {g.items.map((i) => (
              <SidebarItem
                key={i.label}
                {...i}
                badge={badges[i.label] || i.badge}
                collapsed={collapsed}
                touch={touch}
                onNavigate={onNavigate}
                active={i.to ? isActive(i.to, i.exact) : false}
              />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function SidebarItem({
  label,
  to,
  icon: Icon,
  active,
  badge,
  tag,
  soon,
  collapsed,
  touch,
  onNavigate,
}: NavItem & { active?: boolean; collapsed?: boolean; touch?: boolean; onNavigate?: () => void }) {
  const content = (
    <>
      {active && <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r-full bg-primary" />}
      <Icon className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground")} strokeWidth={1.75} />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {badge && (
            <span className="text-mono rounded bg-[color:var(--surface-2)] px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground ring-1 ring-inset ring-border">
              {badge}
            </span>
          )}
          {tag && (
            <span className="rounded bg-[color:var(--gold)]/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[color:var(--gold)]">
              {tag}
            </span>
          )}
          {soon && (
            <span className="rounded bg-[color:var(--surface-2)] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
              Soon
            </span>
          )}
        </>
      )}
      {collapsed && badge && (
        <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary" />
      )}
    </>
  );

  const base = cn(
    "group relative flex items-center rounded-md text-[13px] font-medium transition-colors",
    collapsed ? "justify-center px-0 py-2.5" : "gap-2.5 px-2.5",
    touch ? "min-h-12 py-2" : !collapsed && "py-1.5",
  );

  if (!to) {
    return (
      <div className={cn(base, "cursor-not-allowed text-sidebar-foreground/55")} title={`${label} — coming soon`}>
        {content}
      </div>
    );
  }

  return (
    <Link
      href={to}
      title={collapsed ? label : undefined}
      onClick={onNavigate}
      className={cn(
        base,
        active ? "bg-sidebar-accent text-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
      )}
    >
      {content}
    </Link>
  );
}
