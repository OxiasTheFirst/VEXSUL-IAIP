# VEXSUL — Software Architecture (V3)

Status: **Authoritative architecture baseline for Phase 4 implementation.** Consolidated from Architecture V3 · Volume 1 and the current `VEXSUL-IAIP` codebase, with the backend/cloud architecture resolved before Phase 4 implementation.

> **Architecture decision:** VEXSUL will use **NestJS + TypeScript + Prisma + PostgreSQL** for the application backend, with **Redis + BullMQ** for caching/background jobs and **AWS IoT Core** as the managed MQTT/IoT connectivity layer. AWS IoT Core replaces the previously documented EMQX broker decision.
>
> The architecture is intentionally designed so that IoT connectivity, application/business logic, database persistence, and frontend presentation remain separate concerns.

---

## 1. Vision

VEXSUL is an Industrial Asset Intelligence Platform that digitizes, monitors, manages, and optimizes industrial equipment across warehouses, factories, logistics centers, construction sites, and manufacturing facilities.

It unifies:

* Asset management
* Equipment management
* Maintenance management
* Work orders
* Digital equipment passports
* IoT connectivity
* RFID/NFC/QR identification
* Real-time telemetry
* Simulation
* Analytics
* Reporting
* Notifications
* Predictive maintenance
* Role-based access control

The architecture is designed to support a gradual transition from **software simulation → development devices → real industrial hardware → large-scale industrial deployments** without requiring a redesign of the core application.

---

# 2. Architectural Principles

VEXSUL follows these principles throughout development:

### 2.1 Separation of concerns

The frontend, application backend, IoT infrastructure, database, background processing, and cloud infrastructure must remain independently understandable and deployable.

### 2.2 API-first backend

The frontend must communicate with the backend through versioned REST APIs under:

```text
/api/v1
```

Realtime communication is provided separately through WebSockets where required.

### 2.3 IoT infrastructure must not be coupled directly to the web application

Industrial devices must communicate with **AWS IoT Core**, not directly with the NestJS application.

NestJS consumes validated/routed IoT data and applies VEXSUL business rules.

This prevents the application backend from becoming responsible for maintaining large numbers of direct MQTT device connections.

### 2.4 Simulation-first development

The system must be capable of operating with simulated telemetry before physical ESP32 devices are deployed.

The simulation layer must use the same logical telemetry contracts that real devices will eventually use.

### 2.5 Cloud-provider services should be used where they provide a clear architectural advantage

AWS is the authoritative cloud provider for the IoT infrastructure and production cloud architecture.

However, VEXSUL must not introduce unnecessary AWS services simply for the sake of using AWS.

Early-stage infrastructure should remain minimal and cost-conscious.

### 2.6 Production scalability without premature complexity

The architecture must support scaling to thousands of assets and devices, but Phase 4 should begin with the smallest practical infrastructure configuration.

Scaling decisions must be driven by actual workload rather than assumed future traffic.

---

# 3. Repository Structure

`VEXSUL-IAIP` is an npm-workspaces monorepo.

```text
VEXSUL-IAIP/
│
├── apps/
│   ├── web/
│   │   └── Next.js frontend
│   │
│   ├── api/
│   │   └── NestJS backend
│   │
│   └── simulation/
│       └── Future standalone simulation/MQTT publisher
│
├── packages/
│   ├── shared/
│   │   └── Shared TypeScript types
│   │
│   ├── api-contracts/
│   │   └── Shared API DTO/contracts
│   │
│   ├── database/
│   │   └── Prisma/database package
│   │
│   ├── config/
│   │   └── Shared configuration where justified
│   │
│   └── ui/
│       └── Shared UI components where justified
│
├── infrastructure/
│   ├── docker/
│   ├── aws/
│   ├── iot/
│   ├── redis/
│   └── deployment/
│
├── docs/
│
└── package.json
```

### Repository boundaries

### `apps/web`

The production Next.js frontend.

Responsibilities:

* User interface
* Dashboard
* Authentication UI
* Asset management UI
* Equipment management UI
* Work orders
* Maintenance
* Reports
* Analytics
* Notifications
* Settings
* Realtime dashboard presentation

