"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, PlusCircle } from "lucide-react";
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
import { equipmentService, type Equipment } from "@/lib/services/equipment-service";
import { workOrderService, type WorkOrder } from "@/lib/services/work-order-service";
import { useEffect } from "react";

const schema = z.object({
  title: z.string().min(4, "Give the work order a short, specific title"),
  equipmentAsset: z.string().min(1, "Select the affected asset"),
  assignee: z.string().min(2, "Assign a technician"),
  priority: z.enum(["low", "medium", "high", "critical"]),
  eta: z.string().min(1, "Set a target completion date"),
});

type FormValues = z.infer<typeof schema>;

export function CreateWorkOrderDialog({
  trigger,
  onCreated,
  defaultAsset,
}: {
  /** Custom trigger element. Defaults to the standard "New Work Order" button. */
  trigger?: React.ReactNode;
  onCreated?: (workOrder: WorkOrder) => void;
  /** Pre-select an asset (e.g. when opened from an asset's passport page). */
  defaultAsset?: string;
}) {
  const [open, setOpen] = useState(false);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);

  useEffect(() => {
    if (open) {
      equipmentService.list().then(setEquipmentList).catch(console.error);
    }
  }, [open]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", equipmentAsset: defaultAsset ?? "", assignee: "", priority: "medium", eta: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    const created = await workOrderService.create({
      title: values.title,
      equipmentId: values.equipmentAsset,
      assigneeId: values.assignee,
      priority: values.priority,
      scheduledDate: values.eta,
    });
    toast.success(`${created.id} created`, { description: created.title });
    onCreated?.(created);
    reset();
    setOpen(false);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button className="inline-flex h-9 items-center gap-1.5 bg-primary text-[12px] font-semibold text-primary-foreground hover:bg-primary/90">
            <PlusCircle className="h-3.5 w-3.5" /> New Work Order
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create work order</DialogTitle>
          <DialogDescription>Raise a new maintenance work order against an asset in your fleet.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor="wo-title">Title</Label>
            <Input id="wo-title" placeholder="e.g. Hydraulic leak — mast cylinder" {...register("title")} />
            {errors.title && <p className="text-[11px] text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wo-equipment">Asset</Label>
            <Select value={watch("equipmentAsset")} onValueChange={(v) => setValue("equipmentAsset", v, { shouldValidate: true })}>
              <SelectTrigger id="wo-equipment" className="w-full">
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
            {errors.equipmentAsset && <p className="text-[11px] text-destructive">{errors.equipmentAsset.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="wo-assignee">Assignee</Label>
              <Input id="wo-assignee" placeholder="Technician name" {...register("assignee")} />
              {errors.assignee && <p className="text-[11px] text-destructive">{errors.assignee.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wo-priority">Priority</Label>
              <Select value={watch("priority")} onValueChange={(v) => setValue("priority", v as FormValues["priority"], { shouldValidate: true })}>
                <SelectTrigger id="wo-priority" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wo-eta">Target completion</Label>
            <Input id="wo-eta" type="date" {...register("eta")} />
            {errors.eta && <p className="text-[11px] text-destructive">{errors.eta.message}</p>}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting} className="gap-1.5">
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create work order
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
