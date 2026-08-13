# VEXSUL — IoT Architecture (V3)

Status: **Future physical architecture — not implemented.** This document
defines the authoritative VEXSUL IoT architecture for Phase 4 and beyond.

The production IoT platform is **AWS IoT Core**. No physical hardware,
MQTT client, AWS IoT integration, or production IoT infrastructure exists
in this repository yet — by design, per the current phase scope boundary.

The application backend that will own the VEXSUL IoT integration
(`apps/api`) is **NestJS**. See
[`BACKEND_ARCHITECTURE_V3.md`](BACKEND_ARCHITECTURE_V3.md).

The frontend remains **Next.js** in `apps/web`.

---

## 1. Authoritative IoT Architecture

VEXSUL uses **AWS IoT Core** as its managed production IoT platform.

AWS IoT Core provides the managed MQTT communication layer between VEXSUL
devices and the cloud. It is responsible for secure device connectivity,
device authentication, device identity, IoT policies, device registry,
Device Shadows where required, and message routing through the IoT Rules
Engine.

VEXSUL's NestJS backend remains responsible for application-level
business logic, authorization, validation, persistence, analytics,
commands, alerts, audit logging, and integration with the frontend.

The architecture is therefore:

```text
Physical Device / ESP32
          │
          │ MQTT over TLS
          ▼
┌──────────────────────────────┐
│        AWS IoT Core          │
│                              │
│ Device Identity              │
│ X.509 Certificates           │
│ IoT Policies                 │
│ Thing Registry               │
│ Device Shadows               │
│ Rules Engine                 │
│ Managed MQTT Broker          │
└──────────────┬───────────────┘
               │
               │ Routed IoT messages
               ▼
┌──────────────────────────────┐
│       VEXSUL NestJS          │
│          apps/api             │
│                              │
│ IoT Integration              │
│ Validation                   │
│ Business Logic               │
│ Authorization                │
│ Commands                     │
│ Alerts                       │
│ Audit                        │
└──────────────┬───────────────┘
               │
       ┌───────┼────────┐
       │       │        │
       ▼       ▼        ▼
 PostgreSQL  Redis    BullMQ
       │
       ▼
 WebSocket Gateway
       │
       ▼
┌──────────────────────────────┐
│        Next.js Web           │
│          apps/web            │
│                              │
│ Dashboard                    │
│ Telemetry                    │
│ Alerts                       │
│ Equipment                    │
│ Maintenance                  │
│ Reports                      │
└──────────────────────────────┘
```

AWS IoT Core is a fully managed service, so VEXSUL does not operate or
maintain its own MQTT broker infrastructure. AWS documents AWS IoT Core
as providing managed device connectivity and a managed MQTT broker,
including MQTT 3 and MQTT 5 support.

---

## 2. Authoritative IoT Technology Stack

| Layer                 | Technology                                    |
| --------------------- | --------------------------------------------- |
| Physical devices      | ESP32 / industrial controllers / IoT hardware |
| Device protocol       | MQTT                                          |
| Transport security    | TLS                                           |
| IoT platform          | AWS IoT Core                                  |
| MQTT broker           | AWS IoT Core managed MQTT broker              |
| Device authentication | X.509 certificates                            |
| Device authorization  | AWS IoT policies                              |
| Device registry       | AWS IoT Core Thing Registry                   |
| Device state          | AWS IoT Device Shadows where required         |
| IoT message routing   | AWS IoT Rules Engine                          |
| Application backend   | NestJS                                        |
| Backend language      | TypeScript                                    |
| Database              | PostgreSQL                                    |
| ORM                   | Prisma                                        |
| Cache                 | Redis                                         |
| Background jobs       | BullMQ                                        |
| Application realtime  | WebSockets                                    |
| Object storage        | Amazon S3                                     |
| Monitoring            | Amazon CloudWatch                             |
| Containerization      | Docker                                        |

AWS IoT Core supports X.509 certificates for device authentication and
AWS IoT policies for controlling device permissions.

---

## 3. Hardware Components

The physical architecture is designed to support the hardware components
identified in the original VEXSUL architecture:

