"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/vexsul/page-header";
import { StatusChip } from "@/components/vexsul/status-chip";
import { LiveTelemetryPanel } from "@/components/vexsul/live-telemetry";
import { CreateWorkOrderDialog } from "@/components/vexsul/create-work-order-dialog";
import { equipment, workOrders } from "@/lib/mock-data";
import { sensorsFor } from "@/services/simulation/engine";
import { sensorSpecs } from "@/services/simulation/sensors";
import {
  ArrowLeft,
  Battery,
  ClipboardList,
  Cog,
  Download,
  FileText,
  Gauge,
  MapPin,
  QrCode,
  ShieldCheck,
  Thermometer,
  Wrench,
} from "lucide-react";

const TABS = [
  "Overview",
  "Live Telemetry",
  "Sensors & Devices",
  "Maintenance",
  "Work Orders",
  "Inspections",
  "Documents",
  "Compliance",
  "Timeline",
  "Audit",
] as const;
type Tab = (typeof TABS)[number];

const timeline = [
  { at: "2026-07-25 09:42", type: "alert", title: "Hydraulic pressure trending above threshold", meta: "Sensor · PR-14" },
  { at: "2026-07-22 14:10", type: "wo", title: "WO-2026-01184 opened — Hydraulic leak · mast cylinder", meta: "Assigned to Chioma Nwosu" },
  { at: "2026-07-11 10:30", type: "pm", title: "500-hour preventive maintenance completed", meta: "Adebayo Ogunleye · 3h 20m" },
  { at: "2026-06-01 08:00", type: "assign", title: "Reassigned to Apapa DC-1", meta: "By Esther Udo" },
  { at: "2025-11-04 —", type: "reg", title: "Asset registered", meta: "QR passport issued · VX-QR-04022" },
];

const documents = [
  { name: "Operator manual — rev 4.2", kind: "PDF", size: "8.4 MB", added: "2025-11-04" },
  { name: "Manufacturer warranty certificate", kind: "PDF", size: "220 KB", added: "2025-11-04" },
  { name: "Hydraulic schematic", kind: "DWG", size: "1.1 MB", added: "2026-01-18" },
  { name: "Load test certificate 2026", kind: "PDF", size: "540 KB", added: "2026-03-02" },
  { name: "Insurance cover note — Leadway", kind: "PDF", size: "310 KB", added: "2026-04-15" },
];

const inspections = [
  { at: "2026-07-20", by: "Adebayo Ogunleye", type: "Daily pre-use check", result: "pass", findings: "No defects observed" },
  { at: "2026-07-13", by: "Chioma Nwosu", type: "Weekly hydraulics", result: "fail", findings: "Weep at mast cylinder gland" },
  { at: "2026-07-06", by: "Chinedu Okafor", type: "Weekly hydraulics", result: "pass", findings: "Within tolerance" },
  { at: "2026-06-30", by: "Esther Udo", type: "Monthly safety audit", result: "pass", findings: "Horn, lights and seatbelt verified" },
];

const compliance = [
  { item: "Statutory load test (LOLER equivalent)", authority: "Federal Ministry of Labour", status: "valid", due: "2027-03-02" },
  { item: "Operator certification — 3 assigned", authority: "NIOSH Nigeria", status: "valid", due: "2026-11-30" },
  { item: "Emission / noise compliance", authority: "NESREA", status: "due", due: "2026-08-31" },
  { item: "NDPR data processing register", authority: "NDPC", status: "valid", due: "2027-01-01" },
];

const maintenancePlan = [
  { code: "PM-250", task: "250-hour lubrication & filter change", interval: "250 h", last: "2026-06-11", next: "2026-08-14", owner: "Adebayo Ogunleye" },
  { code: "PM-500", task: "500-hour full inspection", interval: "500 h", last: "2026-04-02", next: "2026-09-02", owner: "Chioma Nwosu" },
  { code: "PM-1000", task: "Annual hydraulic overhaul", interval: "1000 h", last: "2025-12-19", next: "2026-12-19", owner: "Samuel Adeyemi" },
];

const auditLog = [
  { at: "2026-07-25 09:44", actor: "system@vexsul", action: "alert.raised", detail: "threshold breach · pressure" },
  { at: "2026-07-22 14:10", actor: "esther.udo", action: "workorder.create", detail: "WO-2026-01184" },
  { at: "2026-07-11 13:55", actor: "adebayo.ogunleye", action: "maintenance.close", detail: "PM-500 signed off" },
  { at: "2026-06-01 08:00", actor: "esther.udo", action: "asset.update", detail: "branch → Apapa DC-1" },
  { at: "2025-11-04 09:15", actor: "system@vexsul", action: "passport.issue", detail: "QR VX-QR-04022" },
];

