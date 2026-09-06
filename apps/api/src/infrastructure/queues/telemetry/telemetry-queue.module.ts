import { Module, DynamicModule, Logger, ServiceUnavailableException } from "@nestjs/common";
import { BullModule, getQueueToken } from "@nestjs/bullmq";
import { QUEUE_TELEMETRY } from "../queue.constants";
import { TelemetryProducer } from "./telemetry.producer";
import { TelemetryConsumer } from "./telemetry.consumer";
import { PrismaModule } from "../../../common/prisma/prisma.module";
import { WebsocketsModule } from "../../websockets/websockets.module";

@Module({})
export class TelemetryQueueModule {
  static register(): DynamicModule {
    const isRedisEnabled = process.env.REDIS_AVAILABLE === "true";

    if (!isRedisEnabled) {
      return {
        module: TelemetryQueueModule,
        imports: [PrismaModule, WebsocketsModule],
        providers: [
          {
            provide: getQueueToken(QUEUE_TELEMETRY),
            useValue: {
              add: async () => {
                const msg = `Queue operations are unavailable: Redis is disabled in this environment. Cannot enqueue ${QUEUE_TELEMETRY}`;
                Logger.error(msg, "TelemetryQueueModule");
                throw new ServiceUnavailableException(msg);
              },
            },
          },
          TelemetryProducer,
        ],
        exports: [TelemetryProducer],
      };
    }

    return {
      module: TelemetryQueueModule,
      imports: [
        PrismaModule,
        WebsocketsModule,
        BullModule.registerQueue({
          name: QUEUE_TELEMETRY,
        }),
      ],
      providers: [TelemetryProducer, TelemetryConsumer],
      exports: [TelemetryProducer],
    };
  }
}
