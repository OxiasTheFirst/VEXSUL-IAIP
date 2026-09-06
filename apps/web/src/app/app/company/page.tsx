"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Building2, MapPin, Plus } from "lucide-react";
import { PageHeader } from "@/components/vexsul/page-header";
import { authStore, type Session } from "@/lib/platform/auth";
import { companyService, type CompanyProfile } from "@/lib/platform/company-service";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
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
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";

type Branch = { id: string; name: string; city: string; country: string; assets: number; users: number; status: string; };

const branchSchema = z.object({
  name: z.string().min(2, "Branch name is required"),
  city: z.string().min(2, "City is required"),
  country: z.string().min(2, "Country is required"),
});
type BranchValues = z.infer<typeof branchSchema>;

export default function Company() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [manageTarget, setManageTarget] = useState<Branch | null>(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  useEffect(() => {
    setSession(authStore.getSession() ?? authStore.hydrate());
    companyService.get().then(setProfile).catch(console.error);
    const unsub = authStore.subscribe(setSession);
    return unsub;
  }, []);

  const activeCompany = profile || session?.user?.company;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BranchValues>({ resolver: zodResolver(branchSchema), defaultValues: { name: "", city: "", country: "Nigeria" } });

  const onAddBranch = handleSubmit(async (values) => {
    await new Promise((r) => setTimeout(r, 300));
    const branch: Branch = { id: `B${branches.length + 1}`, name: values.name, city: values.city, country: values.country, assets: 0, users: 0, status: "active" };
    setBranches((prev) => [...prev, branch]);
    toast.success(`${branch.name} added`, { description: `${branch.city}, ${branch.country}` });
    reset();
    setAddOpen(false);
  });

  const {
    register: regEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { isSubmitting: isEditSubmitting },
  } = useForm<Partial<CompanyProfile>>({ defaultValues: profile || {} });

  useEffect(() => {
    if (profile) resetEdit(profile);
  }, [profile, resetEdit]);

  const onEditProfile = handleEditSubmit(async (values) => {
    try {
      const updated = await companyService.update(values);
      setProfile(updated);
      setEditProfileOpen(false);
      toast.success("Company profile updated");
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile");
    }
  });

  return (
    <div>
      <PageHeader
        eyebrow="Organisation"
        title={activeCompany?.name || "Company"}
        description={`Enterprise plan · ${branches.length} branches · 1 users · Code ${activeCompany?.id || "N/A"}`}
        actions={
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90">
                <Plus className="h-3.5 w-3.5" /> Add branch
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Add branch</DialogTitle>
                <DialogDescription>Register a new operational site under {activeCompany?.name || "the company"}.</DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={onAddBranch}>
                <div className="space-y-1.5">
                  <Label htmlFor="branch-name">Branch name</Label>
                  <Input id="branch-name" placeholder="e.g. Warri Depot" {...register("name")} />
                  {errors.name && <p className="text-[11px] text-destructive">{errors.name.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="branch-city">City</Label>
                    <Input id="branch-city" {...register("city")} />
                    {errors.city && <p className="text-[11px] text-destructive">{errors.city.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="branch-country">Country</Label>
                    <Input id="branch-country" {...register("country")} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    Add branch
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-3 lg:p-6">
        <div className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border lg:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Company profile</p>
            <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
              <DialogTrigger asChild>
                <button className="text-[11px] font-semibold text-primary hover:underline">Manage Profile</button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
                </DialogHeader>
                <form className="space-y-4" onSubmit={onEditProfile}>
                  <div className="space-y-1.5">
                    <Label htmlFor="comp-name">Company Name</Label>
                    <Input id="comp-name" {...regEdit("name")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="comp-industry">Industry</Label>
                    <Input id="comp-industry" {...regEdit("industry")} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="comp-phone">Phone</Label>
                      <Input id="comp-phone" {...regEdit("phone")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="comp-website">Website</Label>
                      <Input id="comp-website" {...regEdit("website")} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="comp-address">Address</Label>
                    <Input id="comp-address" {...regEdit("address")} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="comp-city">City</Label>
                      <Input id="comp-city" {...regEdit("city")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="comp-country">Country</Label>
                      <Input id="comp-country" {...regEdit("country")} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={isEditSubmitting}>
                      Save Changes
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-md bg-primary/15 text-lg font-bold text-primary ring-1 ring-inset ring-primary/25">
              {activeCompany?.name?.substring(0, 2).toUpperCase() || "C"}
            </div>
            <div>
              <p className="text-[15px] font-semibold">{activeCompany?.name || "Company Name"}</p>
              <p className="text-mono text-[11px] text-muted-foreground">{activeCompany?.id || "N/A"}</p>
            </div>
          </div>
          <dl className="mt-5 space-y-2.5 text-[12px]">
            {[
              ["Industry", profile?.industry || "Not Specified"],
              ["Address", profile?.address || "Not Specified"],
              ["City/Country", profile?.city || profile?.country ? `${profile?.city || ""}, ${profile?.country || ""}`.replace(/^, |^,$/, "") : "Not Specified"],
              ["Phone", profile?.phone || "Not Specified"],
              ["Website", profile?.website || "Not Specified"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-mono truncate text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="vx-card vx-card-hover bg-card ring-1 ring-inset ring-border lg:col-span-2">
          <div className="border-b border-border px-4 py-3 sm:px-5">
            <h3 className="text-[14px] font-semibold">Branches</h3>
            <p className="text-[11px] text-muted-foreground">Operational sites under this organisation</p>
          </div>
          <ul className="divide-y divide-border">
            {branches.length === 0 ? (
              <li className="px-5 py-6 text-center text-[12px] text-muted-foreground">No branches found.</li>
            ) : (
              branches.map((b) => (
                <li key={b.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[color:var(--surface)] ring-1 ring-inset ring-border">
                    <Building2 className="h-4 w-4 text-primary" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{b.name}</p>
                    <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {b.city}, {b.country}
                    </p>
                  </div>
                  <div className="hidden gap-6 md:flex">
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Assets</p>
                      <p className="text-mono text-[13px] font-medium">{b.assets}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Users</p>
                      <p className="text-mono text-[13px] font-medium">{b.users}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setManageTarget(b)}
                    className="rounded-md border border-border px-2.5 py-1 text-[11px] font-medium hover:bg-[color:var(--surface-2)]"
                  >
                    Manage
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <Sheet open={!!manageTarget} onOpenChange={(open) => !open && setManageTarget(null)}>
        <SheetContent>
          {manageTarget && (
            <>
              <SheetHeader>
                <SheetTitle>{manageTarget.name}</SheetTitle>
                <SheetDescription>
                  {manageTarget.city}, {manageTarget.country}
                </SheetDescription>
              </SheetHeader>
              <div className="grid grid-cols-2 gap-3 px-4">
                <div className="rounded-md border border-border bg-[color:var(--surface)] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Assets</p>
                  <p className="text-mono mt-1 text-lg font-semibold">{manageTarget.assets}</p>
                </div>
                <div className="rounded-md border border-border bg-[color:var(--surface)] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Users</p>
                  <p className="text-mono mt-1 text-lg font-semibold">{manageTarget.users}</p>
                </div>
              </div>
              <SheetFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setBranches((prev) => prev.filter((b) => b.id !== manageTarget.id));
                    toast.success(`${manageTarget.name} removed`);
                    setManageTarget(null);
                  }}
                >
                  Remove branch
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
