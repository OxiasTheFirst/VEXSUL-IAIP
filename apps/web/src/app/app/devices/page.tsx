"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Cpu, Plus, Radio, Signal, Wifi } from "lucide-react";
import { PageHeader } from "@/components/vexsul/page-header";
import { StatusChip } from "@/components/vexsul/status-chip";
import { RecordCard } from "@/components/vexsul/record-card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deviceService, type Device, type DeviceType } from "@/lib/services/device-service";
import { equipmentService, type Equipment } from "@/lib/services/equipment-service";
import type { EquipmentStatus } from "@/lib/mock-data";

const registerSchema = z.object({
  deviceName: z.string().min(3, "Device name is required"),
  deviceTypeId: z.string().min(1, "Select a device type"),
  equipmentId: z.string().optional(),
  macAddress: z.string().optional(),
});
type RegisterValues = z.infer<typeof registerSchema>;

export default function Devices() {
  const [devs, setDevs] = useState<Device[]>([]);
  const [types, setTypes] = useState<DeviceType[]>([]);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    deviceService.list().then(setDevs);
    deviceService.types().then(setTypes);
    equipmentService.list().then(setEquipmentList);
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { deviceName: "", deviceTypeId: "", equipmentId: "", macAddress: "" },
  });

  const provision = handleSubmit(async (values) => {
    try {
      const created = await deviceService.create({
        deviceName: values.deviceName,
        deviceTypeId: values.deviceTypeId,
        equipmentId: values.equipmentId || undefined,
        macAddress: values.macAddress || undefined,
      });
      setDevs((prev) => [created, ...prev]);
      toast.success(`${created.deviceCode} provisioned`, { description: created.deviceName });
      reset();
      setOpen(false);
    } catch (error) {
      toast.error("Failed to provision device");
    }
  });

  return (
    <div>
      <PageHeader
        eyebrow="IoT Fleet"
        title="Devices"
        description="MQTT-connected telematics units powering live telemetry and predictive maintenance."
        meta={
          <>
            <StatusChip tone="success">Broker healthy</StatusChip>
            <span className="text-mono text-[11px] text-muted-foreground">mqtts://ingest.eu-west.vexsul.io:8883 · 4.2k msgs/s</span>
          </>
        }
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90">
                <Plus className="h-3.5 w-3.5" /> Provision device
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Provision device</DialogTitle>
                <DialogDescription>
                  Registers a new telematics unit against the simulation runtime. Real MQTT provisioning ships with the
                  hardware integration phase.
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={provision}>
                <div className="space-y-1.5">
                  <Label htmlFor="d-name">Device Name</Label>
                  <Input id="d-name" placeholder="Vibration Monitor X1" {...register("deviceName")} />
                  {errors.deviceName && <p className="text-[11px] text-destructive">{errors.deviceName.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="d-type">Device Type</Label>
                  <Select value={watch("deviceTypeId")} onValueChange={(v) => setValue("deviceTypeId", v, { shouldValidate: true })}>
                    <SelectTrigger id="d-type" className="w-full">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {types.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.deviceTypeId && <p className="text-[11px] text-destructive">{errors.deviceTypeId.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="d-asset">Bind to asset (Optional)</Label>
                  <Select value={watch("equipmentId")} onValueChange={(v) => setValue("equipmentId", v, { shouldValidate: true })}>
                    <SelectTrigger id="d-asset" className="w-full">
                      <SelectValue placeholder="Select asset" />
                    </SelectTrigger>
                    <SelectContent>
                      {equipmentList.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.asset} · {e.model}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="d-mac">MAC Address (Optional)</Label>
                  <Input id="d-mac" placeholder="00:1A:2B:3C:4D:5E" {...register("macAddress")} />
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Provisioning…" : "Provision"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="space-y-4 p-4 lg:p-6">
        <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-4">
          {[
            { l: "Provisioned", v: String(devs.length), i: Cpu },
            { l: "Online (last 5 min)", v: String(devs.filter((d) => d.status !== "offline").length), i: Wifi },
            { l: "Firmware v4.11.2", v: String(devs.filter((d) => d.firmwareVersion === "v4.11.2").length), i: Radio },
            { l: "Weak signal", v: String(devs.filter((d) => (d.signalStrength || 0) < -68).length), i: Signal },
          ].map((k) => (
            <div key={k.l} className="vx-card vx-card-hover bg-card p-4 ring-1 ring-inset ring-border">
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{k.l}</p>
                <k.i className="h-3.5 w-3.5 text-primary" />
              </div>
              <p className="text-mono mt-2 text-2xl font-semibold">{k.v}</p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="md:hidden">
            {devs.map((d) => (
              <RecordCard
                key={d.id}
                eyebrow={d.deviceCode}
                title={d.deviceName}
                meta={`${d.firmwareVersion || "-"} · ${d.hardwareVersion || "-"}`}
                status={<StatusChip tone={d.status === "online" ? "operational" : d.status as EquipmentStatus}>{d.status}</StatusChip>}
                fields={[
                  { label: "RSSI", value: <span className="text-mono">{d.signalStrength || "-"} dBm</span> },
                  { label: "Last seen", value: <span className="text-mono">{d.lastSeen || "-"}</span> },
                ]}
              />
            ))}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-[12px]">
              <thead className="bg-[color:var(--surface)]">
                <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="py-2.5 pl-5 pr-3 font-medium">Device Code</th>
                  <th className="px-3 py-2.5 font-medium">Name</th>
                  <th className="px-3 py-2.5 font-medium">Type</th>
                  <th className="px-3 py-2.5 font-medium">Bound asset</th>
                  <th className="px-3 py-2.5 font-medium">Firmware</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">RSSI</th>
                  <th className="px-5 py-2.5 text-right font-medium">Last seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {devs.map((d) => (
                  <tr key={d.id} className="hover:bg-[color:var(--surface)]">
                    <td className="py-3 pl-5 pr-3 text-mono text-[11px] text-primary">{d.deviceCode}</td>
                    <td className="px-3 py-3 text-mono text-[11px] font-medium">{d.deviceName}</td>
                    <td className="px-3 py-3 text-mono text-[11px]">{d.deviceType?.name || "-"}</td>
                    <td className="px-3 py-3 text-mono text-[11px]">{d.equipment?.assetCode || "-"}</td>
                    <td className="px-3 py-3 text-mono text-[11px]">{d.firmwareVersion || "-"}</td>
                    <td className="px-3 py-3">
                      <StatusChip tone={d.status === "online" ? "operational" : d.status as EquipmentStatus}>{d.status}</StatusChip>
                    </td>
                    <td className="px-3 py-3 text-mono text-[11px]">{d.signalStrength || "-"} dBm</td>
                    <td className="px-5 py-3 text-mono text-right text-[11px] text-muted-foreground">{d.lastSeen || "Never"}</td>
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