function downloadPlaceholder(name: string, kind: string) {
  const text = `${name}\n\nThis is a placeholder for a ${kind} document. Real document storage and retrieval ships with the backend integration phase (see docs/MIGRATION_PLAN.md).`;
  const blob = new Blob([text], { type: "text/plain;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name.replace(/[^\w.-]+/g, "-")}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast.success(`${name} downloaded`, { description: "Placeholder file — real files ship with document storage." });
}

export default function AssetPassport() {
  const params = useParams<{ id: string }>();
  const asset = equipment.find((e) => e.id === params.id) ?? equipment[0]!;
  const [tab, setTab] = useState<Tab>("Overview");
  const [qrSeed, setQrSeed] = useState(asset.hours);
  const assetWorkOrders = workOrders.filter((w) => w.equipment === asset.asset);

  const reissueQr = () => {
    setQrSeed(Math.floor(Math.random() * 100000));
    toast.success("QR passport reissued", { description: `VX-QR-${asset.id.replace("EQ-", "")} · valid immediately` });
  };

  return (
    <div>
      <PageHeader
        eyebrow={`Digital Equipment Passport · ${asset.category}`}
        title={asset.model}
        description={`Asset ${asset.asset} · Serial VX-${asset.id}-NG · Manufactured 2021 · Warranty expires 2028-03-11.`}
        meta={
          <>
            <StatusChip tone={asset.status} />
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3" /> {asset.branch} · Bay 12
            </span>
            <span className="text-mono text-[11px] text-muted-foreground">
              Health {asset.health}% · {asset.hours.toLocaleString()}h
            </span>
          </>
        }
        actions={
          <>
            <Link href="/app/assets" className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium hover:bg-[color:var(--surface-2)]">
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </Link>
            <button
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium hover:bg-[color:var(--surface-2)]"
            >
              <Download className="h-3.5 w-3.5" /> Passport PDF
            </button>
            <CreateWorkOrderDialog
              defaultAsset={asset.asset}
              trigger={
                <button className="vx-button-primary inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[12px] font-semibold">
                  <Wrench className="h-3.5 w-3.5" /> New Work Order
                </button>
              }
            />
          </>
        }
      />

      {/* Tab rail — horizontally scrollable on mobile */}
      <div className="sticky top-0 z-10 border-b border-border bg-background/85 backdrop-blur">
        <div className="flex gap-1 overflow-x-auto px-3 lg:px-6">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative shrink-0 whitespace-nowrap px-3 py-3 text-[12px] font-medium transition-colors ${
                tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
              {tab === t && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded bg-primary" />}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-3 lg:p-6">
        <div className="animate-fade-in space-y-4 lg:col-span-2">
          {tab === "Overview" && (
            <>
              <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-4">
                <MiniStat icon={Gauge} label="Health score" value={`${asset.health}`} suffix="%" tone={asset.health < 50 ? "danger" : "success"} />
                <MiniStat icon={Cog} label="Engine hours" value={asset.hours.toLocaleString()} suffix="h" />
                <MiniStat icon={Thermometer} label="Coolant" value="78" suffix="°C" tone="warning" />
                <MiniStat icon={Battery} label="Battery" value="86" suffix="%" tone="success" />
              </div>
              <Panel title="Identity & lifecycle" subtitle="Volume 1 — asset master record">
                <dl className="grid grid-cols-1 gap-x-8 gap-y-2 p-4 text-[12px] sm:grid-cols-2 sm:p-5">
                  {[
                    ["Asset number", asset.asset],
                    ["Serial", `VX-${asset.id}-NG`],
                    ["Manufacturer", asset.model.split(" ")[0]!],
                    ["Model", asset.model],
                    ["Category", asset.category],
                    ["Year of manufacture", "2021"],
                    ["Acquisition cost", "₦48,500,000"],
                    ["Book value (2026)", "₦31,200,000"],
                    ["Site", asset.branch],
                    ["Custodian", asset.assignee],
                    ["Commissioned", "2021-04-12"],
                    ["Warranty expiry", "2028-03-11"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-4 border-b border-border/60 py-1.5">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="text-mono truncate text-foreground">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
              <LiveTelemetryPanel equipmentId={asset.id} category={asset.category} />
            </>
          )}

          {tab === "Live Telemetry" && <LiveTelemetryPanel equipmentId={asset.id} category={asset.category} />}

          {tab === "Sensors & Devices" && (
            <Panel title="Attached edge device" subtitle="Volume 5 — sensor loadout for this equipment class">
              <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
                {sensorsFor(asset.category).map((kind) => {
                  const spec = sensorSpecs[kind];
                  return (
                    <div key={kind} className="rounded-md border border-border bg-background p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[13px] font-medium">{spec.label}</p>
                        <span className="text-mono rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">{kind}</span>
                      </div>
                      <p className="text-mono mt-1 text-[11px] text-muted-foreground">
                        Range {spec.min}–{spec.max} {spec.unit}
                        {spec.warnAbove !== undefined && ` · warn > ${spec.warnAbove}`}
                        {spec.warnBelow !== undefined && ` · warn < ${spec.warnBelow}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Panel>
          )}

          {tab === "Maintenance" && (
            <Panel title="Preventive maintenance plan" subtitle="Interval-based schedule with ownership">
              <Table head={["Code", "Task", "Interval", "Last", "Next", "Owner"]} rows={maintenancePlan.map((p) => [p.code, p.task, p.interval, p.last, p.next, p.owner])} />
            </Panel>
          )}

          {tab === "Work Orders" && (
            <Panel title="Work orders" subtitle={`${assetWorkOrders.length} record(s) linked to ${asset.asset}`}>
              {assetWorkOrders.length === 0 ? (
                <div className="flex flex-col items-start gap-2 px-5 py-6">
                  <p className="text-[12px] text-muted-foreground">No work orders raised against this asset.</p>
                  <CreateWorkOrderDialog
                    defaultAsset={asset.asset}
                    trigger={<button className="text-[12px] font-semibold text-primary hover:underline">Create the first one →</button>}
                  />
                </div>
              ) : (
                <Table head={["ID", "Title", "Assignee", "Priority", "Status", "ETA"]} rows={assetWorkOrders.map((w) => [w.id, w.title, w.assignee, w.priority, w.status.replace("_", " "), w.eta])} />
              )}
            </Panel>
          )}

          {tab === "Inspections" && (
            <Panel title="Inspection history" subtitle="Checklist submissions from the field app">
              <ul className="divide-y divide-border">
                {inspections.map((i) => (
                  <li key={i.at} className="flex items-start gap-3 px-4 py-3 sm:px-5">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${i.result === "pass" ? "bg-[color:var(--success)]" : "bg-destructive"}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium">{i.type}</p>
                      <p className="text-[11px] text-muted-foreground">{i.findings}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-mono text-[10px] text-muted-foreground">{i.at}</p>
                      <p className="text-[11px] text-muted-foreground">{i.by}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {tab === "Documents" && (
            <Panel title="Attached documents" subtitle="Manuals, certificates and schematics">
              <ul className="divide-y divide-border">
                {documents.map((d) => (
                  <li key={d.name} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                    <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{d.name}</p>
                      <p className="text-mono text-[10px] text-muted-foreground">
                        {d.kind} · {d.size} · added {d.added}
                      </p>
                    </div>
                    <button
                      onClick={() => downloadPlaceholder(d.name, d.kind)}
                      className="shrink-0 rounded-md border border-border px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Download
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {tab === "Compliance" && (
            <Panel title="Regulatory compliance" subtitle="Statutory obligations tracked per asset">
              <ul className="divide-y divide-border">
                {compliance.map((c) => (
                  <li key={c.item} className="flex items-start gap-3 px-4 py-3 sm:px-5">
                    <ShieldCheck className={`h-4 w-4 shrink-0 ${c.status === "valid" ? "text-[color:var(--success)]" : "text-[color:var(--warning)]"}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium">{c.item}</p>
                      <p className="text-[11px] text-muted-foreground">{c.authority}</p>
                    </div>
                    <p className="text-mono shrink-0 text-[11px] text-muted-foreground">due {c.due}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {tab === "Timeline" && (
            <Panel title="Asset timeline" subtitle="Chronological events, alerts and interventions">
              <ol className="divide-y divide-border">
                {timeline.map((e) => (
                  <li key={e.at} className="flex gap-4 px-4 py-4 sm:px-5">
                    <div className="flex flex-col items-center">
                      <div
                        className={`grid h-6 w-6 place-items-center rounded-full ring-2 ring-background ${
                          e.type === "alert"
                            ? "bg-destructive/20 text-destructive"
                            : e.type === "wo"
                              ? "bg-primary/20 text-primary"
                              : e.type === "pm"
                                ? "bg-[color:var(--success)]/20 text-[color:var(--success)]"
                                : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <ClipboardList className="h-3 w-3" />
                      </div>
                      <div className="mt-1 w-px flex-1 bg-border" />
                    </div>
                    <div className="min-w-0 flex-1 pb-2">
                      <p className="text-mono text-[10px] text-muted-foreground">{e.at}</p>
                      <p className="text-[13px] font-medium text-foreground">{e.title}</p>
                      <p className="text-[11px] text-muted-foreground">{e.meta}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Panel>
          )}

          {tab === "Audit" && (
            <Panel title="Audit trail" subtitle="Immutable record of every mutation on this passport">
              <Table head={["Timestamp", "Actor", "Action", "Detail"]} rows={auditLog.map((a) => [a.at, a.actor, a.action, a.detail])} mono />
            </Panel>
          )}
        </div>

        {/* Passport sidebar */}
        <div className="space-y-4">
          <div className="vx-card vx-card-hover bg-card p-4 ring-1 ring-inset ring-border sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Passport identity</p>
            <div className="mt-4 grid grid-cols-[1fr_auto] items-center gap-4">
              <dl className="space-y-2 text-[12px]">
                {[
                  ["Passport ID", `VX-QR-${asset.id.replace("EQ-", "")}`],
                  ["QR code", "issued"],
                  ["RFID UID", "E2 00 47 12 8C"],
                  ["NFC tag", "04:A2:19:BB"],
                  ["Verified", "2026-07-25"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="text-mono truncate text-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="grid h-24 w-24 shrink-0 place-items-center rounded-md bg-background ring-1 ring-inset ring-border">
                <div className="grid h-16 w-16 grid-cols-8 gap-px">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div key={i} className={`aspect-square ${(i * 7 + qrSeed) % 3 === 0 ? "bg-foreground" : "bg-transparent"}`} />
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={reissueQr}
              className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-border bg-background text-[12px] font-medium hover:bg-[color:var(--surface-2)]"
            >
              <QrCode className="h-3.5 w-3.5" /> Reissue QR passport
            </button>
          </div>

          <div className="vx-card vx-card-hover bg-card p-4 ring-1 ring-inset ring-border sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Assigned technicians</p>
            <ul className="mt-3 space-y-2">
              {[...new Set([asset.assignee, "Chioma Nwosu", "Chinedu Okafor"])].map((n) => (
                <li key={n} className="flex items-center gap-2 text-[12px]">
                  <div className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary ring-1 ring-inset ring-primary/25">
                    {n.split(" ").map((p) => p[0]).join("")}
                  </div>
                  <span className="truncate">{n}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="vx-card vx-card-hover bg-card p-4 ring-1 ring-inset ring-border sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Lifecycle cost</p>
            <dl className="mt-3 space-y-2 text-[12px]">
              {[
                ["Maintenance YTD", "₦4,180,000"],
                ["Parts YTD", "₦1,940,000"],
                ["Downtime cost", "₦2,610,000"],
                ["Cost per hour", "₦1,830"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-mono text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border">
      <div className="border-b border-border px-4 py-3 sm:px-5">
        <h3 className="text-[14px] font-semibold">{title}</h3>
        {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function Table({ head, rows, mono = false }: { head: string[]; rows: (string | number)[][]; mono?: boolean }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-left text-[12px]">
          <thead>
            <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
              {head.map((h) => (
                <th key={h} className="px-5 py-2 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r, i) => (
              <tr key={i} className="hover:bg-[color:var(--surface-2)]">
                {r.map((c, j) => (
                  <td key={j} className={`px-5 py-3 ${mono || j === 0 ? "text-mono" : ""}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Mobile cards */}
      <ul className="divide-y divide-border sm:hidden">
        {rows.map((r, i) => (
          <li key={i} className="px-4 py-3">
            <p className="text-mono text-[12px] font-semibold">{r[0]}</p>
            <dl className="mt-1.5 space-y-1">
              {r.slice(1).map((c, j) => (
                <div key={j} className="flex items-start justify-between gap-4 text-[11px]">
                  <dt className="text-muted-foreground">{head[j + 1]}</dt>
                  <dd className="text-right text-foreground">{c}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
  suffix,
  tone = "default",
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  suffix?: string;
  tone?: "default" | "warning" | "success" | "danger";
}) {
  const toneCls: Record<string, string> = {
    default: "text-primary bg-primary/12",
    warning: "text-[color:var(--warning)] bg-[color:var(--warning)]/12",
    success: "text-[color:var(--success)] bg-[color:var(--success)]/12",
    danger: "text-destructive bg-destructive/12",
  };
  return (
    <div className="vx-card vx-card-hover flex items-center gap-3 bg-card p-4 ring-1 ring-inset ring-border">
      <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${toneCls[tone]}`}>
        <Icon className="h-4 w-4" strokeWidth={1.75} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="text-mono text-lg font-semibold">
          {value}
          <span className="ml-0.5 text-xs text-muted-foreground">{suffix}</span>
        </p>
      </div>
    </div>
  );
}
