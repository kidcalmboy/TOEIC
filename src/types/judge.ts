export type BattleState = "CONTINUE" | "PLAYER_WIN" | "SIBLING_WIN";

export type JudgeScore = {
  attack: number;
  defense: number;
  counter: number;
  wit: number;
  consistency: number;
  relevance: number;
  repetitionPenalty: number;
  contradictionPenalty: number;
};

export type JudgeVerdict = {
  battleState: BattleState;
  confessionLevel: number;
  rapportLevel: number;
  anxietyLevel: number;
  resistanceLevel: number;
  playerScore: JudgeScore;
  siblingScore: JudgeScore;
  reason: string;
  playerBestLine: string | null;
};

export type JudgeEvaluation = JudgeVerdict & {
  turn: number;
  evaluatedAt: number;
};
