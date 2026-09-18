import type {
  AccountCredentials,
  AuthSession,
  AuthUser,
} from "@/types/auth";

const AUTH_SESSION_KEY = "sibling-battle:auth-session";
const SESSION_VERSION = 1;

function createId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function guestNumber() {
  const value = new Uint32Array(1);
  crypto.getRandomValues(value);
  return String((value[0] % 10_000) + 1).padStart(4, "0");
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") return false;

  const user = value as Partial<AuthUser>;
  return (
    typeof user.id === "string" &&
    (user.kind === "GUEST" || user.kind === "LOCAL_ACCOUNT") &&
    typeof user.nickname === "string" &&
    (typeof user.email === "string" || user.email === null) &&
    typeof user.createdAt === "number"
  );
}

function emailNickname(email: string) {
  const candidate = email.split("@")[0]?.trim();
  return candidate || "Player";
}

export function readAuthSession(): AuthSession | null {
  try {
    const serialized = window.sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!serialized) return null;

    const parsed = JSON.parse(serialized) as Partial<AuthSession>;
    if (parsed.version !== SESSION_VERSION || !isAuthUser(parsed.user)) {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
      return null;
    }

    return parsed as AuthSession;
  } catch {
    return null;
  }
}

export function createGuestSession(): AuthSession {
  return {
    version: SESSION_VERSION,
    user: {
      id: createId("guest"),
      kind: "GUEST",
      nickname: `Guest_${guestNumber()}`,
      email: null,
      createdAt: Date.now(),
    },
  };
}

export function createLocalAccountSession({
  email,
}: AccountCredentials): AuthSession {
  const normalizedEmail = email.trim().toLowerCase();

  return {
    version: SESSION_VERSION,
    user: {
      id: createId("local"),
      kind: "LOCAL_ACCOUNT",
      nickname: emailNickname(normalizedEmail),
      email: normalizedEmail,
      createdAt: Date.now(),
    },
  };
}

export function saveAuthSession(session: AuthSession) {
  window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

export function clearAuthSession() {
  window.sessionStorage.removeItem(AUTH_SESSION_KEY);
}
