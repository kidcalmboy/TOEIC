import type { GamePhase, GameSession, GameStatus } from "@/types/game";

const GAME_SESSION_KEY = "sibling-battle:game-session";
const SESSION_VERSION = 3;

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

type StoredGameSession = Omit<
  GameSession,
  "version" | "judgeHistory" | "momSequenceIndex"
> & {
  version: 1 | 2 | 3;
  judgeHistory?: GameSession["judgeHistory"];
  momSequenceIndex?: number;
};

function isStoredGameSession(value: unknown): value is StoredGameSession {
  if (!value || typeof value !== "object") return false;

  const session = value as Partial<StoredGameSession>;
  return (
    (session.version === 1 ||
      session.version === 2 ||
      session.version === SESSION_VERSION) &&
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

function migrateGameSession(session: StoredGameSession): GameSession {
  return {
    ...session,
    version: SESSION_VERSION,
    judgeHistory: Array.isArray(session.judgeHistory)
      ? session.judgeHistory
      : [],
    momSequenceIndex:
      typeof session.momSequenceIndex === "number" &&
      Number.isInteger(session.momSequenceIndex) &&
      session.momSequenceIndex >= 0
        ? session.momSequenceIndex
        : 0,
  };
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
    judgeHistory: [],
    momSequenceIndex: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function readGameSession(): GameSession | null {
  try {
    const serialized = window.sessionStorage.getItem(GAME_SESSION_KEY);
    if (!serialized) return null;

    const parsed = JSON.parse(serialized) as unknown;
    if (!isStoredGameSession(parsed)) {
      window.sessionStorage.removeItem(GAME_SESSION_KEY);
      return null;
    }

    const migrated = migrateGameSession(parsed);
    if (parsed.version !== SESSION_VERSION) saveGameSession(migrated);
    return migrated;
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
