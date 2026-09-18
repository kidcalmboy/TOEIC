import type { GameSession } from "@/types/game";
import type { JudgeEvaluation, JudgeScore } from "@/types/judge";
import type { GameResult, ResultGrade, ResultScores } from "@/types/result";

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function averageMetric(
  history: JudgeEvaluation[],
  select: (score: JudgeScore) => number,
) {
  return average(history.map((evaluation) => select(evaluation.playerScore)));
}

export function gradeForScore(score: number): ResultGrade {
  if (score >= 93) return "SSS";
  if (score >= 85) return "SS";
  if (score >= 77) return "S";
  if (score >= 69) return "A";
  if (score >= 60) return "B";
  if (score >= 50) return "C";
  return "D";
}

export function calculateResultScores(
  history: JudgeEvaluation[],
): ResultScores {
  const repetitionPenalty = averageMetric(
    history,
    (score) => score.repetitionPenalty,
  );
  const contradictionPenalty = averageMetric(
    history,
    (score) => score.contradictionPenalty,
  );

  return {
    comeback: clampScore(
      averageMetric(history, (score) => score.counter) - repetitionPenalty * 0.4,
    ),
    wit: clampScore(
      averageMetric(history, (score) => score.wit) - repetitionPenalty * 0.25,
    ),
    defense: clampScore(
      averageMetric(history, (score) => score.defense) - contradictionPenalty * 0.5,
    ),
    wordplay: clampScore(
      (averageMetric(history, (score) => score.attack) +
        averageMetric(history, (score) => score.relevance)) /
        2 -
        repetitionPenalty * 0.35,
    ),
    consistency: clampScore(
      averageMetric(history, (score) => score.consistency) -
        repetitionPenalty * 0.45 -
        contradictionPenalty * 0.75,
    ),
  };
}

export function createGameResult(session: GameSession): GameResult | null {
  if (session.status === "PLAYING" || session.judgeHistory.length === 0) {
    return null;
  }

  const scores = calculateResultScores(session.judgeHistory);
  const scoreValues = Object.values(scores);
  const overallScore = clampScore(average(scoreValues));
  const lastEvaluation = session.judgeHistory.at(-1)!;
  const bestLine = [...session.judgeHistory]
    .reverse()
    .find((evaluation) => evaluation.playerBestLine)?.playerBestLine ?? null;

  return {
    status: session.status,
    turnCount: session.turnCount,
    scores,
    overallScore,
    grade: gradeForScore(overallScore),
    bestLine,
    reason: lastEvaluation.reason,
  };
}
