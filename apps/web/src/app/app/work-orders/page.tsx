"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Download, Filter, Search, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/vexsul/page-header";
import { StatusChip } from "@/components/vexsul/status-chip";
import { RecordCard } from "@/components/vexsul/record-card";
import { CreateWorkOrderDialog } from "@/components/vexsul/create-work-order-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Priority, type WorkOrderStatus } from "@/lib/mock-data";
import { workOrderService, type WorkOrder } from "@/lib/services/work-order-service";
import { equipmentService, type Equipment } from "@/lib/services/equipment-service";
import { useEffect } from "react";

const tabDefs: { id: "all" | WorkOrderStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "assigned", label: "Assigned" },
  { id: "in_progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
];
const allPriorities: Priority[] = ["low", "medium", "high", "critical"];

function exportRows(rows: WorkOrder[], filename: string) {
  const header = "ID,Title,Equipment,Assignee,Priority,Status,Created,ETA";
  const body = rows.map((w) => [
    w.id,
    w.title,
    w.equipment?.assetCode || "Unknown",
    w.assignedUser ? `${w.assignedUser.firstName} ${w.assignedUser.lastName}` : "Unassigned",
    w.priority,
    w.status,
    w.createdAt,
    w.scheduledDate || "N/A"
  ].map((v) => JSON.stringify(v)).join(","));
  const csv = [header, ...body].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function WorkOrdersPage() {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [tab, setTab] = useState<"all" | WorkOrderStatus>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    equipmentService.list().then(setEquipmentList).catch(console.error);
    workOrderService.list().then(setOrders).catch(console.error);
  }, []);

  const branchOf = (assetName: string) => equipmentList.find((e) => e.asset === assetName)?.branch ?? "Unassigned";
  const [priorities, setPriorities] = useState<Priority[]>(allPriorities);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [visibleCols, setVisibleCols] = useState({ created: true, eta: true });
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allBranches = useMemo(() => Array.from(new Set(equipmentList.map((e) => e.branch ?? "Unassigned"))), [equipmentList]);
  const allAssignees = useMemo(() => Array.from(new Set(orders.map((w) => w.assignedUser ? `${w.assignedUser.firstName} ${w.assignedUser.lastName}` : "Unassigned"))), [orders]);

  const rows = useMemo(() => {
    let r = orders.filter((w) => tab === "all" || w.status === tab);
    if (search.trim()) {
      const q = search.toLowerCase();
      r = r.filter((w) => w.title.toLowerCase().includes(q) || (w.equipment?.assetCode || "").toLowerCase().includes(q) || w.id.toLowerCase().includes(q));
    }
    r = r.filter((w) => priorities.includes(w.priority));
    if (selectedBranches.length) r = r.filter((w) => selectedBranches.includes(branchOf(w.equipment?.assetCode || "")));
    if (selectedAssignees.length) r = r.filter((w) => selectedAssignees.includes(w.assignedUser ? `${w.assignedUser.firstName} ${w.assignedUser.lastName}` : "Unassigned"));
    r = [...r].sort((a, b) => (sort === "newest" ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)));
    return r;
  }, [orders, tab, search, priorities, selectedBranches, selectedAssignees, sort, equipmentList]);

  const tabs = tabDefs.map((t) => ({ ...t, count: t.id === "all" ? orders.length : orders.filter((w) => w.status === t.id).length }));

  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)));
  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <div>
      <PageHeader
        eyebrow="Operations"
        title="Work orders"
        description="Central log of every intervention, assigned technician, priority and SLA target."
        actions={
          <>
            <button
              onClick={() => {
                exportRows(rows, `work-orders-${new Date().toISOString().slice(0, 10)}.csv`);
                toast.success(`Exported ${rows.length} work order${rows.length === 1 ? "" : "s"}`);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium hover:bg-[color:var(--surface-2)]"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
            <CreateWorkOrderDialog onCreated={(wo) => setOrders((prev) => [wo, ...prev])} />
          </>
        }
      />

      <div className="space-y-4 p-4 lg:p-6">
        <div className="-mx-4 flex items-center gap-1 overflow-x-auto border-b border-border px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex shrink-0 items-center gap-1.5 px-3 py-3 text-[12px] font-medium sm:py-2 ${tab === t.id ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {t.label}
              <span className="text-mono rounded bg-[color:var(--surface)] px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground ring-1 ring-inset ring-border">{t.count}</span>
              {tab === t.id && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded bg-primary" />}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 vx-card p-2">
          <div className="relative w-full min-w-0 sm:min-w-[240px] sm:flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search work orders, assets…"
              aria-label="Search work orders"
              className="h-11 w-full rounded-md border border-border bg-background pl-8 pr-3 text-[13px] focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/25 sm:h-9 sm:text-[12px]"
            />
          </div>
          <div className="-mx-1 flex w-full gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] sm:mx-0 sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-dashed border-border bg-background px-3 text-[12px] text-muted-foreground hover:border-primary/50 hover:text-foreground">
                  <Filter className="h-3 w-3" /> Priority{priorities.length < allPriorities.length ? ` (${priorities.length})` : ""}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40">
                {allPriorities.map((p) => (
                  <DropdownMenuCheckboxItem
                    key={p}
                    checked={priorities.includes(p)}
                    onCheckedChange={(c) => setPriorities((prev) => (c ? [...prev, p] : prev.filter((x) => x !== p)))}
                    onSelect={(e) => e.preventDefault()}
                    className="capitalize"
                  >
                    {p}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-dashed border-border bg-background px-3 text-[12px] text-muted-foreground hover:border-primary/50 hover:text-foreground">
                  <Filter className="h-3 w-3" /> Branch{selectedBranches.length ? ` (${selectedBranches.length})` : ""}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-52">
                {allBranches.map((b) => (
                  <DropdownMenuCheckboxItem
                    key={b}
                    checked={selectedBranches.includes(b)}
                    onCheckedChange={(c) => setSelectedBranches((prev) => (c ? [...prev, b] : prev.filter((x) => x !== b)))}
                    onSelect={(e) => e.preventDefault()}
                  >
                    {b}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-dashed border-border bg-background px-3 text-[12px] text-muted-foreground hover:border-primary/50 hover:text-foreground">
                  <Filter className="h-3 w-3" /> Assignee{selectedAssignees.length ? ` (${selectedAssignees.length})` : ""}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-52">
                {allAssignees.map((a) => (
                  <DropdownMenuCheckboxItem
                    key={a}
                    checked={selectedAssignees.includes(a)}
                    onCheckedChange={(c) => setSelectedAssignees((prev) => (c ? [...prev, a] : prev.filter((x) => x !== a)))}
                    onSelect={(e) => e.preventDefault()}
                  >
                    {a}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-dashed border-border bg-background px-3 text-[12px] text-muted-foreground hover:border-primary/50 hover:text-foreground">
                  <Filter className="h-3 w-3" /> Created
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40">
                <DropdownMenuLabel>Sort by created</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as "newest" | "oldest")}>
                  <DropdownMenuRadioItem value="newest">Newest first</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="oldest">Oldest first</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-[12px] font-medium hover:bg-[color:var(--surface-2)]">
                  <SlidersHorizontal className="h-3.5 w-3.5" /> Columns
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuCheckboxItem
                  checked={visibleCols.created}
                  onCheckedChange={(c) => setVisibleCols((prev) => ({ ...prev, created: c }))}
                  onSelect={(e) => e.preventDefault()}
                >
                  Created
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={visibleCols.eta}
                  onCheckedChange={(c) => setVisibleCols((prev) => ({ ...prev, eta: c }))}
                  onSelect={(e) => e.preventDefault()}
                >
                  ETA
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {selected.size > 0 && (
          <div className="flex items-center justify-between rounded-md border border-primary/30 bg-primary/8 px-4 py-2 text-[12px]">
            <span>
              <span className="text-mono font-semibold text-foreground">{selected.size}</span> selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const sel = orders.filter((w) => selected.has(w.id));
                  exportRows(sel, `work-orders-selection-${new Date().toISOString().slice(0, 10)}.csv`);
                  toast.success(`Exported ${sel.length} selected`);
                }}
                className="rounded-md border border-border bg-background px-2.5 py-1 font-medium hover:bg-[color:var(--surface-2)]"
              >
                Export selected
              </button>
              <button onClick={() => setSelected(new Set())} className="text-muted-foreground hover:text-foreground">
                Clear
              </button>
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {/* Mobile: expandable record cards */}
          <div className="md:hidden">
            {rows.map((w) => (
              <RecordCard
                key={w.id}
                eyebrow={w.id}
                title={w.title}
                meta={w.equipment?.assetCode || "Unknown"}
                status={<StatusChip tone={w.priority === "critical" ? "critical-p" : w.priority} />}
                fields={[
                  { label: "Assignee", value: w.assignedUser ? `${w.assignedUser.firstName} ${w.assignedUser.lastName}` : "Unassigned" },
                  { label: "Status", value: <StatusChip tone={w.status} /> },
                  { label: "Created", value: <span className="text-mono">{w.createdAt}</span> },
                  { label: "ETA", value: <span className="text-mono">{w.scheduledDate || "N/A"}</span> },
                ]}
              />
            ))}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-[12px]">
              <thead className="bg-[color:var(--surface)]">
                <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="w-8 px-4 py-2.5">
                    <input type="checkbox" aria-label="Select all" checked={allSelected} onChange={toggleAll} className="h-3.5 w-3.5 rounded border-border" />
                  </th>
                  <th className="py-2.5 pr-3 font-medium">Work order</th>
                  <th className="px-3 py-2.5 font-medium">Asset</th>
                  <th className="px-3 py-2.5 font-medium">Assignee</th>
                  <th className="px-3 py-2.5 font-medium">Priority</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  {visibleCols.created && <th className="px-3 py-2.5 font-medium">Created</th>}
                  {visibleCols.eta && <th className="px-3 py-2.5 font-medium">ETA</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-muted-foreground">
                      No work orders match the current filters.
                    </td>
                  </tr>
                )}
                {rows.map((w) => (
                  <tr key={w.id} className="hover:bg-[color:var(--surface)]">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${w.id}`}
                        checked={selected.has(w.id)}
                        onChange={() => toggleOne(w.id)}
                        className="h-3.5 w-3.5 rounded border-border"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <div className="text-mono text-[11px] text-primary">{w.id}</div>
                      <div className="mt-0.5 font-medium text-foreground">{w.title}</div>
                    </td>
                    <td className="px-3 py-3 text-mono text-[11px] text-muted-foreground">{w.equipment?.assetCode || "Unknown"}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <div className="grid h-5 w-5 place-items-center rounded-full bg-primary/15 text-[9px] font-semibold text-primary ring-1 ring-inset ring-primary/25">
                          {w.assignedUser ? w.assignedUser.firstName[0] + w.assignedUser.lastName[0] : "?"}
                        </div>
                        <span className="text-muted-foreground">{w.assignedUser ? `${w.assignedUser.firstName} ${w.assignedUser.lastName}` : "Unassigned"}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <StatusChip tone={w.priority === "critical" ? "critical-p" : w.priority} />
                    </td>
                    <td className="px-3 py-3">
                      <StatusChip tone={w.status} />
                    </td>
                    {visibleCols.created && <td className="px-3 py-3 text-mono text-[11px] text-muted-foreground">{w.createdAt}</td>}
                    {visibleCols.eta && <td className="px-3 py-3 text-mono text-[11px] text-muted-foreground">{w.scheduledDate || "N/A"}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-[color:var(--surface)] px-4 py-2 text-[11px] text-muted-foreground">
            <span>
              Showing <span className="text-mono text-foreground">{rows.length}</span> of <span className="text-mono text-foreground">{orders.length}</span>
            </span>
            <div className="flex items-center gap-1">
              <button className="text-mono rounded bg-primary px-2 py-1 font-semibold text-primary-foreground">1</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
