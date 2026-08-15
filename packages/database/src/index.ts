/**
 * Lazily-constructed singleton Prisma client. Import `prisma` from this
 * package instead of instantiating `new PrismaClient()` per-module —
 * avoids exhausting PostgreSQL connections under NestJS's module
 * system (which can otherwise construct a client per module instance
 * in dev with hot reload).
 *
 * Construction is deferred behind a Proxy rather than happening at
 * module-import time. This matters for the current foundation phase:
 * `apps/api`'s HTTP layer (config, routing, health check) should be
 * able to boot and prove itself even in an environment where
 * `prisma generate` hasn't been run yet (e.g. this sandbox, where
 * binaries.prisma.sh is outside the network allowlist — see
 * packages/database/README.md). The real "client not initialized"
 * error still surfaces, just at first actual use (e.g.
 * `PrismaService.onModuleInit`'s `$connect()`) instead of crashing the
 * whole process before a single route can even register.
 *
 * Only `apps/api` (or, later, dedicated worker processes) should import
 * this package — see README.md for the access boundary. `apps/web` and
 * `apps/simulation` must never import `@vexsul/database` directly.
 */
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function getClient(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient();
  }
  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    return Reflect.get(getClient(), prop, receiver);
  },
});

export * from "@prisma/client";
