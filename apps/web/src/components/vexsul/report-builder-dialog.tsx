"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, FileBarChart2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
const branches = [
  { id: "B1", name: "Apapa DC-1", city: "Apapa", country: "Nigeria", assets: 214, users: 46 },
  { id: "B2", name: "Ikeja DC-2", city: "Ikeja", country: "Nigeria", assets: 188, users: 39 },
  { id: "B3", name: "Onitsha Yard", city: "Onitsha", country: "Nigeria", assets: 156, users: 31 },
  { id: "B4", name: "Port Harcourt Terminal", city: "Port Harcourt", country: "Nigeria", assets: 244, users: 58 },
  { id: "B5", name: "Ogun Plant", city: "Ogun", country: "Nigeria", assets: 312, users: 84 },
];
import {
  reportService,
  reportTemplates,
  type GeneratedReport,
  type ReportRange,
  type ReportTemplateId,
} from "@/lib/services/report-service";
import { cn } from "@/lib/utils";

type Step = "configure" | "generating" | "preview";

export function ReportBuilderDialog({
  trigger,
  onGenerated,
}: {
  trigger?: React.ReactNode;
  onGenerated?: (report: GeneratedReport) => void;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("configure");
  const [templateId, setTemplateId] = useState<ReportTemplateId>("equipment_health");
  const [range, setRange] = useState<ReportRange>("30d");
  const [branchIds, setBranchIds] = useState<string[]>([]);
  const [report, setReport] = useState<GeneratedReport | null>(null);
  const [exporting, setExporting] = useState(false);

  const template = reportTemplates.find((t) => t.id === templateId)!;

  const reset = () => {
    setStep("configure");
    setReport(null);
    setBranchIds([]);
  };

  const generate = async () => {
    setStep("generating");
    const result = await reportService.generate({ templateId, range, branchIds, metrics: template.metrics });
    setReport(result);
    onGenerated?.(result);
    setStep("preview");
  };

  const exportCsv = async () => {
    if (!report) return;
    setExporting(true);
    const { filename, url } = await reportService.exportReport(report);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExporting(false);
    toast.success(`${filename} exported`, {
      description: "CSV export. PDF/Excel formats ship once the reporting backend is connected.",
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90">
            <Download className="h-3.5 w-3.5" /> Build report
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        {step === "configure" && (
          <>
            <DialogHeader>
              <DialogTitle>Build a report</DialogTitle>
              <DialogDescription>Pick a template, scope it, and generate.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Report template</Label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {reportTemplates.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTemplateId(t.id)}
                      className={cn(
                        "flex items-start gap-2 rounded-md border p-2.5 text-left transition-colors",
                        templateId === t.id ? "border-primary/60 bg-primary/8" : "border-border hover:bg-[color:var(--surface)]",
                      )}
                    >
                      <FileBarChart2 className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", templateId === t.id ? "text-primary" : "text-muted-foreground")} />
                      <span>
                        <span className="block text-[12px] font-medium leading-tight">{t.name}</span>
                        <span className="mt-0.5 block text-[10.5px] leading-snug text-muted-foreground">{t.description}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Date range</Label>
                  <Select value={range} onValueChange={(v) => setRange(v as ReportRange)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7d">Last 7 days</SelectItem>
                      <SelectItem value="30d">Last 30 days</SelectItem>
                      <SelectItem value="90d">Last 90 days</SelectItem>
                      <SelectItem value="ytd">Year to date</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Metrics included</Label>
                  <p className="text-[11px] leading-snug text-muted-foreground">{template.metrics.join(" · ")}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Sites / branches</Label>
                <div className="grid grid-cols-1 gap-1.5 rounded-md border border-border p-2.5 sm:grid-cols-2">
                  {branches.map((b) => (
                    <label key={b.id} className="flex items-center gap-2 text-[12px]">
                      <Checkbox
                        checked={branchIds.includes(b.id)}
                        onCheckedChange={(checked) =>
                          setBranchIds((prev) => (checked ? [...prev, b.id] : prev.filter((id) => id !== b.id)))
                        }
                      />
                      {b.name}
                    </label>
                  ))}
                </div>
                <p className="text-[10.5px] text-muted-foreground">Leave all unchecked to include every branch.</p>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={generate}>Generate report</Button>
            </DialogFooter>
          </>
        )}

        {step === "generating" && (
          <div className="flex flex-col items-center justify-center gap-3 py-14">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-[13px] text-muted-foreground">Generating {template.name.toLowerCase()}…</p>
          </div>
        )}

        {step === "preview" && report && (
          <>
            <DialogHeader>
              <DialogTitle>{report.templateName}</DialogTitle>
              <DialogDescription>
                {reportService.rangeLabel(report.range)} · {report.branches.length} branch{report.branches.length === 1 ? "" : "es"} ·
                generated {new Date(report.generatedAt).toLocaleString("en-NG")}
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-3 gap-2">
              {report.summary.map((s) => (
                <div key={s.label} className="rounded-md border border-border bg-[color:var(--surface)] p-2.5">
                  <p className="text-mono text-[15px] font-semibold">{s.value}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="max-h-56 overflow-auto rounded-md border border-border">
              <table className="w-full text-[11px]">
                <thead className="sticky top-0 bg-[color:var(--surface)]">
                  <tr className="text-left text-[9.5px] uppercase tracking-wider text-muted-foreground">
                    {report.tableColumns.map((c) => (
                      <th key={c} className="px-3 py-2 font-medium">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {report.tableRows.map((row, i) => (
                    <tr key={i}>
                      {report.tableColumns.map((c) => (
                        <td key={c} className="px-3 py-1.5 text-mono">
                          {row[c]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button variant="outline" onClick={reset}>
                New report
              </Button>
              <Button onClick={exportCsv} disabled={exporting} className="gap-1.5">
                {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                Export CSV
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
