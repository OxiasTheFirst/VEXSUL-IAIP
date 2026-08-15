/**
 * Central configuration — Architecture V3 · Volume 4/6, reconciled with
 * the resolved backend decision (see
 * docs/architecture/BACKEND_ARCHITECTURE_V3.md).
 *
 * Only the fields this foundation phase actually uses are read here.
 * Redis/BullMQ/AWS IoT Core/S3 config keys are declared (so the shape
 * is documented and env files can be prepared ahead of time) but not
 * yet consumed by any module — see docs/DEVELOPMENT_STATE.md "Next
 * step" for what wires them up.
 */
export type AppConfig = {
  port: number;
  nodeEnv: "development" | "production" | "test";
  apiPrefix: string;
  databaseUrl: string | undefined;
  redisUrl: string | undefined;
  jwt: {
    accessSecret: string | undefined;
    refreshSecret: string | undefined;
  };
  aws: {
    region: string | undefined;
    iotEndpoint: string | undefined;
    s3Bucket: string | undefined;
  };
};

export default (): AppConfig => ({
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: (process.env.NODE_ENV as AppConfig["nodeEnv"]) ?? "development",
  apiPrefix: process.env.API_PREFIX ?? "api/v1",
  databaseUrl: process.env.DATABASE_URL,
  redisUrl: process.env.REDIS_URL,
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
  },
  aws: {
    region: process.env.AWS_REGION,
    iotEndpoint: process.env.AWS_IOT_ENDPOINT,
    s3Bucket: process.env.AWS_S3_BUCKET,
  },
});
