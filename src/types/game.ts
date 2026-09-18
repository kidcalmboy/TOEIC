import type { Message } from "@/types/message";
import type { JudgeEvaluation } from "@/types/judge";

export type GameStatus = "PLAYING" | "PLAYER_WIN" | "SIBLING_WIN";

export type GamePhase =
  | "OPENING_TYPING"
  | "PLAYER_TURN"
  | "SIBLING_TYPING"
  | "JUDGING"
  | "MOM_SEQUENCE"
  | "FINISHED";

export type GameSession = {
  version: 3;
  id: string;
  playerId: string;
  messages: Message[];
  status: GameStatus;
  phase: GamePhase;
  turnCount: number;
  judgeHistory: JudgeEvaluation[];
  momSequenceIndex: number;
  createdAt: number;
  updatedAt: number;
};
