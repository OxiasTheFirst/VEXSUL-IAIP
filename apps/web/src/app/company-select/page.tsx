"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Building2, ArrowRight, Check } from "lucide-react";
import { AuthShell } from "@/components/vexsul/auth-shell";
const companies = [
  { code: "VX-8842-NG", name: "PrimeLift Nigeria Ltd.", region: "Apapa · Lagos" },
  { code: "VX-4410-NG", name: "Savannah Logistics Ltd.", region: "Kano · Kano State" },
  { code: "VX-7712-NG", name: "NigerPort Operations", region: "Port Harcourt · Rivers" },
];
import { authStore } from "@/lib/platform/auth";

export default function CompanySelectPage() {
  const router = useRouter();
  const [sel, setSel] = useState(companies[0].code);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const existing = authStore.getSession() ?? authStore.hydrate();
    if (existing) {
      authStore.setSession({
        ...existing,
        companyId: sel,
      });
      router.push("/app");
    } else {
      router.push("/login");
    }
  };

  return (
    <AuthShell title="Choose workspace" subtitle="Select the organisation you want to sign in to.">
      <form className="space-y-6" onSubmit={onSubmit}>
        <div className="space-y-2">
          {companies.map((c) => {
            const active = sel === c.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => setSel(c.code)}
                className={`group flex w-full items-center gap-3 rounded-md border p-3 text-left transition-colors ${
                  active ? "border-primary/60 bg-primary/8" : "border-border bg-background hover:bg-[color:var(--surface)]"
                }`}
              >
                <div
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ring-1 ring-inset ${
                    active ? "bg-primary/15 text-primary ring-primary/30" : "bg-[color:var(--surface-2)] text-muted-foreground ring-border"
                  }`}
                >
                  <Building2 className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-foreground">{c.name}</p>
                  <p className="text-mono text-[11px] text-muted-foreground">
                    {c.code} · {c.region}
                  </p>
                </div>
                {active && <Check className="h-4 w-4 text-primary" />}
              </button>
            );
          })}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {submitting ? "Entering console…" : "Continue to console"} <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>
    </AuthShell>
  );
}
