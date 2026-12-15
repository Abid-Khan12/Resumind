import { createOpenRouter } from "@openrouter/ai-sdk-provider";

import env from "@/schemas/env/index.js";

export const openrouter = createOpenRouter({
  apiKey: env.OPENROUTER_API_KEY,
  baseURL: env.OPENROUTER_BASE_URL,
  appName: "resume-analyzer",
  compatibility: "strict",
});

export const AI_MODELS = [
  env.OPENROUTER_PRIMARY_MODEL,
  env.OPENROUTER_FALLBACK_MODEL,
] as const;

export function createAnalyzerModel(
  modelId: string,
): ReturnType<typeof openrouter.chat> {
  return openrouter.chat(modelId, {});
}
