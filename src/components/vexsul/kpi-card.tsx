import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AnimatedNumber, Heartbeat } from "./animated-number";

export function KpiCard({
  label,
  value,
  numeric,
  decimals = 0,
  prefix,
  suffix,
  live,
  delta,
  trend = "up",
  icon: Icon,
  hint,
  accent = "default",
  className,
}: {
  label: string;
  value?: string | number;
  numeric?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  live?: boolean;
  delta?: string;
  trend?: "up" | "down" | "flat";
  icon?: LucideIcon;
  hint?: string;
  accent?: "default" | "gold" | "success" | "warning" | "danger";
  className?: string;
}) {

  const accentRing: Record<string, string> = {
    default: "ring-border",
    gold: "ring-[color:var(--gold)]/30",
    success: "ring-[color:var(--success)]/25",
    warning: "ring-[color:var(--warning)]/25",
    danger: "ring-destructive/30",
  };
  const iconTone: Record<string, string> = {
    default: "bg-primary/10 text-primary",
    gold: "bg-[color:var(--gold)]/12 text-[color:var(--gold)]",
    success: "bg-[color:var(--success)]/10 text-[color:var(--success)]",
    warning: "bg-[color:var(--warning)]/12 text-[color:var(--warning)]",
    danger: "bg-destructive/10 text-destructive",
  };
  const trendColor = trend === "up" ? "text-[color:var(--success)]" : trend === "down" ? "text-destructive" : "text-muted-foreground";
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;

  return (
    <div className={cn("group relative overflow-hidden vx-card vx-card-hover p-6", accent !== "default" && "ring-1 ring-inset", accent !== "default" && accentRing[accent], className)}>
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
            {live && <Heartbeat tone={accent === "warning" ? "warning" : accent === "danger" ? "danger" : "success"} />}
          </p>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-mono text-2xl font-semibold text-foreground">
              {typeof numeric === "number" ? (
                <AnimatedNumber value={numeric} decimals={decimals} prefix={prefix} suffix={suffix} />
              ) : (
                value
              )}
            </span>

            {delta && (
              <span className={cn("inline-flex items-center gap-0.5 text-[11px] font-medium", trendColor)}>
                <TrendIcon className="h-3 w-3" strokeWidth={2.4} />
                {delta}
              </span>
            )}
          </div>
          {hint && <p className="mt-1 truncate text-[11px] text-muted-foreground">{hint}</p>}
        </div>
        {Icon && (
          <div className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-md ring-1 ring-inset ring-border/60", iconTone[accent])}>
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </div>
        )}
      </div>
    </div>
  );
}
