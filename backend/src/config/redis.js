import IORedis from "ioredis";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

export const redis = new IORedis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

redis.on("connect", () => {
  logger.info("Redis connected");
});

redis.on("error", (error) => {
  logger.error("Redis error", error);
});
