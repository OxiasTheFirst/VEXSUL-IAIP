import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { QUEUE_VERIFICATION } from "../queue.constants";
import { VerificationProducer } from "./verification.producer";
import { VerificationConsumer } from "./verification.consumer";
import { VerificationController } from "./verification.controller";

@Module({
  imports: [
    BullModule.registerQueue({
      name: QUEUE_VERIFICATION,
    }),
  ],
  controllers: [VerificationController],
  providers: [VerificationProducer, VerificationConsumer],
  exports: [VerificationProducer],
})
export class VerificationQueueModule {}
