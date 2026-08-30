import { Module } from "@nestjs/common";
import { DevicesController, DeviceTypesController } from "./devices.controller";
import { DevicesService } from "./devices.service";

@Module({
  controllers: [DevicesController, DeviceTypesController],
  providers: [DevicesService],
  exports: [DevicesService],
})
export class DevicesModule {}
