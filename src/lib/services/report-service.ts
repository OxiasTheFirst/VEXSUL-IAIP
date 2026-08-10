/**
 * Report generation service.
 *
 * Backs the "Build Report" workflow on `/app/reports`: pick a template,
 * scope it (date range, site/equipment, metrics), generate, preview, export.
 *
 * Today this assembles a report purely from `mock-data.ts` + the simulation
 * layer's shape. When the NestJS backend exists, `generate()` becomes a
 * `POST /reports/generate` call (see `endpoints.reports`) and `exportReport()`
 * becomes `GET /reports/:id/export` — the `ReportBuilderDialog` UI and the
 * `GeneratedReport` shape it renders do not need to change.
 */
import { endpoints } from "@/lib/platform/endpoints";
import {
  equipment,
  workOrders,
  maintenanceTrend,
  downtimeSeries,
  costBreakdown,
  branches,
  naira,
} from "@/lib/mock-data";

export type ReportTemplateId =
  | "equipment_health"
  | "maintenance"
  | "telemetry"
  | "inspection"
  | "operations"
  | "asset_utilization";

export type ReportTemplate = {
  id: ReportTemplateId;
  name: string;
  description: string;
  metrics: string[];
};

export const reportTemplates: ReportTemplate[] = [
  {
    id: "equipment_health",
    name: "Equipment Health Report",
    description: "Health scores, status distribution and critical assets across the fleet.",
    metrics: ["Health score", "Status distribution", "Critical assets", "Runtime hours"],
  },
  {
    id: "maintenance",
    name: "Maintenance Report",
    description: "Planned vs. unplanned maintenance trend and completion rates.",
    metrics: ["Planned vs unplanned", "Completion rate", "Avg. turnaround"],
  },
  {
    id: "telemetry",
    name: "Telemetry Report",
    description: "Sensor trend summary and alarm counts for the selected scope.",
    metrics: ["Sensor trends", "Alarm counts", "Uptime %"],
  },
  {
    id: "inspection",
    name: "Inspection Report",
    description: "Inspection pass/fail rates and outstanding findings.",
    metrics: ["Pass rate", "Open findings", "Overdue inspections"],
  },
  {
    id: "operations",
    name: "Operations Report",
    description: "Downtime, availability and cost breakdown across branches.",
    metrics: ["Downtime hours", "Availability %", "Cost breakdown"],
  },
  {
    id: "asset_utilization",
    name: "Asset Utilization Report",
    description: "Utilization vs. availability across sites, trailing period.",
    metrics: ["Utilization %", "Availability %", "Idle assets"],
  },
];

export type ReportRange = "7d" | "30d" | "90d" | "ytd";

export type ReportRequest = {
  templateId: ReportTemplateId;
  range: ReportRange;
  branchIds: string[]; // empty = all branches
  metrics: string[];
};

export type GeneratedReport = {
  id: string;
  templateId: ReportTemplateId;
  templateName: string;
  range: ReportRange;
  branches: string[];
  generatedAt: string;
  summary: { label: string; value: string }[];
  tableTitle: string;
  tableRows: Record<string, string | number>[];
  tableColumns: string[];
};

function rangeLabel(range: ReportRange): string {
  return { "7d": "Last 7 days", "30d": "Last 30 days", "90d": "Last 90 days", ytd: "Year to date" }[range];
}

const NETWORK_DELAY_MS = 700; // deliberately slower — this is a "generation" action, not a fetch

