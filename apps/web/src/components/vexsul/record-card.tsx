import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type RecordField = { label: string; value: React.ReactNode };

/**
 * Mobile-friendly representation of a table row: a tappable, expandable card.
 * Used below the `md` breakpoint where enterprise tables would otherwise
 * force horizontal page scrolling.
 */
export function RecordCard({
  eyebrow,
  title,
  meta,
  status,
  fields,
  footer,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  meta?: React.ReactNode;
  status?: React.ReactNode;
  fields?: RecordField[];
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <details className={cn("group border-b border-border last:border-b-0", className)}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0 flex-1">
          {eyebrow && <div className="text-mono text-[11px] text-primary">{eyebrow}</div>}
          <div className="mt-0.5 truncate text-[13px] font-medium text-foreground">{title}</div>
          {meta && <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{meta}</div>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {status}
          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
        </div>
      </summary>
      {(fields?.length || footer) && (
        <div className="border-t border-border bg-[color:var(--surface)] px-4 py-3">
          {fields && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              {fields.map((f) => (
                <div key={f.label} className="min-w-0">
                  <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{f.label}</dt>
                  <dd className="mt-0.5 truncate text-[12px] text-foreground">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {footer && <div className="mt-3">{footer}</div>}
        </div>
      )}
    </details>
  );
}
