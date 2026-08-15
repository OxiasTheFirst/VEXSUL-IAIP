# VEXSUL — Backend Architecture (V3)

Status: **RESOLVED.** The backend framework and infrastructure direction documented in this file has been explicitly resolved for Phase 4 implementation.

**Authoritative backend framework: NestJS.**
**Authoritative backend language: TypeScript.**
**Authoritative IoT platform: AWS IoT Core.**

This document is the backend implementation blueprint for Phase 4. It defines the backend application architecture, database ownership, API boundaries, authentication/authorization, background processing, real-time communication, and integration with the AWS IoT platform.

No production backend implementation is assumed to exist unless explicitly stated elsewhere in the repository.

---

## 0. Monorepo location

The backend lives at:

```text
apps/api/
```

The backend is a single NestJS application with clear internal module boundaries.

It owns the application's server-side business logic and is the only application allowed to access the PostgreSQL database.

The repository boundaries are:

```text
apps/web          → Next.js frontend
apps/api          → NestJS backend
apps/simulation   → simulation services
packages/database → Prisma schema, migrations and generated database client
packages/api-contracts → shared API contracts/types
packages/shared  → shared application types/utilities
packages/config  → shared configuration
packages/ui      → shared UI components
infrastructure/  → deployment and infrastructure configuration
```

Boundary rules:

* `apps/api` must never contain UI components.
* `apps/web` must never access PostgreSQL directly.
* `apps/simulation` must never access PostgreSQL directly unless explicitly designed as a backend-side simulation service in a future phase.
* Database access is centralized through the backend/database architecture.
* IoT devices communicate through **AWS IoT Core**, not directly with PostgreSQL or the frontend.
* AWS infrastructure must not be tightly coupled into frontend components.

See `SOFTWARE_ARCHITECTURE_V3.md` for the complete repository architecture.

---

# 1. Authoritative backend decision

## 1.1 Framework

The authoritative backend framework is:

**NestJS + TypeScript**

NestJS was selected as the implementation framework for Phase 4.

The previously documented FastAPI/Python architecture is considered **superseded historical architecture** and must not be reintroduced unless the project owner explicitly changes the architecture again.

The decision is based on the current VEXSUL architecture and the project's existing TypeScript/Next.js monorepo direction.

---

## 1.2 Authoritative infrastructure direction

The backend architecture is designed to run within an AWS-based production environment.

The authoritative IoT platform is:

**AWS IoT Core**

AWS IoT Core provides the managed MQTT communication layer for VEXSUL devices and simulations.

This replaces the previously documented EMQX broker decision.

EMQX must therefore **not** be introduced into the Phase 4 implementation unless the project owner explicitly changes the architecture.

The broader AWS infrastructure architecture — including compute, networking, storage, database hosting, monitoring, secrets, and deployment — is documented separately in `CLOUD.md` and related infrastructure documentation.

---

# 2. Authoritative backend stack

| Concern                             | Decision                                               |
| ----------------------------------- | ------------------------------------------------------ |
| Backend framework                   | **NestJS**                                             |
| Language                            | **TypeScript**                                         |
| Database                            | **PostgreSQL**                                         |
| ORM                                 | **Prisma**                                             |
| Cache                               | **Redis**                                              |
| Background jobs                     | **BullMQ**                                             |
| Real-time application communication | **WebSockets**                                         |
| IoT communication protocol          | **MQTT**                                               |
| Managed IoT platform / MQTT broker  | **AWS IoT Core**                                       |
| Containerization                    | **Docker**                                             |
| API style                           | **REST**                                               |
| API prefix                          | **`/api/v1`**                                          |
| API documentation                   | **OpenAPI / Swagger**                                  |
| Authentication                      | **JWT access + refresh tokens**                        |
| Authorization                       | **RBAC**                                               |
| Password storage                    | Secure password hashing                                |
| Request validation                  | NestJS DTO/schema validation                           |
| Audit logging                       | Required for critical actions                          |
| Soft deletion                       | Required where appropriate                             |
| Configuration                       | Environment-based configuration                        |
| Secrets                             | Never committed to source control                      |
| Cloud platform                      | **AWS**                                                |
| Database access                     | Backend-controlled through Prisma                      |
| IoT device identity                 | AWS IoT Core device identity/certificates and policies |

The exact AWS service mapping for compute, PostgreSQL hosting, Redis hosting, object storage, secrets, networking, logging, and deployment belongs in `CLOUD.md`.

---

# 3. Backend application architecture

