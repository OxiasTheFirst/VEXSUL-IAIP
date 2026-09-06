import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import configuration from "./config/configuration";
import { PrismaModule } from "./common/prisma/prisma.module";
import { HealthModule } from "./modules/health/health.module";
import { EquipmentModule } from "./modules/equipment/equipment.module";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { RolesModule } from "./modules/roles/roles.module";
import { DevicesModule } from "./modules/devices/devices.module";
import { WorkOrdersModule } from "./modules/work-orders/work-orders.module";
import { MaintenanceModule } from "./modules/maintenance/maintenance.module";
import { TelemetryModule } from "./modules/telemetry/telemetry.module";
import { QueuesModule } from "./infrastructure/queues/queues.module";
import { VerificationQueueModule } from "./infrastructure/queues/verification/verification-queue.module";
import { IotModule } from "./infrastructure/iot/iot.module";
import { WebsocketsModule } from "./infrastructure/websockets/websockets.module";

import { NotificationsModule } from "./modules/notifications/notifications.module";
import { ReportsModule } from "./modules/reports/reports.module";
import { CompaniesModule } from "./modules/companies/companies.module";

/**
 * Module boundary list — see docs/architecture/BACKEND_ARCHITECTURE_V3.md
 * §3 for the full target structure.
 * HealthModule, EquipmentModule, AuthModule, UsersModule, RolesModule, DevicesModule, WorkOrdersModule, MaintenanceModule, TelemetryModule, NotificationsModule, ReportsModule are active.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    PrismaModule,
    QueuesModule.register(),
    VerificationQueueModule.register(),
    IotModule,
    WebsocketsModule,
    HealthModule,
    EquipmentModule,
    AuthModule,
    UsersModule,
    RolesModule,
    DevicesModule,
    WorkOrdersModule,
    MaintenanceModule,
    TelemetryModule,
    NotificationsModule,
    ReportsModule,
    CompaniesModule,
  ],
})
export class AppModule {}

