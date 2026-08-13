# VEXSUL — Brand Guidelines

Status: documents the **established visual identity already shipped**
in `apps/web/src/app/globals.css`. This document does not introduce new colors
or change existing ones — it records what's there, per this phase's
explicit instruction not to arbitrarily change established brand
colors.

## Design language

**Black → power, machinery, industrial authority.**
**Blue → technology, intelligence, data.**
**Gold → premium quality, trust, enterprise value.**

The product should read as: premium, industrial, African/Nigerian-
oriented, technological, enterprise, modern, confident, minimal,
professional.

## Colors (exact tokens, `apps/web/src/app/globals.css` `:root`)

### Brand scale (`--vx-*`)

| Token | Value | Use |
|---|---|---|
| `--vx-bg-primary` | `#090b10` | Page background — near-black |
| `--vx-bg-surface` | `#111827` | Section/panel background |
| `--vx-bg-card` | `#161f2d` | Card background |
| `--vx-bg-nav` | `#0d131c` | Sidebar/nav background |
| `--vx-bg-hover` | `#1c2637` | Hover state |
| `--vx-text-primary` | `#f8fafc` | Primary text (near-white) |
| `--vx-text-secondary` | `#94a3b8` | Secondary text |
| `--vx-text-muted` | `#64748b` | Muted/disabled text |
| `--vx-blue` | `#2563eb` | **Primary brand color** |
| `--vx-blue-hover` | `#3b82f6` | Primary hover/focus ring |
| `--vx-gold` | `#c8a24a` | **Accent — premium/enterprise moments** |
| `--vx-success` | `#22c55e` | Operational/healthy status |
| `--vx-warning` | `#f59e0b` | At-risk/maintenance-due status |
| `--vx-danger` | `#ef4444` | Critical/offline status |

### Semantic tokens (shadcn/Tailwind mapping)

`--background`, `--foreground`, `--surface`, `--surface-2`, `--card`,
`--popover`, `--primary`, `--secondary`, `--muted`, `--accent`,
`--destructive`, `--success`, `--warning`, `--border`, `--input`,
`--ring` — all derive from the `--vx-*` scale above (see `globals.css`
`:root` block for the exact mapping). This indirection means a future
light-theme or white-label palette only requires changing the `--vx-*`
scale, not every component.

**The theme is dark by default and dark-only today** — there is a
`@custom-variant dark` hook in the CSS (so a future light-mode token
block is structurally supported), but no light-mode token block has
been authored yet, and no page in this app renders in light mode.

## Typography

| Token | Stack |
|---|---|
| `--font-sans` | `"Inter", ui-sans-serif, system-ui, sans-serif` — body text, UI labels |
| `--font-display` | `"IBM Plex Sans", "Inter", ui-sans-serif, system-ui, sans-serif` — headings |

Both load via `<link>` tags in `apps/web/src/app/layout.tsx` (Google Fonts CDN),
not `next/font` — see
[`FRONTEND_ARCHITECTURE_V3.md` §7](../architecture/FRONTEND_ARCHITECTURE_V3.md#7-outstanding-vs-volume-3).
A monospace utility class (`.text-mono`) is used throughout for IDs,
codes, timestamps, and numeric/tabular data (asset numbers, work order
IDs, health percentages) to reinforce the "technical/industrial"
register described above.

## Radii, shadows, spacing

| Token | Value |
|---|---|
| `--vx-radius-card` | `18px` |
| `--vx-radius-button` | `10px` |
| `--radius-sm/md/lg/xl/2xl` | `8/10/14/18/22px` |
| `--vx-shadow-soft` | subtle inset highlight + soft drop shadow — default card elevation |
| `--vx-shadow-glow` | blue-tinted glow — used sparingly for emphasis (e.g. primary CTAs) |
| `--vx-spacing-1…8` | `4/8/12/16/24/32/48/64px` — the spacing scale referenced across components |

## Gradients

Used sparingly and functionally, not decoratively: subtle radial blurs
behind the auth screens' brand panel (`components/vexsul/auth-shell.tsx`
— primary and gold blur circles at low opacity), and gradient fills
under chart area series (Recharts `<linearGradient>` defs on the
dashboard/reports charts) rather than flat fills, to read as more
premium/technical.

## Buttons, cards, tables, charts, icons

- **Buttons:** primary = solid `--vx-blue` with a subtle inset
  highlight (`shadow-[inset_0_1px_0_0_rgb(255_255_255/0.15)]` pattern
  used repeatedly); secondary/outline = `--border` ring on `--surface`.
