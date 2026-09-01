# VEXSUL — Cloud Architecture (AWS)

Status: **Authoritative infrastructure baseline for Phase 4 implementation.**

This document defines the exact AWS service mapping for compute, PostgreSQL hosting, Redis hosting, object storage, secrets, networking, logging, and deployment, in alignment with the "simple enough to build now, professional enough to scale later" principle established in `SOFTWARE_ARCHITECTURE_V3.md`.

---

## 1. Core AWS Service Selections

| Component | AWS Service | Rationale |
|-----------|-------------|-----------|
| **Frontend Compute** | **AWS Amplify Hosting** | Native support for Next.js 16 App Router (SSR, edge caching). Minimal operational overhead compared to running Next.js on ECS. |
| **Backend Compute** | **AWS App Runner** | Managed container service for the NestJS API. Provides simpler deployment and autoscaling than ECS Fargate, while still running the standard Docker container. |
| **Database** | **Amazon RDS for PostgreSQL** | Standard Single-AZ (for staging/development) and Multi-AZ (for production). Predictable costs compared to Aurora Serverless v2 for a steady-state industrial backend. |
| **Caching & Queues** | **Amazon ElastiCache for Redis** | Standard Redis implementation on `t4g.small` instances. Required for BullMQ background jobs and fast transient telemetry caching. |
| **IoT Layer** | **AWS IoT Core** | Fully managed MQTT broker, X.509 device identity, security policies, and TLS-secured communication. Replaces earlier EMQX decision. |
| **File Storage** | **Amazon S3** | Standard object storage for equipment passports, manuals, firmware binaries, and user avatars. Replaces earlier Supabase-first storage consideration. |
| **Secrets Management** | **AWS Secrets Manager** | Secure storage for `DATABASE_URL`, `JWT_SECRET`, and IoT certificates, injected securely into App Runner instances at runtime. |

---

## 2. Infrastructure Architecture Overview

```text
                                     ┌─────────────────────────┐
                                     │     Route 53 (DNS)      │
                                     └──────────┬──────────────┘
                                                │
                          ┌─────────────────────▼─────────────────────┐
                          │               AWS Cloud                   │
                          │                                           │
  ┌─────────────────┐     │  ┌─────────────────┐ ┌─────────────────┐  │
  │ Physical Devices├──MQTT──►  AWS IoT Core   │ │   AWS Amplify   │  │
  └─────────────────┘     │  │ (MQTT & Rules)  │ │ (Next.js Web)   │  │
                          │  └────────┬────────┘ └────────┬────────┘  │
                          │           │                   │           │
                          │  ┌────────▼───────────────────▼────────┐  │
                          │  │               VPC                   │  │
                          │  │                                     │  │
                          │  │  ┌───────────────────────────────┐  │  │
                          │  │  │        AWS App Runner         │  │  │
                          │  │  │ (NestJS API & BullMQ Workers) │  │  │
                          │  │  └──────┬─────────────────┬──────┘  │  │
                          │  │         │                 │         │  │
                          │  │  ┌──────▼─────┐    ┌──────▼──────┐  │  │
                          │  │  │ Amazon RDS │    │ ElastiCache │  │  │
                          │  │  │(PostgreSQL)│    │   (Redis)   │  │  │
                          │  │  └────────────┘    └─────────────┘  │  │
                          │  └─────────────────────────────────────┘  │
                          │                                           │
                          │  ┌─────────────────┐ ┌─────────────────┐  │
                          │  │    Amazon S3    │ │ AWS Secrets     │  │
                          │  │ (Object Storage)│ │     Manager     │  │
                          │  └─────────────────┘ └─────────────────┘  │
                          └───────────────────────────────────────────┘
```

---

## 3. Networking and Security (VPC)

The application infrastructure must reside within an Amazon Virtual Private Cloud (VPC):

* **Public Subnets:** Contain NAT Gateways (and ALBs if transitioning to ECS in the future). AWS App Runner provides its own managed ingress but requires VPC connector access to reach private resources.
* **Private Subnets:** Contain the Amazon RDS PostgreSQL instances and ElastiCache Redis clusters. These must *not* have public IP addresses.
* **Security Groups:** 
  * App Runner VPC connector SG: Egress only.
  * RDS SG: Ingress *only* from the App Runner SG on port `5432`.
  * Redis SG: Ingress *only* from the App Runner SG on port `6379`.

---

## 4. IoT Core Integration Rules

Telemetry ingestion from AWS IoT Core to the NestJS application occurs via the MQTT subscription established inside the NestJS `IotModule`. 

* **Rule Engine (Future proofing):** While NestJS subscribes directly to MQTT via the `vexsul/+/+/+/+/telemetry/#` topic, high-volume production deployments may eventually use AWS IoT Rules to forward raw telemetry directly to Kinesis or DynamoDB if the NestJS worker becomes a bottleneck. In Phase 4, the direct subscription + BullMQ pattern is sufficient.

---

## 5. Observability

* **Logs:** AWS App Runner automatically forwards `stdout` and `stderr` to Amazon CloudWatch Logs. NestJS structured JSON logging is required.
* **Metrics:** CloudWatch provides default metrics for RDS, ElastiCache, and App Runner CPU/Memory utilization.
* **IoT Monitoring:** AWS IoT Core standard metrics must be enabled to track connection failures and authorization denials.

---

## 6. Infrastructure as Code (IaC)

When transitioning to production, the infrastructure should be provisioned declaratively.
* **Terraform / OpenTofu** is recommended for defining the VPC, RDS, Redis, IoT policies, and IAM roles.
* Manual console configuration should be limited to rapid prototyping and proof-of-concepts.