The frontend does **not** directly communicate with PostgreSQL, Redis, or AWS IoT Core.

---

### `apps/api`

The authoritative VEXSUL application backend.

Technology:

```text
NestJS
TypeScript
Prisma
PostgreSQL
Redis
BullMQ
WebSockets
```

Responsibilities:

* Authentication
* Authorization
* Business logic
* REST APIs
* Database access
* User/company management
* Asset/equipment management
* Maintenance
* Work orders
* Inspections
* Reporting
* Analytics
* Notifications
* Document management
* Audit logging
* IoT business processing
* Telemetry processing
* WebSocket delivery to the frontend

---

### `apps/simulation`

Future standalone simulation service.

Responsibilities:

* Generate realistic industrial telemetry
* Simulate equipment states
* Simulate faults
* Simulate sensor readings
* Publish telemetry using the same logical contract as real devices
* Support integration testing

The existing frontend simulation remains available until the standalone simulation service is implemented.

---

# 4. High-Level Architecture

```text
                           USERS
                             │
                             ▼
                    ┌─────────────────┐
                    │     Next.js     │
                    │      Web        │
                    └────────┬────────┘
                             │
                    HTTPS / WebSocket
                             │
                             ▼
                  ┌─────────────────────┐
                  │    NestJS API       │
                  │   apps/api          │
                  └─────────┬───────────┘
                            │
             ┌──────────────┼────────────────┐
             │              │                │
             ▼              ▼                ▼
        PostgreSQL        Redis           S3
         + Prisma       + BullMQ       Documents/
             │          Background      Attachments
             │            Jobs
             │
             │
             │
IoT DEVICES  │
             │
 ESP32 ──────┐
 RFID ───────┤
 NFC ────────┤
 Sensors ────┤
 GPS ────────┤
             ▼
       ┌─────────────────┐
       │ AWS IoT Core    │
       │ MQTT / Identity │
       │ Rules Engine    │
       └────────┬────────┘
                │
                ▼
       IoT routing / ingestion
                │
                ▼
          NestJS workers
                │
                ▼
          Telemetry layer
                │
                ▼
           PostgreSQL
                │
                ▼
          WebSocket layer
                │
                ▼
           Next.js UI
```

---

# 5. Application Layers

The NestJS backend follows a modular architecture.

```text
apps/api/src/

├── main.ts
│
├── app.module.ts
│
├── config/
│
├── common/
│   ├── decorators/
│   ├── guards/
│   ├── interceptors/
│   ├── filters/
│   ├── pipes/
│   └── middleware/
│
├── modules/
│   ├── auth/
│   ├── users/
│   ├── companies/
│   ├── roles/
│   ├── permissions/
│   ├── sites/
│   ├── equipment/
│   ├── devices/
│   ├── telemetry/
│   ├── maintenance/
│   ├── work-orders/
│   ├── inspections/
│   ├── reports/
│   ├── analytics/
│   ├── notifications/
│   ├── documents/
│   ├── simulation/
│   ├── iot/
│   └── audit/
│
├── infrastructure/
│   ├── database/
│   ├── redis/
│   ├── aws/
│   └── messaging/
│
└── health/
```

Each module should own its:

* Controller
* Service
* DTOs
* Validation
* Business rules
* Repository/data-access logic where required
* Tests

Modules must not bypass established service boundaries by directly manipulating another module's database records.

---

# 6. Core Application Modules

| Module         | Responsibility                                                  |
| -------------- | --------------------------------------------------------------- |
| Authentication | Login, registration, password reset, sessions, MFA when enabled |
| Users          | User profiles and account management                            |
| Companies      | Tenant/company information                                      |
| Roles          | Role definitions                                                |
| Permissions    | Permission definitions and authorization                        |
| Sites          | Industrial locations/sites                                      |
| Equipment      | Industrial assets and equipment                                 |
| Devices        | IoT device registration and management                          |
| Telemetry      | Sensor data ingestion and processing                            |
| Maintenance    | Preventive/corrective/emergency maintenance                     |
| Work Orders    | Work-order lifecycle                                            |
| Inspections    | Equipment inspection workflows                                  |
| Reports        | PDF/Excel/CSV report generation                                 |
| Analytics      | Operational and equipment analytics                             |
| Notifications  | Application notifications                                       |
| Documents      | Document and attachment management                              |
| Simulation     | Simulation integration                                          |
| IoT            | AWS IoT Core integration and device events                      |
| Audit          | Immutable audit/activity records                                |

