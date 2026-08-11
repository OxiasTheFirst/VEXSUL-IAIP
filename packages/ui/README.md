# `packages/ui` — Shared UI Primitives (empty scaffold)

Reserved for UI components that are genuinely shared **between
multiple apps**. **Intentionally empty right now** — there is currently
only one app with a UI (`apps/web`), so nothing qualifies as "shared"
yet by definition.

## What stays in `apps/web`, not here

All 46 shadcn/ui primitives (`apps/web/src/components/ui/`) and every
VEXSUL domain component (`apps/web/src/components/vexsul/`) — dashboard
cards, the sidebar, the report builder, status chips, etc. — stay
exactly where they are. Per the restructuring brief: *"Do NOT blindly
move the entire frontend component library here… VEXSUL-specific
dashboard components should remain inside apps/web/."*

## When this package gets real content

If/when a second UI surface appears (e.g. a separate admin app, or a
white-label variant) and it needs some of the same primitives
`apps/web` already has, extract *only those specific components* here
at that point — not preemptively.