VEXSUL uses a modular NestJS architecture.

The backend is **one deployable application initially**, rather than creating a separate microservice for every business domain.

This avoids unnecessary operational complexity during the early stages while preserving clear domain boundaries.

```text
apps/api/
└── src/
    ├── modules/
    │   ├── auth/
    │   ├── users/
    │   ├── companies/
    │   ├── roles/
    │   ├── permissions/
    │   ├── sites/
    │   ├── equipment/
    │   ├── equipment-passports/
    │   ├── devices/
    │   ├── device-types/
    │   ├── telemetry/
    │   ├── maintenance/
    │   ├── work-orders/
    │   ├── inspections/
    │   ├── reports/
    │   ├── analytics/
    │   ├── notifications/
    │   ├── alerts/
    │   ├── documents/
    │   ├── simulation/
    │   ├── iot/
    │   └── audit/
    │
    ├── common/
    ├── config/
    ├── main.ts
    └── app.module.ts
```

The exact internal structure of each module may follow normal NestJS conventions, for example:

```text
module/
├── module.module.ts
├── module.controller.ts
├── module.service.ts
├── dto/
├── entities/
├── guards/
├── interfaces/
└── tests/
```

The implementation team must preserve clear module boundaries.

---

# 4. Core backend modules

The initial backend module boundaries are:

### Authentication

Responsible for:

* login
* logout
* access tokens
* refresh tokens
* session management
* password management
* MFA support where implemented
* authentication events

### Users

Responsible for:

* user profiles
* user lifecycle
* user-company relationships
* user status

### Companies

Responsible for:

* company accounts
* company configuration
* company-level isolation

### Roles and permissions

Responsible for:

* roles
* permissions
* role assignment
* authorization policies

### Sites

Responsible for:

* industrial sites
* warehouses
* facilities
* site-level configuration

### Equipment

Responsible for:

* industrial equipment
* equipment categories
* equipment status
* equipment relationships

### Equipment passports

Responsible for:

* equipment identity
* equipment history
* specifications
* ownership/assignment information
* lifecycle information

### Devices

Responsible for:

* IoT devices
* device registration
* device identity
* device status
* device-to-equipment relationships
* device configuration

### Device types

Responsible for:

* supported device models
* sensor capabilities
* device classifications

### Telemetry

Responsible for:

* telemetry ingestion
* telemetry validation
* normalization
* persistence
* querying
* aggregation

### Maintenance

Responsible for:

* maintenance plans
* maintenance schedules
* maintenance records
* maintenance history

### Work orders

Responsible for:

* work-order creation
* assignment
* status
* priority
* completion
* history

### Inspections

Responsible for:

* inspection scheduling
* inspection forms
* inspection results
* inspection reports

### Reports

Responsible for:

* report generation
* report configuration
* report history
* asynchronous report generation through BullMQ where appropriate

### Analytics

Responsible for:

* operational analytics
* equipment metrics
* telemetry-derived metrics
* performance indicators

### Notifications

Responsible for:

* user notifications
* system notifications
* notification preferences
* notification delivery

### Alerts

Responsible for:

* equipment alerts
* telemetry threshold alerts
* operational alerts
* alert lifecycle

### Documents

Responsible for:

* document metadata
* attachments
* document relationships
* document processing

Actual object/file storage is an infrastructure concern and will be defined in `CLOUD.md`.

### Simulation

Responsible for:

* simulation configuration
* simulated equipment
* simulated telemetry
* simulation scenarios

Simulation must remain architecturally compatible with real IoT devices.

### IoT

Responsible for:

* AWS IoT Core integration
* MQTT message handling
* device communication
* device registration integration
* telemetry ingestion
* IoT event processing
* IoT-related authorization

### Audit

Responsible for:

* critical activity records
* security events
* administrative actions
* compliance-related history

---

# 5. Database ownership

PostgreSQL is the authoritative relational database for VEXSUL.

Prisma is the authoritative ORM/database access layer.

The database package is:

```text
packages/database/
```

It owns:

* Prisma schema
* migrations
* generated Prisma client
* database utilities
* database configuration

The backend consumes the database through the approved database package.

The frontend must never connect directly to PostgreSQL.

The IoT devices must never connect directly to PostgreSQL.

The intended flow is:

```text
IoT Device
    ↓
AWS IoT Core
    ↓
NestJS IoT / Telemetry Layer
    ↓
Validation
    ↓
Prisma
    ↓
PostgreSQL
```

Database structure must follow:

