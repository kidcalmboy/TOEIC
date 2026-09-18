import { parseJudgeVerdict, type JudgeRequest } from "@/lib/ai/judge-schemas";
import { createMockJudgeVerdict } from "@/lib/ai/mock-judge";

export async function requestJudgeVerdict(params: JudgeRequest) {
  try {
    const response = await fetch("/api/judge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    if (!response.ok) throw new Error(`Judge API returned ${response.status}`);

    const parsed = parseJudgeVerdict((await response.json()) as unknown);
    if (!parsed) throw new Error("Judge API returned an invalid response");
    return parsed;
  } catch (error) {
    console.error("Judge API unavailable; using client fallback", error);
    return createMockJudgeVerdict(params);
  }
}
