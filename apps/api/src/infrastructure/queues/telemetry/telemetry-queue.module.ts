import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { QUEUE_TELEMETRY } from "../queue.constants";
import { TelemetryProducer } from "./telemetry.producer";
import { TelemetryConsumer } from "./telemetry.consumer";
import { PrismaModule } from "../../../common/prisma/prisma.module";
import { WebsocketsModule } from "../../websockets/websockets.module";

@Module({
  imports: [
    PrismaModule,
    WebsocketsModule,
    BullModule.registerQueue({
      name: QUEUE_TELEMETRY,
    }),
  ],
  providers: [TelemetryProducer, TelemetryConsumer],
  exports: [TelemetryProducer],
})
export class TelemetryQueueModule {}
