"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Cpu, Plus, Radio, Signal, Wifi } from "lucide-react";
import { PageHeader } from "@/components/vexsul/page-header";
import { StatusChip } from "@/components/vexsul/status-chip";
import { RecordCard } from "@/components/vexsul/record-card";
import { Button } from "@/components/ui/button";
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
import { equipment } from "@/lib/mock-data";
import type { EquipmentStatus } from "@/lib/mock-data";

type Device = {
  id: string;
  asset: string;
  fw: string;
  hw: string;
  status: EquipmentStatus;
  last: string;
  rssi: number;
};

const initialDevices: Device[] = [
  { id: "DEV-A01F9", asset: "FLK-04021", fw: "v4.11.2", hw: "R3", status: "operational", last: "12s ago", rssi: -58 },
  { id: "DEV-A02C4", asset: "FLK-04022", fw: "v4.11.2", hw: "R3", status: "maintenance", last: "44s ago", rssi: -72 },
  { id: "DEV-B12A0", asset: "GEN-11002", fw: "v4.10.8", hw: "R2", status: "operational", last: "1 min ago", rssi: -61 },
  { id: "DEV-C88D1", asset: "CRN-30014", fw: "v4.11.2", hw: "R3", status: "critical", last: "8s ago", rssi: -49 },
  { id: "DEV-D01F0", asset: "WHE-22011", fw: "v4.11.2", hw: "R3", status: "operational", last: "22s ago", rssi: -66 },
];

export default function Devices() {
  const [devs, setDevs] = useState<Device[]>(initialDevices);
  const [open, setOpen] = useState(false);
  const [assetChoice, setAssetChoice] = useState("");
  const [provisioning, setProvisioning] = useState(false);

  const provision = async () => {
    if (!assetChoice) {
      toast.error("Select the asset this device will be bound to");
      return;
    }
    setProvisioning(true);
    await new Promise((r) => setTimeout(r, 500));
    const id = `DEV-${Math.random().toString(16).slice(2, 7).toUpperCase()}`;
    const device: Device = { id, asset: assetChoice, fw: "v4.11.2", hw: "R3", status: "operational", last: "just now", rssi: -60 };
    setDevs((prev) => [device, ...prev]);
    toast.success(`${id} provisioned`, { description: `Bound to ${assetChoice} · pending first heartbeat` });
    setProvisioning(false);
    setAssetChoice("");
    setOpen(false);
  };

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
              <div className="space-y-1.5">
                <Select value={assetChoice} onValueChange={setAssetChoice}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Bind to asset…" />
                  </SelectTrigger>
                  <SelectContent>
                    {equipment.map((e) => (
                      <SelectItem key={e.id} value={e.asset}>
                        {e.asset} · {e.model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button onClick={provision} disabled={provisioning}>
                  {provisioning ? "Provisioning…" : "Provision"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="space-y-4 p-4 lg:p-6">
        <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-4">
          {[
            { l: "Provisioned", v: String(devs.length), i: Cpu },
            { l: "Online (last 5 min)", v: String(devs.filter((d) => d.status !== "offline").length), i: Wifi },
            { l: "Firmware v4.11.2", v: String(devs.filter((d) => d.fw === "v4.11.2").length), i: Radio },
            { l: "Weak signal", v: String(devs.filter((d) => d.rssi < -68).length), i: Signal },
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
                eyebrow={d.id}
                title={d.asset}
                meta={`${d.fw} · ${d.hw}`}
                status={<StatusChip tone={d.status} />}
                fields={[
                  { label: "RSSI", value: <span className="text-mono">{d.rssi} dBm</span> },
                  { label: "Last seen", value: <span className="text-mono">{d.last}</span> },
                ]}
              />
            ))}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-[12px]">
              <thead className="bg-[color:var(--surface)]">
                <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="py-2.5 pl-5 pr-3 font-medium">Device ID</th>
                  <th className="px-3 py-2.5 font-medium">Bound asset</th>
                  <th className="px-3 py-2.5 font-medium">Firmware</th>
                  <th className="px-3 py-2.5 font-medium">Hardware</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">RSSI</th>
                  <th className="px-5 py-2.5 text-right font-medium">Last seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {devs.map((d) => (
                  <tr key={d.id} className="hover:bg-[color:var(--surface)]">
                    <td className="py-3 pl-5 pr-3 text-mono text-[11px] text-primary">{d.id}</td>
                    <td className="px-3 py-3 text-mono text-[11px]">{d.asset}</td>
                    <td className="px-3 py-3 text-mono text-[11px]">{d.fw}</td>
                    <td className="px-3 py-3 text-mono text-[11px] text-muted-foreground">{d.hw}</td>
                    <td className="px-3 py-3">
                      <StatusChip tone={d.status} />
                    </td>
                    <td className="px-3 py-3 text-mono text-[11px]">{d.rssi} dBm</td>
                    <td className="px-5 py-3 text-mono text-right text-[11px] text-muted-foreground">{d.last}</td>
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
