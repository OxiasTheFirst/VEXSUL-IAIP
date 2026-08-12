import Link from "next/link";
import { VexsulLogo } from "@/components/vexsul/logo";
import { ArrowRight, Boxes, ShieldCheck, Radio, LineChart, ClipboardList, Wrench, CheckCircle2, ChevronRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-8 px-6">
          <VexsulLogo />
          <nav className="hidden items-center gap-6 text-[13px] text-muted-foreground md:flex">
            <a className="hover:text-foreground" href="#platform">Platform</a>
            <a className="hover:text-foreground" href="#modules">Modules</a>
            <a className="hover:text-foreground" href="#customers">Customers</a>
            <a className="hover:text-foreground" href="#security">Security</a>
            <a className="hover:text-foreground" href="#pricing">Pricing</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/login" className="hidden rounded-md px-3 py-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground md:inline-flex">Sign in</Link>
            <Link href="/login" className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90">
              Request access <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="bg-grid absolute inset-0 opacity-40" />
        <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(80%_60%_at_50%_0%,color-mix(in_oklab,var(--primary)_18%,transparent)_0%,transparent_70%)]" />
        <div className="relative mx-auto max-w-[1280px] px-6 pb-24 pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-[color:var(--surface)] px-3 py-1 text-[11px] font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--success)]" />
              Now live · VEXSUL Platform 4.11 — Predictive maintenance preview
            </div>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground md:text-6xl">
              The industrial intelligence cloud<br />
              powering <span className="text-[color:var(--gold)]">Africa's</span> heavy operations.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
              VEXSUL unifies asset registries, work orders, technicians and IoT telemetry into a single control plane —
              trusted by operators from Apapa port terminals to Kano depots to run forklifts, generators, cranes and
              production lines at scale.
            </p>

            <div className="mt-8 flex items-center justify-center gap-3">
              <Link href="/login" className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2.5 text-[13px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.15)] hover:bg-primary/90">
                Launch console <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a href="#platform" className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-4 py-2.5 text-[13px] font-semibold text-foreground hover:bg-[color:var(--surface-2)]">
                Explore platform
              </a>
            </div>
            <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">SOC 2 · ISO 27001 · IEC 62443 · NDPR COMPLIANT</p>
          </div>

          {/* Product surface preview */}
          <div className="mx-auto mt-16 max-w-6xl overflow-hidden vx-card shadow-[0_40px_120px_-40px_rgb(0_0_0/0.8)] ring-1 ring-inset ring-white/[0.03]">
            <div className="flex h-9 items-center gap-1.5 border-b border-border bg-background px-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[color:var(--surface-2)]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[color:var(--surface-2)]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[color:var(--surface-2)]" />
              <div className="mx-auto text-mono text-[11px] text-muted-foreground">console.vexsul.io / dashboard</div>
            </div>
            <div className="grid grid-cols-12 gap-0">
              <div className="col-span-2 hidden flex-col gap-1 border-r border-border bg-sidebar p-3 lg:flex">
                {["Dashboard","Assets","Maintenance","Work Orders","Reports","Analytics","Devices","Users","Settings"].map((l, i) => (
                  <div key={l} className={`rounded px-2 py-1.5 text-[11px] ${i===0 ? "bg-sidebar-accent text-foreground" : "text-muted-foreground"}`}>{l}</div>
                ))}
              </div>
              <div className="col-span-12 p-5 lg:col-span-10">
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { l: "Total Equipment", v: "1,284", d: "+4.2%" },
                    { l: "Online", v: "1,147", d: "+1.1%" },
                    { l: "Maintenance Due", v: "74", d: "-8.4%", warn: true },
                    { l: "Open Work Orders", v: "42", d: "+2" },
                  ].map((k) => (
                    <div key={k.l} className="rounded-md bg-card p-3 ring-1 ring-inset ring-border">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k.l}</p>
                      <p className="text-mono mt-1.5 text-lg font-semibold">{k.v}</p>
                      <p className={`text-[10px] ${k.warn ? "text-[color:var(--warning)]" : "text-[color:var(--success)]"}`}>{k.d}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  <div className="col-span-2 h-48 rounded-md bg-card p-4 ring-1 ring-inset ring-border">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[11px] font-semibold">Maintenance Trend · 30d</p>
                      <p className="text-[10px] text-muted-foreground">Planned vs unplanned</p>
                    </div>
                    <div className="flex h-32 items-end gap-1.5">
                      {[42,58,49,71,63,80,74,88,92,76,84,96,90,102,110,98,120].map((v,i)=>(
                        <div key={i} className="flex-1 rounded-t bg-primary/70" style={{height:`${v}%`}}/>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-md bg-card p-4 ring-1 ring-inset ring-border">
                    <p className="mb-3 text-[11px] font-semibold">Equipment Status</p>
                    <div className="space-y-2">
                      {[{l:"Operational",v:"89%",c:"bg-[color:var(--success)]"},{l:"Maintenance",v:"6%",c:"bg-[color:var(--warning)]"},{l:"Offline",v:"5%",c:"bg-muted-foreground"}].map((r)=>(
                        <div key={r.l}>
                          <div className="flex justify-between text-[10px]"><span className="text-muted-foreground">{r.l}</span><span className="text-mono">{r.v}</span></div>
                          <div className="mt-1 h-1 overflow-hidden rounded-full bg-[color:var(--surface-2)]">
                            <div className={`h-full ${r.c}`} style={{width:r.v}}/>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer logos */}
      <section id="customers" className="border-b border-border py-12">
        <div className="mx-auto max-w-[1280px] px-6">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Trusted to run operations at
          </p>
          <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-6">
            {["PRIMELIFT NIGERIA","SAVANNAH LOGISTICS","NIGERPORT","DANGOTE HAULAGE","LAGOS FREE ZONE","ABA WORKS"].map((l) => (
              <div key={l} className="text-mono text-center text-[11px] font-bold tracking-[0.18em] text-muted-foreground/70">{l}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Modules */}
      <section id="modules" className="border-b border-border py-20">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[380px_1fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">Platform</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight">One control plane for every industrial asset.</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
                Built for the operational reality of African industry — from a single forklift fleet in Apapa to distributed
                plants and depots across Lagos, Onitsha, Port Harcourt and Kano.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {[
                { icon: Boxes, title: "Asset Registry", body: "Structured asset passports, QR provenance, warranty and lineage across every branch." },
                { icon: Wrench, title: "Maintenance", body: "Preventive schedules, technician assignment, parts and downtime accounting." },
                { icon: ClipboardList, title: "Work Orders", body: "Priority, SLAs, attachments, checklists and audit trails on every intervention." },
                { icon: LineChart, title: "Analytics", body: "Downtime, MTBF, MTTR, utilization and cost roll-ups across sites." },
                { icon: Radio, title: "IoT & Telemetry", body: "MQTT device registry, firmware, sensors and live telemetry with simulation mode." },
                { icon: ShieldCheck, title: "Governance", body: "RBAC, branches, audit logs, SSO and enterprise-grade key management." },
              ].map((m) => (
                <div key={m.title} className="vx-card vx-card-hover bg-card p-5 ring-1 ring-inset ring-border transition-colors hover:ring-primary/40">
                  <div className="mb-3 grid h-8 w-8 place-items-center rounded-md bg-primary/12 text-primary ring-1 ring-inset ring-primary/30">
                    <m.icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-[14px] font-semibold text-foreground">{m.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{m.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section id="platform" className="border-b border-border py-20">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[color:var(--gold)]">Predictive Intelligence</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight">From reactive repair to predictive uptime.</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
                VEXSUL ingests telemetry from your equipment fleet, models component health, and translates
                signals into work orders your technicians can act on — before failure.
              </p>
              <ul className="mt-6 space-y-2.5">
                {[
                  "Health scoring per component with configurable thresholds",
                  "Cross-fleet MTBF and MTTR benchmarking",
                  "Simulated telemetry for pre-hardware deployments",
                  "Native MQTT ingest with edge buffering",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] text-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--success)]" strokeWidth={1.75} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="overflow-hidden vx-card p-5 shadow-elevated">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Asset · CRN-30014</p>
                  <p className="text-mono text-[13px] font-semibold">Liebherr LTM-1050 · Port Harcourt Terminal</p>
                </div>
                <span className="rounded bg-destructive/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-destructive ring-1 ring-inset ring-destructive/30">Critical</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { l: "Health", v: "34" },
                  { l: "Hours", v: "22,115" },
                  { l: "Alerts (24h)", v: "7" },
                ].map((k) => (
                  <div key={k.l} className="rounded bg-card p-2.5 ring-1 ring-inset ring-border">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k.l}</p>
                    <p className="text-mono mt-1 text-lg font-semibold">{k.v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded bg-card p-3 ring-1 ring-inset ring-border">
                <p className="mb-2 text-[11px] font-semibold">Sensor · Hydraulic pressure (bar)</p>
                <svg viewBox="0 0 400 90" className="h-24 w-full">
                  <path d="M0 60 L20 55 L40 62 L60 48 L80 52 L100 40 L120 44 L140 30 L160 38 L180 26 L200 34 L220 20 L240 28 L260 18 L280 24 L300 12 L320 20 L340 8 L360 16 L380 14 L400 10"
                    fill="none" stroke="oklch(0.598 0.223 262)" strokeWidth="1.5"/>
                  <path d="M0 60 L20 55 L40 62 L60 48 L80 52 L100 40 L120 44 L140 30 L160 38 L180 26 L200 34 L220 20 L240 28 L260 18 L280 24 L300 12 L320 20 L340 8 L360 16 L380 14 L400 10 L400 90 L0 90 Z"
                    fill="color-mix(in oklab, var(--primary) 15%, transparent)"/>
                </svg>
              </div>
              <div className="mt-3 flex items-center justify-between rounded bg-[color:var(--warning)]/10 px-3 py-2 text-[12px] ring-1 ring-inset ring-[color:var(--warning)]/30">
                <span className="text-foreground">Predicted seal failure in <span className="font-semibold">6–9 days</span></span>
                <button className="text-mono text-[11px] font-semibold text-[color:var(--warning)] hover:underline">Create WO →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="border-b border-border py-24">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-[color:var(--surface)] p-10 text-center shadow-elevated">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">Ready when you are</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Deploy VEXSUL across your first Nigerian branch in under a week.</h2>
            <p className="mx-auto mt-3 max-w-xl text-[14px] text-muted-foreground">
              Concierge onboarding, dedicated solutions engineer and a documented rollout plan.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link href="/login" className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2.5 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90">
                Request access <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a href="#" className="inline-flex items-center gap-1.5 rounded-md border border-border px-4 py-2.5 text-[13px] font-semibold text-foreground hover:bg-[color:var(--surface-2)]">
                Talk to sales <ChevronRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer id="security" className="py-10">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-6 md:flex-row md:items-center">
          <VexsulLogo />
          <p className="text-[11px] text-muted-foreground">© 2026 VEXSUL Industrial Systems Ltd. · Lagos, Nigeria · All rights reserved.</p>
          <div className="flex items-center gap-5 text-[11px] text-muted-foreground">
            <a className="hover:text-foreground" href="#">Security</a>
            <a className="hover:text-foreground" href="#">DPA</a>
            <a className="hover:text-foreground" href="#">Status</a>
            <a className="hover:text-foreground" href="#">Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
