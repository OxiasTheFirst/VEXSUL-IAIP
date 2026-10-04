import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as mqtt from "mqtt";
import * as fs from "fs";
import { AppConfig } from "../../config/configuration";
import { TelemetryProducer } from "../queues/telemetry/telemetry.producer";

@Injectable()
export class IotService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(IotService.name);
  private client: mqtt.MqttClient | null = null;

  constructor(
    private readonly configService: ConfigService<AppConfig>,
    private readonly telemetryProducer: TelemetryProducer
  ) {}

  onModuleInit() {
    const iotConfig = this.configService.get("aws.iot", { infer: true });

    if (!iotConfig?.enabled) {
      this.logger.log("AWS IoT integration is intentionally disabled (AWS_IOT_ENABLED=false). Skipping connection.");
      return;
    }

    if (!iotConfig.endpoint) {
      this.logger.error("AWS IoT is enabled, but endpoint is missing. IoT will remain unavailable.");
      return;
    }

    const hasPaths = !!(iotConfig.keyPath && iotConfig.certPath && iotConfig.caPath);
    const hasPems = !!(process.env.AWS_IOT_KEY_PEM && process.env.AWS_IOT_CERT_PEM && process.env.AWS_IOT_CA_PEM);

    if (!hasPaths && !hasPems) {
      this.logger.error("AWS IoT is enabled, but neither certificate file paths nor environment variables (PEM strings) are fully provided.");
      return;
    }

    try {
      let key: Buffer;
      let cert: Buffer;
      let ca: Buffer;

      // Check if we have raw strings injected from Secrets Manager
      if (process.env.AWS_IOT_KEY_PEM && process.env.AWS_IOT_CERT_PEM && process.env.AWS_IOT_CA_PEM) {
        this.logger.log("Using AWS IoT credentials from environment variables (Secrets Manager injection)...");
        key = Buffer.from(process.env.AWS_IOT_KEY_PEM);
        cert = Buffer.from(process.env.AWS_IOT_CERT_PEM);
        ca = Buffer.from(process.env.AWS_IOT_CA_PEM);
      } else if (iotConfig.keyPath && iotConfig.certPath && iotConfig.caPath) {
        this.logger.log(`Using AWS IoT credentials from local file paths...`);
        key = fs.readFileSync(iotConfig.keyPath);
        cert = fs.readFileSync(iotConfig.certPath);
        ca = fs.readFileSync(iotConfig.caPath);
      } else {
        this.logger.error("AWS IoT is enabled, but neither PEM strings nor file paths are fully provided.");
        return;
      }

      this.logger.log(`Connecting to AWS IoT Core at ${iotConfig.endpoint}...`);

      this.client = mqtt.connect(`mqtts://${iotConfig.endpoint}`, {
        key,
        cert,
        ca,
        clientId: iotConfig.clientId,
        reconnectPeriod: 5000,
      });

      this.client.on("connect", () => {
        this.logger.log("Successfully connected to AWS IoT Core");
        // Subscribe to telemetry topic: vexsul/{environment}/{companyCode}/{siteCode}/{deviceCode}/telemetry/#
        this.client?.subscribe("vexsul/+/+/+/+/telemetry/#", (err) => {
          if (err) {
            this.logger.error("Failed to subscribe to telemetry topics", err);
          } else {
            this.logger.log("Subscribed to telemetry topics");
          }
        });
      });

      this.client.on("reconnect", () => {
        this.logger.warn("Reconnecting to AWS IoT Core...");
      });

      this.client.on("close", () => {
        this.logger.warn("AWS IoT Core connection closed");
      });

      this.client.on("offline", () => {
        this.logger.warn("AWS IoT Core client went offline");
      });

      this.client.on("error", (error) => {
        this.logger.error("AWS IoT Core connection error", error);
      });

      this.client.on("message", (topic, payload) => {
        this.handleMessage(topic, payload);
      });
    } catch (error) {
      this.logger.error("Failed to initialize AWS IoT connection. Check certificate paths.", error);
    }
  }

  private async handleMessage(topic: string, payload: Buffer) {
    try {
      // Expected topic: vexsul/{environment}/{companyCode}/{siteCode}/{deviceCode}/{domain}/{action}
      const parts = topic.split("/");
      if (parts.length < 6 || parts[0] !== "vexsul" || parts[5] !== "telemetry") {
        this.logger.debug(`Ignoring message from unmatched topic: ${topic}`);
        return;
      }

      const environment = parts[1];
      const companyCode = parts[2];
      const siteCode = parts[3];
      const deviceCode = parts[4];

      const data = JSON.parse(payload.toString());

      await this.telemetryProducer.enqueueTelemetryJob({
        topicContext: {
          environment,
          companyCode,
          siteCode,
          deviceCode,
        },
        payload: data,
      });
      
    } catch (error) {
      this.logger.error(`Failed to process message from topic ${topic}`, error);
    }
  }

  public async simulateMessage(topic: string, payload: any) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('simulateMessage cannot be called in production');
    }
    const buffer = Buffer.from(JSON.stringify(payload));
    await this.handleMessage(topic, buffer);
  }


  onModuleDestroy() {
    if (this.client) {
      this.logger.log("Disconnecting from AWS IoT Core...");
      this.client.end();
    }
  }
}
