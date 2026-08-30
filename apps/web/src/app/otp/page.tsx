"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/vexsul/auth-shell";
import { api, ApiError } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";
import { authStore } from "@/lib/platform/auth";

const DEMO_CODE = ["4", "1", "2", "8", "0", "6"];

export default function OtpPage() {
  const router = useRouter();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const session = authStore.getSession() ?? (typeof window !== "undefined" ? authStore.hydrate() : null);
  const email = session?.user?.email || "i.solberg@primelift.ng";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const code = refs.current.map((r) => r?.value || "").join("");
    if (code.length !== 6) {
      setError("Please enter all 6 digits of the verification code.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await api.post<{ data: { verified: boolean; message: string } }>(
        endpoints.auth.otp,
        {
          email,
          code,
        },
        { anonymous: true },
      );

      if (res?.data?.verified) {
        toast.success("Two-factor authentication verified");
        router.push("/app");
      } else {
        throw new Error(res?.data?.message || "Verification failed");
      }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Invalid or expired OTP code";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Two-factor verification"
      subtitle="Enter the 6-digit code we sent to your registered authenticator."
      footer={
        <>
          Trouble receiving codes?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Contact IT admin
          </Link>
        </>
      }
    >
      <form className="space-y-6" onSubmit={onSubmit}>
        {error && (
          <div className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-[12px] text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <div>
          <div className="mb-3 flex items-center gap-2 rounded-md border border-border bg-[color:var(--surface)] px-3 py-2 text-[12px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            Encrypted challenge · <span className="text-mono text-foreground">{email}</span>
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                inputMode="numeric"
                maxLength={1}
                defaultValue={DEMO_CODE[i]}
                onChange={(e) => {
                  if (e.target.value && i < 5) refs.current[i + 1]?.focus();
                }}
                className="text-mono h-12 flex-1 rounded-md border border-border bg-background text-center text-lg font-semibold text-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Code expires in <span className="text-mono text-foreground">04:52</span>
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {submitting ? "Verifying…" : "Verify & continue"} <ArrowRight className="h-3.5 w-3.5" />
        </button>

        <button type="button" className="w-full text-[12px] text-muted-foreground hover:text-foreground">
          Resend code
        </button>
      </form>
    </AuthShell>
  );
}
