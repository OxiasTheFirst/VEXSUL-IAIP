import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { AppConfig } from "../../config/configuration";
import { WebsocketsModule } from "../websockets/websockets.module";

@Module({
  imports: [
    WebsocketsModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppConfig>) => {
        const redisConfig = configService.get("redis", { infer: true });
        return {
          connection: {
            host: redisConfig?.host ?? "localhost",
            port: redisConfig?.port ?? 6379,
            password: redisConfig?.password,
            db: redisConfig?.db ?? 0,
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
})
export class QueuesModule {}