function delay<T>(value: T, ms = NETWORK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

let sequence = 1;

export const reportService = {
  listTemplates(): ReportTemplate[] {
    return reportTemplates;
  },

  /** POST /reports/generate (see endpoints.reports.generate) */
  async generate(request: ReportRequest): Promise<GeneratedReport> {
    const template = reportTemplates.find((t) => t.id === request.templateId)!;
    const scopedBranches =
      request.branchIds.length > 0 ? branches.filter((b) => request.branchIds.includes(b.id)) : branches;
    const branchNames = scopedBranches.map((b) => b.name);

    let summary: GeneratedReport["summary"] = [];
    let tableTitle = "";
    let tableColumns: string[] = [];
    let tableRows: Record<string, string | number>[] = [];

    switch (request.templateId) {
      case "equipment_health": {
        const scoped = equipment.filter((e) => branchNames.includes(e.branch));
        const avgHealth = Math.round(scoped.reduce((s, e) => s + e.health, 0) / (scoped.length || 1));
        summary = [
          { label: "Assets in scope", value: String(scoped.length) },
          { label: "Average health", value: `${avgHealth}%` },
          { label: "Critical assets", value: String(scoped.filter((e) => e.status === "critical").length) },
        ];
        tableTitle = "Equipment health detail";
        tableColumns = ["Asset", "Model", "Branch", "Status", "Health", "Hours"];
        tableRows = scoped.map((e) => ({
          Asset: e.asset,
          Model: e.model,
          Branch: e.branch,
          Status: e.status,
          Health: `${e.health}%`,
          Hours: e.hours,
        }));
        break;
      }
      case "maintenance": {
        summary = [
          { label: "Planned (period)", value: String(maintenanceTrend.reduce((s, m) => s + m.planned, 0)) },
          { label: "Unplanned (period)", value: String(maintenanceTrend.reduce((s, m) => s + m.unplanned, 0)) },
          { label: "Open work orders", value: String(workOrders.filter((w) => w.status !== "completed" && w.status !== "cancelled").length) },
        ];
        tableTitle = "Work orders in scope";
        tableColumns = ["ID", "Title", "Equipment", "Assignee", "Priority", "Status", "ETA"];
        tableRows = workOrders.map((w) => ({
          ID: w.id,
          Title: w.title,
          Equipment: w.equipment,
          Assignee: w.assignee,
          Priority: w.priority,
          Status: w.status,
          ETA: w.eta,
        }));
        break;
      }
      case "telemetry": {
        summary = [
          { label: "Assets monitored", value: String(equipment.length) },
          { label: "Alarm-triggering days", value: String(downtimeSeries.filter((d) => d.hrs > 30).length) },
          { label: "Avg. weekly downtime", value: `${Math.round(downtimeSeries.reduce((s, d) => s + d.hrs, 0) / downtimeSeries.length)}h` },
        ];
        tableTitle = "Downtime by week";
        tableColumns = ["Week", "Downtime (hrs)"];
        tableRows = downtimeSeries.map((d) => ({ Week: d.d, "Downtime (hrs)": d.hrs }));
        break;
      }
      case "inspection": {
        const closed = workOrders.filter((w) => w.status === "completed").length;
        summary = [
          { label: "Inspections closed", value: String(closed) },
          { label: "Open findings", value: String(workOrders.filter((w) => w.status === "open").length) },
          { label: "Pass rate", value: `${Math.round((closed / workOrders.length) * 100)}%` },
        ];
        tableTitle = "Findings";
        tableColumns = ["ID", "Title", "Priority", "Status"];
        tableRows = workOrders.map((w) => ({ ID: w.id, Title: w.title, Priority: w.priority, Status: w.status }));
        break;
      }
      case "operations": {
        const totalCost = costBreakdown.reduce((s, c) => s + c.value, 0);
        summary = [
          { label: "Total downtime", value: `${downtimeSeries.reduce((s, d) => s + d.hrs, 0)}h` },
          { label: "Total cost (period)", value: naira(totalCost * 1_000_000, { compact: true }) },
          { label: "Branches in scope", value: String(scopedBranches.length) },
        ];
        tableTitle = "Cost breakdown";
        tableColumns = ["Category", "Cost (₦m)"];
        tableRows = costBreakdown.map((c) => ({ Category: c.c, "Cost (₦m)": c.value }));
        break;
      }
      case "asset_utilization": {
        summary = [
          { label: "Sites in scope", value: String(scopedBranches.length) },
          { label: "Total assets", value: String(scopedBranches.reduce((s, b) => s + b.assets, 0)) },
          { label: "Total users", value: String(scopedBranches.reduce((s, b) => s + b.users, 0)) },
        ];
        tableTitle = "Utilization by branch";
        tableColumns = ["Branch", "City", "Assets", "Users"];
        tableRows = scopedBranches.map((b) => ({ Branch: b.name, City: b.city, Assets: b.assets, Users: b.users }));
        break;
      }
    }

    const report: GeneratedReport = {
      id: `RPT-2026-${String(1000 + sequence++).padStart(5, "0")}`,
      templateId: request.templateId,
      templateName: template.name,
      range: request.range,
      branches: branchNames,
      generatedAt: new Date().toISOString(),
      summary,
      tableTitle,
      tableColumns,
      tableRows,
    };

    return delay(report);
  },

  /** GET /reports/:id/export — returns a downloadable CSV blob URL. */
  async exportReport(report: GeneratedReport): Promise<{ filename: string; url: string }> {
    const header = report.tableColumns.join(",");
    const rows = report.tableRows.map((r) => report.tableColumns.map((c) => JSON.stringify(r[c] ?? "")).join(","));
    const csv = [
      `"${report.templateName}"`,
      `"Generated ${new Date(report.generatedAt).toLocaleString("en-NG")} · ${rangeLabel(report.range)}"`,
      "",
      header,
      ...rows,
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const filename = `${report.id}-${report.templateId}.csv`;
    return delay({ filename, url }, 300);
  },

  rangeLabel,
  endpointsContract: endpoints.reports,
};
