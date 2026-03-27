export interface WorkersConfig {
  redisUrl: string;
  databaseUrl: string;
}

export const getWorkersConfig = (): WorkersConfig => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to start workers");
  }

  return {
    redisUrl: process.env.REDIS_URL ?? "redis://127.0.0.1:6379",
    databaseUrl,
  };
};
