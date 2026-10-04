# VEXSUL IAIP — Phase 6D Production Deployment Strategy

Status: **AUDIT FINALIZED — READY FOR IMPLEMENTATION (PHASE 6D.3)**

This document outlines the final, implementation-ready architecture and migration strategy for moving the VEXSUL Industrial Intelligence Assistant Platform into a production AWS environment. 

This strategy adheres to the project's strict separation of environments and assumes a **fresh production provisioning** for infrastructure.

---

## 1. Final Target Architecture

The production architecture replaces local/development services with managed cloud equivalents. 

```text
Internet
↓
Vercel
↓ HTTPS/API
Application Load Balancer
↓
ECS Fargate — NestJS
├── RDS PostgreSQL
├── ElastiCache Redis
├── AWS IoT Core
├── Secrets Manager
└── CloudWatch
```

### 1.1 Core Services Map
| Component | Development State | Production Target |
|-----------|------------------|-------------------------|
| **Frontend** | `localhost:3000` (Next.js) | **Vercel** |
| **Backend** | `localhost:3001` (NestJS) | **Amazon ECS on Fargate** (Containerized NestJS task) |
| **Database** | Local PostgreSQL 15 | **Amazon RDS for PostgreSQL** (Private Subnet) |
| **Cache/Queue** | Hosted Redis | **Amazon ElastiCache for Redis-compatible service** (Private Subnet, TLS enabled) |
| **IoT Platform** | AWS IoT Core (Dev Certs) | **AWS IoT Core** (Prod Certs) |
| **Secrets** | `.env` files / Local `certs/` | **AWS Secrets Manager** (Injected as ENV vars into ECS) |
| **Load Balancer** | None | **Application Load Balancer (ALB)** (For ECS routing & SSL termination) |

Supporting AWS Infrastructure: ECR, VPC, Security Groups, IAM, ACM, DNS, CloudWatch.

---

## 2. Network & Security Topology (VPC)

The application infrastructure will be deployed within a VPC boundary:
* **Public Subnets:** 
  * ALB (Application Load Balancer) for inbound internet traffic routing to ECS.
* **Private Application Subnets:** 
  * ECS Fargate Tasks (NestJS Backend).
* **Private Database Subnets:**
  * Amazon RDS (PostgreSQL).
  * Amazon ElastiCache (Redis).
* **Security Groups (SG):**
  * **ALB SG:** Allow inbound `443` (HTTPS) from Internet.
  * **ECS SG:** Allow inbound backend port from ALB SG *only*.
  * **RDS SG:** Allow inbound `5432` from ECS SG *only*.
  * **Redis SG:** Allow inbound `6379` (or `6380` for TLS) from ECS SG *only*.

### 2.1 ElastiCache TLS Configuration
The NestJS application handles Redis TLS connection using the `REDIS_TLS="true"` environment variable. When connected to Amazon ElastiCache with "in-transit encryption" enabled, this variable must be set to `true`.

### Outbound Internet Access
For outbound internet access from private ECS tasks (e.g., reaching AWS IoT Core), compare these options based on availability and cost:
* **Option A:** NAT Gateway.
* **Option B:** NAT Gateway + VPC Endpoints where appropriate.
* **Option C:** Minimal development/staging topology (e.g., single NAT).
Do not automatically require two NAT gateways for initial deployment.

---

## 3. Application Architecture Adjustments

### 3.1 Socket.IO Scaling Model
**Initial Production Deployment:**
Use **ECS desired count = 1**. This keeps the first production deployment simple and avoids introducing distributed realtime synchronization before it is required.

**Sticky Sessions vs Event Synchronization:**
ALB Target Group Stickiness (Session Affinity) is useful for maintaining a client connection to a specific ECS task, but it **does NOT synchronize** Socket.IO events between different tasks. 

**Future Horizontal Scaling (Deferred):**
When ECS scales beyond one task, a proper Socket.IO cross-instance adapter (such as the Redis adapter) must be evaluated and implemented. Do not implement the Redis adapter now.

### 3.2 AWS IoT Backend Authentication
**Decision:** Keep **X.509** as the currently proven production candidate.

* **Option A — Continue X.509 (Selected):** Store certificate and private key in AWS Secrets Manager and inject them into ECS. This is already proven by Phase 6B/6C and compatible with current MQTT architecture. Disadvantages include secret rotation complexity.
  * **Injection Strategy for ECS:** The NestJS `IotModule` has been refactored to support direct environment variable injection. By mapping Secrets Manager values to `AWS_IOT_KEY_PEM`, `AWS_IOT_CERT_PEM`, and `AWS_IOT_CA_PEM` in the ECS Task Definition, the container will authenticate natively without requiring a wrapper script to write certificates to disk.
* **Option B — IAM/SigV4-based authentication (Under Investigation):** Avoids private certificate storage by using AWS workload identity. May require MQTT/WebSocket/SigV4 implementation changes and has not been validated. Deferred for future investigation.

### 3.3 Redis Architecture Sizing
Development testing utilized a hosted Redis service. Production will transition to Amazon ElastiCache.
Sizing is not locked. It must be finalized before provisioning based on:
* initial candidate profiling
* workload measurement
* telemetry throughput
* BullMQ concurrency
* queue and failed-job retention
* memory usage
* scaling requirements

---

## 4. Prisma Database Migration Strategy

The project historically used `prisma db push` during development, so the production migration baseline must be created safely. Do NOT simply run `prisma migrate dev --name init` against the current development database.

**Production Migration Baseline Workflow:**
1. Inspect current Prisma schema.
2. Inspect existing migration history (none exists).
3. Create/use a completely fresh empty PostgreSQL database for migration-baseline generation.
4. Generate the initial migration from the authoritative current schema using an appropriate Prisma baseline workflow.
5. Inspect the generated SQL.
6. Verify tables, indexes, constraints, enums, relations and other schema objects.
7. Do NOT apply it to the existing development database merely to make history appear clean.
8. Production deployments will use `prisma migrate deploy`.
9. Future schema changes must use reviewed Prisma migrations.

---

## 5. Next Phase: 6D.3 Implementation Plan

The Phase 6D.2 architecture audit is complete. Phase 6D.3 has NOT started.
Phase 6D.3 will execute code-level adjustments (e.g., Dockerfile creation, Prisma baseline, IoT and Redis configuration changes) without provisioning the infrastructure yet.
