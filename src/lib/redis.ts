import Redis from "ioredis";

/**
 * Redis client singleton.
 *
 * In development, the client is cached on `globalThis` to survive
 * hot-module reloading. In production, a single instance is used.
 */

const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";

function createRedisClient(): Redis {
  const client = new Redis(REDIS_URL, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      const delay = Math.min(times * 200, 5000);
      return delay;
    },
    lazyConnect: true,
  });

  client.on("error", (err) => {
    console.error("Redis client error:", err.message);
  });

  client.on("connect", () => {
    console.log("Redis connected");
  });

  return client;
}

// Prevent multiple instances during Next.js hot reload
const globalForRedis = globalThis as typeof globalThis & {
  __redisClient?: Redis;
};

export const redis: Redis =
  globalForRedis.__redisClient ?? createRedisClient();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.__redisClient = redis;
}

/**
 * Create a dedicated Redis client for pub/sub subscriptions.
 * Pub/sub subscribers cannot issue other commands, so a separate
 * connection is required.
 */
export function createSubscriber(): Redis {
  return new Redis(REDIS_URL, {
    maxRetriesPerRequest: null,
    retryStrategy(times) {
      const delay = Math.min(times * 200, 5000);
      return delay;
    },
  });
}
