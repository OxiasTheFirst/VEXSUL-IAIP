import { Module, DynamicModule } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { AppConfig } from "../../config/configuration";
import { WebsocketsModule } from "../websockets/websockets.module";

@Module({})
export class QueuesModule {
  static register(): DynamicModule {
    const isRedisEnabled = process.env.REDIS_AVAILABLE === "true";
    if (!isRedisEnabled) {
      return {
        module: QueuesModule,
        imports: [WebsocketsModule],
      };
    }

    return {
      module: QueuesModule,
      imports: [
        WebsocketsModule,
        BullModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (configService: ConfigService<AppConfig>) => {
            const redisConfig = configService.get("redis", { infer: true });
            const useTls = process.env.REDIS_TLS === "true";
            return {
              connection: {
                host: redisConfig?.host ?? "localhost",
                port: redisConfig?.port ?? 6379,
                password: redisConfig?.password,
                db: redisConfig?.db ?? 0,
                ...(useTls ? { tls: {} } : {}),
              },
              defaultJobOptions: {
                attempts: 3,
                backoff: {
                  type: "exponential",
                  delay: 1000,
                },
                removeOnComplete: true,
                removeOnFail: false,
              },
            };
          },
        }),
      ],
      exports: [BullModule],
    };
  }
}
