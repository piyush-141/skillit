import { Company } from "../models/Company.js";
import { getCachedJson, setCachedJson } from "./cache.service.js";
import { generateCompanyInsight } from "./gemini.service.js";

const COMPANY_CACHE_TTL = 6 * 60 * 60;

function normaliseQuery(query) {
  return query.trim().toLowerCase();
}

export async function searchCompany(query) {
  const normalisedQuery = normaliseQuery(query);
  const cacheKey = `company:${normalisedQuery}`;

  const cached = await getCachedJson(cacheKey);
  if (cached) {
    return {
      item: cached,
      meta: {
        source: "cache",
      },
    };
  }

  const existing = await Company.findOne({ normalizedQuery: normalisedQuery }).lean();
  if (existing) {
    const item = {
      companyName: existing.companyName,
      hiringTimeline: existing.hiringTimeline,
      selectionProcess: existing.selectionProcess,
      roles: existing.roles,
      prepTips: existing.prepTips,
    };

    await setCachedJson(cacheKey, item, COMPANY_CACHE_TTL);

    return {
      item,
      meta: {
        source: "database",
      },
    };
  }

  const generated = await generateCompanyInsight(query);

  await Company.findOneAndUpdate(
    { normalizedQuery: normalisedQuery },
    {
      ...generated,
      normalizedQuery: normalisedQuery,
      source: "gemini",
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  await setCachedJson(cacheKey, generated, COMPANY_CACHE_TTL);

  return {
    item: generated,
    meta: {
      source: "gemini",
    },
  };
}