```text
ESP32
RFID Reader
NFC Reader
QR Labels
GPS Module
Temperature Sensor
Vibration Sensor
Battery Monitor
Relay Module
```

Additional industrial sensors may be introduced as the hardware
architecture evolves.

The software architecture must remain capable of supporting simulated
devices before physical hardware is deployed.

---

## 4. Supported Sensors

The VEXSUL telemetry architecture supports:

```text
Battery
Temperature
Humidity
Vibration
Current
Voltage
GPS
Runtime Hours
Speed
Load Cell
```

These correspond to the existing telemetry and simulation architecture.

The canonical sensor identifiers currently used by the frontend
simulation layer are:

```text
battery
temperature
humidity
vibration
current
voltage
gps
runtime_hours
speed
load
```

The `load` identifier represents the Load Cell measurement.

The database telemetry model and simulation system should continue to
use a consistent vocabulary for these measurements.

---

## 5. Supported Equipment

The IoT architecture is intended to support connected industrial
equipment including:

```text
Forklifts
Generators
Conveyors
Cranes
Industrial Vehicles
Warehouse Assets
AGVs
Manufacturing Equipment
```

Equipment categories remain governed by the database architecture.

IoT devices are associated with equipment through the device/equipment
relationship defined in the database architecture.

---

## 6. Device Identity

Each production IoT device must have a unique identity.

The logical VEXSUL device identity includes:

```text
company
site
equipment
device
device_code
mac_address
```

The database remains the authoritative source for VEXSUL business-level
device and equipment relationships.

AWS IoT Core provides the cloud-side device identity through its Thing
Registry and associated certificate/policy configuration.

The conceptual relationship is:

```text
VEXSUL Device
     │
     ├── company
     ├── site
     ├── equipment
     ├── device_code
     └── mac_address
             │
             ▼
       AWS IoT Thing
             │
             ├── X.509 Certificate
             └── IoT Policy
```

Each device should use a unique identity and certificate wherever
practical so that permissions, revocation, replacement, and auditing can
be managed at the individual-device level. AWS recommends unique
certificates/identities for devices to enable fine-grained management
and certificate revocation.

---

## 7. Device Authentication

Production devices authenticate with AWS IoT Core using X.509 client
certificates over TLS.

The conceptual connection is:

```text
ESP32 / Device
      │
      │ X.509 Certificate
      │ TLS
      ▼
AWS IoT Core
      │
      ▼
IoT Policy
      │
      ▼
Authorized MQTT Operations
```

AWS IoT Core requires devices using certificate authentication to have a
registered and active certificate, and the certificate is used to
authenticate the device connection.

AWS IoT policies determine what MQTT operations a device is allowed to
perform, including which topics it may publish to or subscribe to.

AWS credentials must not be embedded into ESP32 firmware for normal
device-to-AWS IoT authentication.

The device private key must remain protected on the device and must
never be transmitted to the frontend or stored in the VEXSUL application
database.

---

## 8. Device Authorization

VEXSUL follows least-privilege authorization.

A device should only be permitted to:

```text
Connect
Publish to its permitted telemetry topics
Subscribe to its permitted command/status topics
Receive authorized device configuration
```

A device must not receive unrestricted access to the VEXSUL MQTT
namespace.

Conceptually:

```text
Device
   │
   ▼
X.509 Certificate
   │
   ▼
AWS IoT Policy
   │
   ▼
Allowed Topic Resources
```

AWS IoT policies explicitly control data-plane operations such as
connecting to the MQTT broker and publishing/subscribing to MQTT topics.

---

## 9. MQTT Architecture

MQTT remains the device communication protocol.

AWS IoT Core provides the managed MQTT broker.

The architecture is:

```text
Device
  │
  │ MQTT over TLS
  ▼
AWS IoT Core
  │
  │ MQTT message routing
  ▼
VEXSUL IoT Integration
```

VEXSUL does **not** deploy or operate an independent MQTT broker.

---

## 10. MQTT Topic Architecture

The previous architecture used broad topics such as:

```text
vexsul/telemetry
vexsul/device/status
vexsul/device/alerts
vexsul/simulation
vexsul/workorders
vexsul/maintenance
```

