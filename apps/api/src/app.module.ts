import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import configuration from "./config/configuration";
import { PrismaModule } from "./common/prisma/prisma.module";
import { HealthModule } from "./modules/health/health.module";

/**
 * Module boundary list — see docs/architecture/BACKEND_ARCHITECTURE_V3.md
 * §3 for the full target structure (auth, users, companies, roles,
 * permissions, sites, equipment, equipment-passports, devices,
 * device-types, telemetry, maintenance, work-orders, inspections,
 * reports, analytics, notifications, alerts, documents, simulation,
 * iot, audit). Only `health` exists so far — every other module is
 * added incrementally, per docs/DEVELOPMENT_STATE.md "Next step".
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    PrismaModule,
    HealthModule,
  ],
})
export class AppModule {}