---

# 7. Backend Technology Stack

The authoritative application stack is:

| Layer                              | Technology                                            |
| ---------------------------------- | ----------------------------------------------------- |
| Frontend                           | Next.js + TypeScript                                  |
| Backend                            | NestJS + TypeScript                                   |
| API                                | REST `/api/v1`                                        |
| API documentation                  | OpenAPI / Swagger                                     |
| ORM                                | Prisma                                                |
| Database                           | PostgreSQL                                            |
| Cache                              | Redis                                                 |
| Background jobs                    | BullMQ                                                |
| Realtime application communication | WebSockets                                            |
| IoT protocol                       | MQTT                                                  |
| IoT platform                       | **AWS IoT Core**                                      |
| Object storage                     | Amazon S3                                             |
| Containerization                   | Docker                                                |
| Backend deployment target          | AWS container infrastructure                          |
| Frontend deployment                | Vercel                                                |
| Authentication                     | JWT + refresh-token architecture                      |
| Authorization                      | RBAC                                                  |
| Monitoring                         | CloudWatch / application monitoring                   |
| Secrets                            | AWS Secrets Manager or equivalent secure secret store |

---

# 8. IoT Architecture

AWS IoT Core is the authoritative IoT connectivity layer.

The previous EMQX decision is superseded.

```text
ESP32 / Industrial Device
          │
          │ MQTT
          ▼
┌───────────────────────┐
│     AWS IoT Core      │
│                       │
│ Device Gateway        │
│ Device Registry       │
│ Device Certificates   │
│ Policies              │
│ Device Shadow         │
│ Rules Engine          │
└───────────┬───────────┘
            │
            ▼
      VEXSUL ingestion
            │
            ▼
       NestJS backend
            │
     ┌──────┴───────┐
     ▼              ▼
 PostgreSQL       Redis/
                 BullMQ
     │
     ▼
 WebSocket
     │
     ▼
 Next.js dashboard
```

AWS IoT Core is intentionally separated from NestJS.

NestJS is responsible for:

* VEXSUL business rules
* Authorization
* Telemetry interpretation
* Equipment state updates
* Maintenance triggers
* Alerts
* Notifications
* Persistence
* API exposure

AWS IoT Core is responsible for:

* Device connectivity
* MQTT communication
* Device identity
* Device certificates
* IoT policies
* Device registry
* Device shadows where required
* MQTT topic routing
* IoT Rules Engine

---

# 9. IoT Device Identity

Each physical IoT device must have a unique VEXSUL identity.

Minimum conceptual identity:

```text
VEXSUL Device
├── device_id
├── device_code
├── equipment_id
├── site_id
├── hardware_type
├── firmware_version
├── status
└── AWS IoT identity
```

AWS IoT device identity must not replace the VEXSUL application identity.

The two systems are related but separate:

```text
AWS IoT Thing
      │
      └── maps to
              │
              ▼
       VEXSUL Device
              │
              ▼
       VEXSUL Equipment
```

This allows VEXSUL to change cloud infrastructure without changing the business identity of the equipment.

---

# 10. MQTT Topic Architecture

The authoritative MQTT namespace should follow a structured hierarchy.

Proposed structure:

```text
vexsul/{environment}/devices/{deviceId}/telemetry
vexsul/{environment}/devices/{deviceId}/status
vexsul/{environment}/devices/{deviceId}/alerts
vexsul/{environment}/devices/{deviceId}/commands
vexsul/{environment}/devices/{deviceId}/shadow
```

Examples:

```text
vexsul/dev/devices/device-001/telemetry

vexsul/staging/devices/device-001/telemetry

vexsul/prod/devices/device-001/telemetry
```

