# `packages/shared` — Genuinely Shared Types

Lightweight, type-only package. **No business logic** — per the
restructuring brief's explicit instruction. Contains the cross-cutting
domain types that both `apps/web` and the future `apps/api` will need
to agree on: `EquipmentStatus`, `EquipmentHealth`, `DeviceStatus`,
`CommunicationProtocol`, `TelemetryReading`, `SensorReading`,
`SensorKind`, `UserRole`, `UserStatus`, `CompanyStatus`,
`NotificationChannel`, `NotificationStatus`, `AlertPriority`,
`AlertStatus`, `NotificationType`.

## ⚠️ Not yet consumed by `apps/web`

`apps/web` currently defines its own local, simpler versions of several
of these types directly in `src/lib/mock-data.ts` and
`src/lib/platform/rbac.ts` (e.g. a 4-value `EquipmentStatus` there vs.
the 5-value database-aligned one here). **This package was created as
scaffolding during the Phase 3.5 monorepo restructuring and is not
wired into `apps/web`'s imports** — doing so is deliberately deferred
rather than done as a drive-by change during a restructuring pass, per
the restructuring brief's instruction not to "unnecessarily change...
components... interactions" in the frontend. Every discrepancy between
this package's types and `apps/web`'s current local types is
individually documented in
[`../../docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md).

**Recommended future step:** once the
[backend framework decision](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md)
is made and `apps/api` starts taking shape, reconcile `apps/web`'s
local mock types against this package's types in one deliberate,
reviewed change — not silently.

## Source of truth for each type

Every type here cites the architecture document/table it was derived
from in its own file header comment — read that before assuming this
package is itself authoritative. The real source of truth is
[`docs/architecture/DATABASE_ARCHITECTURE_V3.md`](../../docs/architecture/DATABASE_ARCHITECTURE_V3.md)
and [`docs/architecture/SOFTWARE_ARCHITECTURE_V3.md`](../../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md).

## Rules

- Type-only (plus trivial constant unions). No functions with business
  logic, no API calls, no React components.
- Every new type added here should be genuinely needed by *more than
  one* app — a type only `apps/web` needs belongs in
  `apps/web/src/lib/*`, not here.