* `DATABASE_ARCHITECTURE_V3.md`
* `DATABASE_RELATIONSHIPS_V3.md`
* the authoritative database schema specifications

The backend must not invent independent database structures that contradict those documents.

---

# 6. API architecture

All public application APIs use REST.

The base API prefix is:

```text
/api/v1
```

Example:

```text
GET    /api/v1/equipment
GET    /api/v1/equipment/:id
POST   /api/v1/equipment
PATCH  /api/v1/equipment/:id
DELETE /api/v1/equipment/:id
```

The API must support:

* JSON request/response payloads
* UUID identifiers
* pagination
* filtering
* sorting
* validation
* consistent error responses
* authentication
* authorization
* OpenAPI documentation

API contracts should be shared where appropriate through:

```text
packages/api-contracts/
```

The frontend must consume backend functionality through the API contract rather than accessing backend internals.

See:

```text
API_SPECIFICATION_V3.md
```

for the detailed API contract.

---

# 7. Authentication and authorization

VEXSUL uses:

**JWT access + refresh token authentication**

Authentication and authorization are separate concerns.

Authentication answers:

> Who is this user?

Authorization answers:

> What is this authenticated user allowed to do?

The backend must implement RBAC.

Roles and permissions must be represented according to the database architecture.

Every protected backend operation must pass through the appropriate authorization mechanism.

Examples include:

```text
User
  ↓
Authentication
  ↓
JWT validation
  ↓
User identity
  ↓
Role
  ↓
Permission
  ↓
Resource access
```

Critical operations must also generate audit records.

Security-sensitive operations must not rely solely on frontend checks.

Frontend authorization controls are for user experience.

Backend authorization is the actual security boundary.

Detailed authorization rules should remain aligned with the authorization/security documentation.

---

# 8. Redis and BullMQ

Redis is part of the confirmed backend infrastructure.

BullMQ provides background job processing.

Queues should only be introduced where asynchronous processing provides an actual architectural benefit.

Appropriate examples include:

* report generation
* notification delivery
* scheduled maintenance reminders
* document processing
* large telemetry-processing workloads
* scheduled analytics processing
* other genuinely long-running operations

Simple CRUD operations should remain synchronous.

Do not introduce queues simply because BullMQ is available.

The initial architecture should remain operationally simple.

---

# 9. Real-time communication

VEXSUL uses WebSockets for application-level real-time communication.

The intended flow is:

```text
IoT Device
    ↓
AWS IoT Core
    ↓
NestJS
    ↓
Telemetry / Event Processing
    ↓
WebSocket Gateway
    ↓
Next.js Dashboard
```

WebSockets may be used for:

* live telemetry
* equipment status
* alerts
* notifications
* work-order updates
* maintenance events
* operational dashboard updates

The frontend must not connect directly to AWS IoT Core for privileged application data unless a future architecture explicitly authorizes such a pattern.

The NestJS backend remains the application security and business-logic boundary.

---

# 10. AWS IoT Core integration

## 10.1 Authoritative IoT platform

**AWS IoT Core is the authoritative MQTT platform for VEXSUL.**

AWS IoT Core provides secure device connectivity using MQTT/HTTPS and supports device identities, certificates, policies, and message routing.

AWS IoT Core policies control what devices are permitted to do, including MQTT connect, publish, subscribe, and receive operations.

Therefore:

```text
EMQX
```

is **not part of the authoritative Phase 4 architecture**.

Do not implement:

```text
Device → EMQX → NestJS
```

Implement:

```text
Device → AWS IoT Core → NestJS / AWS integration layer
```

---

## 10.2 Device identity

Each physical IoT device should have a unique identity.

The AWS IoT Core architecture supports device Things and X.509 certificates.

The certificate authenticates the device, while AWS IoT policies determine what the device is permitted to do.

VEXSUL's internal device identity must remain aligned with the database model:

```text
VEXSUL Device
    ├── device_id
    ├── device_code
    ├── equipment_id
    ├── mac_address
    └── AWS IoT identity
```

The exact AWS Thing naming convention must be defined before production device provisioning.

---

## 10.3 MQTT topics

The initial logical topic namespace remains:

```text
vexsul/telemetry
vexsul/device/status
vexsul/device/alerts
vexsul/simulation
vexsul/workorders
vexsul/maintenance
```

Per-device topic conventions must be finalized before production implementation.

A likely future convention may use:

```text
vexsul/telemetry/{device_code}
vexsul/device/{device_code}/status
vexsul/device/{device_code}/alerts
```

