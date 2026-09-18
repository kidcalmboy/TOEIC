import type { GamePhase, GameSession, GameStatus } from "@/types/game";

const GAME_SESSION_KEY = "sibling-battle:game-session";
const SESSION_VERSION = 1;

const GAME_STATUSES: GameStatus[] = [
  "PLAYING",
  "PLAYER_WIN",
  "SIBLING_WIN",
];

const GAME_PHASES: GamePhase[] = [
  "OPENING_TYPING",
  "PLAYER_TURN",
  "SIBLING_TYPING",
  "JUDGING",
  "MOM_SEQUENCE",
  "FINISHED",
];

function isGameSession(value: unknown): value is GameSession {
  if (!value || typeof value !== "object") return false;

  const session = value as Partial<GameSession>;
  return (
    session.version === SESSION_VERSION &&
    typeof session.id === "string" &&
    typeof session.playerId === "string" &&
    Array.isArray(session.messages) &&
    GAME_STATUSES.includes(session.status as GameStatus) &&
    GAME_PHASES.includes(session.phase as GamePhase) &&
    typeof session.turnCount === "number" &&
    typeof session.createdAt === "number" &&
    typeof session.updatedAt === "number"
  );
}

export function createGameSession(playerId: string): GameSession {
  const now = Date.now();

  return {
    version: SESSION_VERSION,
    id: `game_${crypto.randomUUID()}`,
    playerId,
    messages: [],
    status: "PLAYING",
    phase: "OPENING_TYPING",
    turnCount: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function readGameSession(): GameSession | null {
  try {
    const serialized = window.sessionStorage.getItem(GAME_SESSION_KEY);
    if (!serialized) return null;

    const parsed = JSON.parse(serialized) as unknown;
    if (!isGameSession(parsed)) {
      window.sessionStorage.removeItem(GAME_SESSION_KEY);
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function saveGameSession(session: GameSession) {
  window.sessionStorage.setItem(GAME_SESSION_KEY, JSON.stringify(session));
}

export function startNewGameSession(playerId: string) {
  const session = createGameSession(playerId);
  saveGameSession(session);
  return session;
}

export function clearGameSession() {
  window.sessionStorage.removeItem(GAME_SESSION_KEY);
}
