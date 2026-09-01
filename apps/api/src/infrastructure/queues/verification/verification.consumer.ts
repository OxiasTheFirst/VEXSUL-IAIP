import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job } from "bullmq";
import { QUEUE_VERIFICATION } from "../queue.constants";

@Processor(QUEUE_VERIFICATION)
export class VerificationConsumer extends WorkerHost {
  private readonly logger = new Logger(VerificationConsumer.name);

  async process(job: Job<any, any, string>): Promise<any> {
    this.logger.log(`Processing job ${job.id} of type ${job.name} with data:`, job.data);
    // Simulate some work
    await new Promise((resolve) => setTimeout(resolve, 1000));
    this.logger.log(`Successfully completed job ${job.id}`);
    return { success: true, processedAt: new Date().toISOString() };
  }
}