However, these exact topic structures remain **implementation decisions** and must not be treated as finalized until the IoT implementation phase defines them.

---

# 11. AWS IoT Rules Engine

AWS IoT Core provides a Rules Engine that can inspect MQTT messages and route them to other AWS services.

Rules can filter MQTT topics and execute actions such as sending data to supported AWS services.

VEXSUL may use IoT Rules for workloads such as:

```text
AWS IoT Core
      ↓
IoT Rule
      ↓
AWS service / processing target
```

Examples include:

* telemetry routing
* event processing
* notifications
* data archival
* analytics pipelines
* monitoring

The exact AWS target services will be defined in `CLOUD.md` and the implementation architecture.

Do not duplicate the same processing unnecessarily between AWS IoT Rules and NestJS.

The architecture should assign each responsibility to the most appropriate layer.

---

# 12. Telemetry pipeline

The authoritative telemetry pipeline is:

```text
ESP32 / Physical Device
        │
        ▼
     MQTT
        │
        ▼
 AWS IoT Core
        │
        ▼
 NestJS IoT / Telemetry Layer
        │
        ▼
   Validation
        │
        ▼
 Normalization
        │
        ▼
      Prisma
        │
        ▼
 PostgreSQL
        │
        ▼
 WebSocket Gateway
        │
        ▼
 Next.js Dashboard
```

For high-volume or specialized workloads, AWS IoT Rules and other AWS services may process or route telemetry without forcing every event through the primary NestJS request path.

This distinction should be preserved as the system scales.

---

# 13. Supported sensors

The initial supported sensor model includes:

* Battery
* Temperature
* Humidity
* Vibration
* Current
* Voltage
* GPS
* Runtime Hours
* Speed
* Load Cell

These must remain aligned with:

```text
DATABASE_ARCHITECTURE_V3.md
SIMULATION_ARCHITECTURE_V3.md
IOT_ARCHITECTURE_V3.md
```

The simulator must produce telemetry compatible with the eventual physical device telemetry contract.

---

# 14. Supported equipment

The initial VEXSUL equipment model includes:

* Forklifts
* Generators
* Conveyors
* Cranes
* Industrial vehicles
* Warehouse assets

Existing frontend/simulation categories may contain additional categories.

Those differences must be reviewed against the authoritative product/database specification before production implementation.

The backend must not arbitrarily remove existing categories simply to match one document.

---

# 15. Security architecture

The backend must enforce security at the server and infrastructure layers.

Required principles include:

* HTTPS/TLS
* JWT authentication
* RBAC authorization
* request validation
* rate limiting
* secure password hashing
* secure secret management
* audit logging
* secure file handling
* input sanitization
* database access control
* least-privilege AWS IAM policies
* least-privilege AWS IoT policies
* device identity and certificate management

AWS IoT Core requires credentials for connected devices and supports X.509 certificates and policies for device authentication and authorization. Device communication is protected with TLS.

Device policies must be scoped as narrowly as practical.

Avoid broad wildcard permissions in production.

---

# 16. Configuration and secrets

Secrets must never be committed to Git.

Configuration should be environment-driven.

Examples include:

```text
DATABASE_URL
REDIS_URL
JWT_SECRET
JWT_REFRESH_SECRET
AWS_REGION
AWS_IOT_ENDPOINT
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
```

Where AWS-native identity mechanisms are available, the production environment should prefer IAM roles/workload identity over long-lived static credentials.

Actual production secret storage and deployment configuration belongs in `CLOUD.md`.

`.env.example` may contain variable names and safe placeholders.

Actual credentials must never be committed.

---

# 17. Containerization

Docker remains the standard containerization technology.

The backend should be containerizable independently:

```text
apps/api
    ↓
Docker
    ↓
NestJS application
```

The container architecture must support:

* local development
* testing
* CI/CD
* staging
* production deployment

The exact AWS compute/deployment service will be defined in `CLOUD.md`.

The backend architecture must remain portable enough that the application is not unnecessarily coupled to one compute service.

---

# 18. Observability

The backend must provide sufficient observability for production operation.

This includes:

* structured application logs
* request/error logging
* authentication/security event logging
* audit logging
* telemetry processing metrics
* queue/job monitoring
* database performance monitoring
* IoT message/error monitoring
* health checks

AWS-native monitoring and logging services will be defined in `CLOUD.md`.

Do not create unnecessary custom monitoring infrastructure when managed AWS services provide the required capability.

---

# 19. Error handling