The exact final topic contract must be synchronized with:

* `IOT_ARCHITECTURE_V3.md`
* `API_SPECIFICATION_V3.md`
* `DATABASE_ARCHITECTURE_V3.md`
* Device firmware

No implementation should invent a different topic convention without updating the authoritative documentation.

---

# 11. Telemetry Flow

The intended production telemetry flow is:

```text
Physical Device
      │
      ▼
AWS IoT Core
      │
      ▼
IoT Rules Engine
      │
      ▼
Telemetry ingestion
      │
      ▼
NestJS processing
      │
      ├── Validation
      ├── Authorization/device verification
      ├── Normalization
      ├── Equipment state update
      ├── Alert evaluation
      └── Persistence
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

Simulation follows the same logical contract:

```text
Simulation
    │
    ▼
MQTT-compatible telemetry
    │
    ▼
AWS IoT Core
    │
    ▼
Same ingestion pipeline
```

The simulation must not create a completely separate telemetry architecture.

---

# 12. Database Architecture

PostgreSQL is the authoritative transactional database.

Prisma is the application ORM.

```text
NestJS
   │
   ▼
Prisma
   │
   ▼
PostgreSQL
```

PostgreSQL stores:

* Users
* Companies
* Roles
* Permissions
* Sites
* Equipment
* Devices
* Maintenance
* Work orders
* Inspections
* Telemetry records
* Reports metadata
* Notifications
* Documents metadata
* Audit records
* Simulation metadata

High-volume telemetry storage must be designed carefully so that telemetry growth does not degrade transactional application performance.

Partitioning, retention, archival, aggregation, and/or specialized telemetry storage may be introduced when actual workload requires it.

Do not prematurely introduce a separate time-series database.

---

# 13. Redis and Background Processing

Redis is used for:

* Application caching
* Temporary state where appropriate
* Rate limiting support
* BullMQ job queues
* Background job coordination

BullMQ is used for asynchronous workloads such as:

```text
Report generation
Email notifications
Large exports
Telemetry processing jobs
Analytics aggregation
Scheduled maintenance checks
Document processing
Alert processing
Other non-request-critical work
```

Redis must not become the authoritative source of business data.

PostgreSQL remains the source of truth.

---

# 14. Realtime Architecture

The application realtime layer uses WebSockets.

```text
AWS IoT Core
      │
      ▼
NestJS
      │
      ▼
WebSocket Gateway
      │
      ▼
Next.js
```

WebSockets are used for:

* Live telemetry
* Equipment status
* Alerts
* Notifications
* Work-order updates
* Maintenance events
* Dashboard updates

The frontend must not connect directly to AWS IoT Core for normal dashboard operation unless a future requirement explicitly justifies such a design.

---

# 15. Authentication and Authorization

Authentication uses:

```text
JWT access token
+
Refresh token
```

Authorization uses RBAC.

Primary roles:

```text
Super Admin
Company Admin
Manager
Supervisor
Technician
Operator
Auditor
Viewer
```

The `Supervisor` role is retained because it already exists in the migrated frontend authorization model.

Authorization must be enforced server-side.

Frontend permissions are for UX and navigation only and must never be treated as a security boundary.

Every protected API request must pass:

```text
Authentication
      │
      ▼
User identity
      │
      ▼
Company/tenant context
      │
      ▼
Role
      │
      ▼
Permission
      │
      ▼