- **Cards:** `.vx-card` / `.vx-card-hover` utility classes (see
  `globals.css` `@layer base`) — consistent card treatment across every
  page rather than ad hoc per-component styling.
- **Tables:** dense, `text-[12px]`, uppercase `10px` tracked-wide column
  headers on a `--surface` background, row hover = `--surface`; every
  data table has a purpose-built mobile card equivalent
  (`components/vexsul/record-card.tsx`) rather than a horizontally
  scrolled shrunk table.
- **Charts:** Recharts throughout, using the `--chart-1…5` tokens
  (blue, gold, success, warning, danger, in that order) so chart colors
  never drift from the rest of the palette. Shared tooltip styling in
  `components/vexsul/chart-kit.tsx`.
- **Icons:** Lucide, `strokeWidth={1.75}` used consistently on
  larger/decorative icon instances for a slightly lighter, more
  technical line weight than Lucide's default 2.
- **Status color language:** success = operational/healthy, warning =
  at-risk/maintenance-due, danger = critical/offline, primary (blue) =
  informational/in-progress, gold = premium/highlighted (e.g. the
  dashboard's cost KPI card uses the gold accent).

## Animation principles

Preserved from the source prototype and documented in
[`FRONTEND_ARCHITECTURE_V3.md` §7](../architecture/FRONTEND_ARCHITECTURE_V3.md#7-outstanding-vs-volume-3):
subtle fade-in on page load, hover elevation on cards, a custom
`AnimatedNumber` counter (not Framer Motion) for KPI values, a
`Heartbeat` pulse indicator for live/online status. Per this phase's
instruction (repeated from the original migration brief): animation
should communicate state changes, not become a showcase — no excessive
bouncing, spinning, or scaling.

## Logo

The real VEXSUL mark — a double-chevron "V," solid fill, transparent
background — is implemented as of this session, replacing the earlier
placeholder (a hand-drawn abstract chevron SVG used as a stand-in
during Phases 1–3). Source asset supplied by the project owner; used
as-is with no recoloring, stretching, or redesign, per instruction.

- **Master asset:** `apps/web/public/vexsul-mark.png` — tight-cropped,
  transparent PNG, non-square (wide chevron shape). Used by
  `components/vexsul/logo.tsx` (`VexsulLogo`) at full aspect ratio in
  the sidebar, top nav, and auth screens.
- **App icons:** `apps/web/src/app/icon.png` (192×192),
  `apple-icon.png` (180×180), and `favicon.ico` (16/32/48 multi-res) —
  all generated from the same master asset, padded into a transparent
  square canvas (never stretched) so the mark isn't distorted at
  square aspect ratios. Placed using Next.js App Router's file-based
  icon convention (auto-detected, no manual `metadata.icons` needed —
  the earlier manual `icons: { icon: "/favicon.ico" }` entry was
  removed from `layout.tsx` in favor of this).
- **Collapsed sidebar rail:** the previous single-letter "V" text
  placeholder (`app-sidebar.tsx`) now renders the same mark at small
  size instead.

**Logo color note:** the supplied mark's blue (`#0063FE`, sampled from
the source asset) is close to but not identical to this guide's
documented `--vx-blue` (`#2563eb`). This is common — a dedicated
"logomark blue" distinct from the UI accent blue — and is **not**
being reconciled by recoloring either one; the logo is used exactly as
supplied, and UI accent colors are unchanged. Noted here for anyone
who later designs print/merchandise assets and wonders why the two
blues don't hex-match.

**Known follow-up (not fixed this session):** `layout.tsx`'s Open
Graph/Twitter card image (`OG_IMAGE`) still points to a stale preview
screenshot URL from the original Lovable-hosted prototype, unrelated to
this VEXSUL logo. Flagged, not fixed — replacing it properly needs a
real marketing screenshot or OG banner, not just the logomark stretched
to fit, which would look poor. Left as digital branding debt for a
follow-up session with the right asset.

## Responsive behavior

Mobile-first breakpoints: `xs` (26rem/416px, a custom breakpoint added
during migration beyond Tailwind's defaults) · `sm` · `md` · `lg` ·
`xl`. Desktop gets a persistent or collapsible sidebar; tablet gets an
icon-rail collapsed sidebar; mobile gets a top app bar, bottom
navigation (Home/Assets/Maintenance/Analytics/More), a slide-out drawer,
and a floating action button — matching Volume 3's responsive
architecture section exactly.

## See also

- [`../architecture/FRONTEND_ARCHITECTURE_V3.md`](../architecture/FRONTEND_ARCHITECTURE_V3.md)
- `apps/web/src/app/globals.css` — the authoritative token source; this document summarizes it, does not replace it
