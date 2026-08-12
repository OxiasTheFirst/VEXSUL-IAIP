"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { FileSpreadsheet, FileText, Filter } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/vexsul/page-header";
import { ReportBuilderDialog } from "@/components/vexsul/report-builder-dialog";
import { tooltipStyle } from "@/components/vexsul/chart-kit";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { downtimeSeries, maintenanceTrend } from "@/lib/mock-data";
import type { GeneratedReport } from "@/lib/services/report-service";

type ReportRow = {
  id: string;
  name: string;
  period: string;
  assets: number;
  wo: number;
  cost: string;
  author: string;
  type: "Daily" | "Custom" | "Monthly" | "Quarterly";
};

const initialReports: ReportRow[] = [
  { id: "R-2026-07-26", name: "Daily operations digest", period: "Jul 26, 2026", assets: 1284, wo: 42, cost: "₦8,124", author: "Automated", type: "Daily" },
  { id: "R-2026-07-25", name: "Daily operations digest", period: "Jul 25, 2026", assets: 1284, wo: 39, cost: "₦9,410", author: "Automated", type: "Daily" },
  { id: "R-2026-07-24", name: "Downtime root-cause · Port Harcourt", period: "Jul 22–24", assets: 74, wo: 12, cost: "₦22,880", author: "I. Udo", type: "Custom" },
  { id: "R-2026-07-01", name: "Monthly maintenance summary", period: "June 2026", assets: 1268, wo: 304, cost: "₦271,412", author: "Automated", type: "Monthly" },
  { id: "R-2026-06-30", name: "Fleet utilization · Q2", period: "Q2 2026", assets: 1284, wo: 892, cost: "₦812,904", author: "R. Adeyemi", type: "Quarterly" },
];

const allTypes: ReportRow["type"][] = ["Daily", "Custom", "Monthly", "Quarterly"];

function downloadRowExport(row: ReportRow, format: "PDF" | "Excel") {
  const csv = [
    `"${row.name}"`,
    `"${row.period}"`,
    "",
    "Metric,Value",
    `Assets,${row.assets}`,
    `Work orders,${row.wo}`,
    `Cost,${row.cost}`,
    `Author,${row.author}`,
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${row.id}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast.success(`${row.id} exported`, {
    description: `CSV export. Native ${format} generation ships once the reporting backend is connected.`,
  });
}

export default function Reports() {
  const [reports, setReports] = useState<ReportRow[]>(initialReports);
  const [activeTypes, setActiveTypes] = useState<ReportRow["type"][]>(allTypes);

  const visible = useMemo(() => reports.filter((r) => activeTypes.includes(r.type)), [reports, activeTypes]);

  const onGenerated = (report: GeneratedReport) => {
    const row: ReportRow = {
      id: report.id,
      name: report.templateName,
      period: report.branches.length ? report.branches.join(", ") : "All branches",
      assets: report.tableRows.length,
      wo: report.summary.length,
      cost: "—",
      author: "You",
      type: "Custom",
    };
    setReports((prev) => [row, ...prev]);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Reporting"
        title="Reports"
        description="Automated daily and monthly reports, plus ad-hoc analyses across your fleet."
        actions={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium hover:bg-[color:var(--surface-2)]">
                  <Filter className="h-3.5 w-3.5" /> Filter
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                {allTypes.map((t) => (
                  <DropdownMenuCheckboxItem
                    key={t}
                    checked={activeTypes.includes(t)}
                    onCheckedChange={(checked) =>
                      setActiveTypes((prev) => (checked ? [...prev, t] : prev.filter((x) => x !== t)))
                    }
                    onSelect={(e) => e.preventDefault()}
                  >
                    {t}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <ReportBuilderDialog onGenerated={onGenerated} />
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2 lg:p-6">
        <ChartCard title="Interventions per month" subtitle="Planned vs unplanned">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={maintenanceTrend}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
              <XAxis dataKey="m" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="planned" fill="oklch(0.598 0.223 262)" radius={[3, 3, 0, 0]} maxBarSize={28} />
              <Bar dataKey="unplanned" fill="oklch(0.744 0.135 84)" radius={[3, 3, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Downtime · weekly" subtitle="Hours of unavailability">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={downtimeSeries}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="2 4" vertical={false} />
              <XAxis dataKey="d" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="hrs" stroke="oklch(0.72 0.18 148)" strokeWidth={2} dot={{ r: 3, fill: "oklch(0.72 0.18 148)" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="px-4 pb-8 lg:px-6">
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="border-b border-border px-4 py-3 sm:px-5">
            <h3 className="text-[14px] font-semibold">Generated reports</h3>
            <p className="text-[11px] text-muted-foreground">Retained for 7 years · encrypted at rest</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead className="bg-[color:var(--surface)]">
                <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="py-2.5 pl-5 pr-3 font-medium">Report</th>
                  <th className="px-3 py-2.5 font-medium">Period</th>
                  <th className="px-3 py-2.5 font-medium">Type</th>
                  <th className="px-3 py-2.5 font-medium">Assets</th>
                  <th className="px-3 py-2.5 font-medium">Work orders</th>
                  <th className="px-3 py-2.5 font-medium">Cost</th>
                  <th className="px-3 py-2.5 font-medium">Author</th>
                  <th className="px-5 py-2.5 text-right font-medium">Export</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-muted-foreground">
                      No reports match the current filter.
                    </td>
                  </tr>
                )}
                {visible.map((r) => (
                  <tr key={r.id} className="hover:bg-[color:var(--surface)]">
                    <td className="py-3 pl-5 pr-3">
                      <div className="text-mono text-[11px] text-primary">{r.id}</div>
                      <div className="font-medium">{r.name}</div>
                    </td>
                    <td className="px-3 py-3 text-mono text-[11px] text-muted-foreground">{r.period}</td>
                    <td className="px-3 py-3">
                      <span className="rounded bg-[color:var(--surface)] px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-inset ring-border">
                        {r.type}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-mono text-[11px]">{r.assets.toLocaleString()}</td>
                    <td className="px-3 py-3 text-mono text-[11px]">{r.wo}</td>
                    <td className="px-3 py-3 text-mono text-[11px] font-semibold">{r.cost}</td>
                    <td className="px-3 py-3 text-muted-foreground">{r.author}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => downloadRowExport(r, "PDF")}
                          className="grid h-7 w-7 place-items-center rounded border border-border text-muted-foreground hover:bg-[color:var(--surface-2)] hover:text-foreground"
                          title="PDF"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => downloadRowExport(r, "Excel")}
                          className="grid h-7 w-7 place-items-center rounded border border-border text-muted-foreground hover:bg-[color:var(--surface-2)] hover:text-foreground"
                          title="Excel"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border">
      <div className="mb-3">
        <h3 className="text-[14px] font-semibold">{title}</h3>
        {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="h-56">{children}</div>
    </div>
  );
}
