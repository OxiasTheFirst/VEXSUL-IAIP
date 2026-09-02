"use client";

import { Bell, Command, HelpCircle, Menu, Plus, Search, X, LogOut, Settings, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
const company = {
  name: "PrimeLift Nigeria Ltd.",
  code: "VX-8842-NG",
  plan: "Enterprise",
  branches: 14,
  users: 328,
};
import { VexsulLogo } from "./logo";
import { cn } from "@/lib/utils";
import { authStore, type Session } from "@/lib/platform/auth";
import { api } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";
import { roleLabels } from "@/lib/platform/rbac";
import { notificationService, type Notification } from "@/lib/services/notification-service";

export function TopNav({ onOpenMenu }: { onOpenMenu?: () => void }) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSession(authStore.getSession() ?? authStore.hydrate());
    
    // Load notifications
    notificationService.list().then((notes) => {
      setUnreadCount(notes.filter((n) => n.status !== "read").length);
    });

    return authStore.subscribe(setSession);
  }, []);

  const handleSignOut = async () => {
    setProfileOpen(false);
    try {
      await api.post(endpoints.auth.logout);
    } catch {
      // ignore network errors on logout
    } finally {
      authStore.clear();
      toast.success("Signed out successfully");
      router.push("/login");
    }
  };

  const user = session?.user;
  const displayName = user ? `${user.firstName} ${user.lastName}` : "Esther Udo";
  const displayEmail = user ? user.email : "e.udo@primelift.ng";
  const displayRole = user
    ? user.jobTitle || (user.role?.name && roleLabels[user.role.name as keyof typeof roleLabels]) || user.role?.name || "Site Supervisor"
    : "Site Supervisor";
  const userInitials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "U"
    : "EU";
  const activeCompany = user?.company
    ? { name: user.company.name, code: user.company.code, plan: "Enterprise" }
    : company;


  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-1 border-b border-border bg-background/85 px-2 backdrop-blur-md sm:gap-2 sm:px-3 lg:gap-3 lg:px-6">
      {/* Mobile: hamburger + logo */}
      <button
        onClick={onOpenMenu}
        aria-label="Open navigation menu"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-[color:var(--surface)] hover:text-foreground md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <Link href="/app" className="flex shrink-0 items-center md:hidden" aria-label="VEXSUL home">
        <VexsulLogo />
      </Link>

      {/* Company switcher (tablet+) */}
      <button className="hidden min-w-0 items-center gap-2 rounded-md border border-border bg-[color:var(--surface)] px-2.5 py-1.5 text-left transition-colors hover:bg-[color:var(--surface-2)] lg:flex">
        <div className="grid h-6 w-6 shrink-0 place-items-center rounded bg-primary/15 text-[10px] font-bold text-primary ring-1 ring-inset ring-primary/30">
          {(activeCompany.name || "VX").slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 leading-tight">
          <p className="text-mono truncate text-[11px] font-semibold text-foreground">{activeCompany.name}</p>
          <p className="text-mono truncate text-[9px] uppercase tracking-wider text-muted-foreground">{activeCompany.code} · {activeCompany.plan}</p>
        </div>
        <svg className="ml-1 h-3 w-3 shrink-0 text-muted-foreground" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 8l4 4 4-4" /></svg>
      </button>

      {/* Search — full bar on tablet+, icon on mobile */}
      <div className="ml-auto hidden min-w-0 flex-1 items-center md:flex md:ml-3 lg:ml-4">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Search assets, work orders…"
            aria-label="Search"
            className="h-9 w-full rounded-md border border-border bg-[color:var(--surface)] pl-8 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/25 lg:pr-14"
          />
          <span className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground lg:flex">
            <Command className="h-2.5 w-2.5" />K
          </span>
        </div>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1 md:ml-0">
        <button
          onClick={() => setSearchOpen(true)}
          aria-label="Search"
          className="grid h-11 w-11 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-[color:var(--surface)] hover:text-foreground md:hidden"
        >
          <Search className="h-5 w-5" />
        </button>

        <button className="hidden h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-[12px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.15)] transition-colors hover:bg-primary/90 lg:inline-flex">
          <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />
          New Work Order
        </button>

        <IconBtn ariaLabel="Help" className="hidden lg:grid"><HelpCircle className="h-4 w-4" /></IconBtn>

        <Link href="/app/notifications" aria-label={`Notifications, ${unreadCount} unread`} className="relative">
          <IconBtn ariaLabel="Notifications">
            <Bell className="h-5 w-5 md:h-4 md:w-4" />
            {unreadCount > 0 && (
              <span className="text-mono absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground ring-2 ring-background">
                {unreadCount}
              </span>
            )}
          </IconBtn>
        </Link>

        {/* Profile */}
        <div ref={profileRef} className="relative ml-0.5 sm:ml-1.5">
          <button
            onClick={() => setProfileOpen((v) => !v)}
            aria-label="Account menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-md border border-transparent py-1 pl-1 pr-1 transition-colors hover:bg-[color:var(--surface)] md:border-border md:bg-[color:var(--surface)] md:pr-2"
          >
            <div className="grid h-9 w-9 place-items-center rounded-full text-[11px] font-bold text-[color:var(--gold)] ring-1 ring-inset ring-[color:var(--gold)]/30 bg-[color:var(--gold)]/15 md:h-6 md:w-6 md:rounded md:text-[10px]">
              {userInitials}
            </div>
            <div className="hidden leading-tight lg:block">
              <p className="text-[11px] font-semibold text-foreground">{displayName}</p>
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{displayRole}</p>
            </div>
          </button>

          {profileOpen && (
            <div className="animate-fade-in absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden rounded-lg border border-border bg-popover shadow-xl">
              <div className="border-b border-border px-4 py-3">
                <p className="text-[13px] font-semibold text-foreground">{displayName}</p>
                <p className="text-mono text-[11px] text-muted-foreground">{displayEmail}</p>
              </div>
              <div className="p-1">
                <Link
                  href="/app/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex min-h-11 items-center gap-2.5 rounded-md px-3 text-[13px] text-foreground hover:bg-[color:var(--surface)]"
                >
                  <User className="h-4 w-4 text-muted-foreground" /> Profile
                </Link>
                <Link
                  href="/app/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex min-h-11 items-center gap-2.5 rounded-md px-3 text-[13px] text-foreground hover:bg-[color:var(--surface)]"
                >
                  <Settings className="h-4 w-4 text-muted-foreground" /> Settings
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-left text-[13px] text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4 text-destructive" /> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile full-width search overlay */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 z-40 flex h-14 items-center gap-2 border-b border-border bg-background px-2 transition-all duration-200 md:hidden",
          searchOpen ? "pointer-events-auto opacity-100" : "pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          ref={searchRef}
          placeholder="Search assets, work orders, technicians…"
          aria-label="Search"
          className="h-11 min-w-0 flex-1 bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <button
          onClick={() => setSearchOpen(false)}
          aria-label="Close search"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-[color:var(--surface)]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}

function IconBtn({ children, ariaLabel, className }: { children: React.ReactNode; ariaLabel: string; className?: string }) {
  return (
    <button
      aria-label={ariaLabel}
      className={cn(
        "relative grid h-11 w-11 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-[color:var(--surface)] hover:text-foreground md:h-9 md:w-9",
        className,
      )}
    >
      {children}
    </button>
  );
}
