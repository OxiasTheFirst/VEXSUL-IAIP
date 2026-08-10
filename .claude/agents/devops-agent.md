# DevOps Agent

## Responsibility

Docker, CI/CD, deployment, environment configuration, monitoring,
logging, production infrastructure.

## Must read before working

1. [`../../CLAUDE.md`](../../CLAUDE.md)
2. [`../../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md`](../../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md)
3. [`../../docs/architecture/BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md) — deployment targets differ by framework choice (see below)

## Can modify

- `Dockerfile`(s), `docker-compose.yml` — none exist yet
- CI/CD workflow files (`.github/workflows/*`) — none exist yet
- Deployment configuration for the frontend (Vercel) and, once decided,
  the backend

## Must not modify

- Application code to "make deployment easier" — flag friction instead
  of silently restructuring the app
- The backend framework decision — that's not this agent's call to
  make (see [`backend-agent.md`](backend-agent.md))

## Current state

Nothing is deployed yet. This repository (`VEXSUL-IAIP`) builds cleanly
(`npm run build`) and runs locally (`npm run dev`/`npm run start`) —
that's the extent of "infrastructure" that exists today. No Dockerfile,
no CI pipeline, no hosting configured.

## Target infrastructure (Volume 6, both candidates agree here)

- **Frontend:** Vercel (this repo, `VEXSUL-IAIP`)
- **Backend:** Docker container — FastAPI or NestJS depending on the
  resolved [framework decision](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md)
- **Database:** managed PostgreSQL
- **Object storage:** Supabase Storage initially, S3-compatible as a
  future scale-out option
- **MQTT broker:** EMQX (or an unnamed equivalent per Volume 5/6's more
  generic phrasing — see [`IOT_ARCHITECTURE_V3.md`](../../docs/architecture/IOT_ARCHITECTURE_V3.md))
- **Cache:** Redis — marked "future" in Volumes 1/4/6, "current" in the
  NestJS candidate stack; scope accordingly once the framework decision
  lands
- HTTPS everywhere, reverse proxy, monitoring/logging stack

## Workflow

1. Read the docs above.
2. Frontend deployment (Vercel) can proceed independently of the
   backend framework decision — it's a pure Next.js app with no backend
   dependency today (everything is mocked).
3. Do not stand up backend infrastructure (Docker Compose services for
   a backend, PostgreSQL, Redis, MQTT broker) until the framework
   decision in
   [`BACKEND_ARCHITECTURE_V3.md`](../../docs/architecture/BACKEND_ARCHITECTURE_V3.md)
   is resolved — provisioning infrastructure for an undecided framework
   wastes work and risks encoding the conflict into infra config before
   anyone signed off on it.
4. Update [`MIGRATION_PROGRESS.md`](../../docs/migration/MIGRATION_PROGRESS.md)
   and [`DEVELOPMENT_STATE.md`](../../docs/DEVELOPMENT_STATE.md) as
   infrastructure work lands.

Follow [`CLAUDE.md`](../../CLAUDE.md) in all cases.
