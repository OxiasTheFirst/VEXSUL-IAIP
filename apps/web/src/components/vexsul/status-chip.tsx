import { cn } from "@/lib/utils";

type Tone = "operational" | "maintenance" | "offline" | "critical" | "open" | "in_progress" | "pending_parts" | "completed" | "cancelled" | "critical-p" | "high" | "medium" | "low" | "success" | "warning" | "info" | "danger" | "active" | "invited" | "draft" | "pending" | "assigned";

const styles: Record<string, string> = {
  operational: "bg-[color:var(--success)]/10 text-[color:var(--success)] ring-[color:var(--success)]/25",
  maintenance: "bg-[color:var(--warning)]/12 text-[color:var(--warning)] ring-[color:var(--warning)]/25",
  offline: "bg-muted text-muted-foreground ring-border",
  critical: "bg-destructive/12 text-destructive ring-destructive/30",
  open: "bg-primary/10 text-primary ring-primary/25",
  in_progress: "bg-[color:var(--warning)]/12 text-[color:var(--warning)] ring-[color:var(--warning)]/25",
  pending_parts: "bg-muted text-muted-foreground ring-border",
  completed: "bg-[color:var(--success)]/10 text-[color:var(--success)] ring-[color:var(--success)]/25",
  cancelled: "bg-muted text-muted-foreground ring-border",
  "critical-p": "bg-destructive/12 text-destructive ring-destructive/30",
  high: "bg-[color:var(--warning)]/12 text-[color:var(--warning)] ring-[color:var(--warning)]/25",
  medium: "bg-primary/10 text-primary ring-primary/25",
  low: "bg-muted text-muted-foreground ring-border",
  success: "bg-[color:var(--success)]/10 text-[color:var(--success)] ring-[color:var(--success)]/25",
  warning: "bg-[color:var(--warning)]/12 text-[color:var(--warning)] ring-[color:var(--warning)]/25",
  info: "bg-primary/10 text-primary ring-primary/25",
  danger: "bg-destructive/12 text-destructive ring-destructive/30",
  active: "bg-[color:var(--success)]/10 text-[color:var(--success)] ring-[color:var(--success)]/25",
  invited: "bg-muted text-muted-foreground ring-border",
  draft: "bg-muted text-muted-foreground ring-border",
  pending: "bg-muted text-muted-foreground ring-border",
  assigned: "bg-primary/10 text-primary ring-primary/25",
};

const labelMap: Record<string, string> = {
  in_progress: "In Progress",
  pending_parts: "Pending Parts",
  "critical-p": "Critical",
};

export function StatusChip({ tone, children, dot = true, className }: { tone: Tone; children?: React.ReactNode; dot?: boolean; className?: string }) {
  const label = children ?? labelMap[tone] ?? tone.charAt(0).toUpperCase() + tone.slice(1);
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset", styles[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {label}
    </span>
  );
}
