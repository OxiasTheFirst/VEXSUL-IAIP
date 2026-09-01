import { Injectable, Logger } from "@nestjs/common";
import { InjectQueue } from "@nestjs/bullmq";
import { Queue } from "bullmq";
import { QUEUE_VERIFICATION } from "../queue.constants";

@Injectable()
export class VerificationProducer {
  private readonly logger = new Logger(VerificationProducer.name);

  constructor(
    @InjectQueue(QUEUE_VERIFICATION)
    private readonly verificationQueue: Queue,
  ) {}

  async enqueueVerificationJob(payload: { message: string; timestamp: string }) {
    this.logger.log(`Enqueuing verification job: ${payload.message}`);
    const job = await this.verificationQueue.add("verify-job", payload);
    return {
      jobId: job.id,
      status: "enqueued",
    };
  }
}