These remain useful as conceptual domains, but production topic design
must provide device, company, site, environment, and domain scoping.

The authoritative topic structure will follow:

```text
vexsul/{environment}/{company}/{site}/{device}/{domain}/{action}
```

Examples:

```text
vexsul/prod/company-001/site-001/device-001/telemetry
vexsul/prod/company-001/site-001/device-001/status
vexsul/prod/company-001/site-001/device-001/events
vexsul/prod/company-001/site-001/device-001/command
```

Additional domain-specific topics may include:

```text
vexsul/{environment}/{company}/{site}/{device}/alerts
vexsul/{environment}/{company}/{site}/{device}/maintenance
vexsul/{environment}/{company}/{site}/{device}/simulation
```

The final production topic contract must be centralized and shared
between the NestJS backend, simulator, and device firmware.

No production implementation should invent alternative topic structures
without updating the architecture and API contracts.

---

## 11. Telemetry Flow

The authoritative telemetry flow is:

```text
ESP32 / Industrial Device
          │
          │ MQTT over TLS
          ▼
AWS IoT Core
          │
          │ IoT Rules / routing
          ▼
VEXSUL NestJS IoT Integration
          │
          ▼
Telemetry Validation
          │
          ▼
Telemetry Normalization
          │
          ▼
Business Processing
          │
          ├──────────────► PostgreSQL
          │
          ├──────────────► Redis
          │
          └──────────────► BullMQ
                                  │
                                  ▼
                         Background Processing
          │
          ▼
WebSocket Gateway
          │
          ▼
Next.js Dashboard
```

Telemetry messages should contain sufficient information to identify the
source and meaning of the measurement.

The canonical telemetry payload should support:

```text
device_id
timestamp
measurement_type
value
unit
schema_version
event_id
```

Additional metadata may be added where required.

---

## 12. Telemetry Persistence

PostgreSQL remains the authoritative application database.

Telemetry that forms part of the VEXSUL operational record must be
persisted through the NestJS application architecture according to the
database design.

Redis is used for appropriate caching and short-lived operational state.

BullMQ is used for asynchronous processing where telemetry workloads or
derived operations should not block request/processing paths.

The architecture must avoid treating Redis as the permanent system of
record.

---

## 13. Device Command Flow

Commands originate from authorized VEXSUL application users or approved
backend processes.

The frontend must not directly publish privileged MQTT commands.

The authoritative command flow is:

```text
Next.js Dashboard
       │
       ▼
NestJS API
       │
       ▼
Authentication
       │
       ▼
RBAC Authorization
       │
       ▼
Command Validation
       │
       ▼
Command Audit
       │
       ▼
AWS IoT Core
       │
       │ MQTT
       ▼
Device
       │
       │ MQTT acknowledgement/status
       ▼
AWS IoT Core
       │
       ▼
NestJS
       │
       ▼
WebSocket Gateway
       │
       ▼
Next.js Dashboard
```

Every privileged device command should be traceable to:

```text
command_id
user_id / actor_id
device_id
timestamp
command_type
payload
authorization result
execution status
acknowledgement
failure reason
```

---

## 14. Device Status

Devices should communicate operational status through MQTT.

Examples include:

```text
online
offline
idle
active
maintenance
fault
low_battery
```

The final status vocabulary should be governed by the database and
domain model rather than independently defined by each device.

AWS IoT Device Shadows may be used where VEXSUL requires a persistent
cloud representation of the latest desired/reported device state.

Device Shadows are not a replacement for PostgreSQL's historical
business records.

---

## 15. AWS IoT Rules Engine

AWS IoT Rules can be used to route and transform incoming MQTT messages
according to defined VEXSUL requirements.

Conceptually:

```text
Device
  │
  ▼
AWS IoT Core
  │
  ▼
IoT Rules Engine
  │
  ├──► VEXSUL backend integration
  ├──► telemetry processing
  ├──► event processing
  └──► future AWS services where justified
```

AWS IoT Rules should be introduced only where they provide a clear
architectural benefit.

Business-critical VEXSUL domain logic remains in NestJS.

---

## 16. RFID, NFC and QR Identity

