import {
  createMockOpening,
  createMockSiblingReply,
} from "@/lib/ai/mock-sibling";
import { parseSiblingResponse } from "@/lib/ai/schemas";
import type { Message } from "@/types/message";

type RequestSiblingMessagesParams = {
  gameId: string;
  messages: Message[];
};

function localFallback({ gameId, messages }: RequestSiblingMessagesParams) {
  return messages.length === 0
    ? [...createMockOpening(gameId)]
    : createMockSiblingReply(messages);
}

export async function requestSiblingMessages(
  params: RequestSiblingMessagesParams,
) {
  try {
    const response = await fetch("/api/sibling", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    if (!response.ok) throw new Error(`Sibling API returned ${response.status}`);

    const parsed = parseSiblingResponse((await response.json()) as unknown);
    if (!parsed) throw new Error("Sibling API returned an invalid response");
    return parsed.messages;
  } catch (error) {
    console.error("Sibling API unavailable; using client fallback", error);
    return localFallback(params);
  }
}
