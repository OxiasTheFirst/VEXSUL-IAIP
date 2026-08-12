"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, KeyRound, ShieldCheck, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/vexsul/page-header";
import { company } from "@/lib/mock-data";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type TabId = "general" | "security" | "api" | "billing" | "notifications" | "integrations";
const nav: { id: TabId; label: string }[] = [
  { id: "general", label: "General" },
  { id: "security", label: "Security" },
  { id: "api", label: "API keys" },
  { id: "billing", label: "Billing" },
  { id: "notifications", label: "Notifications" },
  { id: "integrations", label: "Integrations" },
];

type ApiKey = { l: string; k: string; s: string; c: string };
const initialKeys: ApiKey[] = [
  { l: "Production telemetry ingest", k: "vxs_live_a04c…9821", s: "telemetry:write", c: "2026-03-14" },
  { l: "SAP PM integration", k: "vxs_live_b12f…4a01", s: "workorders:*", c: "2026-01-08" },
  { l: "PowerBI read-only", k: "vxs_live_c88a…dd02", s: "analytics:read", c: "2025-11-22" },
];

function randomKey() {
  return `vxs_live_${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)}`;
}

export default function Settings() {
  const [tab, setTab] = useState<TabId>("security");

  // Security toggles
  const [security, setSecurity] = useState({
    sso: true,
    mfa: true,
    sessionTimeout: true,
    ipAllowList: false,
  });

  // General workspace fields
  const [workspaceName, setWorkspaceName] = useState(company.name);
  const [timezone, setTimezone] = useState("Africa/Lagos (WAT, UTC+1)");

  // API keys
  const [keys, setKeys] = useState<ApiKey[]>(initialKeys);
  const [genOpen, setGenOpen] = useState(false);
  const [newKeyLabel, setNewKeyLabel] = useState("");
  const [newKeyScope, setNewKeyScope] = useState("telemetry:write");
  const [deleteTarget, setDeleteTarget] = useState<ApiKey | null>(null);

  // Notification channels
  const [channels, setChannels] = useState({ inApp: true, email: true, sms: true, pagerDuty: false, teams: true });

  // Integrations
  const [integrations, setIntegrations] = useState({ sap: true, powerbi: true, okta: true, slack: false, teams: true });

  const generateKey = () => {
    if (!newKeyLabel.trim()) {
      toast.error("Give the key a label");
      return;
    }
    const key: ApiKey = { l: newKeyLabel, k: randomKey(), s: newKeyScope, c: new Date().toISOString().slice(0, 10) };
    setKeys((prev) => [key, ...prev]);
    toast.success("API key generated", { description: "Copy it now — it won't be shown again in full." });
    setNewKeyLabel("");
    setGenOpen(false);
  };

  const copyKey = async (k: string) => {
    try {
      await navigator.clipboard.writeText(k);
      toast.success("Key copied to clipboard");
    } catch {
      toast.error("Couldn't access clipboard");
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Settings" description="Manage the workspace profile, security posture and integrations." />

      <div className="grid grid-cols-1 gap-6 p-4 lg:grid-cols-[220px_1fr] lg:p-6">
        <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:space-y-0.5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-left text-[12px] font-medium ${
                tab === n.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-[color:var(--surface)] hover:text-foreground"
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <div className="space-y-4">
          {tab === "general" && (
            <Section title="Workspace profile" description="Basic organisation-wide settings.">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ws-name">Workspace name</Label>
                  <Input id="ws-name" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ws-tz">Timezone</Label>
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger id="ws-tz" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Lagos (WAT, UTC+1)">Africa/Lagos (WAT, UTC+1)</SelectItem>
                      <SelectItem value="Europe/London (GMT, UTC+0)">Europe/London (GMT, UTC+0)</SelectItem>
                      <SelectItem value="America/New_York (EST, UTC-5)">America/New_York (EST, UTC-5)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-4">
                <Button
                  onClick={() => toast.success("Workspace profile saved")}
                  className="h-9 bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Save changes
                </Button>
              </div>
            </Section>
          )}

          {tab === "security" && (
            <Section title="Authentication" description="Sign-in policies applied across the organisation.">
              <Row
                label="Enforce SSO (Okta)"
                hint="Users must authenticate via corporate identity provider"
                enabled={security.sso}
                onToggle={() => setSecurity((s) => ({ ...s, sso: !s.sso }))}
              />
              <Row
                label="Require MFA for all users"
                hint="TOTP or hardware key"
                enabled={security.mfa}
                onToggle={() => setSecurity((s) => ({ ...s, mfa: !s.mfa }))}
              />
              <Row
                label="Session timeout"
                hint="Idle sessions expire after 30 minutes"
                enabled={security.sessionTimeout}
                onToggle={() => setSecurity((s) => ({ ...s, sessionTimeout: !s.sessionTimeout }))}
              />
              <Row
                label="IP allow list"
                hint="Restrict console access to corporate networks"
                enabled={security.ipAllowList}
                onToggle={() => setSecurity((s) => ({ ...s, ipAllowList: !s.ipAllowList }))}
              />
            </Section>
          )}

          {tab === "api" && (
            <Section
              title="API Keys"
              description="Machine-to-machine credentials for VEXSUL REST and MQTT endpoints."
              action={
                <Dialog open={genOpen} onOpenChange={setGenOpen}>
                  <DialogTrigger asChild>
                    <Button className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90">
                      <KeyRound className="h-3.5 w-3.5" /> Generate key
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                      <DialogTitle>Generate API key</DialogTitle>
                      <DialogDescription>Create a new machine-to-machine credential.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="key-label">Label</Label>
                        <Input id="key-label" placeholder="e.g. ERP nightly sync" value={newKeyLabel} onChange={(e) => setNewKeyLabel(e.target.value)} />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="key-scope">Scope</Label>
                        <Select value={newKeyScope} onValueChange={setNewKeyScope}>
                          <SelectTrigger id="key-scope" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="telemetry:write">telemetry:write</SelectItem>
                            <SelectItem value="telemetry:read">telemetry:read</SelectItem>
                            <SelectItem value="workorders:*">workorders:*</SelectItem>
                            <SelectItem value="analytics:read">analytics:read</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={generateKey}>Generate</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              }
            >
              <div className="overflow-hidden rounded-md border border-border">
                <table className="w-full text-[12px]">
                  <thead className="bg-[color:var(--surface)]">
                    <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                      <th className="py-2 pl-4 pr-3 font-medium">Label</th>
                      <th className="px-3 py-2 font-medium">Key</th>
                      <th className="px-3 py-2 font-medium">Scope</th>
                      <th className="px-3 py-2 font-medium">Created</th>
                      <th className="px-4 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-background">
                    {keys.map((k) => (
                      <tr key={k.k}>
                        <td className="py-3 pl-4 pr-3 font-medium">{k.l}</td>
                        <td className="px-3 py-3 text-mono text-[11px] text-muted-foreground">
                          {k.k}{" "}
                          <button onClick={() => copyKey(k.k)} className="ml-1 text-muted-foreground hover:text-foreground" aria-label={`Copy ${k.l} key`}>
                            <Copy className="inline h-3 w-3" />
                          </button>
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-mono rounded bg-[color:var(--surface)] px-1.5 py-0.5 text-[10px] text-muted-foreground ring-1 ring-inset ring-border">{k.s}</span>
                        </td>
                        <td className="px-3 py-3 text-mono text-[11px] text-muted-foreground">{k.c}</td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => setDeleteTarget(k)} className="text-muted-foreground hover:text-destructive" aria-label={`Revoke ${k.l}`}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          {tab === "billing" && (
            <Section title="Plan & billing" description="Enterprise plan, billed annually.">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-md border border-border bg-[color:var(--surface)] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Plan</p>
                  <p className="mt-1 text-[15px] font-semibold">Enterprise</p>
                </div>
                <div className="rounded-md border border-border bg-[color:var(--surface)] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Seats</p>
                  <p className="text-mono mt-1 text-[15px] font-semibold">{company.users} / 500</p>
                </div>
                <div className="rounded-md border border-border bg-[color:var(--surface)] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Next invoice</p>
                  <p className="text-mono mt-1 text-[15px] font-semibold">Jan 1, 2027</p>
                </div>
              </div>
              <div className="mt-4">
                <Button
                  variant="outline"
                  onClick={() => toast.info("Billing portal opens once payments are connected to the live backend.")}
                >
                  Manage billing
                </Button>
              </div>
            </Section>
          )}

          {tab === "notifications" && (
            <Section title="Notification channels" description="Where workspace-wide alerts are delivered.">
              <Row label="In-app" enabled={channels.inApp} onToggle={() => setChannels((c) => ({ ...c, inApp: !c.inApp }))} />
              <Row label="Email digest" enabled={channels.email} onToggle={() => setChannels((c) => ({ ...c, email: !c.email }))} />
              <Row label="SMS · critical only" enabled={channels.sms} onToggle={() => setChannels((c) => ({ ...c, sms: !c.sms }))} />
              <Row label="PagerDuty webhook" enabled={channels.pagerDuty} onToggle={() => setChannels((c) => ({ ...c, pagerDuty: !c.pagerDuty }))} />
              <Row label="Microsoft Teams" enabled={channels.teams} onToggle={() => setChannels((c) => ({ ...c, teams: !c.teams }))} />
            </Section>
          )}

          {tab === "integrations" && (
            <Section title="Connected systems" description="Third-party systems linked to this workspace.">
              <Row label="SAP PM" hint="Work order sync · every 15 min" enabled={integrations.sap} onToggle={() => setIntegrations((i) => ({ ...i, sap: !i.sap }))} />
              <Row label="Power BI" hint="Read-only analytics export" enabled={integrations.powerbi} onToggle={() => setIntegrations((i) => ({ ...i, powerbi: !i.powerbi }))} />
              <Row label="Okta" hint="SSO identity provider" enabled={integrations.okta} onToggle={() => setIntegrations((i) => ({ ...i, okta: !i.okta }))} />
              <Row label="Slack" hint="Alert routing to #ops-alerts" enabled={integrations.slack} onToggle={() => setIntegrations((i) => ({ ...i, slack: !i.slack }))} />
              <Row label="Microsoft Teams" hint="Alert routing to Ops channel" enabled={integrations.teams} onToggle={() => setIntegrations((i) => ({ ...i, teams: !i.teams }))} />
            </Section>
          )}

          <Section title="Compliance" description="Certifications & regional posture.">
            <div className="grid grid-cols-1 gap-2 xs:grid-cols-2 lg:grid-cols-4">
              {["SOC 2 Type II", "ISO 27001", "IEC 62443", "GDPR"].map((c) => (
                <div key={c} className="flex items-center gap-2 rounded-md border border-border bg-[color:var(--surface)] px-3 py-2 text-[12px]">
                  <ShieldCheck className="h-4 w-4 text-[color:var(--success)]" />
                  <span className="font-medium">{c}</span>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke API key?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget && `"${deleteTarget.l}" will stop working immediately. Any integration using it will fail until reconfigured.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) {
                  setKeys((prev) => prev.filter((k) => k.k !== deleteTarget.k));
                  toast.success(`"${deleteTarget.l}" revoked`);
                }
                setDeleteTarget(null);
              }}
            >
              Revoke
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Section({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border">
      <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <h3 className="text-[14px] font-semibold">{title}</h3>
          {description && <p className="text-[11px] text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Row({ label, hint, enabled, onToggle }: { label: string; hint?: string; enabled?: boolean; onToggle?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-0 last:pb-0 first:pt-0">
      <div>
        <p className="text-[13px] font-medium">{label}</p>
        {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      </div>
      <button
        role="switch"
        aria-checked={enabled}
        aria-label={label}
        onClick={onToggle}
        className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${enabled ? "bg-primary" : "bg-[color:var(--surface-2)]"}`}
      >
        <span className={`h-4 w-4 rounded-full bg-background transition-transform ${enabled ? "translate-x-4" : ""}`} />
      </button>
    </div>
  );
}
