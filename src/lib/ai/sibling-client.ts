import { parseSiblingResponse } from "@/lib/ai/schemas";
import type { Message } from "@/types/message";

type RequestSiblingMessagesParams = {
  gameId: string;
  messages: Message[];
};

export async function requestSiblingMessages(
  params: RequestSiblingMessagesParams,
  signal?: AbortSignal,
) {
  const timeoutSignal = AbortSignal.timeout(16_000);
  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
  const response = await fetch("/api/sibling", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    signal: requestSignal,
  });
  if (!response.ok) throw new Error(`Sibling API returned ${response.status}`);

  const parsed = parseSiblingResponse((await response.json()) as unknown);
  if (!parsed) throw new Error("Sibling API returned an invalid response");
  return parsed.messages;
}
