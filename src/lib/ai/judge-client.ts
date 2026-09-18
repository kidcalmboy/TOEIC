import { parseJudgeVerdict, type JudgeRequest } from "@/lib/ai/judge-schemas";

export async function requestJudgeVerdict(
  params: JudgeRequest,
  signal?: AbortSignal,
) {
  const response = await fetch("/api/judge", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    signal,
  });
  if (!response.ok) throw new Error(`Judge API returned ${response.status}`);

  const parsed = parseJudgeVerdict((await response.json()) as unknown);
  if (!parsed) throw new Error("Judge API returned an invalid response");
  return parsed;
}
