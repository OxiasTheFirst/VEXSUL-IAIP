import { Controller, Get } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";

/**
 * GET /api/v1/health — liveness probe. Deliberately does not touch the
 * database: this endpoint's job is to prove the NestJS process itself
 * is up, independent of whether Postgres/Prisma are reachable.
 */
@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  checkLiveness() {
    return {
      status: "ok",
      service: "@vexsul/api",
      timestamp: new Date().toISOString(),
    };
  }

  @Get("ready")
  async checkReadiness() {
    const isRedisUp = process.env.REDIS_AVAILABLE === "true";
    let dbStatus = "up";
    
    try {
      await this.prisma.client.$queryRaw`SELECT 1`;
    } catch (e) {
      dbStatus = "unavailable";
    }

    return {
      status: (isRedisUp && dbStatus === "up") ? "ok" : "degraded",
      service: "@vexsul/api",
      redis: isRedisUp ? "up" : "unavailable",
      database: dbStatus,
      timestamp: new Date().toISOString(),
    };
  }
}
