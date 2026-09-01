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
  redis: {
    host: string;
    port: number;
    password?: string;
    db?: number;
  };
  jwt: {
    accessSecret: string | undefined;
    refreshSecret: string | undefined;
  };
  aws: {
    region: string | undefined;
    s3Bucket: string | undefined;
    iot: {
      enabled: boolean;
      endpoint: string | undefined;
      caPath: string | undefined;
      certPath: string | undefined;
      keyPath: string | undefined;
      clientId: string;
    };
  };
};

export default (): AppConfig => ({
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: (process.env.NODE_ENV as AppConfig["nodeEnv"]) ?? "development",
  apiPrefix: process.env.API_PREFIX ?? "api/v1",
  databaseUrl: process.env.DATABASE_URL,
  redis: {
    host: process.env.REDIS_HOST ?? "localhost",
    port: parseInt(process.env.REDIS_PORT ?? "6379", 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB ?? "0", 10),
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
  },
  aws: {
    region: process.env.AWS_REGION,
    s3Bucket: process.env.AWS_S3_BUCKET,
    iot: {
      enabled: process.env.AWS_IOT_ENABLED === "true",
      endpoint: process.env.AWS_IOT_ENDPOINT,
      caPath: process.env.AWS_IOT_CA_PATH,
      certPath: process.env.AWS_IOT_CERT_PATH,
      keyPath: process.env.AWS_IOT_KEY_PATH,
      clientId: process.env.AWS_IOT_CLIENT_ID ?? "vexsul-backend-api",
    },
  },
});
