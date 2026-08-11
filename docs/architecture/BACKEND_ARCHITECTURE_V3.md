# VEXSUL — Backend Architecture (V3)

Status: **UNRESOLVED CONFLICT — read this before writing any backend
code.** No backend exists yet (by design — this repository was
frontend-only through Phase 2, and Phase 3.5 added only an empty
architectural boundary, not implementation — see §0). This document
exists to prepare for Phase 4, and it documents **two mutually
exclusive candidate stacks** rather than picking one, per the "do not
silently replace previously established architecture" rule this
documentation phase was given.

## 0. Monorepo location (added Phase 3.5)

The future backend will live at **`apps/api/`** — currently an empty
boundary (`package.json` with a placeholder script + a `README.md`
restating this document's core warning). It will own database access
via `packages/database/` and share request/response contracts with
`apps/web` via `packages/api-contracts/`. See
[`SOFTWARE_ARCHITECTURE_V3.md` §1a](SOFTWARE_ARCHITECTURE_V3.md#1a-repository-structure-monorepo-added-phase-35).
Boundary rule: `apps/api` must never contain UI components, and
`apps/web`/`apps/simulation` must never access the database directly —
only `apps/api` does.

## 1. The conflict, in full

Two sources disagree on the fundamental backend framework, language,
ORM, cache, and job queue:

### Candidate A — Volumes 1, 4, 6 (uploaded architecture documents)

From `VEXSUL_Architecture_V3_Volume_4_Backend_Architecture_API.docx`
("Technology Stack"):

> FastAPI, Python, PostgreSQL, SQLAlchemy, Alembic, Redis (future), MQTT
> Broker, WebSocket, Docker.

Reinforced by Volume 1 §7 (*"Framework: FastAPI"*) and Volume 6 (*"Backend:
Docker + FastAPI"*, deployed alongside PostgreSQL, S3-compatible object
storage, an unnamed MQTT broker, and Redis explicitly marked **future**).

**Candidate A backend services** (Volume 4): Authentication, Company,
User, Asset, Equipment Passport, Device, Telemetry, Maintenance, Work
Order, Inspection, Analytics, Notification, Simulation, Reporting,
Document, Audit — each exposing REST endpoints under `/api/v1`.

**Candidate A folder structure** (Volume 4):
```
app/
  api/
  core/
  models/
  schemas/
  services/
  repositories/
  mqtt/
  websocket/
  simulation/
  reports/
  utils/
  tests/
```

### Candidate B — this documentation task's own brief + earlier session instructions

The Phase 3 prompt that requested this document states as given fact:

> BACKEND: NestJS · DATABASE: PostgreSQL · ORM: Prisma · CACHE: Redis ·
> BACKGROUND JOBS: BullMQ · REAL-TIME: WebSockets · IOT COMMUNICATION:
> MQTT · MQTT BROKER: EMQX

This matches instructions given earlier in this same project session
(before the Volume documents were supplied), which already produced a
`README.md` describing `Next.js → NestJS → Prisma → PostgreSQL →
Redis/BullMQ → EMQX → IoT devices`, and a suggested **Candidate B module
list**: `auth, users, companies, roles, permissions, sites, equipment,
devices, telemetry, maintenance, work-orders, inspections, reports,
analytics, notifications, documents, simulation, iot, audit`.

### Side-by-side

| | Candidate A (Volumes 1/4/6) | Candidate B (Phase 3 brief) |
|---|---|---|
| Framework | FastAPI | NestJS |
| Language | Python | TypeScript |
| DB access | SQLAlchemy + Alembic (raw migrations) | Prisma (schema + generated client) |
| Cache | Redis — **future**, not current scope | Redis — current scope |
| Background jobs | *not mentioned* | BullMQ |
| MQTT broker | generic "MQTT Broker" | EMQX, named specifically |
| Real-time | WebSocket | WebSockets |
| API docs | OpenAPI (FastAPI generates this natively) | Swagger/OpenAPI (added manually in Nest) |
| Containerization | Docker | Docker |

Functionally the two stacks converge almost everywhere except the
framework/language/ORM/job-queue choices — the **module boundaries**,
**REST resource shape**, **MQTT topic design**, and **database schema**
are compatible with either, which is why
[`API_SPECIFICATION_V3.md`](API_SPECIFICATION_V3.md) and
[`DATABASE_ARCHITECTURE_V3.md`](DATABASE_ARCHITECTURE_V3.md) can be
written framework-agnostically and don't themselves need to wait on
this decision.

## 2. Why this matters for the existing frontend code

`apps/web/src/lib/platform/endpoints.ts` (written during Phase 2, against Volume
4, before this conflict was noticed) contains the comment: *"the shapes
below are the integration contract for the FastAPI team."*
`apps/web/src/lib/platform/config.ts` similarly documents the REST base as
*"FastAPI service, versioned per Volume 4."* If Candidate B (NestJS) is
chosen, these comments should be updated for accuracy — they don't
affect runtime behavior (both stacks would honor the same `/api/v1/...`
paths), but they currently assert a specific framework as fact where
Candidate A was the only architecture on record at the time they were
written.

## 3. Recommendation — requires human decision

**This document does not choose.** Recommended next step: the VEXSUL
team (or whoever owns the Volume 1/4/6 documents) confirms in writing
which candidate is authoritative, and:
- If **Candidate A (FastAPI)** is confirmed: update this task's own
  brief/README assumptions, and treat Volumes 1/4/6 as unchanged.
- If **Candidate B (NestJS)** is confirmed: update Volumes 1, 4, and 6
  to reflect the new decision (they are marked "Draft," so this is a
  legitimate, expected revision), and update
  `apps/web/src/lib/platform/endpoints.ts`/`config.ts` comments to stop
  asserting FastAPI.
- Either way, **do not implement backend code until this is resolved**
  — per this phase's own scope boundary, no backend implementation was
  started regardless.

## 4. What both candidates agree on

Regardless of which framework wins, the following is stable and can be
built against safely once Phase 4 starts:

- **Authentication:** JWT access + refresh tokens, RBAC, hashed
  passwords, optional MFA, session management (Volume 4; matches
  `apps/web/src/lib/platform/auth.ts`'s mock session shape already).
- **API standard:** RESTful, `/api/v1` prefix, JSON, UUID identifiers,
  pagination, filtering, OpenAPI/Swagger documentation. See
  [`API_SPECIFICATION_V3.md`](API_SPECIFICATION_V3.md).
- **Module boundaries** (superset of both candidate lists): auth, users,
  companies, roles, permissions, sites, equipment, equipment-passports,
  devices, device-types, telemetry, maintenance-plans, maintenance-logs,
  work-orders, inspections, inspection-reports, reports, analytics,
  notifications, alerts, documents, attachments, simulation, iot,
  rfid/nfc/qr identity, activity-logs, audit-logs. Cross-checked against
  [`DATABASE_ARCHITECTURE_V3.md`](DATABASE_ARCHITECTURE_V3.md) — every
  module maps to a real table group in the supplied database diagrams.
- **Telemetry pipeline** (Volume 4): `ESP32/Simulator → MQTT →
  Telemetry Service → Validation → PostgreSQL → WebSocket → Frontend
  Dashboard`. See [`IOT_ARCHITECTURE_V3.md`](IOT_ARCHITECTURE_V3.md).
- **Business rules** (Volume 4): role-based authorization on every
  request; audit logging for critical actions; soft delete for business
  entities; immutable maintenance history.
- **Security** (Volume 4/6): HTTPS, CORS, rate limiting, input
  validation, secure uploads, encryption of sensitive fields, secrets
  management.

## 5. Scope boundary for this phase

Per explicit instruction, **no backend implementation happens in this
phase**: no NestJS modules, no FastAPI routers, no Prisma schema, no
SQLAlchemy models, no PostgreSQL migrations, no EMQX/MQTT client, no
Redis infrastructure, no production APIs. This document — and
[`API_SPECIFICATION_V3.md`](API_SPECIFICATION_V3.md) — are the
blueprint Phase 4 will implement against, once §3's decision is made.

## See also

- [`SOFTWARE_ARCHITECTURE_V3.md` §8](SOFTWARE_ARCHITECTURE_V3.md#8-open-conflict-backend-framework) — the same conflict, summarized
- [`API_SPECIFICATION_V3.md`](API_SPECIFICATION_V3.md)
- [`DATABASE_ARCHITECTURE_V3.md`](DATABASE_ARCHITECTURE_V3.md)
- [`IOT_ARCHITECTURE_V3.md`](IOT_ARCHITECTURE_V3.md)
