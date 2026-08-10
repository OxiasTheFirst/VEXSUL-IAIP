"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/vexsul/auth-shell";

const DEMO_CODE = ["4", "1", "2", "8", "0", "6"];

export default function OtpPage() {
  const router = useRouter();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 300));
    router.push("/company-select");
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
        <div>
          <div className="mb-3 flex items-center gap-2 rounded-md border border-border bg-[color:var(--surface)] px-3 py-2 text-[12px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            Encrypted challenge · <span className="text-mono text-foreground">i.solberg@primelift.ng</span>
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
