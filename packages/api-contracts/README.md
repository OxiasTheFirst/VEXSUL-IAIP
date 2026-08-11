# `packages/api-contracts` — Draft Frontend/Backend Contracts

Exists to keep `apps/web` and the future `apps/api` from drifting into
incompatible request/response shapes, per the restructuring brief's
instruction. Currently contains **draft** contracts for Equipment and
Work Orders, mirroring
[`docs/architecture/API_SPECIFICATION_V3.md`](../../docs/architecture/API_SPECIFICATION_V3.md).

## ⚠️ Not yet consumed by `apps/web` or `apps/api`

`apps/web/src/lib/services/*` currently defines its own local types
(`Equipment`, `WorkOrder`, etc., inferred from `mock-data.ts`'s object
shapes) and does not import from this package. `apps/api` doesn't exist
yet. This package is scaffolding for Phase 4, seeded now so the shape
exists, not a currently-active contract either app is bound by.

## Depends on

`@vexsul/shared` (workspace package) for cross-cutting enums like
`EquipmentStatus`/`EquipmentHealth`.

## When Phase 4 starts

The recommended order is: `apps/api` implements against
`API_SPECIFICATION_V3.md` and this package's DTOs, then
`apps/web/src/lib/services/*` is updated, one service at a time, to
import types from here instead of defining its own, and finally the
local mock-data-inferred types are removed. Not done automatically here
to avoid a drive-by breaking change during a pure restructuring pass.
