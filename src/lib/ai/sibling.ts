import "server-only";

import { GoogleGenAI } from "@google/genai";
import {
  createMockOpening,
  createMockSiblingReply,
  isNonAnsweringResponse,
} from "@/lib/ai/mock-sibling";
import { deriveInterrogationContext, isResponseRelevant } from "@/lib/ai/interrogation-context";
import { buildRepairInput, buildSiblingInput, SIBLING_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import {
  parseSiblingResponse,
  siblingResponseJsonSchema,
  type SiblingRequest,
  type SiblingResponse,
} from "@/lib/ai/schemas";

type SiblingProvider = {
  generate(request: SiblingRequest): Promise<SiblingResponse>;
};

function isAcceptableResponse(request: SiblingRequest, response: SiblingResponse) {
  return !response.messages.some(isNonAnsweringResponse) &&
    isResponseRelevant(deriveInterrogationContext(request.messages), response.messages);
}

const mockProvider: SiblingProvider = {
  async generate({ messages }) {
    return {
      messages:
        messages.length === 0
          ? [...createMockOpening()]
          : createMockSiblingReply(messages),
    };
  },
};

function createGeminiProvider(apiKey: string): SiblingProvider {
  const client = new GoogleGenAI({ apiKey });

  return {
    async generate(request) {
      const configuredModel = process.env.GEMINI_SIBLING_MODEL || "gemini-3.5-flash-lite";
      const models = [...new Set([configuredModel, "gemini-2.5-flash-lite"])];
      let lastError: unknown;

      for (const model of models) {
        try {
          let input = buildSiblingInput(request.messages);
          let rejected: string[] | null = null;
          for (let attempt = 0; attempt < 2; attempt += 1) {
            const response = await client.models.generateContent({
              model,
              contents: input,
              config: {
                abortSignal: AbortSignal.timeout(3_000),
                systemInstruction: SIBLING_SYSTEM_PROMPT,
                temperature: attempt === 0 ? 0.35 : 0.2,
                maxOutputTokens: 180,
                responseMimeType: "application/json",
                responseJsonSchema: siblingResponseJsonSchema,
              },
            });
            if (!response.text) throw new Error("Gemini returned an empty sibling response");
            const parsed = parseSiblingResponse(JSON.parse(response.text) as unknown);
            if (!parsed) throw new Error("Sibling response failed schema validation");
            if (isAcceptableResponse(request, parsed)) return parsed;
            rejected = parsed.messages;
            input = buildRepairInput(request.messages, rejected);
          }
          if (rejected) lastError = new Error("Sibling response remained irrelevant after repair");
        } catch (error) {
          lastError = error;
        }
      }

      throw lastError ?? new Error("All Gemini sibling models failed");
    },
  };
}

export async function generateSiblingResponse(request: SiblingRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return mockProvider.generate(request);

  try {
    return await createGeminiProvider(apiKey).generate(request);
  } catch (error) {
    console.error("Gemini sibling provider failed; using mock fallback", error);
    return mockProvider.generate(request);
  }
}
