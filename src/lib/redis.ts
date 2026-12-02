import Redis from "ioredis";

const globalForRedis = globalThis as unknown as { redis?: Redis };

export function getRedis(): Redis {
  if (globalForRedis.redis) {
    return globalForRedis.redis;
  }

  const url = process.env.REDIS_URL;

  if (!url) {
    throw new Error("Falta la variable de entorno REDIS_URL");
  }

  globalForRedis.redis = new Redis(url, {
    maxRetriesPerRequest: 2,
  });

  return globalForRedis.redis;
}
