"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Building2, KeyRound, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { AuthShell, Field, inputCls } from "@/components/vexsul/auth-shell";
import { cn } from "@/lib/utils";
import { api, ApiError } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";
import { authStore, type UserProfile } from "@/lib/platform/auth";
import type { Role } from "@/lib/platform/rbac";

type AuthResponseData = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserProfile;
};

const registerSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().min(1, "Work email is required").email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  companyName: z.string().min(1, "Organisation name is required"),
  companyCode: z
    .string()
    .min(1, "Company code is required")
    .regex(/^VX-\d{4}-[A-Z]{2}$/i, "Format: VX-0000-NG (e.g. VX-8842-NG)"),
  phone: z.string().optional(),
  jobTitle: z.string().optional(),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      companyName: "",
      companyCode: "VX-1001-NG",
      phone: "",
      jobTitle: "Operations Director",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const response = await api.post<{ data: AuthResponseData }>(
        endpoints.auth.register,
        {
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          password: values.password,
          companyName: values.companyName.trim(),
          companyCode: values.companyCode.trim().toUpperCase(),
          phone: values.phone?.trim() || undefined,
          jobTitle: values.jobTitle?.trim() || undefined,
        },
        { anonymous: true },
      );

      const sessionData = response?.data;
      if (!sessionData?.accessToken || !sessionData?.user) {
        throw new Error("Invalid session response received from server");
      }

      authStore.setSession({
        accessToken: sessionData.accessToken,
        refreshToken: sessionData.refreshToken,
        expiresAt: Date.now() + (sessionData.expiresIn ?? 3600) * 1000,
        userId: sessionData.user.id,
        companyId: sessionData.user.companyId,
        role: (sessionData.user.role?.name as Role) || "company_admin",
        user: sessionData.user,
      });

      toast.success(`Organisation '${values.companyName}' registered successfully!`);
      router.push("/app");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Registration failed. Please check your details.";
      setServerError(message);
      toast.error(message);
    }
  });

  return (
    <AuthShell
      title="Register organisation"
      subtitle="Deploy VEXSUL for your industrial operations."
      footer={
        <>
          Already registered?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in to existing account
          </Link>
        </>
      }
    >
      <form className="space-y-3.5" onSubmit={onSubmit} noValidate>
        {serverError && (
          <div className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-[12px] text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Field label="First name" error={errors.firstName?.message}>
            <input className={inputCls} placeholder="Adebayo" {...register("firstName")} />
          </Field>
          <Field label="Last name" error={errors.lastName?.message}>
            <input className={inputCls} placeholder="Ogunleye" {...register("lastName")} />
          </Field>
        </div>

        <Field label="Work email" error={errors.email?.message}>
          <input type="email" className={inputCls} placeholder="admin@organisation.ng" {...register("email")} />
        </Field>

        <Field label="Password" error={errors.password?.message}>
          <input type="password" className={inputCls} placeholder="At least 8 characters" {...register("password")} />
        </Field>

        <Field label="Organisation name" error={errors.companyName?.message}>
          <div className="relative">
            <Building2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input className={cn(inputCls, "pl-8")} placeholder="e.g. Apex Industrial Ltd." {...register("companyName")} />
          </div>
        </Field>

        <Field label="Company code" error={errors.companyCode?.message} hint={<span className="text-[10px] text-muted-foreground">VX-0000-XX</span>}>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input className={cn(inputCls, "pl-8 uppercase tracking-[0.14em]")} placeholder="VX-1001-NG" {...register("companyCode")} />
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-2">
          <Field label="Job title" error={errors.jobTitle?.message} hint={<span className="text-[10px] text-muted-foreground">Optional</span>}>
            <input className={inputCls} placeholder="Plant Manager" {...register("jobTitle")} />
          </Field>
          <Field label="Phone" error={errors.phone?.message} hint={<span className="text-[10px] text-muted-foreground">Optional</span>}>
            <input className={inputCls} placeholder="+234..." {...register("phone")} />
          </Field>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-[13px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.15)] transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {isSubmitting ? "Creating workspace…" : "Create organisation"} <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>
    </AuthShell>
  );
}