RFID, NFC and QR are treated as equipment/user identification
mechanisms rather than replacing the core IoT device identity model.

The application authorization flow remains:

```text
User / Operator
      │
      ▼
RFID / NFC / QR Identity
      │
      ▼
VEXSUL Identity System
      │
      ▼
Company / Site
      │
      ▼
Equipment
      │
      ▼
Equipment Status
      │
      ▼
Maintenance / Authorization Rules
      │
      ▼
Authorized Action
```

The database remains authoritative for the relationship between users,
equipment, devices, and access permissions.

---

## 17. Simulation Integration

The simulation architecture must be capable of producing telemetry
using the same logical schemas expected from physical devices.

Development should therefore support:

```text
Simulation
    │
    ▼
Telemetry Schema
    │
    ├──────────────► Local/Test Processing
    │
    └──────────────► AWS IoT Core
                         │
                         ▼
                    Production-like
                    IoT Integration
```

The simulator should not require physical hardware to validate the
majority of VEXSUL application functionality.

The transition from simulation to physical hardware should preserve:

```text
Telemetry schema
MQTT topic contract
Device identity model
Backend API contract
Database model
Frontend data contract
```

This is a core design constraint of the VEXSUL simulation-first strategy.

---

## 18. Development Architecture

Phase 4 development must minimize unnecessary cloud consumption.

The majority of backend development should be possible locally:

```text
Next.js
   │
   ▼
NestJS
   │
   ├──► Local PostgreSQL
   │
   ├──► Local Redis
   │
   └──► Local BullMQ
```

IoT functionality can initially use:

```text
Device Simulator
      │
      ▼
Mock / Test IoT Integration
      │
      ▼
NestJS
```

AWS IoT Core should be introduced when testing:

```text
Real MQTT connectivity
X.509 certificates
AWS IoT policies
Thing registration
IoT Rules
Device Shadows
Cloud-based telemetry
Real device integration
```

This prevents unnecessary cloud usage while preserving the production
architecture.

---

## 19. Cost Strategy

VEXSUL should avoid unnecessary cloud expenditure during early
development.

AWS IoT Core uses usage-based pricing and does not require a mandatory
minimum usage fee. AWS currently provides an AWS IoT Core Free Tier for
eligible accounts with usage allowances for connectivity, messages,
registry/Device Shadow operations, and rules/actions.

However, VEXSUL must not assume that AWS services remain permanently
free.

Development should therefore prioritize:

```text
Local PostgreSQL
Local Redis
Local NestJS
Local simulation
Automated tests
Mock IoT integrations
Selective AWS IoT testing
```

When AWS resources are introduced, the project should use:

```text
AWS Budgets
Billing alerts
Resource tagging
Environment separation
Least-privilege IAM
CloudWatch monitoring
Development resource cleanup
```

AWS resources should only be introduced when they provide a concrete
development, integration, security, or production benefit.

---

## 20. Production Security Requirements

The production IoT architecture must enforce:

```text
TLS
X.509 device authentication
Per-device identity
Least-privilege IoT policies
Certificate lifecycle management
Secure private-key storage
Topic-level authorization
Backend RBAC
Audit logging
Secrets management
Network security
Monitoring
Alerting
```

Device certificates must support lifecycle operations including:

```text
Provision
Activate
Rotate
Deactivate
Revoke
Replace
Decommission
```

AWS documents certificate activation, deactivation, revocation and
device-specific certificate management as part of the IoT security
model.

---

## 21. Certificate Management

Production devices must not share one universal device certificate.

The preferred model is:

```text
Device A ──► Certificate A
Device B ──► Certificate B
Device C ──► Certificate C
```

This enables VEXSUL to revoke or replace a compromised device without
disabling the entire fleet.

Private keys must remain protected on the device.

Certificate provisioning and rotation must be designed before physical
fleet deployment.

---

## 22. Monitoring and Observability

The production IoT architecture should provide visibility into:

```text
Device connectivity
MQTT message flow
Telemetry failures
Authentication failures
Certificate problems
Authorization failures
Command failures
Processing latency
Backend errors
Queue failures
Database failures
```

AWS CloudWatch should be used for AWS-side monitoring where appropriate.

