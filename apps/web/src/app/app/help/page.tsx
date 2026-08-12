import { PageHeader } from "@/components/vexsul/page-header";
import { BookOpen, LifeBuoy, MessageSquare, PlayCircle, Search } from "lucide-react";

export const metadata = { title: "Help & Support — VEXSUL Console" };

const topics = [
  { icon: BookOpen, title: "Getting started", body: "Deployment checklist, onboarding first branch, importing assets." },
  { icon: PlayCircle, title: "Video walkthroughs", body: "12 short videos covering assets, work orders and analytics." },
  { icon: LifeBuoy, title: "Support tickets", body: "Open a P1 with our 24/7 EU / APAC on-call engineering team." },
  { icon: MessageSquare, title: "Solutions team", body: "Dedicated named contacts for enterprise plan customers." },
];

export default function Help() {
  return (
    <div>
      <PageHeader eyebrow="Help Center" title="How can we help?" description="Documentation, video walkthroughs and direct access to the VEXSUL solutions team." />

      <div className="space-y-6 p-4 lg:p-6">
        <div className="vx-card p-5">
          <div className="relative mx-auto max-w-2xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input placeholder="Search documentation, error codes, integrations…" className="h-11 w-full rounded-md border border-border bg-background pl-9 pr-3 text-[13px] focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/25" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {topics.map((t) => (
            <div key={t.title} className="vx-card vx-card-hover bg-card p-4 ring-1 sm:p-5 ring-inset ring-border transition-colors hover:ring-primary/40">
              <div className="mb-3 grid h-8 w-8 place-items-center rounded-md bg-primary/12 text-primary ring-1 ring-inset ring-primary/25">
                <t.icon className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <h3 className="text-[14px] font-semibold">{t.title}</h3>
              <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{t.body}</p>
              <button className="mt-3 text-[12px] font-semibold text-primary hover:underline">Open →</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
