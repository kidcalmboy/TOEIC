import "server-only";

import { GoogleGenAI } from "@google/genai";
import {
  createMockOpening,
  createMockSiblingReply,
} from "@/lib/ai/mock-sibling";
import { buildSiblingInput, SIBLING_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import {
  parseSiblingResponse,
  siblingResponseJsonSchema,
  type SiblingRequest,
  type SiblingResponse,
} from "@/lib/ai/schemas";

type SiblingProvider = {
  generate(request: SiblingRequest): Promise<SiblingResponse>;
};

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
      const response = await client.models.generateContent({
        model:
          process.env.GEMINI_SIBLING_MODEL || "gemini-3.5-flash-lite",
        contents: buildSiblingInput(request.messages),
        config: {
          abortSignal: AbortSignal.timeout(6_000),
          systemInstruction: SIBLING_SYSTEM_PROMPT,
          maxOutputTokens: 180,
          responseMimeType: "application/json",
          responseJsonSchema: siblingResponseJsonSchema,
        },
      });

      if (!response.text) throw new Error("Gemini returned an empty sibling response");
      const parsedJson = JSON.parse(response.text) as unknown;
      const parsed = parseSiblingResponse(parsedJson);
      if (!parsed) throw new Error("Sibling response failed schema validation");
      return parsed;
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