NestJS application logs and metrics remain responsible for application
and business-level observability.

---

## 23. Failure Handling

The architecture must account for:

```text
Device offline
Network interruption
MQTT connection failure
Certificate expiration
Invalid certificate
Unauthorized topic
Malformed telemetry
Duplicate messages
Delayed messages
Backend unavailable
Database unavailable
Queue failure
WebSocket failure
```

The system must not assume that every MQTT message arrives exactly once
or that every device remains continuously connected.

Device and backend components should therefore be designed with
appropriate retry, acknowledgement, idempotency and failure-handling
strategies.

Exact QoS, retry and offline-buffering policies must be finalized during
Phase 4 implementation based on the specific device and telemetry
requirements.

---

## 24. Superseded MQTT Architecture — EMQX

Earlier VEXSUL documentation and planning referenced **EMQX** as the MQTT
broker.

That architecture is now **SUPERSEDED**.

EMQX is retained only as historical architectural context and must not
be treated as an active production alternative.

The authoritative production MQTT platform is:

**AWS IoT Core.**

No agent, developer, or implementation phase should reintroduce EMQX as
the VEXSUL production MQTT broker unless a new explicit architecture
decision is made and documented.

---

## 25. Superseded Backend Architecture — FastAPI

Earlier VEXSUL architecture documents referenced FastAPI/Python as a
candidate backend.

That architecture is also **SUPERSEDED**.

The authoritative application backend is:

```text
NestJS
TypeScript
PostgreSQL
Prisma
Redis
BullMQ
WebSockets
```

AWS IoT Core is the authoritative IoT platform integrated with the
NestJS backend.

See [`BACKEND_ARCHITECTURE_V3.md`](BACKEND_ARCHITECTURE_V3.md).

---

## 26. Phase 4 Scope Boundary

This document defines the future production IoT architecture.

It does **not** mean that Phase 4 implementation has started.

The following remain unimplemented until Phase 4 authorization:

```text
AWS IoT Core resources
AWS IoT Things
X.509 production certificates
Production IoT policies
Production MQTT topics
AWS IoT Rules
Device Shadows
NestJS IoT module
Physical ESP32 integration
Production telemetry pipeline
Production device provisioning
Production AWS infrastructure
```

No production AWS resources should be provisioned merely because this
document has been updated.

---

## 27. Authoritative Architecture Summary

The final VEXSUL IoT architecture is:

```text
                    VEXSUL IoT ARCHITECTURE

┌───────────────────────┐
│ Physical Device       │
│ ESP32 / Industrial    │
│ Equipment             │
└───────────┬───────────┘
            │
            │ MQTT + TLS
            ▼
┌───────────────────────┐
│ AWS IoT Core          │
│                       │
│ Managed MQTT          │
│ X.509 Identity        │
│ IoT Policies          │
│ Thing Registry        │
│ Device Shadows        │
│ Rules Engine          │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│ VEXSUL NestJS         │
│ apps/api              │
│                       │
│ IoT Integration       │
│ Business Logic        │
│ Authorization         │
│ Telemetry             │
│ Commands              │
│ Alerts                │
│ Audit                 │
└───────────┬───────────┘
            │
     ┌──────┼─────────┐
     │      │         │
     ▼      ▼         ▼
 PostgreSQL Redis    BullMQ
     │
     ▼
 WebSockets
     │
     ▼
┌───────────────────────┐
│ VEXSUL Next.js        │
│ apps/web              │
│                       │
│ Dashboard             │
│ Analytics             │
│ Telemetry             │
│ Maintenance           │
│ Reports               │
└───────────────────────┘
```

The authoritative IoT platform is **AWS IoT Core**.

The authoritative backend is **NestJS**.

The authoritative database is **PostgreSQL**.

The authoritative ORM is **Prisma**.

The authoritative cache is **Redis**.

The authoritative background job system is **BullMQ**.

The authoritative application realtime layer is **WebSockets**.

The authoritative object storage platform is **Amazon S3**.

The device communication protocol is **MQTT over TLS**.

**EMQX and FastAPI are superseded and are not part of the active
architecture.**

Phase 4 implementation remains gated until explicitly authorized.
