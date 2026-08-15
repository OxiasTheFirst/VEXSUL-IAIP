/**
 * Wraps the shared @vexsul/database Prisma client for NestJS's DI and
 * lifecycle hooks. This is the ONLY place apps/api should import
 * @vexsul/database from — inject PrismaService into feature modules
 * rather than importing the package directly, so connection lifecycle
 * stays centralized.
 *
 * NOTE: as of this foundation phase, the Prisma client has not been
 * generated against the actual schema in this sandboxed dev
 * environment (binaries.prisma.sh is outside the network allowlist —
 * see packages/database/README.md and docs/DEVELOPMENT_STATE.md
 * "Known issues"). `prisma generate` must be run in an environment
 * with access to that domain before this service will have real,
 * schema-specific types/methods available.
 */
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { prisma } from "@vexsul/database";

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  readonly client = prisma;

  async onModuleInit() {
    try {
      await this.client.$connect();
    } catch (error) {
      // Deliberately does not rethrow: this foundation phase needs the
      // HTTP server to boot and answer GET /health even when Postgres
      // isn't reachable or the Prisma client hasn't been generated yet
      // (see this package's own header comment). Any module that
      // actually needs the database will surface a clear error on its
      // own first query — this just stops that from taking down the
      // entire process at startup.
      this.logger.error(
        "Prisma failed to connect at startup — the API will still boot, but any database-backed route will fail until this is resolved.",
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async onModuleDestroy() {
    await this.client.$disconnect().catch(() => undefined);
  }
}
