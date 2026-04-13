import { Internship } from "../models/Internship.js";
import { AppError } from "../utils/app-error.js";
import { getCachedJson, setCachedJson } from "./cache.service.js";
import { scrapeInternshipsFromApify } from "./apify.service.js";
import { serializeInternship } from "./user.service.js";
import { logger } from "../utils/logger.js";

const INTERNSHIP_CACHE_TTL = 10 * 60;

function buildInternshipQuery(filters = {}) {
  const query = {};

  if (filters.domain) {
    query.domain = filters.domain;
  }

  if (filters.mode) {
    query.mode = filters.mode;
  }

  if (filters.stipend) {
    query.stipend = new RegExp(filters.stipend, "i");
  }

  if (filters.deadline) {
    const days = Number(filters.deadline);
    if (!Number.isNaN(days) && days > 0) {
      const threshold = new Date();
      threshold.setDate(threshold.getDate() + days);
      query.deadline = { $lte: threshold };
    }
  }

  return query;
}

function buildCacheKey(filters) {
  return `internships:${JSON.stringify(filters)}`;
}

export async function refreshInternships() {
  const items = await scrapeInternshipsFromApify();
  let upserted = 0;

  for (const item of items) {
    await Internship.findOneAndUpdate(
      { sourceUrl: item.sourceUrl },
      item,
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    upserted += 1;
  }

  logger.info("Internship refresh completed", { upserted });
  return upserted;
}

export async function listInternships(filters = {}) {
  const cacheKey = buildCacheKey(filters);
  const cached = await getCachedJson(cacheKey);
  if (cached) {
    return {
      items: cached,
      meta: {
        total: cached.length,
        source: "cache",
      },
    };
  }

  const query = buildInternshipQuery(filters);
  let internships = await Internship.find(query).sort({ deadline: 1, createdAt: -1 }).lean();

  let source = "database";

  if (!internships.length) {
    try {
      await refreshInternships();
      internships = await Internship.find(query).sort({ deadline: 1, createdAt: -1 }).lean();
      source = "scraper";
    } catch (error) {
      logger.warn("Internship refresh fallback failed", error.message);
    }
  }

  const serialised = internships.map(serializeInternship);
  await setCachedJson(cacheKey, serialised, INTERNSHIP_CACHE_TTL);

  return {
    items: serialised,
    meta: {
      total: serialised.length,
      source,
    },
  };
}

export async function getInternshipById(internshipId) {
  const internship = await Internship.findById(internshipId).lean();
  if (!internship) {
    throw new AppError("Internship not found", 404);
  }

  return serializeInternship(internship);
}
