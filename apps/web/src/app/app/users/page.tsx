"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, Search, UserPlus } from "lucide-react";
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
const branches = [
  { id: "B1", name: "Apapa DC-1", city: "Apapa", country: "Nigeria", assets: 214, users: 46 },
  { id: "B2", name: "Ikeja DC-2", city: "Ikeja", country: "Nigeria", assets: 188, users: 39 },
  { id: "B3", name: "Onitsha Yard", city: "Onitsha", country: "Nigeria", assets: 156, users: 31 },
  { id: "B4", name: "Port Harcourt Terminal", city: "Port Harcourt", country: "Nigeria", assets: 244, users: 58 },
  { id: "B5", name: "Ogun Plant", city: "Ogun", country: "Nigeria", assets: 312, users: 84 },
];
import { userService, type PlatformUser } from "@/lib/services/user-service";
import { useEffect } from "react";

type Role = { name: string; users: number; perms: string };

const initialRoles: Role[] = [
  { name: "Site Supervisor", users: 14, perms: "Full site access · manage work orders, users" },
  { name: "Reliability Engineer", users: 8, perms: "Analytics, telemetry, PM planning" },
  { name: "Maintenance Planner", users: 12, perms: "Schedule PM, assign technicians" },
  { name: "Technician", users: 42, perms: "Execute work orders, upload attachments" },
  { name: "Read Only", users: 21, perms: "View assets, reports, dashboards" },
];

const inviteSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  role: z.string().min(1, "Select a role"),
  branch: z.string().min(1, "Select a branch"),
});
type InviteValues = z.infer<typeof inviteSchema>;

const roleSchema = z.object({
  name: z.string().min(2, "Role name is required"),
  perms: z.string().min(4, "Describe what this role can access"),
});
type RoleValues = z.infer<typeof roleSchema>;

