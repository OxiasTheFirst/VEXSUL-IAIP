import { Module } from "@nestjs/common";
import { IotService } from "./iot.service";
import { IotController } from "./iot.controller";
import { TelemetryQueueModule } from "../queues/telemetry/telemetry-queue.module";

@Module({
  imports: [TelemetryQueueModule.register()],
  controllers: [IotController],
  providers: [IotService],
  exports: [IotService],
})
export class IotModule {}
