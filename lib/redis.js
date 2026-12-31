import { createClient } from "redis";

const globalForRedis = globalThis;

const redisClient =
  globalForRedis.redisClient ||
  createClient({
    url: process.env.REDIS_URL,
    RESP: 2,
    socket: {
      reconnectStrategy: (retries) => {
        if (retries >= 3) return false;

        return Math.min(retries * 500, 2000);
      },
    },
  });

if (!globalForRedis.redisClient) {
  redisClient.on("error", (error) => {
    console.error("Redis Error:", error.message);
  });

  redisClient.on("ready", () => {
    console.log("Redis connected successfully");
  });
}

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redisClient = redisClient;
}

let connectionPromise;

export async function connectRedis() {
  if (redisClient.isReady) {
    return redisClient;
  }

  if (!connectionPromise) {
    connectionPromise = redisClient.connect().finally(() => {
      connectionPromise = null;
    });
  }

  await connectionPromise;

  return redisClient;
}

export default redisClient;