export default function Users() {
  const [users, setUsers] = useState<PlatformUser[] | null>(null);
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

  useEffect(() => {
    userService.list().then(setUsers);
  }, []);

  const visible = useMemo(() => {
    if (!users) return [];
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q));
  }, [users, search]);

  const inviteForm = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { name: "", email: "", role: "Technician", branch: branches[0].name },
  });

  const onInvite = inviteForm.handleSubmit(async (values) => {
    const created = await userService.invite(values);
    setUsers((prev) => (prev ? [created, ...prev] : [created]));
    toast.success(`Invited ${created.name}`, { description: created.email });
    inviteForm.reset();
    setInviteOpen(false);
  });

  const roleForm = useForm<RoleValues>({ resolver: zodResolver(roleSchema), defaultValues: { name: "", perms: "" } });

  const onNewRole = roleForm.handleSubmit(async (values) => {
    await new Promise((r) => setTimeout(r, 250));
    setRoles((prev) => [...prev, { name: values.name, users: 0, perms: values.perms }]);
    toast.success(`Role "${values.name}" created`);
    roleForm.reset();
    setRoleOpen(false);
  });

  return (
    <div>
      <PageHeader
        eyebrow="Access Control"
        title="Users & roles"
        description={`${users?.length ?? "…"} users across ${branches.length} branches · ${roles.length} roles · SCIM provisioning enabled.`}
        actions={
          <>
            <Dialog open={roleOpen} onOpenChange={setRoleOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="inline-flex h-9 items-center gap-1.5 border-border bg-[color:var(--surface)] px-3 text-[12px] font-medium hover:bg-[color:var(--surface-2)]">
                  <Plus className="h-3.5 w-3.5" /> New role
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle>Create role</DialogTitle>
                  <DialogDescription>Define a new access role scoped by branch and module.</DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={onNewRole}>
                  <div className="space-y-1.5">
                    <Label htmlFor="role-name">Role name</Label>
                    <Input id="role-name" placeholder="e.g. Parts Coordinator" {...roleForm.register("name")} />
                    {roleForm.formState.errors.name && <p className="text-[11px] text-destructive">{roleForm.formState.errors.name.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="role-perms">Permissions summary</Label>
                    <Input id="role-perms" placeholder="e.g. Manage parts inventory, view work orders" {...roleForm.register("perms")} />
                    {roleForm.formState.errors.perms && <p className="text-[11px] text-destructive">{roleForm.formState.errors.perms.message}</p>}
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={roleForm.formState.isSubmitting}>
                      Create role
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
              <DialogTrigger asChild>
                <Button className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90">
                  <UserPlus className="h-3.5 w-3.5" /> Invite user
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle>Invite user</DialogTitle>
                  <DialogDescription>Send an invite to join this organisation's workspace.</DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={onInvite}>
                  <div className="space-y-1.5">
                    <Label htmlFor="inv-name">Full name</Label>
                    <Input id="inv-name" {...inviteForm.register("name")} />
                    {inviteForm.formState.errors.name && <p className="text-[11px] text-destructive">{inviteForm.formState.errors.name.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="inv-email">Work email</Label>
                    <Input id="inv-email" type="email" {...inviteForm.register("email")} />
                    {inviteForm.formState.errors.email && <p className="text-[11px] text-destructive">{inviteForm.formState.errors.email.message}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="inv-role">Role</Label>
                      <Select
                        value={inviteForm.watch("role")}
                        onValueChange={(v) => inviteForm.setValue("role", v, { shouldValidate: true })}
                      >
                        <SelectTrigger id="inv-role" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roles.map((r) => (
                            <SelectItem key={r.name} value={r.name}>
                              {r.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="inv-branch">Branch</Label>
                      <Select
                        value={inviteForm.watch("branch")}
                        onValueChange={(v) => inviteForm.setValue("branch", v, { shouldValidate: true })}
                      >
                        <SelectTrigger id="inv-branch" className="w-full">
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
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={inviteForm.formState.isSubmitting}>
                      Send invite
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-[1fr_320px] lg:p-6">
        <div className="space-y-4">
          <div className="rounded-lg bg-[color:var(--surface)] p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users, emails, roles…"
                className="h-9 w-full rounded-md border border-border bg-background pl-8 pr-3 text-[12px] focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="md:hidden">
              {visible.map((u) => (
                <RecordCard
                  key={u.id}
                  title={u.name}
                  meta={u.email}
                  status={<StatusChip tone={u.status} />}
                  fields={[
                    { label: "Role", value: u.role },
                    { label: "Branch", value: u.branch },
                    { label: "Last active", value: u.status === "invited" ? "Pending" : "2 min ago" },
                  ]}
                />
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-[12px]">
                <thead className="bg-[color:var(--surface)]">
                  <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="py-2.5 pl-5 pr-3 font-medium">User</th>
                    <th className="px-3 py-2.5 font-medium">Role</th>
                    <th className="px-3 py-2.5 font-medium">Branch</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 text-right font-medium">Last active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users === null && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">
                        Loading users…
                      </td>
                    </tr>
                  )}
                  {users !== null && visible.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">
                        No users match &ldquo;{search}&rdquo;.
                      </td>
                    </tr>
                  )}
                  {visible.map((u) => (
                    <tr key={u.id} className="hover:bg-[color:var(--surface)]">
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary ring-1 ring-inset ring-primary/25">
                            {u.name.split(" ").map((p) => p[0]).join("")}
                          </div>
                          <div>
                            <div className="font-medium">{u.name}</div>
                            <div className="text-mono text-[11px] text-muted-foreground">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="rounded bg-[color:var(--surface)] px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-inset ring-border">{u.role}</span>
                      </td>
                      <td className="px-3 py-3 text-muted-foreground">{u.branch}</td>
                      <td className="px-3 py-3">
                        <StatusChip tone={u.status} />
                      </td>
                      <td className="px-5 py-3 text-mono text-right text-[11px] text-muted-foreground">{u.status === "invited" ? "Pending" : "2 min ago"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <aside>
          <div className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border">
            <div className="border-b border-border px-5 py-3">
              <h3 className="text-[14px] font-semibold">Roles</h3>
              <p className="text-[11px] text-muted-foreground">Scoped by branch and module</p>
            </div>
            <ul className="divide-y divide-border">
              {roles.map((r) => (
                <li key={r.name} className="px-5 py-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[13px] font-semibold">{r.name}</p>
                    <span className="text-mono text-[11px] text-muted-foreground">{r.users} users</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{r.perms}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
