import { getRedis } from "./redis";

type RateLimitInput = {
  key: string;
  limit: number;
  windowSeconds: number;
};

export async function rateLimit({
  key,
  limit,
  windowSeconds,
}: RateLimitInput): Promise<boolean> {
  try {
    const redis = getRedis();
    const redisKey = `rl:${key}`;
    const count = await redis.incr(redisKey);

    if (count === 1) {
      await redis.expire(redisKey, windowSeconds);
    }

    return count <= limit;
  } catch {
    return true;
  }
}
