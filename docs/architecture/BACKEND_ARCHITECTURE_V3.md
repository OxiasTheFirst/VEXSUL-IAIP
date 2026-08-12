# VEXSUL — Backend Architecture (V3)

Status: **RESOLVED.** The backend framework conflict documented in this
file through Phase 3.5 has been resolved by an explicit human decision:
**NestJS is the authoritative VEXSUL backend framework.** This
supersedes the "Candidate A vs. Candidate B" framing this document used
previously — see §1 for the record of that decision and §7 for what the
superseded FastAPI candidate looked like, preserved for traceability
rather than deleted.

No backend exists yet (by design — this repository was frontend-only
through Phase 2, and Phase 3.5 added only an empty architectural
boundary at `apps/api/`). This document is the blueprint Phase 4 will
implement against. **Phase 4 implementation has still not started** —
resolving this conflict does not itself constitute backend
implementation.

## 0. Monorepo location

The backend lives at **`apps/api/`** — currently an empty boundary
(`package.json` with a placeholder script + a `README.md`). It will own
database access via `packages/database/` and share request/response
contracts with `apps/web` via `packages/api-contracts/`. See
[`SOFTWARE_ARCHITECTURE_V3.md` §1a](SOFTWARE_ARCHITECTURE_V3.md#1a-repository-structure-monorepo-added-phase-35).
Boundary rule: `apps/api` must never contain UI components, and
`apps/web`/`apps/simulation` must never access the database directly —
only `apps/api` does.

## 1. The decision

**Decision date:** this session, following an explicit human
instruction stating *"For the VEXSUL architecture going forward,
Candidate B is the intended authoritative backend direction."*

**Decided by:** the project owner (VEXSUL team), via direct instruction
to this AI session — not inferred, not silently chosen by an agent.

**What was decided:** the backend stack formerly labeled "Candidate B"
(NestJS/TypeScript/Prisma) is authoritative. The formerly-labeled
"Candidate A" (FastAPI/Python/SQLAlchemy), which came from the uploaded
Architecture V3 Volumes 1, 4, and 6, is **superseded**. Those Volumes
are marked "Draft" in their own status field, so this is a legitimate,
expected revision of draft documents — not an override of a finalized
spec.

## 2. Authoritative backend stack

| Concern | Decision |
|---|---|
| Framework | **NestJS** |
| Language | **TypeScript** |
| Database | **PostgreSQL** |
| ORM | **Prisma** (schema + generated client + migrations) |
| Cache | **Redis** |
| Background jobs | **BullMQ** |
| Real-time | **WebSockets** |
| IoT communication | **MQTT** |
| MQTT broker | **EMQX** |
| Containerization | **Docker** |
| API style | **REST**, prefix **`/api/v1`** |
| API documentation | **OpenAPI/Swagger** |
| Authentication | **JWT** access/refresh tokens |
| Authorization | **RBAC** |
| Password storage | secure hashing (bcrypt/argon2 — exact choice left to implementation) |
| Validation | DTO/schema validation (`class-validator`/`class-transformer`, NestJS-idiomatic) |
| Audit logging | required for critical actions (see `audit_logs` table) |
| Soft deletion | required where appropriate (matches `deleted_at` columns already in the Core Platform schema) |
| Secrets/config | environment-based, never committed (see [`../development/CODING_STANDARDS.md`](../development/CODING_STANDARDS.md)) |

## 3. Module structure (`apps/api/`)

One NestJS application with clear internal module boundaries — **not**
a separate deployable app per business module:

```
apps/api/
  src/
    modules/
      auth/
      users/
      companies/
      roles/
      permissions/
      sites/
      equipment/
      equipment-passports/
      devices/
      device-types/
      telemetry/
      maintenance/
      work-orders/
      inspections/
      reports/
      analytics/
      notifications/
      alerts/
      documents/
      simulation/
      iot/
      audit/
    common/
    config/
    main.ts
    app.module.ts
```

This module list is the same superset already recorded in §5 below
(originally cross-checked against every table group in
[`DATABASE_ARCHITECTURE_V3.md`](DATABASE_ARCHITECTURE_V3.md)) — nothing
was invented for this decision, it was already framework-agnostic. The
exact internal structure of each module (`*.controller.ts`,
`*.service.ts`, `*.module.ts`, `dto/`, etc.) may follow whatever NestJS
convention the implementing team prefers, as long as module boundaries
stay clear and match this list.

## 4. Database ownership

Per [`DATABASE_ARCHITECTURE_V3.md`](DATABASE_ARCHITECTURE_V3.md) and
the Master Database Relationship spec: `packages/database/` owns the
Prisma schema, migrations, generated client, and database utilities.
`apps/api` is the only consumer with database access — `apps/web` and
`apps/simulation` must never connect to PostgreSQL directly. This rule
predates and is unaffected by this decision; seeing it stated again
here is confirmation, not a new rule.

## 5. What was already framework-agnostic (unaffected by this decision)

These were already documented without depending on which framework
won, and remain unchanged:

- **Authentication:** JWT access + refresh tokens, RBAC, hashed
  passwords, optional MFA, session management (matches
  `apps/web/src/lib/platform/auth.ts`'s mock session shape already).
- **API standard:** RESTful, `/api/v1` prefix, JSON, UUID identifiers,
  pagination, filtering, OpenAPI/Swagger documentation. See
  [`API_SPECIFICATION_V3.md`](API_SPECIFICATION_V3.md).
- **Module boundaries:** auth, users, companies, roles, permissions,
  sites, equipment, equipment-passports, devices, device-types,
  telemetry, maintenance-plans, maintenance-logs, work-orders,
  inspections, inspection-reports, reports, analytics, notifications,
  alerts, documents, attachments, simulation, iot, rfid/nfc/qr
  identity, activity-logs, audit-logs.
- **Telemetry pipeline:** `ESP32/Simulator → MQTT → EMQX → NestJS
  IoT/Telemetry module → Validation → Prisma → PostgreSQL → WebSocket →
  Next.js dashboard`. See [`IOT_ARCHITECTURE_V3.md`](IOT_ARCHITECTURE_V3.md).
- **Business rules:** role-based authorization on every request; audit
  logging for critical actions; soft delete for business entities;
  immutable maintenance history.
- **Security:** HTTPS, CORS, rate limiting, input validation, secure
  uploads, encryption of sensitive fields, secrets management.

## 6. Redis and BullMQ usage

Redis is part of the confirmed backend infrastructure (not "future," as
the superseded FastAPI candidate had it). BullMQ should be used for
genuinely asynchronous/background work — examples: report generation,
notification delivery, telemetry-processing jobs where volume warrants
it, maintenance reminders, document processing, scheduled tasks. Use
plain synchronous NestJS service logic everywhere else — **do not
introduce a queue for operations that don't need one.** This mirrors
the same "don't over-engineer" principle applied throughout this
project's documentation and monorepo scaffolding.

## 7. Superseded: the FastAPI candidate (preserved for traceability)

Not deleted, because "do not delete useful architectural information
merely because it came from the FastAPI candidate" — the
framework-agnostic parts of what Volumes 1/4/6 described (module list,
telemetry flow concept, security requirements) are already folded into
§5 above. What's specifically superseded is:

- **Framework/language/ORM:** FastAPI + Python + SQLAlchemy + Alembic
  → replaced by NestJS + TypeScript + Prisma.
- **Folder structure:** Volume 4's Python-idiomatic
  `app/{api,core,models,schemas,services,repositories,mqtt,websocket,simulation,reports,utils,tests}/`
  → replaced by §3's NestJS-idiomatic `apps/api/src/modules/*` above.
- **Redis scope:** Volume 4/6 marked Redis "(future)" → now confirmed
  current scope per §2.
- **MQTT broker naming:** Volumes 1/4/6 said generic "MQTT Broker" →
  now confirmed as EMQX specifically per §2 (not itself a contradiction
  — EMQX is a valid, common choice — just now made explicit).

Original source citations, kept for anyone auditing this decision
later: Volume 1 §7 *"Framework: FastAPI"*; Volume 4 "Technology Stack"
*"FastAPI, Python, PostgreSQL, SQLAlchemy, Alembic, Redis (future), MQTT
Broker, WebSocket, Docker"*; Volume 6 "Target Infrastructure" *"Backend:
Docker + FastAPI."*

**Recommended follow-up (not done automatically here):** if whoever
maintains the original Architecture V3 Volume `.docx` files wants them
to stay in sync with this decision, Volumes 1, 4, and 6 should be
updated to reflect NestJS/Prisma — they're marked "Draft," so this is
expected. This repository's `docs/` tree is now internally consistent
regardless of whether that happens.

## 8. Code comments updated to match

`apps/web/src/lib/platform/endpoints.ts` and `config.ts` previously
described the REST contract as being "for the FastAPI team" / "FastAPI
service, versioned per Volume 4." Both were updated in this same change
to reference NestJS instead — see
[`FRONTEND_ARCHITECTURE_V3.md`](FRONTEND_ARCHITECTURE_V3.md) for
confirmation this was a comment-only change with no behavioral impact
(both frameworks would honor the same `/api/v1/...` paths).

## 9. Scope boundary — still applies

Resolving this conflict is a documentation/architecture decision, not
an implementation. Per explicit instruction, **no backend implementation
happens in this change**: no NestJS modules, no Prisma schema, no
database migrations, no EMQX/MQTT client, no Redis infrastructure, no
production APIs, no BullMQ workers, no authentication implementation —
unless any of those already existed and only needed documentation
alignment (none did). This document and
[`API_SPECIFICATION_V3.md`](API_SPECIFICATION_V3.md) are the blueprint
Phase 4 will implement against.

## See also

- [`SOFTWARE_ARCHITECTURE_V3.md` §8](SOFTWARE_ARCHITECTURE_V3.md#8-backend-framework-decision-nestjs) — the same decision, summarized
- [`API_SPECIFICATION_V3.md`](API_SPECIFICATION_V3.md)
- [`DATABASE_ARCHITECTURE_V3.md`](DATABASE_ARCHITECTURE_V3.md)
- [`IOT_ARCHITECTURE_V3.md`](IOT_ARCHITECTURE_V3.md)
- [`../../CHANGELOG.md`](../../CHANGELOG.md) — the session record of this decision
