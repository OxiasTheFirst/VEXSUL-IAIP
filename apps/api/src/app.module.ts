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

/**
 * Module boundary list — see docs/architecture/BACKEND_ARCHITECTURE_V3.md
 * §3 for the full target structure.
 * HealthModule, EquipmentModule, AuthModule, UsersModule, RolesModule, DevicesModule, WorkOrdersModule, MaintenanceModule are active.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    PrismaModule,
    HealthModule,
    EquipmentModule,
    AuthModule,
    UsersModule,
    RolesModule,
    DevicesModule,
    WorkOrdersModule,
    MaintenanceModule,
  ],
})
export class AppModule {}

