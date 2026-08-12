import { cn } from "@/lib/utils";

export function VexsulLogo({ className, showWordmark = true }: { className?: string; showWordmark?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary/15 ring-1 ring-primary/40">
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square">
          <path d="M3 4l6 16 6-16" />
          <path d="M15 4l6 16" opacity="0.55" />
        </svg>
      </div>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="text-[13px] font-bold tracking-[0.22em] text-foreground">VEXSUL</span>
          <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.28em] text-muted-foreground">Industrial Cloud</span>
        </div>
      )}
    </div>
  );
}
