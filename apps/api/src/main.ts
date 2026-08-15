import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { AppModule } from "./app.module";
import type { AppConfig } from "./config/configuration";

async function bootstrap() {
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
