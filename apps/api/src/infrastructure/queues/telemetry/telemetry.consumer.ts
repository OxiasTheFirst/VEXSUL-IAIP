import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job } from "bullmq";
import { QUEUE_TELEMETRY } from "../queue.constants";
import { PrismaService } from "../../../common/prisma/prisma.service";
import { TelemetryJobPayload } from "./telemetry.producer";
import { TelemetryGateway } from "../../websockets/telemetry.gateway";

@Processor(QUEUE_TELEMETRY)
export class TelemetryConsumer extends WorkerHost {
  private readonly logger = new Logger(TelemetryConsumer.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: TelemetryGateway,
  ) {
    super();
  }

  async process(job: Job<TelemetryJobPayload>): Promise<any> {
    const { topicContext, payload } = job.data;
    
    this.logger.debug(`Processing telemetry job ${job.id} for device: ${topicContext.deviceCode}`);

    try {
      // 1. Resolve and verify the device through PostgreSQL
      // The topic is authoritative for identity.
      const device = await this.prisma.client.device.findFirst({
        where: {
          deviceCode: topicContext.deviceCode,
          company: { code: topicContext.companyCode },
          site: { code: topicContext.siteCode },
        },
        include: {
          company: true,
          site: true,
        },
      });

      if (!device) {
        this.logger.warn(`Unauthorized or unknown device context: ${topicContext.companyCode}/${topicContext.siteCode}/${topicContext.deviceCode}. Dropping message.`);
        return { success: false, reason: "Device validation failed" };
      }

      if (!device.equipmentId) {
        this.logger.warn(`Device ${topicContext.deviceCode} is not linked to any equipment. Dropping message.`);
        return { success: false, reason: "No equipment assigned" };
      }

      const recordedAt = payload.timestamp ? new Date(payload.timestamp) : new Date();

      // 2. Persist telemetry and sensor reading
      await this.prisma.client.$transaction(async (tx) => {
        // Create the base telemetry record
        const telemetry = await tx.telemetry.create({
          data: {
            equipmentId: device.equipmentId!,
            deviceId: device.id,
            recordedAt,
            // Depending on measurementType, we could map to specific columns, 
            // but for a generalized approach, we also insert into sensorReadings.
          },
        });

        // Create the specific sensor reading
        await tx.sensorReading.create({
          data: {
            telemetryId: telemetry.id,
            sensorName: payload.measurementType,
            sensorType: payload.measurementType,
            sensorValue: payload.value,
            sensorUnit: payload.unit,
            recordedAt,
          },
        });
      });

      // 3. Broadcast to websockets
      const telemetryFrame = {
        equipmentId: device.equipmentId!,
        recordedAt: recordedAt.toISOString(),
        readings: {
          [payload.measurementType]: {
            sensor: payload.measurementType,
            value: payload.value,
            unit: payload.unit,
            type: payload.measurementType,
          }
        }
      };

      this.gateway.server.to(`company:${topicContext.companyCode}`).emit("vexsul/telemetry", telemetryFrame);

      // 4. Threshold checking for Alerts
      if (payload.measurementType === 'temperature' && payload.value > 80) {
        this.logger.warn(`Temperature threshold breached for device ${topicContext.deviceCode}: ${payload.value}`);
        
        const alert = await this.prisma.client.alert.create({
          data: {
            companyId: device.companyId,
            siteId: device.siteId,
            equipmentId: device.equipmentId,
            alertCode: `TEMP_HIGH_${Date.now()}`,
            title: 'High Temperature Detected',
            description: `Temperature reached ${payload.value}${payload.unit}`,
            priority: 'high',
            sourceModule: 'telemetry',
            triggerCondition: 'temperature > 80',
          }
        });

        await this.prisma.client.notification.create({
          data: {
            companyId: device.companyId,
            alertId: alert.id,
            title: alert.title,
            message: alert.description || '',
            channel: 'in_app',
            recipientType: 'company_admins',
            recipientIdentifier: device.companyId,
          }
        });
        
        // Broadcast alert notification via WebSocket
        this.gateway.server.to(`company:${topicContext.companyCode}`).emit("vexsul/alert", alert);
      }

      this.logger.log(`Successfully processed telemetry for device ${topicContext.deviceCode}`);
      return { success: true, processedAt: new Date().toISOString() };
    } catch (error) {
      this.logger.error(`Failed to process telemetry job ${job.id}`, error);
      throw error;
    }
  }
}
