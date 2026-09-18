import "server-only";

import OpenAI from "openai";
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
  async generate({ gameId, messages }) {
    return {
      messages:
        messages.length === 0
          ? [...createMockOpening(gameId)]
          : createMockSiblingReply(messages),
    };
  },
};

function createOpenAIProvider(apiKey: string): SiblingProvider {
  const client = new OpenAI({ apiKey });

  return {
    async generate(request) {
      const response = await client.responses.create({
        model: process.env.OPENAI_SIBLING_MODEL || "gpt-5-mini",
        instructions: SIBLING_SYSTEM_PROMPT,
        input: buildSiblingInput(request.messages),
        max_output_tokens: 180,
        store: false,
        text: {
          verbosity: "low",
          format: {
            type: "json_schema",
            name: "sibling_reply",
            strict: true,
            schema: siblingResponseJsonSchema,
          },
        },
      });

      const parsedJson = JSON.parse(response.output_text) as unknown;
      const parsed = parseSiblingResponse(parsedJson);
      if (!parsed) throw new Error("Sibling response failed schema validation");
      return parsed;
    },
  };
}

export async function generateSiblingResponse(request: SiblingRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return mockProvider.generate(request);

  try {
    return await createOpenAIProvider(apiKey).generate(request);
  } catch (error) {
    console.error("Sibling provider failed; using mock fallback", error);
    return mockProvider.generate(request);
  }
}
