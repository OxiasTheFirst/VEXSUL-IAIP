# VEXSUL — Cloud Infrastructure & Deployment Architecture

**Phase 6: Authoritative Cloud Infrastructure Plan**

This document outlines the authoritative cloud architecture and deployment plan for VEXSUL IAIP. It evaluates required AWS services and provides the deployment topology to maintain enterprise-grade reliability without unnecessary complexity.

## A. Current Architecture
VEXSUL is currently a modular monolith with a Next.js 16 frontend (`apps/web`) and a NestJS backend (`apps/api`). It relies on PostgreSQL (via Prisma) for relational data, Redis for queues (via BullMQ), and Socket.IO for real-time telemetry. An AWS IoT Core integration is implemented in code but resources have not been created yet.

## B. Target Production Architecture
The goal is to deploy VEXSUL using a simple, reliable, and scalable topology on AWS, ensuring tenant data isolation, secure device communication, and performant frontend delivery.

**Topology:**
```text
Internet
   │
   ├── [Vercel or AWS Amplify] -> Next.js frontend (Static + ISR/SSR)
   │
   └── [AWS Application Load Balancer] -> [AWS ECS/Fargate or Elastic Beanstalk] -> NestJS API
          │
          ├── [Amazon RDS] -> PostgreSQL (Primary Data Store)
          ├── [Amazon ElastiCache] -> Redis (BullMQ queues, Caching)
          ├── [NestJS WebSocket Gateway] -> Socket.IO (Real-time to UI)
          │
          └── [AWS IoT Core] (MQTT Broker)
                 │
                 └── [Industrial Devices / Simulator]
```

## C. Required Cloud Services
1. **AWS IoT Core**: MQTT message broker for secure, bidirectional communication with industrial devices.
2. **Amazon RDS for PostgreSQL**: Relational database for core platform and industrial assets data.
3. **Amazon ElastiCache for Redis**: In-memory data store for BullMQ background jobs and fast transient caching.
4. **Application Hosting**: AWS ECS (Fargate) or Elastic Beanstalk for running the containerized NestJS backend reliably.
5. **Frontend Hosting**: Vercel (preferred for Next.js) or AWS Amplify.

## D. Why Each Service Is Required
- **AWS IoT Core**: Provides out-of-the-box X.509 certificate authentication, managed MQTT scalability, and secure device onboarding without managing an EMQX cluster.
- **PostgreSQL (RDS)**: Required for the structured relational models (tenants, assets, RBAC) defined in the Prisma schema.
- **Redis (ElastiCache)**: Required by `@nestjs/bullmq` for decoupling heavy telemetry ingestion and background reporting jobs from the main event loop.
- **Container Hosting**: NestJS requires a Node.js runtime capable of scaling horizontally while handling persistent WebSocket connections.

## E. Services That Are Optional
- **Amazon S3**: For storing document uploads (Equipment Passports) and exported report CSVs. Currently planned, but the platform functions without it for Phase 6 MVP.

## F. Services Explicitly NOT Required
- **AWS Lambda / API Gateway**: VEXSUL is intentionally designed as a modular monolith in NestJS to avoid microservice sprawl and complex serverless cold-start issues.
- **Amazon DynamoDB**: Telemetry is currently stored efficiently enough in PostgreSQL (with future partitioning if needed). No NoSQL requirement exists yet.
- **Amazon EKS (Kubernetes)**: Too much operational overhead for the current project phase. Fargate/ECS is sufficient.

## G. Estimated Infrastructure Complexity
**Low to Medium.** The architecture relies on standard managed services (RDS, ElastiCache, IoT Core) and straight-forward container orchestration for the backend. No complex service mesh or event-driven serverless architectures are needed.

## H. Security Considerations
- **JWT Secret**: Must be injected securely via AWS Secrets Manager or Parameter Store.
- **Database/Redis Credentials**: Must be injected securely into the NestJS runtime environment.
- **AWS IoT Keys**: The backend requires IAM permissions (or standard keys in local dev) to interact with IoT Core. Private keys for devices/simulators must never be committed.
- **Tenant Isolation**: PostgreSQL enforces this via `companyId` foreign keys; Socket.IO enforces this by scoping rooms to `company:${companyId}`.

## I. Environment Variables Required
- `DATABASE_URL`
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`
- `JWT_SECRET`
- `AWS_IOT_ENDPOINT`, `AWS_IOT_ENABLED`
- `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
- `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_WS_URL`

## J. Secrets That Must Never Enter Git
- AWS IAM Access Keys and Secret Keys.
- AWS IoT Device Certificates (`*-certificate.pem.crt`), Private Keys (`*-private.pem.key`), and Root CAs.
- JWT Secrets and Database Passwords.

## K. Deployment Dependencies
- Docker (for containerizing NestJS).
- CI/CD pipeline (e.g., GitHub Actions) to run Prisma migrations (`npx prisma migrate deploy`) before zero-downtime application rollouts.

## L. Local Development Dependencies
- Docker Desktop or equivalent to run local PostgreSQL and Redis containers.
- AWS IoT certificates (if testing live ingestion, otherwise it gracefully degrades).

## M. Production Readiness Gaps
- Actual provisioning of the AWS environment (VPC, RDS, ElastiCache, ECS/EB).
- S3 integration code is unwritten.
- IoT Core Thing / Certificate / Policy provisioning process needs automation or documentation.
- Database migrations need to be run against a real PostgreSQL instance.
