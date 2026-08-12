"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, KeyRound } from "lucide-react";
import { AuthShell, Field, inputCls } from "@/components/vexsul/auth-shell";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().min(1, "Work email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  companyCode: z
    .string()
    .min(1, "Company code is required")
    .regex(/^VX-\d{4}-[A-Z]{2}$/, "Format: VX-0000-NG"),
  trustDevice: z.boolean(),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "i.solberg@primelift.ng",
      password: "vexsul-demo-pass",
      companyCode: "VX-8842-NG",
      trustDevice: true,
    },
  });

  const onSubmit = handleSubmit(async () => {
    // Real auth is not deployed yet — see docs/BACKEND.md / lib/platform/auth.ts.
    // The console is fully explorable against the simulation runtime.
    await new Promise((r) => setTimeout(r, 350));
    router.push("/otp");
  });

  return (
    <AuthShell
      title="Sign in to VEXSUL"
      subtitle="Access your organisation's industrial control plane."
      footer={
        <>
          New organisation?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Register a company
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <Field label="Work email" error={errors.email?.message}>
          <input type="email" className={inputCls} {...register("email")} />
        </Field>
        <Field
          label="Password"
          error={errors.password?.message}
          hint={
            <Link href="/login" className="text-[11px] text-primary hover:underline">
              Forgot password?
            </Link>
          }
        >
          <input type="password" className={inputCls} {...register("password")} />
        </Field>
        <Field label="Company code" error={errors.companyCode?.message}>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input className={cn(inputCls, "pl-8 uppercase tracking-[0.14em]")} {...register("companyCode")} />
          </div>
        </Field>

        <label className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <input
            type="checkbox"
            className="h-3.5 w-3.5 rounded border-border bg-[color:var(--surface)] text-primary"
            {...register("trustDevice")}
          />
          Trust this device for 30 days
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-[13px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.15)] transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {isSubmitting ? "Signing in…" : "Continue"} <ArrowRight className="h-3.5 w-3.5" />
        </button>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[color:var(--surface)] px-2 text-[10px] uppercase tracking-wider text-muted-foreground">
              Enterprise SSO
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="h-9 rounded-md border border-border bg-background text-[12px] font-medium text-foreground hover:bg-[color:var(--surface-2)]">
            Okta
          </button>
          <button type="button" className="h-9 rounded-md border border-border bg-background text-[12px] font-medium text-foreground hover:bg-[color:var(--surface-2)]">
            Azure AD
          </button>
        </div>
      </form>
    </AuthShell>
  );
}