Resource authorization
```

---

# 16. Security Architecture

Security requirements include:

* HTTPS/TLS
* JWT authentication
* Secure refresh-token handling
* Password hashing
* RBAC
* Input validation
* Request rate limiting
* Secure HTTP headers
* CORS configuration
* Audit logging
* Secure file uploads
* Secrets management
* Database access controls
* AWS IAM least privilege
* AWS IoT certificates and policies
* Device identity isolation
* Environment separation

IoT devices must never use shared credentials.

Each production device must have an appropriate AWS IoT identity and authorization policy.

---

# 17. Environment Separation

VEXSUL must support:

```text
development
staging
production
```

Each environment should have isolated:

* Database configuration
* Redis configuration
* API configuration
* AWS IoT resources/topics
* Secrets
* Storage where appropriate
* Application credentials

Example:

```text
vexsul/dev/...
vexsul/staging/...
vexsul/prod/...
```

Production credentials must never be committed to Git.

---

# 18. Cloud Architecture

The target cloud architecture is AWS-centric for backend infrastructure while keeping Vercel for the Next.js frontend.

```text
                         Vercel
                           │
                           │ HTTPS
                           ▼
                    Next.js Web App
                           │
                           │ HTTPS / WebSocket
                           ▼
                    NestJS API
                           │
            ┌──────────────┼───────────────┐
            │              │               │
            ▼              ▼               ▼
       PostgreSQL        Redis             S3
        + Prisma        BullMQ        Documents/Files
            │
            │
            │
Physical    │
Devices     │
    │       │
    ▼       │
AWS IoT Core│
    │       │
    ▼       │
IoT Rules ──┘
Engine
```

### AWS services should be introduced in stages.

#### Early development

Use only the services actually required:

```text
AWS IoT Core
S3
PostgreSQL
Redis
NestJS runtime
```

The development environment may continue using local Docker services where appropriate.

#### Production target

The backend may be deployed using:

```text
AWS ECS / Fargate
Amazon RDS PostgreSQL
ElastiCache for Redis
Amazon S3
AWS IoT Core
CloudWatch
AWS Secrets Manager
```

The exact production deployment configuration should be selected based on actual traffic and operational requirements.

Do not provision expensive production infrastructure simply because the architecture supports it.

---

# 19. Cost-Control Strategy

VEXSUL is intentionally designed to avoid unnecessary early cloud expenditure.

The following rules apply:

### Rule 1 — Do not provision infrastructure before it is needed

Documentation may define future infrastructure without requiring immediate deployment.

### Rule 2 — Simulation can run locally

Development telemetry simulation should initially be capable of running locally.

### Rule 3 — Use AWS IoT Core where it provides genuine value

AWS IoT Core is the authoritative production IoT connectivity layer.

### Rule 4 — Avoid premature microservices

NestJS should begin as a modular monolith.

Do not create separate deployable services for every module.

### Rule 5 — Scale only when required

The initial backend should use the smallest practical compute/database configuration.

### Rule 6 — Keep telemetry efficient

Telemetry messages should:

* remain compact
* avoid unnecessary fields
* use sensible publishing intervals
* batch data where appropriate
* avoid excessive duplicate messages

### Rule 7 — Monitor AWS usage

AWS budgets, billing alerts, logs, and usage monitoring must be configured before production IoT deployment.

---

# 20. Deployment Strategy

The deployment strategy is progressive.

## Phase A — Local development

```text
Next.js
   │
NestJS
   │
Docker PostgreSQL
   │
Docker Redis
```

Simulation may run locally.

No physical devices are required.

---

## Phase B — Cloud backend development

```text
Next.js → Vercel

NestJS → AWS runtime

PostgreSQL → managed PostgreSQL

Redis → managed Redis

S3 → Amazon S3
```

IoT development can begin using AWS IoT Core.

---

## Phase C — Hardware integration

```text
ESP32
   │
   ▼
AWS IoT Core
   │
   ▼
VEXSUL ingestion
   │
   ▼
NestJS
   │
   ▼
