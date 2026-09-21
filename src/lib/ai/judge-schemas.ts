import { isMessage } from "@/lib/ai/schemas";
import type { JudgeScore, JudgeVerdict } from "@/types/judge";
import type { Message } from "@/types/message";

export type JudgeRequest = {
  gameId: string;
  turnCount: number;
  messages: Message[];
};

const BATTLE_STATES = ["CONTINUE", "PLAYER_WIN", "SIBLING_WIN"] as const;
const SCORE_KEYS: (keyof JudgeScore)[] = [
  "attack",
  "defense",
  "counter",
  "wit",
  "consistency",
  "relevance",
  "repetitionPenalty",
  "contradictionPenalty",
];

function isJudgeScore(value: unknown): value is JudgeScore {
  if (!value || typeof value !== "object") return false;
  const score = value as Partial<JudgeScore>;

  return SCORE_KEYS.every((key) => {
    const point = score[key];
    const max = key.endsWith("Penalty") ? 30 : 100;
    return typeof point === "number" && Number.isInteger(point) && point >= 0 && point <= max;
  });
}

export function parseJudgeRequest(value: unknown): JudgeRequest | null {
  if (!value || typeof value !== "object") return null;
  const request = value as Partial<JudgeRequest>;

  if (
    typeof request.gameId !== "string" ||
    request.gameId.length < 1 ||
    request.gameId.length > 100 ||
    typeof request.turnCount !== "number" ||
    !Number.isInteger(request.turnCount) ||
    request.turnCount < 1 ||
    request.turnCount > 60 ||
    !Array.isArray(request.messages) ||
    request.messages.length < 3 ||
    request.messages.length > 120 ||
    !request.messages.every(isMessage) ||
    !request.messages.some((message) => message.sender === "PLAYER") ||
    !request.messages.some((message) => message.sender === "SIBLING")
  ) {
    return null;
  }

  return {
    gameId: request.gameId,
    turnCount: request.turnCount,
    messages: request.messages,
  };
}

export function parseJudgeVerdict(value: unknown): JudgeVerdict | null {
  if (!value || typeof value !== "object") return null;
  const verdict = value as Partial<JudgeVerdict>;

  if (
    !BATTLE_STATES.includes(verdict.battleState as (typeof BATTLE_STATES)[number]) ||
    typeof verdict.confessionLevel !== "number" ||
    !Number.isInteger(verdict.confessionLevel) ||
    verdict.confessionLevel < 0 ||
    verdict.confessionLevel > 100 ||
    typeof verdict.rapportLevel !== "number" ||
    !Number.isInteger(verdict.rapportLevel) ||
    verdict.rapportLevel < 0 ||
    verdict.rapportLevel > 100 ||
    typeof verdict.anxietyLevel !== "number" ||
    !Number.isInteger(verdict.anxietyLevel) ||
    verdict.anxietyLevel < 0 ||
    verdict.anxietyLevel > 100 ||
    typeof verdict.resistanceLevel !== "number" ||
    !Number.isInteger(verdict.resistanceLevel) ||
    verdict.resistanceLevel < 0 ||
    verdict.resistanceLevel > 100 ||
    !isJudgeScore(verdict.playerScore) ||
    !isJudgeScore(verdict.siblingScore) ||
    typeof verdict.reason !== "string" ||
    verdict.reason.trim().length < 1 ||
    verdict.reason.trim().length > 240 ||
    !(
      verdict.playerBestLine === null ||
      (typeof verdict.playerBestLine === "string" &&
        verdict.playerBestLine.trim().length >= 1 &&
        verdict.playerBestLine.trim().length <= 500)
    )
  ) {
    return null;
  }

  return {
    battleState: verdict.battleState as JudgeVerdict["battleState"],
    confessionLevel: verdict.confessionLevel,
    rapportLevel: verdict.rapportLevel,
    anxietyLevel: verdict.anxietyLevel,
    resistanceLevel: verdict.resistanceLevel,
    playerScore: verdict.playerScore,
    siblingScore: verdict.siblingScore,
    reason: verdict.reason.trim(),
    playerBestLine:
      typeof verdict.playerBestLine === "string"
        ? verdict.playerBestLine.trim()
        : null,
  };
}

const scoreJsonSchema = {
  type: "object",
  properties: {
    attack: { type: "integer", minimum: 0, maximum: 100 },
    defense: { type: "integer", minimum: 0, maximum: 100 },
    counter: { type: "integer", minimum: 0, maximum: 100 },
    wit: { type: "integer", minimum: 0, maximum: 100 },
    consistency: { type: "integer", minimum: 0, maximum: 100 },
    relevance: { type: "integer", minimum: 0, maximum: 100 },
    repetitionPenalty: { type: "integer", minimum: 0, maximum: 30 },
    contradictionPenalty: { type: "integer", minimum: 0, maximum: 30 },
  },
  required: SCORE_KEYS,
  additionalProperties: false,
} as const;

export const judgeVerdictJsonSchema = {
  type: "object",
  properties: {
    battleState: { type: "string", enum: BATTLE_STATES },
    confessionLevel: { type: "integer", minimum: 0, maximum: 100 },
    rapportLevel: { type: "integer", minimum: 0, maximum: 100 },
    anxietyLevel: { type: "integer", minimum: 0, maximum: 100 },
    resistanceLevel: { type: "integer", minimum: 0, maximum: 100 },
    playerScore: scoreJsonSchema,
    siblingScore: scoreJsonSchema,
    reason: { type: "string", minLength: 1, maxLength: 240 },
    playerBestLine: { type: ["string", "null"], maxLength: 500 },
  },
  required: [
    "battleState",
    "confessionLevel",
    "rapportLevel",
    "anxietyLevel",
    "resistanceLevel",
    "playerScore",
    "siblingScore",
    "reason",
    "playerBestLine",
  ],
  additionalProperties: false,
} as const;
