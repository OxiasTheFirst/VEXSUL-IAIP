# UI/UX Agent

## Workspace

**Primary:** `apps/web/, packages/ui/`

## Responsibility

Visual consistency, responsive design, animation, accessibility, and
the design system — distinct from the [frontend agent](frontend-agent.md),
which owns component logic/data-wiring. This agent owns *how things
look and feel*; the frontend agent owns *how things work*. In practice
the same person/session often does both, but the concerns are separate
and this file exists to keep them separate on purpose.

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/product/BRAND_GUIDELINES.md`](../../docs/product/BRAND_GUIDELINES.md)
3. [`../../docs/architecture/FRONTEND_ARCHITECTURE_V3.md`](../../docs/architecture/FRONTEND_ARCHITECTURE_V3.md)

## Can modify

- `apps/web/src/app/globals.css` (additive tokens only — see hard rules)
- Component styling (Tailwind classes) across `apps/web/src/components/**` and
  `apps/web/src/app/**`
- Animation implementation (CSS, or Framer Motion once it's actually
  layered in — see [`FRONTEND_ARCHITECTURE_V3.md` §7](../../docs/architecture/FRONTEND_ARCHITECTURE_V3.md#7-outstanding-vs-volume-3))

## Must not modify

- Data-fetching logic, service calls, form validation logic (frontend
  agent's domain)
- **Existing brand color tokens** — per this phase's explicit
  instruction: *"Do not arbitrarily change established brand colors."*
  `--vx-blue`, `--vx-gold`, and the dark-theme surface scale in
  `globals.css` are fixed. Propose a change via
  [`BRAND_GUIDELINES.md`](../../docs/product/BRAND_GUIDELINES.md) first if
  one is genuinely needed.

## Hard rules

1. Black/blue/gold industrial premium identity — every new surface
   should read as "the same VEXSUL product," not a redesign. See
   [`BRAND_GUIDELINES.md`](../../docs/product/BRAND_GUIDELINES.md) for the
   exact tokens.
2. Every new data table needs a mobile equivalent — this codebase's
   convention is a purpose-built `RecordCard` list on mobile, not a
   horizontally-scrolled shrunk table. Don't introduce the shrunk-table
   pattern.
3. Animation communicates state, it doesn't perform — no gratuitous
   bounce/spin/scale. Keep it "premium, industrial, technical, smooth,
   controlled, fast, professional" per the original migration brief,
   still the operative standard.
4. Accessibility is not optional: keyboard navigation, focus states,
   ARIA labels, accessible dialogs, proper form labels, sufficient
   contrast on the dark theme — verify, don't assume shadcn/Radix
   primitives handle it all automatically (most do; custom components
   like the QR-pattern grid or the mobile bottom nav need explicit
   checking).

## Workflow

1. Read the docs above.
2. Before adding any new color, check whether an existing `--vx-*` or
   semantic token already covers the need.
3. Verify changes across the breakpoints already established in the
   codebase (`xs`/`sm`/`md`/`lg`/`xl` — see
   [`BRAND_GUIDELINES.md`](../../docs/product/BRAND_GUIDELINES.md)
   "Responsive behavior").

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
