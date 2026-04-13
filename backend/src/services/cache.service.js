import { redis } from "../config/redis.js";

export async function getCachedJson(key) {
  const value = await redis.get(key);
  return value ? JSON.parse(value) : null;
}

export async function setCachedJson(key, value, ttlInSeconds) {
  await redis.set(key, JSON.stringify(value), "EX", ttlInSeconds);
}
