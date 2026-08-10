"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const labelMap: Record<string, string> = {
  app: "Home",
  assets: "Assets",
  maintenance: "Maintenance",
  "work-orders": "Work Orders",
  reports: "Reports",
  notifications: "Notifications",
  analytics: "Analytics",
  users: "Users",
  company: "Company",
  settings: "Settings",
  help: "Help & Support",
  devices: "Devices",
};

export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
  meta,
  className,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  const crumbs = parts.map((p, i) => ({
    label: labelMap[p] ?? decodeURIComponent(p),
    href: "/" + parts.slice(0, i + 1).join("/"),
    last: i === parts.length - 1,
  }));

  return (
    <div className={cn("border-b border-border bg-background", className)}>
      <div className="px-4 pt-4 lg:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
          {crumbs.map((c, i) => (
            <div key={c.href} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3 text-border" />}
              {c.last ? (
                <span className="text-foreground">{c.label}</span>
              ) : (
                <Link href={c.href} className="hover:text-foreground">{c.label}</Link>
              )}
            </div>
          ))}
        </nav>
      </div>
      <div className="flex flex-col gap-4 px-4 py-5 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start lg:px-6">
        <div className="min-w-0">
          {eyebrow && <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>}
          <h1 className="text-[19px] font-semibold leading-tight tracking-tight text-foreground sm:truncate sm:text-[22px]">{title}</h1>
          {description && <p className="mt-1 max-w-3xl text-[13px] text-muted-foreground">{description}</p>}
          {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
        </div>
        {actions && (
          <div className="grid grid-cols-1 gap-2 [&>*]:h-11 [&>*]:w-full [&>*]:justify-center xs:grid-cols-2 sm:flex sm:shrink-0 sm:items-center sm:[&>*]:h-9 sm:[&>*]:w-auto">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
