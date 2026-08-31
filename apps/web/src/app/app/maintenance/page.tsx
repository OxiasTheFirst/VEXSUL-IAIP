"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Wrench } from "lucide-react";
import { PageHeader } from "@/components/vexsul/page-header";
import { StatusChip } from "@/components/vexsul/status-chip";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { equipmentService, type Equipment } from "@/lib/services/equipment-service";
import { maintenanceService } from "@/lib/services/maintenance-service";
import { type WorkOrder } from "@/lib/services/work-order-service";
import { useEffect } from "react";


const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Tone = "info" | "warning" | "danger" | "success";
type CalEvent = { title: string; tone: Tone; time: string };

// Keyed by day-of-month; the seed data represents July 2026, this build's
const BASE_MONTH = new Date(2026, 6, 1); // July 2026 — matches the seed data & "today" marker

const scheduleSchema = z.object({
  asset: z.string().min(1, "Select an asset"),
  day: z.coerce.number().min(1).max(31),
  time: z.string().min(1, "Set a time"),
  tone: z.enum(["info", "warning", "danger", "success"]),
});
type ScheduleValues = z.infer<typeof scheduleSchema>;

function monthKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}`;
}

export default function Maintenance() {
  const [monthOffset, setMonthOffset] = useState(0);
  const [eventsByMonth, setEventsByMonth] = useState<Record<string, Record<number, CalEvent[]>>>({});
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [upcoming, setUpcoming] = useState<WorkOrder[]>([]);

  const fetchSchedule = async () => {
    try {
      const orders = await maintenanceService.getSchedule();
      setUpcoming(orders);
      
      const newEventsByMonth: Record<string, Record<number, CalEvent[]>> = {};
      
      orders.forEach((wo) => {
        if (!wo.scheduledDate) return;
        const d = new Date(wo.scheduledDate);
        const mKey = monthKey(d);
        const day = d.getDate();
        
        if (!newEventsByMonth[mKey]) newEventsByMonth[mKey] = {};
        if (!newEventsByMonth[mKey][day]) newEventsByMonth[mKey][day] = [];
        
        // Map priority to tone
        let tone: Tone = "info";
        if (wo.priority === "critical") tone = "danger";
        else if (wo.priority === "high") tone = "warning";
        else if (wo.priority === "low") tone = "success";
        
        const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        newEventsByMonth[mKey][day].push({
          title: `PM · ${wo.equipment?.assetCode || "Unknown"}`,
          tone,
          time,
        });
      });
      
      setEventsByMonth(newEventsByMonth);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    equipmentService.list().then(setEquipmentList).catch(console.error);
    fetchSchedule();
  }, []);

  const viewedMonth = useMemo(() => new Date(BASE_MONTH.getFullYear(), BASE_MONTH.getMonth() + monthOffset, 1), [monthOffset]);
  const key = monthKey(viewedMonth);
  const events = eventsByMonth[key] ?? {};

  const isTodayMonth = monthOffset === 0;
  const monthLabel = viewedMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const firstWeekday = (viewedMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() + 1, 0).getDate();
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: { asset: "", day: Math.min(new Date().getDate(), daysInMonth), time: "09:00", tone: "info" },
  });

  const onSchedule = handleSubmit(async (values) => {
    try {
      const scheduledDate = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth(), values.day);
      const [hours, minutes] = values.time.split(':');
      scheduledDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

      // Map tone back to priority
      let priority = "medium";
      if (values.tone === "danger") priority = "critical";
      else if (values.tone === "warning") priority = "high";
      else if (values.tone === "success") priority = "low";

      const eq = equipmentList.find(e => e.id === values.asset);

      await maintenanceService.addSchedule({
        equipmentId: values.asset,
        scheduledDate: scheduledDate.toISOString(),
        priority,
        title: `Scheduled Maintenance - ${eq?.asset || values.asset}`
      });

      toast.success("Maintenance scheduled", { description: `${eq?.asset || values.asset} · ${monthLabel.split(" ")[0]} ${values.day} at ${values.time}` });
      reset();
      setScheduleOpen(false);
      
      // Refetch events
      await fetchSchedule();
    } catch (e) {
      console.error(e);
      toast.error("Failed to schedule maintenance");
    }
  });

  const weekCounts = useMemo(() => {
    const all = Object.values(events).flat();
    return {
      planned: all.filter((e) => e.tone === "info" || e.tone === "success").length,
      atRisk: all.filter((e) => e.tone === "warning").length,
      overdue: all.filter((e) => e.tone === "danger").length,
    };
  }, [events]);

  return (
    <div>
      <PageHeader
        eyebrow="Planning"
        title="Maintenance schedule"
        description={`Preventive and corrective interventions for ${monthLabel} · ${Object.values(events).flat().length} items this month.`}
        actions={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium hover:bg-[color:var(--surface-2)]">
                  <CalendarDays className="h-3.5 w-3.5" /> Month
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem disabled className="font-medium text-foreground">
                  Month view
                </DropdownMenuItem>
                <DropdownMenuItem disabled>Week view — soon</DropdownMenuItem>
                <DropdownMenuItem disabled>List view — soon</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
              <DialogTrigger asChild>
                <Button className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-3.5 w-3.5" /> Schedule maintenance
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle>Schedule maintenance</DialogTitle>
                  <DialogDescription>Add a planned intervention to {monthLabel}.</DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={onSchedule}>
                  <div className="space-y-1.5">
                    <Label htmlFor="m-asset">Asset</Label>
                    <Select value={watch("asset")} onValueChange={(v) => setValue("asset", v, { shouldValidate: true })}>
                      <SelectTrigger id="m-asset" className="w-full">
                        <SelectValue placeholder="Select an asset" />
                      </SelectTrigger>
                      <SelectContent>
                        {equipmentList.map((e) => (
                          <SelectItem key={e.id} value={e.id}>
                            {e.asset} · {e.model}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.asset && <p className="text-[11px] text-destructive">{errors.asset.message}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="m-day">Day of month</Label>
                      <Input id="m-day" type="number" min={1} max={daysInMonth} {...register("day")} />
                      {errors.day && <p className="text-[11px] text-destructive">{errors.day.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="m-time">Time</Label>
                      <Input id="m-time" type="time" {...register("time")} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="m-tone">Type</Label>
                    <Select value={watch("tone")} onValueChange={(v) => setValue("tone", v as ScheduleValues["tone"])}>
                      <SelectTrigger id="m-tone" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="info">Planned PM</SelectItem>
                        <SelectItem value="warning">At risk</SelectItem>
                        <SelectItem value="danger">Overdue / urgent</SelectItem>
                        <SelectItem value="success">Completed / firmware</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={isSubmitting}>
                      Add to calendar
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-[1fr_360px] lg:p-6">
        <div className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border">
          <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMonthOffset((m) => m - 1)}
                aria-label="Previous month"
                className="grid h-8 w-8 place-items-center rounded-md border border-border bg-background hover:bg-[color:var(--surface-2)]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <h3 className="text-[14px] font-semibold">{monthLabel}</h3>
              <button
                onClick={() => setMonthOffset((m) => m + 1)}
                aria-label="Next month"
                className="grid h-8 w-8 place-items-center rounded-md border border-border bg-background hover:bg-[color:var(--surface-2)]"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="hidden items-center gap-3 text-[11px] text-muted-foreground sm:flex">
              <Legend color="var(--success)" label="Completed" />
              <Legend color="var(--primary)" label="Planned" />
              <Legend color="var(--warning)" label="At risk" />
              <Legend color="var(--destructive)" label="Overdue" />
            </div>
          </div>
          <div className="grid grid-cols-7 border-b border-border bg-[color:var(--surface)]">
            {days.map((d) => (
              <div key={d} className="px-3 py-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: cellCount }).map((_, i) => {
              const day = i - firstWeekday + 1;
              const inMonth = day >= 1 && day <= daysInMonth;
              const ev = events[day] ?? [];
              const today = isTodayMonth && day === 26;
              return (
                <div key={i} className={`min-h-[104px] border-b border-r border-border p-2 last:border-r-0 ${!inMonth ? "bg-background/40 text-muted-foreground/50" : ""}`}>
                  <div
                    className={`text-mono text-[11px] ${today ? "inline-grid h-5 w-5 place-items-center rounded-full bg-primary font-semibold text-primary-foreground" : "text-muted-foreground"}`}
                  >
                    {inMonth ? day : ""}
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {ev.map((e, k) => (
                      <div
                        key={k}
                        className={`truncate rounded px-1.5 py-0.5 text-[10px] ring-1 ring-inset ${
                          e.tone === "danger"
                            ? "bg-destructive/12 text-destructive ring-destructive/25"
                            : e.tone === "warning"
                              ? "bg-[color:var(--warning)]/12 text-[color:var(--warning)] ring-[color:var(--warning)]/25"
                              : e.tone === "success"
                                ? "bg-[color:var(--success)]/12 text-[color:var(--success)] ring-[color:var(--success)]/25"
                                : "bg-primary/10 text-primary ring-primary/25"
                        }`}
                      >
                        <span className="text-mono mr-1">{e.time}</span>
                        {e.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">This month</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-md bg-[color:var(--surface)] p-3 ring-1 ring-inset ring-border">
                <p className="text-mono text-lg font-semibold">{weekCounts.planned}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Planned</p>
              </div>
              <div className="rounded-md bg-[color:var(--surface)] p-3 ring-1 ring-inset ring-border">
                <p className="text-mono text-lg font-semibold text-[color:var(--warning)]">{weekCounts.atRisk}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">At risk</p>
              </div>
              <div className="rounded-md bg-[color:var(--surface)] p-3 ring-1 ring-inset ring-border">
                <p className="text-mono text-lg font-semibold text-destructive">{weekCounts.overdue}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Overdue</p>
              </div>
            </div>
          </div>

          <div className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border">
            <div className="border-b border-border px-4 py-3 sm:px-5">
              <h3 className="text-[14px] font-semibold">Upcoming work</h3>
              <p className="text-[11px] text-muted-foreground">Next 5 scheduled interventions</p>
            </div>
            <ul className="divide-y divide-border">
              {upcoming.slice(0, 5).map((w) => (
                <li key={w.id} className="p-4">
                  <div className="mb-1.5 flex items-center gap-2">
                    <Wrench className="h-3 w-3 text-primary" />
                    <span className="text-mono text-[10px] text-muted-foreground">{w.id}</span>
                    <StatusChip tone={w.priority === "critical" ? "critical-p" : w.priority} className="ml-auto" />
                  </div>
                  <p className="truncate text-[13px] font-medium">{w.title}</p>
                  <p className="text-mono mt-0.5 text-[11px] text-muted-foreground">
                    {w.equipment?.assetCode || "Unknown"} · ETA {w.scheduledDate || "N/A"}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-sm" style={{ background: color }} /> {label}
    </span>
  );
}
