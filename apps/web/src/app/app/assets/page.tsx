"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Download, Filter, LayoutGrid, List, Plus, QrCode, RotateCcw, Search } from "lucide-react";
import { PageHeader } from "@/components/vexsul/page-header";
import { StatusChip } from "@/components/vexsul/status-chip";
import { RecordCard } from "@/components/vexsul/record-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
const branches = [
  { id: "B1", name: "Apapa DC-1", city: "Apapa", country: "Nigeria", assets: 214, users: 46 },
  { id: "B2", name: "Ikeja DC-2", city: "Ikeja", country: "Nigeria", assets: 188, users: 39 },
  { id: "B3", name: "Onitsha Yard", city: "Onitsha", country: "Nigeria", assets: 156, users: 31 },
  { id: "B4", name: "Port Harcourt Terminal", city: "Port Harcourt", country: "Nigeria", assets: 244, users: 58 },
  { id: "B5", name: "Ogun Plant", city: "Ogun", country: "Nigeria", assets: 312, users: 84 },
];
import type { EquipmentStatus } from "@/lib/types";
import { equipmentService, type Equipment } from "@/lib/services/equipment-service";

const categories = ["Forklift", "Generator", "Crane", "Warehouse", "Manufacturing", "AGV"];

const registerSchema = z.object({
  asset: z.string().min(3, "Asset number is required"),
  model: z.string().min(2, "Model is required"),
  category: z.string().min(1, "Select a category"),
  branch: z.string().min(1, "Select a branch"),
  assignee: z.string().min(2, "Assign an owner"),
});
type RegisterValues = z.infer<typeof registerSchema>;

