import Image from "next/image";
import { cn } from "@/lib/utils";

export function VexsulLogo({ className, showWordmark = true }: { className?: string; showWordmark?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative grid h-8 w-9 shrink-0 place-items-center">
        <Image src="/vexsul-mark.png" alt="VEXSUL" width={36} height={31} className="h-auto w-8" priority />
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
