"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Boxes, Home, MoreHorizontal, Wrench, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { navGroups } from "./nav-config";

const tabs = [
  { label: "Home", to: "/app", icon: Home, exact: true },
  { label: "Assets", to: "/app/assets", icon: Boxes },
  { label: "Maintenance", to: "/app/maintenance", icon: Wrench },
  { label: "Analytics", to: "/app/analytics", icon: BarChart3 },
];

/** Fixed mobile bottom navigation with a "More" bottom sheet. */
export function BottomNav() {
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => setSheetOpen(false), [pathname]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");
  const moreActive = !tabs.some((t) => isActive(t.to, t.exact));

  return (
    <>
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-5">
          {tabs.map((t) => {
            const active = isActive(t.to, t.exact);
            return (
              <li key={t.label}>
                <Link
                  href={t.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors",
                    active ? "text-primary" : "text-muted-foreground active:text-foreground",
                  )}
                >
                  {active && <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-primary" />}
                  <t.icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.75} />
                  <span className="w-full truncate text-center text-[10px] font-medium leading-none">{t.label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-expanded={sheetOpen}
              aria-label="More sections"
              className={cn(
                "relative flex min-h-14 w-full flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors",
                moreActive ? "text-primary" : "text-muted-foreground active:text-foreground",
              )}
            >
              {moreActive && <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-primary" />}
              <MoreHorizontal className="h-5 w-5" strokeWidth={1.75} />
              <span className="text-[10px] font-medium leading-none">More</span>
            </button>
          </li>
        </ul>
      </nav>

      {/* More bottom sheet */}
      <div className={cn("md:hidden", !sheetOpen && "pointer-events-none")} aria-hidden={!sheetOpen}>
        <div
          onClick={() => setSheetOpen(false)}
          className={cn(
            "fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300",
            sheetOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More sections"
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 max-h-[78dvh] overflow-y-auto rounded-t-2xl border-t border-border bg-[color:var(--surface)] pb-[calc(env(safe-area-inset-bottom)+1rem)] shadow-2xl transition-transform duration-300 ease-out",
            sheetOpen ? "translate-y-0" : "translate-y-full",
          )}
        >
          <div className="sticky top-0 z-10 bg-[color:var(--surface)] px-4 pt-3">
            <div className="mx-auto h-1 w-10 rounded-full bg-border" />
            <div className="mt-3 flex items-center justify-between">
              <p className="text-[14px] font-semibold text-foreground">All Sections</p>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close"
                className="grid h-10 w-10 place-items-center rounded-md text-muted-foreground active:bg-[color:var(--surface-2)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="px-4 pt-2">
            {navGroups.map((g) => (
              <div key={g.label} className="mb-4">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{g.label}</p>
                <div className="grid grid-cols-2 gap-2">
                  {g.items.map((i) => {
                    const body = (
                      <>
                        <i.icon className="h-4.5 w-4.5 shrink-0 text-primary" strokeWidth={1.75} />
                        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{i.label}</span>
                        {i.badge && (
                          <span className="text-mono rounded bg-[color:var(--surface)] px-1.5 py-0.5 text-[10px] text-muted-foreground">{i.badge}</span>
                        )}
                        {i.soon && <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Soon</span>}
                      </>
                    );
                    return i.to ? (
                      <Link
                        key={i.label}
                        href={i.to}
                        onClick={() => setSheetOpen(false)}
                        className="flex min-h-14 items-center gap-2.5 rounded-xl border border-border bg-[color:var(--surface-2)] px-3 text-foreground active:scale-[0.98]"
                      >
                        {body}
                      </Link>
                    ) : (
                      <div
                        key={i.label}
                        className="flex min-h-14 items-center gap-2.5 rounded-xl border border-border bg-[color:var(--surface-2)]/60 px-3 text-muted-foreground"
                      >
                        {body}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