PostgreSQL
```

---

## Phase D — Production scaling

Scale individual components independently based on actual workload:

```text
Frontend
Backend
Database
Redis
IoT ingestion
Background jobs
Storage
Telemetry processing
```

The architecture must allow horizontal scaling without changing the public API contract.

---

# 21. Observability

Production systems must provide visibility into:

### Application

* API errors
* Request latency
* Authentication failures
* Background job failures
* WebSocket connections

### Database

* Connection usage
* Query performance
* Storage growth
* Slow queries

### Redis

* Memory usage
* Queue depth
* Failed jobs

### IoT

* Device connection state
* Message ingestion
* Device authentication failures
* Rule failures
* Device errors

### Infrastructure

* CPU
* Memory
* Network
* Container health
* Service availability

CloudWatch is the initial AWS observability target.

---

# 22. Logging

Logs must be structured and searchable.

Important event categories:

```text
AUTH
USER
EQUIPMENT
DEVICE
TELEMETRY
MAINTENANCE
WORK_ORDER
REPORT
NOTIFICATION
IOT
SECURITY
AUDIT
SYSTEM
```

Sensitive information must never be written to logs.

---

# 23. API Architecture

The API follows:

```text
/api/v1
```

Example:

```text
/api/v1/auth
/api/v1/users
/api/v1/companies
/api/v1/equipment
/api/v1/devices
/api/v1/telemetry
/api/v1/maintenance
/api/v1/work-orders
/api/v1/inspections
/api/v1/reports
/api/v1/analytics
/api/v1/notifications
```

API contracts must remain independent of the underlying deployment infrastructure.

Changing AWS infrastructure must not require rewriting the frontend API contract.

---

# 24. Frontend Integration

The frontend communicates with VEXSUL through the application API.

```text
Next.js
   │
   ├── REST
   │
   └── WebSocket
         │
         ▼
      NestJS
```

The frontend does not directly access:

```text
PostgreSQL
Redis
S3 database credentials
AWS IoT Core device credentials
```

Frontend environment variables must contain only values appropriate for client-side exposure.

---

# 25. File and Document Storage

Binary files must not be stored directly in PostgreSQL.

The intended architecture is:

```text
Next.js
   │
   ▼
NestJS
   │
   ▼
Amazon S3
```

PostgreSQL stores metadata such as:

```text
document_id
file_name
mime_type
file_size
storage_key
equipment_id
uploaded_by
created_at
```

S3 stores the actual object.

---

# 26. Simulation Architecture

Simulation is a first-class development capability.

```text
Simulation Engine
       │
       ▼
Telemetry Contract
       │
       ▼
MQTT
       │
       ▼
AWS IoT Core
       │
       ▼
Same production ingestion pipeline
```

The simulator must be capable of generating:

* Battery
* Temperature
* Humidity
* Vibration
* Current
* Voltage
* GPS
* Runtime hours
* Speed
* Load

The goal is that replacing:

```text
Simulator
```

with:

```text
ESP32
```

does not require changing the core backend telemetry architecture.

---

# 27. Hardware Architecture

Initial supported hardware includes:

```text
ESP32
RFID readers
NFC readers
QR labels
GPS modules
Temperature sensors
Vibration sensors
Battery monitors
Relay modules
```

Future hardware may be added without changing the application architecture.

Each device must map to a VEXSUL equipment record.

---

# 28. Digital Equipment Passport

Each industrial asset has a persistent digital identity.

Conceptually:

```text
Equipment
   │
   ├── Identity
   ├── Specifications
   ├── Documents
   ├── Images
   ├── QR identity
   ├── RFID/NFC identity
   ├── Connected devices
   ├── Telemetry
   ├── Maintenance history
   ├── Work orders
   ├── Inspections
   └── Analytics
```

This record becomes the central business representation of the physical asset.

---

# 29. Scalability Strategy

The initial implementation is a modular monolith.

```text
NestJS Modular Monolith
```

This is intentional.

The system should not begin as dozens of independent microservices.

If specific workloads later require independent scaling, modules can be extracted into separate services.

Potential future extraction candidates include:

```text
Telemetry ingestion
Analytics processing
Report generation
Simulation
Notification processing
IoT processing
```

Extraction should happen only when justified by:

* workload
* reliability requirements
* team size
* deployment needs
* operational complexity

---

# 30. Reliability Principles

Critical systems must be designed so that temporary failures do not result in silent data loss.

Where appropriate:

```text
Device
   │
   ▼
AWS IoT Core
   │
   ▼
Durable processing path
   │
   ▼
NestJS
   │
   ▼
