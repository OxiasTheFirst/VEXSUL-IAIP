import { Module, DynamicModule, Logger, ServiceUnavailableException } from "@nestjs/common";
import { BullModule, getQueueToken } from "@nestjs/bullmq";
import { QUEUE_VERIFICATION } from "../queue.constants";
import { VerificationProducer } from "./verification.producer";
import { VerificationConsumer } from "./verification.consumer";
import { VerificationController } from "./verification.controller";

@Module({})
export class VerificationQueueModule {
  static register(): DynamicModule {
    const isRedisEnabled = process.env.REDIS_AVAILABLE === "true";

    if (!isRedisEnabled) {
      return {
        module: VerificationQueueModule,
        controllers: [VerificationController],
        providers: [
          {
            provide: getQueueToken(QUEUE_VERIFICATION),
            useValue: {
              add: async () => {
                const msg = `Queue operations are unavailable: Redis is disabled in this environment. Cannot enqueue ${QUEUE_VERIFICATION}`;
                Logger.error(msg, "VerificationQueueModule");
                throw new ServiceUnavailableException(msg);
              },
            },
          },
          VerificationProducer,
        ],
        exports: [VerificationProducer],
      };
    }

    return {
      module: VerificationQueueModule,
      imports: [
        BullModule.registerQueue({
          name: QUEUE_VERIFICATION,
        }),
      ],
      controllers: [VerificationController],
      providers: [VerificationProducer, VerificationConsumer],
      exports: [VerificationProducer],
    };
  }
}
