import { connectRedis } from "./redis";

export async function getCache(key) {
  try {
    const client = await connectRedis();

    const data = await client.get(key);

    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Redis GET error:", error.message);
    return null;
  }
}

export async function setCache(key, value, ttl = 600) {
  try {
    const client = await connectRedis();

    await client.set(key, JSON.stringify(value), {
      EX: ttl,
    });
  } catch (error) {
    console.error("Redis SET error:", error.message);
  }
}

export async function deleteCache(pattern) {
  try {
    const client = await connectRedis();

    for await (const keys of client.scanIterator({
      MATCH: pattern,
      COUNT: 100,
    })) {
      const keyList = Array.isArray(keys) ? keys : [keys];

      if (keyList.length > 0) {
        await client.del(keyList);
      }
    }
  } catch (error) {
    console.error("Redis DELETE error:", error.message);
  }
}