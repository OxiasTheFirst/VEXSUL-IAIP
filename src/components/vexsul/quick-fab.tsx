"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Boxes, CalendarPlus, ClipboardList, FileBarChart2, Plus, QrCode, UserPlus, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

type Action = { label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; to: string };

const base: Action[] = [
  { label: "Create Work Order", icon: ClipboardList, to: "/app/work-orders" },
  { label: "Register Equipment", icon: Boxes, to: "/app/assets" },
  { label: "Scan QR Passport", icon: QrCode, to: "/app/assets" },
];

/** Context-aware actions per section. */
function actionsFor(pathname: string): Action[] {
  if (pathname.startsWith("/app/assets"))
    return [
      { label: "Register Equipment", icon: Boxes, to: "/app/assets" },
      { label: "Scan QR Passport", icon: QrCode, to: "/app/assets" },
      { label: "Create Work Order", icon: ClipboardList, to: "/app/work-orders" },
    ];
  if (pathname.startsWith("/app/maintenance"))
    return [
      { label: "Schedule Maintenance", icon: CalendarPlus, to: "/app/maintenance" },
      { label: "Log Service", icon: Wrench, to: "/app/maintenance" },
      { label: "Create Work Order", icon: ClipboardList, to: "/app/work-orders" },
    ];
  if (pathname.startsWith("/app/work-orders"))
    return [
      { label: "Create Work Order", icon: ClipboardList, to: "/app/work-orders" },
      { label: "Assign Technician", icon: UserPlus, to: "/app/users" },
      { label: "Scan QR Passport", icon: QrCode, to: "/app/assets" },
    ];
  if (pathname.startsWith("/app/analytics") || pathname.startsWith("/app/reports"))
    return [
      { label: "Generate Report", icon: FileBarChart2, to: "/app/reports" },
      { label: "Create Work Order", icon: ClipboardList, to: "/app/work-orders" },
    ];
  if (pathname.startsWith("/app/users"))
    return [
      { label: "Invite User", icon: UserPlus, to: "/app/users" },
      { label: "Create Work Order", icon: ClipboardList, to: "/app/work-orders" },
    ];
  return [...base, { label: "Generate Report", icon: FileBarChart2, to: "/app/reports" }];
}

/** Floating action button with context-aware expanding actions (mobile only). */
export function QuickActionFab() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const actions = actionsFor(pathname);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <div
        onClick={() => setOpen(false)}
        aria-hidden
        className={cn(
          "fixed inset-0 z-40 bg-black/55 backdrop-blur-[1px] transition-opacity duration-200",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <div className="fixed bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)] right-4 z-50 flex flex-col items-end gap-2.5">
        {actions.map((a, idx) => (
          <Link
            key={a.label}
            href={a.to}
            onClick={() => setOpen(false)}
            tabIndex={open ? 0 : -1}
            style={{ transitionDelay: `${open ? idx * 40 : 0}ms` }}
            className={cn(
              "flex min-h-12 items-center gap-2.5 rounded-full border border-border bg-[color:var(--surface)] py-2 pl-3 pr-4 shadow-xl transition-all duration-200",
              open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-95 opacity-0",
            )}
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-primary/15 text-primary">
              <a.icon className="h-4 w-4" strokeWidth={1.9} />
            </span>
            <span className="whitespace-nowrap text-[12.5px] font-medium text-foreground">{a.label}</span>
          </Link>
        ))}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close quick actions" : "Open quick actions"}
          className="grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_28px_-8px_rgb(0_0_0/0.7)] ring-1 ring-inset ring-white/15 transition-transform duration-200 active:scale-95"
        >
          <Plus className={cn("h-6 w-6 transition-transform duration-300", open && "rotate-45")} strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}
