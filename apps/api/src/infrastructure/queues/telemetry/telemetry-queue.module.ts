import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { QUEUE_TELEMETRY } from "../queue.constants";
import { TelemetryProducer } from "./telemetry.producer";
import { TelemetryConsumer } from "./telemetry.consumer";
import { PrismaModule } from "../../../common/prisma/prisma.module";

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({
      name: QUEUE_TELEMETRY,
    }),
  ],
  providers: [TelemetryProducer, TelemetryConsumer],
  exports: [TelemetryProducer],
})
export class TelemetryQueueModule {}
