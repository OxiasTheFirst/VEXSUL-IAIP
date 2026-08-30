import { Module } from "@nestjs/common";
import { EquipmentCategoriesController, EquipmentController } from "./equipment.controller";
import { EquipmentService } from "./equipment.service";
import { PrismaModule } from "../../common/prisma/prisma.module";

/**
 * Industrial Assets — Equipment Module
 *
 * Implements equipment catalogue, registration, detailed asset view, and categories
 * per docs/architecture/BACKEND_ARCHITECTURE_V3.md §3 and
 * docs/architecture/API_SPECIFICATION_V3.md ("Equipment").
 */
@Module({
  imports: [PrismaModule],
  controllers: [EquipmentController, EquipmentCategoriesController],
  providers: [EquipmentService],
  exports: [EquipmentService],
})
export class EquipmentModule {}