PostgreSQL
```

Background jobs should use retry policies and dead-letter/error handling where appropriate.

Telemetry ingestion must be idempotent where the protocol and data model allow it.

---

# 31. Data Ownership

The following ownership rules apply:

| System       | Primary responsibility                      |
| ------------ | ------------------------------------------- |
| Next.js      | Presentation                                |
| NestJS       | Business logic/API                          |
| PostgreSQL   | Business data source of truth               |
| Prisma       | Database access layer                       |
| Redis        | Cache/job coordination                      |
| BullMQ       | Background job processing                   |
| AWS IoT Core | Device connectivity and MQTT infrastructure |
| S3           | Binary/object storage                       |
| WebSockets   | Application realtime delivery               |
| Simulation   | Development/test telemetry generation       |

No system should silently become the source of truth for another system's domain.

---

# 32. Architecture Decision Record

The following decisions are authoritative for Phase 4:

### Backend

```text
NestJS + TypeScript
```

### Database

```text
PostgreSQL
```

### ORM

```text
Prisma
```

### Cache

```text
Redis
```

### Background jobs

```text
BullMQ
```

### Application realtime

```text
WebSockets
```

### IoT protocol

```text
MQTT
```

### IoT platform/broker

```text
AWS IoT Core
```

### Object storage

```text
Amazon S3
```

### Frontend

```text
Next.js
```

### Frontend hosting

```text
Vercel
```

### Containerization

```text
Docker
```

### Production backend infrastructure

```text
AWS
```

### Architecture style

```text
Modular monolith initially
→ independently scalable services only when justified
```

---

# 33. Superseded Decisions

The following decisions are retained only for historical traceability.

### FastAPI

The earlier Architecture V3 documents proposed:

```text
FastAPI
Python
SQLAlchemy
Alembic
```

This architecture is **superseded**.

It must not be reintroduced into the Phase 4 implementation unless the architecture is explicitly revisited and approved.

### EMQX

The earlier Phase 3 documentation identified:

```text
EMQX
```

as the MQTT broker.

That decision is now **superseded by AWS IoT Core**.

EMQX must not be introduced into the production VEXSUL IoT architecture unless a future Architecture Decision Record explicitly reverses this decision.

The reason for the change is architectural rather than cosmetic: AWS IoT Core provides managed device connectivity, identity, MQTT infrastructure, device registry/shadows, and Rules Engine integration with the AWS ecosystem, reducing the infrastructure VEXSUL would otherwise need to operate itself.

---

# 34. Phase 4 Boundary

Phase 4 is the beginning of actual backend implementation.

Phase 4 may implement:

```text
apps/api/
packages/database/
Prisma schema
NestJS modules
Authentication
RBAC
REST API
PostgreSQL integration
Redis
BullMQ
WebSocket infrastructure
AWS IoT Core integration
S3 integration
Tests
Docker configuration
```

However, implementation must follow the architecture defined in this document and the related authoritative documents.

Phase 4 must **not** silently introduce:

```text
FastAPI
SQLAlchemy
Alembic
EMQX
MongoDB as the primary database
A second ORM
A second backend framework
Unplanned microservices
Direct frontend → database access
Direct frontend → IoT device access
```

Any architectural deviation must be documented and explicitly approved before implementation.

---

# 35. Phase 4 Implementation Sequence

The backend should be implemented in controlled stages.

```text
1. Monorepo/API foundation
        ↓
2. NestJS application bootstrap
        ↓
3. Configuration/environment system
        ↓
4. Prisma + PostgreSQL
        ↓
5. Authentication
        ↓
6. Users / Companies / RBAC
        ↓
7. Equipment / Assets
        ↓
8. Devices
        ↓
9. Maintenance / Work Orders
        ↓
10. Telemetry contracts
        ↓
11. Redis + BullMQ
        ↓
12. AWS IoT Core integration
        ↓
13. Telemetry ingestion
        ↓
14. WebSockets
        ↓
15. Reports / Analytics
        ↓
16. S3 documents
        ↓
17. Simulation integration
        ↓
18. Testing / observability
        ↓
