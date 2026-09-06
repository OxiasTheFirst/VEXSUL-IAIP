"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppSidebar, MobileNavDrawer } from "@/components/vexsul/app-sidebar";
import { TopNav } from "@/components/vexsul/top-nav";
import { BottomNav } from "@/components/vexsul/bottom-nav";
import { QuickActionFab } from "@/components/vexsul/quick-fab";
import { VexsulLogo } from "@/components/vexsul/logo";
import { authStore, type UserProfile } from "@/lib/platform/auth";
import { api } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";
import type { Role } from "@/lib/platform/rbac";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [override, setOverride] = useState<boolean | null>(null);
  const [isWide, setIsWide] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Authenticate session on mount and sync user profile with /api/v1/auth/me
  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      const current = authStore.getSession() ?? authStore.hydrate();
      if (!current?.accessToken) {
        router.replace("/login");
        return;
      }

      // If token expired, try to refresh
      if (current.expiresAt && current.expiresAt <= Date.now()) {
        const refreshed = await authStore.refresh();
        if (!refreshed) {
          router.replace("/login");
          return;
        }
      }

      if (mounted) {
        setIsAuthorized(true);
      }

      // Sync latest profile in background from /api/v1/auth/me
      try {
        const meRes = await api.get<{ data: UserProfile }>(endpoints.auth.me);
        if (mounted && meRes?.data) {
          const freshUser = meRes.data;
          const active = authStore.getSession();
          if (active) {
            authStore.setSession({
              ...active,
              userId: freshUser.id,
              companyId: freshUser.companyId,
              role: (freshUser.role?.name as Role) || active.role,
              user: freshUser,
            });
          }
        }
      } catch (err: any) {
        // If 401 was received and refresh failed, redirect to login
        if (err?.status === 401 && mounted) {
          authStore.clear();
          router.replace("/login");
        }
      }
    }

    checkAuth();

    // Subscribe to session changes (e.g. logout in another tab)
    const unsubscribe = authStore.subscribe((session) => {
      if (!session && mounted) {
        setIsAuthorized(false);
        router.replace("/login");
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [router]);

  // Tablet (md–lg): default to the icon rail. Desktop (xl+): full sidebar.
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1280px)");
    const apply = () => setIsWide(mql.matches);
    apply();
    mql.addEventListener("change", apply);
    return () => mql.removeEventListener("change", apply);
  }, []);

  if (!isAuthorized) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background p-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <VexsulLogo />
          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <span className="h-2 w-2 animate-ping rounded-full bg-primary" />
            Verifying control plane authorization…
          </div>
        </div>
      </div>
    );
  }

  const collapsed = override ?? !isWide;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      <AppSidebar collapsed={collapsed} onToggleCollapse={() => setOverride(!collapsed)} />

      <MobileNavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col h-full">
        <TopNav onOpenMenu={() => setDrawerOpen(true)} />
        <main className="w-full flex-1 overflow-y-auto overflow-x-hidden pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
          <div className="mx-auto w-full max-w-[1920px]">{children}</div>
        </main>
      </div>

      <QuickActionFab />
      <BottomNav />
    </div>
  );
}

