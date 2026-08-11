# `infrastructure/` — VEXSUL Infrastructure (scaffolding)

Deployment and infrastructure-as-code for VEXSUL, organized by concern.
**Nothing here is implemented yet** — no Dockerfiles, no MQTT broker
config, no Redis config, no deployment pipelines. This directory exists
so the boundary is obvious once Phase 4 needs it.

| Folder | Will contain |
|---|---|
| [`docker/`](docker/) | `Dockerfile`s for `apps/api` (and `apps/simulation` if it needs one), `docker-compose.yml` for local full-stack dev |
| [`mqtt/`](mqtt/) | EMQX (or equivalent) broker configuration, topic ACLs |
| [`redis/`](redis/) | Redis configuration, once the [backend framework decision](../docs/architecture/BACKEND_ARCHITECTURE_V3.md) confirms whether it's in current or future scope |
| [`deployment/`](deployment/) | CI/CD workflows, environment-specific deployment config |

See [`../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md` §9](../docs/architecture/SOFTWARE_ARCHITECTURE_V3.md#9-deployment-layers-volume-6-summarized)
and [`../.claude/agents/devops-agent.md`](../.claude/agents/devops-agent.md)
before adding anything here. `apps/web` deploys independently to Vercel
and does not need anything in this directory — it's purely for the
backend/simulation/database side of the stack.
