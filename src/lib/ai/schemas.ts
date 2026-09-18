import type { Message, MessageSender } from "@/types/message";

export type SiblingRequest = {
  gameId: string;
  messages: Message[];
};

export type SiblingResponse = {
  messages: string[];
};

const SENDERS: MessageSender[] = ["PLAYER", "SIBLING", "MOM", "SYSTEM"];

export function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== "object") return false;
  const message = value as Partial<Message>;

  return (
    typeof message.id === "string" &&
    message.id.length > 0 &&
    message.id.length <= 100 &&
    SENDERS.includes(message.sender as MessageSender) &&
    typeof message.content === "string" &&
    message.content.trim().length > 0 &&
    message.content.length <= 500 &&
    typeof message.timestamp === "number"
  );
}

export function parseSiblingRequest(value: unknown): SiblingRequest | null {
  if (!value || typeof value !== "object") return null;
  const request = value as Partial<SiblingRequest>;

  if (
    typeof request.gameId !== "string" ||
    request.gameId.length < 1 ||
    request.gameId.length > 100 ||
    !Array.isArray(request.messages) ||
    request.messages.length > 120 ||
    !request.messages.every(isMessage)
  ) {
    return null;
  }

  return { gameId: request.gameId, messages: request.messages };
}

export function parseSiblingResponse(value: unknown): SiblingResponse | null {
  if (!value || typeof value !== "object") return null;
  const response = value as Partial<SiblingResponse>;

  if (
    !Array.isArray(response.messages) ||
    response.messages.length < 1 ||
    response.messages.length > 2 ||
    !response.messages.every(
      (message) =>
        typeof message === "string" &&
        message.trim().length > 0 &&
        message.trim().length <= 100,
    )
  ) {
    return null;
  }

  return { messages: response.messages.map((message) => message.trim()) };
}

export const siblingResponseJsonSchema = {
  type: "object",
  properties: {
    messages: {
      type: "array",
      minItems: 1,
      maxItems: 2,
      items: { type: "string", minLength: 1, maxLength: 100 },
    },
  },
  required: ["messages"],
  additionalProperties: false,
} as const;
