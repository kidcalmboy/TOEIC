import "server-only";

import OpenAI from "openai";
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

function createOpenAIProvider(apiKey: string): JudgeProvider {
  const client = new OpenAI({ apiKey });

  return {
    async evaluate(request) {
      const response = await client.responses.create({
        model:
          process.env.OPENAI_JUDGE_MODEL ||
          process.env.OPENAI_SIBLING_MODEL ||
          "gpt-5-mini",
        instructions: JUDGE_SYSTEM_PROMPT,
        input: buildJudgeInput(request.turnCount, request.messages),
        max_output_tokens: 600,
        store: false,
        text: {
          verbosity: "low",
          format: {
            type: "json_schema",
            name: "judge_verdict",
            strict: true,
            schema: judgeVerdictJsonSchema,
          },
        },
      });

      const parsed = parseJudgeVerdict(JSON.parse(response.output_text) as unknown);
      if (!parsed) throw new Error("Judge response failed schema validation");
      return parsed;
    },
  };
}

export async function generateJudgeVerdict(request: JudgeRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return mockProvider.evaluate(request);

  try {
    return await createOpenAIProvider(apiKey).evaluate(request);
  } catch (error) {
    console.error("Judge provider failed; using mock fallback", error);
    return mockProvider.evaluate(request);
  }
}
