export type AuthUserKind = "GUEST" | "LOCAL_ACCOUNT";

export type AuthUser = {
  id: string;
  kind: AuthUserKind;
  nickname: string;
  email: string | null;
  createdAt: number;
};

export type AuthSession = {
  version: 1;
  user: AuthUser;
};

export type AccountCredentials = {
  email: string;
  password: string;
};