function exportAssets(rows: Equipment[]) {
  const header = "Asset,Model,Category,Branch,Assignee,Status,Health,Hours,Last Service";
  const body = rows.map((e) =>
    [e.asset, e.model, e.category, e.branch, e.assignee, e.status, `${e.health}%`, e.hours, e.lastService].map((v) => JSON.stringify(v)).join(","),
  );
  const csv = [header, ...body].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `assets-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function Assets() {
  const [view, setView] = useState<"list" | "grid">("list");
  const [equipment, setEquipment] = useState<Equipment[] | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [branch, setBranch] = useState<string>("All");
  const [status, setStatus] = useState<string>("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [registerOpen, setRegisterOpen] = useState(false);

  useEffect(() => {
    equipmentService.list().then(setEquipment);
  }, []);

  const rows = useMemo(() => {
    if (!equipment) return [];
    let r = equipment;
    if (category !== "All") r = r.filter((e) => e.category === category);
    if (branch !== "All") r = r.filter((e) => e.branch === branch);
    if (status !== "All") r = r.filter((e) => e.status === (status as EquipmentStatus));
    if (search.trim()) {
      const q = search.toLowerCase();
      r = r.filter((e) => e.asset.toLowerCase().includes(q) || e.model.toLowerCase().includes(q) || e.id.toLowerCase().includes(q));
    }
    return r;
  }, [equipment, category, branch, status, search]);

  const categoryCounts = useMemo(() => {
    const source = equipment ?? [];
    return [
      { l: "All", v: source.length },
      ...categories.map((c) => ({ l: c, v: source.filter((e) => e.category === c).length })).filter((c) => c.v > 0),
    ];
  }, [equipment]);

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setBranch("All");
    setStatus("All");
  };

  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)));
  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { asset: "", model: "", category: "Forklift", branch: branches[0].name, assignee: "" },
  });

  const onRegister = handleSubmit(async (values) => {
    const created = await equipmentService.create(values);
    setEquipment((prev) => (prev ? [created, ...prev] : [created]));
    toast.success(`${created.asset} registered`, { description: created.model });
    reset();
    setRegisterOpen(false);
  });

  return (
    <div>
      <PageHeader
        eyebrow="Asset Registry"
        title="Assets"
        description={`${equipment?.length ?? "…"} registered assets across ${branches.length} branches.`}
        actions={
          <>
            <button
              onClick={() => {
                exportAssets(rows);
                toast.success(`Exported ${rows.length} asset${rows.length === 1 ? "" : "s"}`);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium text-foreground hover:bg-[color:var(--surface-2)]"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
            <Dialog open={registerOpen} onOpenChange={setRegisterOpen}>
              <DialogTrigger asChild>
                <Button className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-3.5 w-3.5" /> New asset
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle>Register asset</DialogTitle>
                  <DialogDescription>Add a new asset to the registry and issue its QR passport.</DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={onRegister}>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="a-asset">Asset number</Label>
                      <Input id="a-asset" placeholder="FLK-04099" {...register("asset")} />
                      {errors.asset && <p className="text-[11px] text-destructive">{errors.asset.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="a-model">Model</Label>
                      <Input id="a-model" placeholder="Toyota 8FGCU25" {...register("model")} />
                      {errors.model && <p className="text-[11px] text-destructive">{errors.model.message}</p>}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="a-category">Category</Label>
                    <Select value={watch("category")} onValueChange={(v) => setValue("category", v, { shouldValidate: true })}>
                      <SelectTrigger id="a-category" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="a-branch">Branch</Label>
                    <Select value={watch("branch")} onValueChange={(v) => setValue("branch", v, { shouldValidate: true })}>
                      <SelectTrigger id="a-branch" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {branches.map((b) => (
                          <SelectItem key={b.id} value={b.name}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="a-assignee">Assignee</Label>
                    <Input id="a-assignee" placeholder="Owner / operator" {...register("assignee")} />
                    {errors.assignee && <p className="text-[11px] text-destructive">{errors.assignee.message}</p>}
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={isSubmitting}>
                      Register asset
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </>
        }
      />

      <div className="space-y-4 p-4 lg:p-6">
        {/* Category summary */}
        <div className="grid grid-cols-2 gap-2 xs:grid-cols-3 lg:grid-cols-6">
          {categoryCounts.map((c) => (
            <button
              key={c.l}
              onClick={() => setCategory(c.l)}
              className={`flex min-h-16 items-center justify-between rounded-md border p-3 text-left ${
                category === c.l ? "border-primary/50 bg-primary/8" : "border-border bg-[color:var(--surface)] hover:bg-[color:var(--surface-2)]"
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-[11px] text-muted-foreground">{c.l}</p>
                <p className="text-mono mt-0.5 text-lg font-semibold">{c.v.toLocaleString()}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 vx-card p-2">
          <div className="relative w-full min-w-0 sm:min-w-[240px] sm:flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by asset number, serial, model…"
              aria-label="Search assets"
              className="h-11 w-full rounded-md border border-border bg-background pl-8 pr-3 text-[13px] focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/25 sm:h-9 sm:text-[12px]"
            />
          </div>
          <div className="-mx-1 flex w-full items-center gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] sm:mx-0 sm:w-auto sm:flex-1 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            <FilterChip label="Branch" value={branch}>
              <DropdownMenuRadioGroup value={branch} onValueChange={setBranch}>
                <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
                {branches.map((b) => (
                  <DropdownMenuRadioItem key={b.id} value={b.name}>
                    {b.name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </FilterChip>
            <FilterChip label="Status" value={status}>
              <DropdownMenuRadioGroup value={status} onValueChange={setStatus}>
                <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
                {(["operational", "maintenance", "critical", "offline"] as EquipmentStatus[]).map((s) => (
                  <DropdownMenuRadioItem key={s} value={s} className="capitalize">
                    {s}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </FilterChip>
            <FilterChip label="Category" value={category}>
              <DropdownMenuRadioGroup value={category} onValueChange={setCategory}>
                <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
                {categories.map((c) => (
                  <DropdownMenuRadioItem key={c} value={c}>
                    {c}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </FilterChip>
            {(search || category !== "All" || branch !== "All" || status !== "All") && (
              <button
                onClick={resetFilters}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-[12px] font-medium hover:bg-[color:var(--surface-2)]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>
          <div className="ml-auto hidden items-center gap-1 rounded-md border border-border bg-background p-0.5 md:flex">
            <button onClick={() => setView("list")} className={`grid h-7 w-7 place-items-center rounded ${view === "list" ? "bg-[color:var(--surface-2)] text-foreground" : "text-muted-foreground"}`}>
              <List className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => setView("grid")} className={`grid h-7 w-7 place-items-center rounded ${view === "grid" ? "bg-[color:var(--surface-2)] text-foreground" : "text-muted-foreground"}`}>
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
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
                  const sel = (equipment ?? []).filter((e) => selected.has(e.id));
                  exportAssets(sel);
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

        {view === "list" ? (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="md:hidden">
              {rows.map((e) => (
                <RecordCard
                  key={e.id}
                  eyebrow={e.asset}
                  title={e.model}
                  meta={`${e.category} · ${e.branch}`}
                  status={<StatusChip tone={e.status} />}
                  fields={[
                    { label: "Assignee", value: e.assignee },
                    { label: "Health", value: <span className="text-mono">{e.health}%</span> },
                    { label: "Hours", value: <span className="text-mono">{e.hours.toLocaleString()}</span> },
                    { label: "Last service", value: <span className="text-mono">{e.lastService}</span> },
                  ]}
                  footer={
                    <Link href={`/app/assets/${e.id}`} className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary text-[13px] font-semibold text-primary-foreground">
                      View asset passport
                    </Link>
                  }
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
                    <th className="py-2.5 pr-3 font-medium">Asset</th>
                    <th className="px-3 py-2.5 font-medium">Category</th>
                    <th className="px-3 py-2.5 font-medium">Branch</th>
                    <th className="px-3 py-2.5 font-medium">Assignee</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-3 py-2.5 font-medium">Health</th>
                    <th className="px-3 py-2.5 font-medium">Hours</th>
                    <th className="px-3 py-2.5 font-medium">Last service</th>
                    <th className="w-10 px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {equipment !== null && rows.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-5 py-8 text-center text-muted-foreground">
                        No assets match the current filters.
                      </td>
                    </tr>
                  )}
                  {rows.map((e) => (
                    <tr key={e.id} className="group hover:bg-[color:var(--surface)]">
                      <td className="px-4 py-3">
                        <input type="checkbox" aria-label={`Select ${e.asset}`} checked={selected.has(e.id)} onChange={() => toggleOne(e.id)} className="h-3.5 w-3.5 rounded border-border" />
                      </td>
                      <td className="py-3 pr-3">
                        <Link href={`/app/assets/${e.id}`} className="block">
                          <div className="text-mono text-[11px] text-primary group-hover:underline">{e.asset}</div>
                          <div className="text-muted-foreground">{e.model}</div>
                        </Link>
                      </td>
                      <td className="px-3 py-3">{e.category}</td>
                      <td className="px-3 py-3 text-muted-foreground">{e.branch}</td>
                      <td className="px-3 py-3 text-muted-foreground">{e.assignee}</td>
                      <td className="px-3 py-3">
                        <StatusChip tone={e.status} />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[color:var(--surface-2)]">
                            <div className={`h-full ${e.health >= 80 ? "bg-[color:var(--success)]" : e.health >= 50 ? "bg-[color:var(--warning)]" : "bg-destructive"}`} style={{ width: `${e.health}%` }} />
                          </div>
                          <span className="text-mono text-[11px]">{e.health}%</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-mono text-[11px]">{e.hours.toLocaleString()}</td>
                      <td className="px-3 py-3 text-mono text-[11px] text-muted-foreground">{e.lastService}</td>
                      <td className="px-3 py-3 text-right">
                        <Link href={`/app/assets/${e.id}`} className="opacity-0 group-hover:opacity-100" aria-label={`View ${e.asset} QR passport`}>
                          <QrCode className="h-3.5 w-3.5 text-muted-foreground" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-[color:var(--surface)] px-4 py-2 text-[11px] text-muted-foreground">
              <span>
                Showing <span className="text-mono text-foreground">{rows.length}</span> of <span className="text-mono text-foreground">{equipment?.length ?? 0}</span>
              </span>
              <div className="flex flex-wrap items-center gap-1">
                <button className="text-mono rounded bg-primary px-2 py-1 font-semibold text-primary-foreground">1</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rows.map((e) => (
              <Link key={e.id} href={`/app/assets/${e.id}`} className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card p-4 hover:border-primary/40">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-mono text-[11px] text-primary">{e.asset}</span>
                  <StatusChip tone={e.status} />
                </div>
                <p className="text-[13px] font-semibold">{e.model}</p>
                <p className="text-[11px] text-muted-foreground">
                  {e.category} · {e.branch}
                </p>
                <div className="mt-3 flex items-end justify-between border-t border-border pt-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Health</p>
                    <p className="text-mono text-lg font-semibold">
                      {e.health}
                      <span className="text-xs text-muted-foreground">%</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Hours</p>
                    <p className="text-mono text-sm font-medium">{e.hours.toLocaleString()}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterChip({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-dashed border-border bg-background px-3 text-[12px] text-muted-foreground hover:border-primary/50 hover:text-foreground">
          <Filter className="h-3 w-3" /> {label}: {value}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
