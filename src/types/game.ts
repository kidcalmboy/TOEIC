import type { Message } from "@/types/message";

export type GameStatus = "PLAYING" | "PLAYER_WIN" | "SIBLING_WIN";

export type GamePhase =
  | "OPENING_TYPING"
  | "PLAYER_TURN"
  | "SIBLING_TYPING"
  | "JUDGING"
  | "MOM_SEQUENCE"
  | "FINISHED";

export type GameSession = {
  version: 1;
  id: string;
  playerId: string;
  messages: Message[];
  status: GameStatus;
  phase: GamePhase;
  turnCount: number;
  createdAt: number;
  updatedAt: number;
};
