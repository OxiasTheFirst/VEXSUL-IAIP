import "reflect-metadata";
import * as dotenv from "dotenv";
dotenv.config();
import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { AppModule } from "./app.module";
import type { AppConfig } from "./config/configuration";
import { default as Redis } from "ioredis";

async function bootstrap() {
  const redisPort = parseInt(process.env.REDIS_PORT ?? "6379", 10);
  const redisHost = process.env.REDIS_HOST ?? "localhost";
  const redisPassword = process.env.REDIS_PASSWORD;
  const useTls = process.env.REDIS_TLS === "true";
  const isProd = process.env.NODE_ENV === "production";

  let redisAvailable = false;
  try {
    const redis = new Redis({
      host: redisHost,
      port: redisPort,
      password: redisPassword,
      maxRetriesPerRequest: 0,
      connectTimeout: 2000,
      retryStrategy: () => null, // Do not retry
      ...(useTls ? { tls: {} } : {}),
    });

    await new Promise<void>((resolve, reject) => {
      redis.on("ready", () => {
        redisAvailable = true;
        redis.disconnect();
        resolve();
      });
      redis.on("error", (err) => {
        redis.disconnect();
        reject(err);
      });
    });
  } catch (err) {
    if (isProd) {
      // eslint-disable-next-line no-console
      console.error("Configuration Error: Redis is required for production. Startup failed.");
      process.exit(1);
    }
    // eslint-disable-next-line no-console
    console.warn("Redis is unavailable. Queues will be disabled for local development.");
  }
  process.env.REDIS_AVAILABLE = redisAvailable ? "true" : "false";

  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService<AppConfig, true>);

  const apiPrefix = config.get("apiPrefix", { infer: true });
  app.setGlobalPrefix(apiPrefix);

  app.enableCors();

  const port = config.get("port", { infer: true });
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`[@vexsul/api] listening on :${port}/${apiPrefix}`);
}

bootstrap();
