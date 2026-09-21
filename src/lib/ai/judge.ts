import "server-only";

import { GoogleGenAI } from "@google/genai";
import { buildJudgeInput, JUDGE_SYSTEM_PROMPT } from "@/lib/ai/judge-prompts";
import {
  judgeVerdictJsonSchema,
  parseJudgeVerdict,
  type JudgeRequest,
} from "@/lib/ai/judge-schemas";
import { createMockJudgeVerdict } from "@/lib/ai/mock-judge";
import type { JudgeVerdict } from "@/types/judge";

type JudgeProvider = {
  evaluate(request: JudgeRequest): Promise<JudgeVerdict>;
};

const mockProvider: JudgeProvider = {
  async evaluate(request) {
    return createMockJudgeVerdict(request);
  },
};

function createGeminiProvider(apiKey: string): JudgeProvider {
  const client = new GoogleGenAI({ apiKey });

  return {
    async evaluate(request) {
      const configuredModel = process.env.GEMINI_JUDGE_MODEL || process.env.GEMINI_SIBLING_MODEL || "gemini-3.5-flash-lite";
      const models = [...new Set([configuredModel, "gemini-2.5-flash-lite"])];
      let lastError: unknown;

      for (const model of models) {
        try {
          const response = await client.models.generateContent({
            model,
            contents: buildJudgeInput(request.turnCount, request.messages),
            config: {
              abortSignal: AbortSignal.timeout(3_500),
              systemInstruction: JUDGE_SYSTEM_PROMPT,
              maxOutputTokens: 600,
              responseMimeType: "application/json",
              responseJsonSchema: judgeVerdictJsonSchema,
            },
          });
          if (!response.text) throw new Error("Gemini returned an empty judge response");
          const parsed = parseJudgeVerdict(JSON.parse(response.text) as unknown);
          if (!parsed) throw new Error("Judge response failed schema validation");
          return parsed;
        } catch (error) {
          lastError = error;
        }
      }

      throw lastError ?? new Error("All Gemini judge models failed");
    },
  };
}

export async function generateJudgeVerdict(request: JudgeRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return mockProvider.evaluate(request);

  try {
    return await createGeminiProvider(apiKey).evaluate(request);
  } catch (error) {
    console.error("Gemini judge provider failed; using mock fallback", error);
    return mockProvider.evaluate(request);
  }
}
