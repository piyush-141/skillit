import { z } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

const GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

const companyResponseSchema = z.object({
  companyName: z.string(),
  hiringTimeline: z.array(
    z.object({
      stage: z.string(),
      window: z.string(),
      details: z.string(),
    }),
  ),
  selectionProcess: z.array(z.string()),
  roles: z.array(z.string()),
  prepTips: z.array(z.string()),
});

function extractJsonPayload(text) {
  const fencedMatch = text.match(/```json\s*([\s\S]*?)```/i);
  if (fencedMatch) {
    return fencedMatch[1];
  }

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1) {
    throw new AppError("Gemini response did not contain JSON", 502);
  }

  return text.slice(firstBrace, lastBrace + 1);
}

function resolveGeminiModel() {
  const configuredModel = env.GEMINI_MODEL;
  return configuredModel.startsWith("models/") ? configuredModel : `models/${configuredModel}`;
}

function getCandidateText(payload) {
  return (
    payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part?.text)
      .filter(Boolean)
      .join("\n")
      .trim() ?? ""
  );
}

function truncateText(value, maxLength = 300) {
  if (!value || value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength)}...`;
}

async function buildGeminiError(response, model) {
  const rawText = await response.text();

  try {
    const payload = JSON.parse(rawText);
    const message = payload?.error?.message ?? response.statusText;

    return new AppError(`Gemini request failed: ${message}`, 502, {
      model,
      upstreamStatus: response.status,
      upstreamStatusText: response.statusText,
      upstreamError: payload?.error ?? payload,
    });
  } catch {
    return new AppError("Gemini request failed", 502, {
      model,
      upstreamStatus: response.status,
      upstreamStatusText: response.statusText,
      upstreamBody: truncateText(rawText),
    });
  }
}

export async function generateCompanyInsight(query) {
  if (!env.GEMINI_API_KEY) {
    throw new AppError("Gemini integration is not configured", 500);
  }

  const prompt = `
Return only valid JSON with this exact shape:
{
  "companyName": string,
  "hiringTimeline": [{ "stage": string, "window": string, "details": string }],
  "selectionProcess": [string],
  "roles": [string],
  "prepTips": [string]
}

Company to research: ${query}
Keep the response concise, structured, and suitable for internship or early-career hiring prep.
`.trim();

  const model = resolveGeminiModel();
  let response;

  try {
    response = await fetch(`${GEMINI_API_BASE_URL}/${model}:generateContent?key=${env.GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
        },
      }),
    });
  } catch (error) {
    throw new AppError("Gemini request failed", 502, {
      model,
      cause: error instanceof Error ? error.message : "Unknown network error",
    });
  }

  if (!response.ok) {
    throw await buildGeminiError(response, model);
  }

  const payload = await response.json();
  const text = getCandidateText(payload);

  if (!text) {
    throw new AppError("Gemini did not return any content", 502, {
      model,
      finishReason: payload?.candidates?.[0]?.finishReason ?? null,
      promptFeedback: payload?.promptFeedback ?? null,
    });
  }

  try {
    const parsed = JSON.parse(extractJsonPayload(text));
    return companyResponseSchema.parse(parsed);
  } catch (error) {
    throw new AppError("Gemini returned invalid JSON", 502, {
      model,
      cause: error instanceof Error ? error.message : "Unknown parse error",
      responsePreview: truncateText(text),
    });
  }
}
