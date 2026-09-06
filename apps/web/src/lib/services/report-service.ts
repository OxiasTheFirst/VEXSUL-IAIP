/**
 * Report generation service.
 *
 * Backs the "Build Report" workflow on `/app/reports`: pick a template,
 * scope it (date range, site/equipment, metrics), generate, preview, export.
 *
 * Now this connects to the NestJS backend via `api.get(endpoints.reports.list)` 
 * and generates reports via `api.post(endpoints.reports.generate)`.
 */
import { api } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";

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

export interface AnalyticsSnapshot {
  id: string;
  snapshotDate: string;
  totalAssets: number;
  activeAssets: number;
  assetsUnderMaintenance: number;
  completedWorkOrders: number;
  openWorkOrders: number;
  criticalAlerts: number;
  uptimePercentage: number;
  averageHealthScore: number;
  monthlyCost: number;
}

function rangeLabel(range: ReportRange): string {
  return { "7d": "Last 7 days", "30d": "Last 30 days", "90d": "Last 90 days", ytd: "Year to date" }[range];
}

export const reportService = {
  listTemplates(): ReportTemplate[] {
    return reportTemplates;
  },

  /** GET /reports */
  async list(): Promise<GeneratedReport[]> {
    try {
      const res = await api.get<any[]>(endpoints.reports.list);
      if (!Array.isArray(res)) return [];
      return res.map((r) => ({
        id: r.reportCode || r.id,
        templateId: r.reportType,
        templateName: r.reportName,
        range: "30d", // not tracked by backend yet
        branches: [],
        generatedAt: r.generatedAt || r.createdAt,
        summary: [],
        tableTitle: r.description || "Data pending",
        tableColumns: ["Status"],
        tableRows: [{ Status: "Pending deep integration" }],
      }));
    } catch {
      return [];
    }
  },

  /** POST /reports (see endpoints.reports.create) */
  async generate(request: ReportRequest): Promise<GeneratedReport> {
    const template = reportTemplates.find((t) => t.id === request.templateId)!;
    
    // Create the report on the backend
    const apiReport = await api.post<{ id: string; reportCode: string; generatedAt: string }>(
      endpoints.reports.create,
      {
        reportName: template.name,
        reportType: request.templateId, // using template id as the report type
        format: "pdf", // default format
        description: template.description,
      }
    );

    // In Phase 5, the backend create endpoint returns a simple model.
    // The frontend currently expects a highly detailed UI payload (GeneratedReport)
    // with table rows/columns. For Phase 5A, we fallback to an empty visual state 
    // for the table until the backend implements deep report generation logic.
    const report: GeneratedReport = {
      id: apiReport.reportCode || apiReport.id,
      templateId: request.templateId,
      templateName: template.name,
      range: request.range,
      branches: request.branchIds,
      generatedAt: apiReport.generatedAt || new Date().toISOString(),
      summary: [
        { label: "Note", value: "Backend integration pending detailed rows" }
      ],
      tableTitle: "Data pending",
      tableColumns: ["Status"],
      tableRows: [{ Status: "Pending deep integration" }],
    };

    return report;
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
    return { filename, url };
  },

  async getLatestSnapshot(): Promise<AnalyticsSnapshot | null> {
    try {
      const snapshots = await api.get<AnalyticsSnapshot[]>("/reports/analytics/snapshots");
      if (Array.isArray(snapshots) && snapshots.length > 0) {
        return snapshots[0];
      }
      
      // If no snapshots exist, we can try to generate one right now
      const newSnapshot = await api.post<AnalyticsSnapshot>("/reports/analytics/snapshot");
      return newSnapshot;
    } catch (err) {
      console.error("[reportService] Failed to fetch analytics snapshot", err);
      return null;
    }
  },

  async getDashboardAnalytics(): Promise<any> {
    try {
      return await api.get(endpoints.analytics.dashboard);
    } catch (err) {
      console.error("[reportService] Failed to fetch dashboard analytics", err);
      return null;
    }
  },

  rangeLabel,
  endpointsContract: endpoints.reports,
};
