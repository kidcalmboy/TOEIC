import { parseJudgeVerdict } from "@/lib/ai/judge-schemas";
import { isMessage } from "@/lib/ai/schemas";
import { getMomSequence } from "@/lib/game/mom-sequence";
import type { GamePhase, GameSession, GameStatus } from "@/types/game";
import type { JudgeEvaluation } from "@/types/judge";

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
    session.id.length > 0 &&
    session.id.length <= 100 &&
    typeof session.playerId === "string" &&
    session.playerId.length > 0 &&
    session.playerId.length <= 100 &&
    Array.isArray(session.messages) &&
    session.messages.length <= 240 &&
    session.messages.every(isMessage) &&
    GAME_STATUSES.includes(session.status as GameStatus) &&
    GAME_PHASES.includes(session.phase as GamePhase) &&
    Number.isInteger(session.turnCount) &&
    (session.turnCount ?? -1) >= 0 &&
    (session.turnCount ?? 1001) <= 1000 &&
    (session.judgeHistory === undefined ||
      (Array.isArray(session.judgeHistory) &&
        session.judgeHistory.length <= 1000 &&
        session.judgeHistory.every(isJudgeEvaluation))) &&
    typeof session.createdAt === "number" &&
    typeof session.updatedAt === "number"
  );
}

function isJudgeEvaluation(value: unknown): value is JudgeEvaluation {
  if (!value || typeof value !== "object") return false;
  const evaluation = value as Partial<JudgeEvaluation>;
  return (
    Number.isInteger(evaluation.turn) &&
    (evaluation.turn ?? 0) >= 1 &&
    typeof evaluation.evaluatedAt === "number" &&
    parseJudgeVerdict(value) !== null
  );
}

function migrateGameSession(session: StoredGameSession): GameSession {
  const status = session.status;
  let phase = session.phase;
  if (status === "PLAYING" && (phase === "MOM_SEQUENCE" || phase === "FINISHED")) {
    phase = "PLAYER_TURN";
  }
  if (
    status !== "PLAYING" &&
    phase !== "MOM_SEQUENCE" &&
    phase !== "FINISHED"
  ) {
    phase = "MOM_SEQUENCE";
  }
  const sequenceLength = getMomSequence(status).length;
  const storedMomIndex =
    typeof session.momSequenceIndex === "number" &&
    Number.isInteger(session.momSequenceIndex) &&
    session.momSequenceIndex >= 0
      ? session.momSequenceIndex
      : 0;

  return {
    ...session,
    version: SESSION_VERSION,
    phase,
    judgeHistory: Array.isArray(session.judgeHistory)
      ? session.judgeHistory
      : [],
    momSequenceIndex: Math.min(storedMomIndex, sequenceLength),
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
    if (
      parsed.version !== SESSION_VERSION ||
      parsed.phase !== migrated.phase ||
      parsed.momSequenceIndex !== migrated.momSequenceIndex
    ) {
      saveGameSession(migrated);
    }
    return migrated;
  } catch {
    window.sessionStorage.removeItem(GAME_SESSION_KEY);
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
