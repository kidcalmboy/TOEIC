import type { GameStatus } from "@/types/game";

export type ResultGrade = "D" | "C" | "B" | "A" | "S" | "SS" | "SSS";

export type ResultScores = {
  comeback: number;
  wit: number;
  defense: number;
  wordplay: number;
  consistency: number;
};

export type GameResult = {
  status: Exclude<GameStatus, "PLAYING">;
  turnCount: number;
  scores: ResultScores;
  overallScore: number;
  grade: ResultGrade;
  bestLine: string | null;
  reason: string;
};
