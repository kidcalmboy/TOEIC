import type { GameStatus } from "@/types/game";
import type {
  BattleState,
  JudgeEvaluation,
  JudgeScore,
} from "@/types/judge";

export const MINIMUM_BATTLE_TURNS = 5;
export const RECENT_WINDOW_SIZE = 3;
export const MOMENTUM_WINDOW_SIZE = 5;

const REQUIRED_WIN_SIGNALS = 2;
const REQUIRED_FAVORED_TURNS = 2;
const RECENT_MARGIN_THRESHOLD = 10;
const MOMENTUM_MARGIN_THRESHOLD = 8;
const FAVORED_TURN_MARGIN = 6;
const COMEBACK_MARGIN = 4;

export function adjustedScore(score: JudgeScore) {
  const positiveAverage =
    (score.attack +
      score.defense +
      score.counter +
      score.wit +
      score.consistency +
      score.relevance) /
    6;

  return (
    positiveAverage -
    score.repetitionPenalty * 0.8 -
    score.contradictionPenalty
  );
}

export function evaluationMargin(evaluation: JudgeEvaluation) {
  return (
    adjustedScore(evaluation.playerScore) -
    adjustedScore(evaluation.siblingScore)
  );
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function expectedSignal(status: Exclude<GameStatus, "PLAYING">): BattleState {
  return status;
}

function direction(status: Exclude<GameStatus, "PLAYING">) {
  return status === "PLAYER_WIN" ? 1 : -1;
}

function qualifies(
  history: JudgeEvaluation[],
  status: Exclude<GameStatus, "PLAYING">,
) {
  const recent = history.slice(-RECENT_WINDOW_SIZE);
  const momentum = history.slice(-MOMENTUM_WINDOW_SIZE);
  const winningSignal = expectedSignal(status);
  const losingSignal =
    status === "PLAYER_WIN" ? "SIBLING_WIN" : "PLAYER_WIN";
  const multiplier = direction(status);
  const recentMargins = recent.map(
    (evaluation) => evaluationMargin(evaluation) * multiplier,
  );
  const momentumMargins = momentum.map(
    (evaluation) => evaluationMargin(evaluation) * multiplier,
  );

  const winSignals = recent.filter(
    (evaluation) => evaluation.battleState === winningSignal,
  ).length;
  const hasOpposingSignal = recent.some(
    (evaluation) => evaluation.battleState === losingSignal,
  );
  const favoredTurns = recentMargins.filter(
    (margin) => margin >= FAVORED_TURN_MARGIN,
  ).length;

  return (
    winSignals >= REQUIRED_WIN_SIGNALS &&
    !hasOpposingSignal &&
    favoredTurns >= REQUIRED_FAVORED_TURNS &&
    average(recentMargins) >= RECENT_MARGIN_THRESHOLD &&
    average(momentumMargins) >= MOMENTUM_MARGIN_THRESHOLD &&
    recentMargins.at(-1)! >= -COMEBACK_MARGIN
  );
}

export function decideBattleOutcome(
  history: JudgeEvaluation[],
): GameStatus {
  if (history.length < MINIMUM_BATTLE_TURNS) return "PLAYING";

  if (qualifies(history, "PLAYER_WIN")) return "PLAYER_WIN";
  if (qualifies(history, "SIBLING_WIN")) return "SIBLING_WIN";
  return "PLAYING";
}
