import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

/**
 * Global module — PrismaService is available for injection anywhere
 * without every feature module needing to import PrismaModule
 * explicitly. Matches common NestJS + Prisma convention.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