19. Cloud deployment
```

The implementation must not attempt to build every subsystem simultaneously.

Each stage should compile, test, and preserve the existing frontend.

---

# 36. Non-Negotiable Architecture Rules

1. **Do not replace NestJS with another backend framework.**
2. **Do not replace PostgreSQL without an approved architecture decision.**
3. **Do not replace Prisma with another ORM.**
4. **Do not introduce EMQX as the production MQTT broker.**
5. **Use AWS IoT Core for production device MQTT connectivity.**
6. **Do not expose PostgreSQL directly to the frontend.**
7. **Do not expose AWS IoT device credentials to the browser.**
8. **Do not make NestJS responsible for maintaining direct MQTT connections to every physical device.**
9. **Do not introduce microservices prematurely.**
10. **Do not create expensive AWS infrastructure before it is required.**
11. **Do not destroy or rewrite the completed frontend while implementing the backend.**
12. **Do not change established API/database contracts silently.**
13. **Document every architecture-level deviation.**
14. **Keep development and production environments isolated.**
15. **Treat PostgreSQL as the business-data source of truth.**
16. **Treat AWS IoT Core as the IoT connectivity/control layer, not the VEXSUL business database.**
17. **Use simulation to validate the same telemetry contracts intended for physical devices.**
18. **Every Phase 4 milestone must pass typechecking and relevant tests before proceeding.**

---

# 37. Current Implementation Status

At the beginning of Phase 4:

```text
Frontend
    ✅ Built

Next.js
    ✅ Implemented

Monorepo
    ✅ Restructured

API boundary
    ✅ Defined
    ⏳ Implementation begins Phase 4

NestJS
    ⏳ Not implemented

Prisma
    ⏳ Not implemented

PostgreSQL integration
    ⏳ Not implemented

Redis
    ⏳ Not implemented

BullMQ
    ⏳ Not implemented

AWS IoT Core
    ⏳ Not implemented

S3
    ⏳ Not implemented

WebSocket backend
    ⏳ Not implemented

Physical hardware
    ⏳ Future

Production cloud infrastructure
    ⏳ Future
```

---

# 38. Related Documents

* `BACKEND_ARCHITECTURE_V3.md` — detailed NestJS backend architecture
* `API_SPECIFICATION_V3.md` — REST/API contracts
* `DATABASE_ARCHITECTURE_V3.md` — PostgreSQL/Prisma data architecture
* `DATABASE_RELATIONSHIPS_V3.md` — database relationships
* `IOT_ARCHITECTURE_V3.md` — AWS IoT Core/device architecture
* `SIMULATION_ARCHITECTURE_V3.md` — simulation architecture
* `FRONTEND_ARCHITECTURE_V3.md` — implemented Next.js architecture
* `DEVELOPMENT_STATE.md` — current implementation state
* `DEVELOPMENT_WORKFLOW.md` — development process
* `GIT_WORKFLOW.md` — source-control workflow
* `PRD.md` — product requirements

---

## Final Architectural Summary

VEXSUL follows this architecture:

```text
                         ┌───────────────────┐
                         │      USERS        │
                         └─────────┬─────────┘
                                   │
                                   ▼
                         ┌───────────────────┐
                         │      Next.js      │
                         │       Vercel      │
                         └─────────┬─────────┘
                                   │
                         HTTPS / WebSocket
                                   │
                                   ▼
                         ┌───────────────────┐
                         │      NestJS       │
                         │    TypeScript     │
                         │   Modular API     │
                         └───────┬─┬─┬───────┘
                                 │ │ │
                 ┌───────────────┘ │ └──────────────┐
                 ▼                 ▼                ▼
           PostgreSQL            Redis             S3
             Prisma             BullMQ          Documents
                 │
                 │
                 │
                 │       ┌───────────────────┐
                 └──────►│   AWS IoT Core    │
                         │ MQTT / Devices     │
                         │ Registry / Rules   │
                         └─────────┬─────────┘
                                   │
                                   ▼
                           ESP32 / Sensors /
                           RFID / NFC / GPS
```

**The key architectural boundary is:**

```text
AWS IoT Core
      =
IoT connectivity infrastructure

NestJS
      =
VEXSUL application/business infrastructure
```

This separation is the foundation that allows VEXSUL to grow from a simulation-first platform into a real industrial IoT platform without having to rebuild the application architecture.
