import { Controller, Get } from "@nestjs/common";

/**
 * GET /api/v1/health — liveness probe. Deliberately does not touch the
 * database: this endpoint's job is to prove the NestJS process itself
 * is up, independent of whether Postgres/Prisma are reachable. A
 * separate readiness check (DB-aware) is a documented next step, not
 * added yet — see docs/DEVELOPMENT_STATE.md.
 */
@Controller("health")
export class HealthController {
  @Get()
  check() {
    const isRedisUp = process.env.REDIS_AVAILABLE === "true";
    return {
      status: isRedisUp ? "ok" : "degraded",
      service: "@vexsul/api",
      redis: isRedisUp ? "up" : "unavailable",
      timestamp: new Date().toISOString(),
    };
  }
}
