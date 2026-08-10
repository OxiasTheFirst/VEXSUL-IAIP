"use client";

import { useEffect, useState } from "react";
import { AppSidebar, MobileNavDrawer } from "@/components/vexsul/app-sidebar";
import { TopNav } from "@/components/vexsul/top-nav";
import { BottomNav } from "@/components/vexsul/bottom-nav";
import { QuickActionFab } from "@/components/vexsul/quick-fab";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [override, setOverride] = useState<boolean | null>(null);
  const [isWide, setIsWide] = useState(true);

  // Tablet (md–lg): default to the icon rail. Desktop (xl+): full sidebar.
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1280px)");
    const apply = () => setIsWide(mql.matches);
    apply();
    mql.addEventListener("change", apply);
    return () => mql.removeEventListener("change", apply);
  }, []);

  const collapsed = override ?? !isWide;

  return (
    <div className="flex min-h-dvh w-full bg-background">
      <AppSidebar collapsed={collapsed} onToggleCollapse={() => setOverride(!collapsed)} />

      <MobileNavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav onOpenMenu={() => setDrawerOpen(true)} />
        <main className="w-full flex-1 overflow-x-hidden pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
          <div className="mx-auto w-full max-w-[1920px]">{children}</div>
        </main>
      </div>

      <QuickActionFab />
      <BottomNav />
    </div>
  );
}
