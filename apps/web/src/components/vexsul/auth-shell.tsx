import { ShieldCheck } from "lucide-react";
import { VexsulLogo } from "@/components/vexsul/logo";

export const inputCls =
  "h-10 w-full rounded-md border border-border bg-background px-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/25";

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</label>
        {hint}
      </div>
      {children}
      {error && <p className="mt-1.5 text-[11px] text-destructive">{error}</p>}
    </div>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left brand pane */}
      <div className="relative hidden overflow-hidden border-r border-border bg-[color:var(--surface)] lg:block">
        <div className="bg-grid absolute inset-0 opacity-30" />
        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -right-24 bottom-16 h-72 w-72 rounded-full bg-[color:var(--gold)]/10 blur-3xl" />
        <div className="relative flex h-full flex-col p-10">
          <VexsulLogo />
          <div className="my-auto max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">Industrial Intelligence Cloud</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-foreground">
              Operational visibility across every asset, technician and site.
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
              Trusted by multinational operators to unify maintenance, work orders and IoT telemetry in a single, auditable control plane.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { l: "Uptime SLA", v: "99.98%" },
                { l: "Sites", v: "1,240+" },
                { l: "Assets", v: "312k" },
              ].map((s) => (
                <div key={s.l} className="rounded-md bg-card p-3 ring-1 ring-inset ring-border">
                  <p className="text-mono text-lg font-semibold">{s.v}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            SOC 2 · ISO 27001 · IEC 62443 · GDPR
          </div>
        </div>
      </div>

      {/* Right form pane */}
      <div className="relative flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <VexsulLogo />
          </div>
          <div className="mt-6 lg:mt-0">
            <h1 className="text-[22px] font-semibold tracking-tight text-foreground">{title}</h1>
            {subtitle && <p className="mt-1.5 text-[13px] text-muted-foreground">{subtitle}</p>}
          </div>
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-center text-[12px] text-muted-foreground">{footer}</p>}
        </div>
      </div>
    </div>
  );
}
