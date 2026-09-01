import { Injectable, Logger } from "@nestjs/common";
import { InjectQueue } from "@nestjs/bullmq";
import { Queue } from "bullmq";
import { QUEUE_TELEMETRY } from "../queue.constants";
import { MqttTelemetryDto } from "../../iot/dto/mqtt-telemetry.dto";

export interface TelemetryJobPayload {
  topicContext: {
    environment: string;
    companyCode: string;
    siteCode: string;
    deviceCode: string;
  };
  payload: MqttTelemetryDto;
}

@Injectable()
export class TelemetryProducer {
  private readonly logger = new Logger(TelemetryProducer.name);

  constructor(
    @InjectQueue(QUEUE_TELEMETRY)
    private readonly telemetryQueue: Queue,
  ) {}

  async enqueueTelemetryJob(data: TelemetryJobPayload) {
    this.logger.debug(`Enqueuing telemetry job for device: ${data.topicContext.deviceCode}`);
    const job = await this.telemetryQueue.add("process-telemetry", data, {
      removeOnComplete: true,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      }
    });
    return {
      jobId: job.id,
      status: "enqueued",
    };
  }
}