The backend must use consistent error responses.

Errors should distinguish between:

* authentication failures
* authorization failures
* validation failures
* missing resources
* business-rule violations
* database failures
* external service failures
* IoT communication failures
* unexpected server errors

Internal implementation details and sensitive infrastructure information must not be exposed to clients.

---

# 20. Business rules

The backend is responsible for enforcing business rules.

Important rules include:

* authorization on protected operations
* audit logging for critical actions
* soft deletion where appropriate
* immutable maintenance history
* company-level data isolation
* equipment/device relationship integrity
* device authorization
* telemetry validation
* work-order lifecycle rules
* maintenance lifecycle rules

Frontend validation must never be considered a substitute for backend validation.

---

# 21. Architecture principles

The backend implementation must follow these principles:

### 21.1 Modular

Keep business domains separated through NestJS modules.

### 21.2 Secure by default

Authentication and authorization must be enforced server-side.

### 21.3 API-first

The backend exposes stable contracts consumed by the frontend.

### 21.4 Database ownership

Only the backend/database layer accesses PostgreSQL.

### 21.5 IoT abstraction

The business application must not become tightly coupled to individual physical devices.

### 21.6 Cloud-aware, not cloud-fragile

AWS is the authoritative cloud platform, but application logic should remain cleanly separated from infrastructure-specific implementation.

### 21.7 Simulation compatibility

Simulated devices must use the same logical telemetry contracts as physical devices wherever practical.

### 21.8 Avoid premature microservices

The initial system should remain a modular NestJS application.

Services should only be separated when scale, reliability, deployment independence, or domain boundaries justify the additional operational complexity.

---

# 22. Phase 4 implementation boundary

Phase 4 is authorized to implement the backend architecture defined in this document.

The implementation order should be deliberate.

Recommended sequence:

```text
1. NestJS application bootstrap
        ↓
2. Configuration system
        ↓
3. Prisma/database integration
        ↓
4. Authentication
        ↓
5. Authorization/RBAC
        ↓
6. Core company/user/site/equipment modules
        ↓
7. Device management
        ↓
8. AWS IoT Core integration
        ↓
9. Telemetry ingestion
        ↓
10. WebSockets
        ↓
11. Maintenance/work orders
        ↓
12. Notifications/alerts
        ↓
13. Reports/analytics
        ↓
14. Simulation integration
        ↓
15. Production hardening
```

The implementation must follow the existing API and database architecture documents rather than inventing incompatible contracts.

---

# 23. What is explicitly NOT part of the current implementation

The following must not be introduced unless explicitly authorized by the project owner:

* FastAPI
* Python backend
* SQLAlchemy
* Alembic
* EMQX
* direct device-to-PostgreSQL connections
* direct frontend-to-PostgreSQL connections
* unnecessary microservices
* unnecessary message queues
* premature distributed infrastructure
* hard-coded production secrets
* undocumented AWS resources
* undocumented alternate MQTT brokers

EMQX is specifically excluded because **AWS IoT Core is now the authoritative IoT platform**.

---

# 24. Superseded FastAPI architecture — historical record

The earlier Architecture V3 volumes documented:

```text
FastAPI
Python
PostgreSQL
SQLAlchemy
Alembic
Redis
MQTT Broker
WebSockets
Docker
```

That architecture is preserved only for historical traceability.

It is **not** the Phase 4 implementation target.

The authoritative implementation is:

```text
NestJS
TypeScript
PostgreSQL
Prisma
Redis
BullMQ
WebSockets
MQTT
AWS IoT Core
Docker
AWS
```

The historical FastAPI architecture must not be reintroduced into active implementation documents.

---

# 25. EMQX decision history

Earlier versions of the VEXSUL architecture named:

```text
EMQX
```

as the MQTT broker.

That decision has now been superseded.

The current authoritative choice is:

```text
AWS IoT Core
```

The reason is architectural consolidation: VEXSUL is being designed around AWS as its cloud platform, and AWS IoT Core provides managed MQTT connectivity, device identity, security policies, TLS-secured communication, and rules-based integration with AWS services.

No EMQX deployment should therefore be created during Phase 4.

If the project later requires a self-managed or alternative MQTT broker, that must be treated as a deliberate architecture change rather than introduced implicitly.

---

# 26. Authoritative architecture summary

The current VEXSUL backend architecture is:

```text
                         ┌─────────────────────┐
                         │   Next.js Frontend  │
                         │      apps/web       │
                         └──────────┬──────────┘
                                    │
                              REST / WebSocket
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │    NestJS Backend   │
                         │      apps/api       │
                         └───────┬─────┬───────┘
                                 │     │
                       Prisma    │     │ Redis/BullMQ
                                 │     │
                                 ▼     ▼
                         ┌──────────┐ ┌─────────┐
                         │PostgreSQL│ │  Redis  │
                         └──────────┘ └─────────┘


 Physical Devices
       │
       │ MQTT/TLS
       ▼
┌─────────────────────┐
│   AWS IoT Core      │
│                     │
│ MQTT + Device       │
│ Identity + Policies │
│ + Rules Engine      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ NestJS IoT Module   │
│ + Telemetry Module  │
└──────────┬──────────┘
           │
           ▼
      PostgreSQL
           │
           ▼
      WebSockets
           │
           ▼
      Next.js
```

AWS infrastructure surrounding this architecture is defined separately in:

```text
CLOUD.md
```

The backend implementation must treat this document as the authoritative backend blueprint for Phase 4.

---

## 11. Phase 4 implementation progress (foundation phase)

**Status: foundation implemented.** `apps/api` is a real, booting NestJS
application — not a placeholder. Verified end-to-end via a live dev
server and an actual HTTP request/response, not just a passing build:

```
$ curl http://localhost:4000/api/v1/health
{"status":"ok","service":"@vexsul/api","timestamp":"2026-08-14T07:56:35.265Z"}
```

**Implemented:**
- `apps/api/src/main.ts` — bootstrap, global `/api/v1` prefix, CORS.
- `apps/api/src/app.module.ts` — root module wiring `ConfigModule`,
  `PrismaModule`, `HealthModule`. Full target module list (auth, users,
  companies, …) documented in its own header comment, not yet added.
- `apps/api/src/config/configuration.ts` — typed env config. Only
  `port`/`apiPrefix` are consumed so far; `databaseUrl`/`redisUrl`/
  `jwt.*`/`aws.*` are declared (so `.env.example` documents the full
  shape ahead of use) but not yet wired into any module's runtime
  behavior.
- `apps/api/src/common/prisma/{prisma.service,prisma.module}.ts` —
  wraps `@vexsul/database`'s client with Nest lifecycle hooks,
  `@Global()` so any future module can inject `PrismaService` without
  a per-module import.
- `apps/api/src/modules/health/*` — `GET /api/v1/health`, deliberately
  DB-independent (proves process liveness, not DB reachability — a
  separate DB-aware readiness check is a documented next step, not
  built yet).
- `packages/database/prisma/schema.prisma` — **Core Platform module
  only** (`companies`, `sites`, `roles`, `permissions`,
  `role_permissions`, `users`), modeled directly from
  `DATABASE_ARCHITECTURE_V3.md` §1. Every other module (Industrial
  Assets, Operations, Identity & Access, Business Intelligence,
  Simulation Engine, Document Management) is **not yet modeled** —
  deliberately incremental, per this document's own "establish the
  foundation first" sequence and the instruction not to build the
  whole platform in one pass.
- `packages/database/src/index.ts` — lazily-constructed Prisma client
  singleton (Proxy-based), so importing the package doesn't crash a
  process before `prisma generate` has been run against it.

**Known limitation, disclosed not hidden:** `prisma generate`/
`prisma validate` could not be run in the development sandbox this
foundation was built in — `binaries.prisma.sh` (Prisma's engine-binary
host) returned `403 Forbidden` against that environment's network
allowlist, confirmed with checksum verification disabled too (rules out
a checksum-only issue; the binary itself is blocked). Consequently:
- `schema.prisma` is hand-written and reviewed against
  `DATABASE_ARCHITECTURE_V3.md`, but not CLI-validated.
- `PrismaService` connects lazily and logs (rather than crashes) on
  failure — proven above, the health endpoint answers correctly even
  though Prisma itself cannot connect in that sandbox.
- **Before relying on any database-backed route**, run
  `npm run generate --workspace=packages/database` in an environment
  with network access to `binaries.prisma.sh`, then
  `npm run migrate:dev --workspace=packages/database` against a real
  PostgreSQL instance.

**Not implemented (explicitly next, not this pass):** authentication,
RBAC enforcement, every business module beyond `health`, WebSocket
gateway, BullMQ workers, AWS IoT Core integration, S3 integration,
`CLOUD.md` (referenced above, not yet written — a separate, deliberate
deliverable given the "do not overbuild AWS" caution in this project's
Phase 4 authorization).
