import type { GameStatus } from "@/types/game";
import type { JudgeEvaluation } from "@/types/judge";

export function decideBattleOutcome(
  history: JudgeEvaluation[],
): GameStatus {
  const latest = history.at(-1);
  if (!latest || latest.battleState === "CONTINUE") return "PLAYING";
  return latest.battleState;
}
