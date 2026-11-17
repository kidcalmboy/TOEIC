export const NAMES = [
  "나르르실",
  "스띵",
  "쌍고고검",
  "칠성뽀도",
  "그람그람",
  "하르피리",
  "의천둥검",
  "도룡도롱도",
  "월왕 구구천검",
  "쿠사나나기",
  "뒤랑달랑",
  "글람드르릉",
  "그리핀도르르",
  "주아쥬쥬",
  "칼라드볼볼그",
  "청룡언월월도",
  "라이트세이부웅",
  "튀르르핑",
  "안두르릴",
  "거북북장검",
  "엑스컬스컬리버",
];
export const SALES = [
  0, 95, 560, 1500, 3200, 6000, 10000, 15000, 22000, 30000, 40000, 52000, 65000,
  80000, 100000, 125000, 140000, 155000, 175000, 200000, 250000,
];
export const RULES = [
  [100, 100, 0, 0, 0],
  [160, 100, 0, 0, 0],
  [240, 90, 10, 0, 0],
  [320, 82, 18, 0, 0],
  [420, 75, 25, 0, 0],
  [480, 70, 22, 8, 0],
  [530, 65, 25, 10, 0],
  [590, 60, 27, 13, 0],
  [660, 54, 30, 16, 0],
  [740, 48, 33, 19, 0],
  [820, 45, 55, 0, 0],
  [900, 42, 40, 18, 0],
  [980, 38, 42, 20, 0],
  [1070, 34, 44, 22, 0],
  [1200, 30, 45, 25, 0],
  [3, 60, 40, 0, 0],
  [4, 50, 36, 14, 0],
  [6, 40, 42, 18, 0],
  [8, 30, 46, 15, 9],
  [10, 20, 40, 24, 16],
];
export const MONSTERS = [
  { name: "돌벌레", min: 3, max: 6, cap: 3, item: "부서진 철편", price: 20 },
  { name: "유령 광부", min: 2, max: 5, cap: 2, item: "녹슨 곡괭이", price: 35 },
  { name: "심연 가재", min: 2, max: 4, cap: 2, item: "먹빛 집게", price: 55 },
];
export type Outcome = "성공" | "유지" | "하락" | "파괴";
export type Pending =
  | {
      kind: "forge";
      from: number;
      to: number | null;
      outcome: Outcome;
      first: boolean;
    }
  | {
      kind: "hunt";
      monster: number;
      pack: number;
      kills: number;
      stones: number;
      loan: boolean;
      weapon: string;
      before: number;
    };
export type State = {
  version: 1;
  level: number | null;
  gold: number;
  stones: number;
  durability: number;
  mine: boolean;
  known: number[];
  items: number[];
  tickets: number;
  broken: { level: number; durability: number } | null;
  sinceBreak: number;
  gift: boolean;
  pending: Pending | null;
  ending: boolean;
  endingSeen: boolean;
  stats: { attempts: number; hunts: number; breaks: number; started: number };
  settings: { fast: boolean; mute: boolean };
};
export const fresh = (): State => ({
  version: 1,
  level: 0,
  gold: 500,
  stones: 0,
  durability: 10,
  mine: false,
  known: [0],
  items: [0, 0, 0],
  tickets: 0,
  broken: null,
  sinceBreak: 0,
  gift: false,
  pending: null,
  ending: false,
  endingSeen: false,
  stats: { attempts: 0, hunts: 0, breaks: 0, started: Date.now() },
  settings: { fast: false, mute: false },
});
const copy = (s: State): State => JSON.parse(JSON.stringify(s));
export function forge(s: State, rng = Math.random, rules = RULES): State {
  if (s.pending || s.level === null || s.level === 20) return s;
  const level = s.level,
    [cost, success, stay, down] = rules[level],
    currency = level < 15 ? "gold" : "stones";
  if (s[currency] < cost) return s;
  const n = copy(s);
  n[currency] -= cost;
  n.stats.attempts++;
  const roll = rng() * 100;
  const outcome: Outcome =
    roll < success
      ? "성공"
      : roll < success + stay
        ? "유지"
        : roll < success + stay + down
          ? "하락"
          : "파괴";
  n.level =
    outcome === "성공"
      ? level + 1
      : outcome === "하락"
        ? level - 1
        : outcome === "파괴"
          ? null
          : level;
  const first = n.level !== null && !n.known.includes(n.level);
  if (n.level !== null) {
    if (first) n.known.push(n.level);
    if (n.level >= 15) n.mine = true;
    if (n.level === 20) n.ending = true;
  } else {
    n.broken = { level, durability: n.durability };
    if (n.stats.breaks === 0) n.sinceBreak = 0;
    n.stats.breaks++;
  }
  n.pending = { kind: "forge", from: level, to: n.level, outcome, first };
  return n;
}
export function hunt(s: State, rng = Math.random): State {
  if (!s.mine || s.pending) return s;
  const n = copy(s),
    loan = s.level === null || s.level < 15 || s.durability === 0;
  const roll = rng(),
    monster = roll < 0.6 ? 0 : roll < 0.9 ? 1 : 2,
    m = MONSTERS[monster];
  const pack = m.min + Math.floor(rng() * (m.max - m.min + 1));
  const kills = Math.min(
    pack,
    m.cap + (loan ? -1 : s.level! >= 18 ? 2 : s.level! >= 16 ? 1 : 0),
  );
  let stones = 0;
  for (let i = 0; i < kills; i++) {
    const r = rng();
    stones +=
      monster === 0
        ? r < 0.55
          ? 1
          : 0
        : monster === 1
          ? r < 0.6
            ? 1
            : r < 0.8
              ? 2
              : 0
          : r < 0.5
            ? 2
            : r < 0.8
              ? 1
              : 0;
  }
  if (!loan) n.durability--;
  n.pending = {
    kind: "hunt",
    monster,
    pack,
    kills,
    stones,
    loan,
    weapon: loan ? "대여검" : NAMES[s.level!],
    before: s.durability,
  };
  return n;
}
export function settle(s: State): State {
  if (!s.pending) return s;
  const n = copy(s),
    p = n.pending!;
  if (p.kind === "hunt") {
    n.stones += p.stones;
    n.items[p.monster] += p.kills;
    n.stats.hunts++;
    if (n.stats.breaks > 0 && !n.gift) {
      n.sinceBreak++;
      if (n.sinceBreak >= 3) {
        n.tickets++;
        n.gift = true;
      }
    }
  }
  n.pending = null;
  return n;
}
export function shop(
  s: State,
  action:
    | "sell"
    | "loot"
    | "repair"
    | "ticket"
    | "restore"
    | "starter"
    | "support",
): State {
  if (s.pending) return s;
  const n = copy(s);
  if (action === "sell" && s.level !== null) {
    n.gold += SALES[s.level];
    n.level = 0;
    n.durability = 10;
  }
  if (action === "loot") {
    n.gold += s.items.reduce((a, v, i) => a + v * MONSTERS[i].price, 0);
    n.items = [0, 0, 0];
  }
  if (
    action === "repair" &&
    s.level !== null &&
    s.gold >= (10 - s.durability) * 30
  ) {
    n.gold -= (10 - s.durability) * 30;
    n.durability = 10;
  }
  if (action === "ticket" && s.stones >= 12) {
    n.stones -= 12;
    n.tickets++;
  }
  if (action === "restore" && s.broken && s.tickets > 0) {
    n.level = Math.max(0, s.broken.level - 1);
    n.durability = s.broken.durability;
    n.broken = null;
    n.tickets--;
    if (!n.known.includes(n.level)) n.known.push(n.level);
  }
  if (action === "starter" && s.level === null) {
    n.level = 0;
    n.durability = 10;
  }
  if (action === "support" && needsSupport(s)) {
    n.level = 0;
    n.gold = 500;
    n.durability = 10;
  }
  return n;
}
export function needsSupport(s: State) {
  return (
    !s.pending &&
    s.level !== null &&
    s.level < 15 &&
    s.gold < RULES[s.level][0] &&
    s.gold + SALES[s.level] < 100
  );
}
export function load(raw: string | null): State {
  try {
    const s = JSON.parse(raw || "null");
    if (!s || s.version !== 1) return fresh();
    const integer = (v: unknown, min: number, max = Number.MAX_SAFE_INTEGER) =>
      Number.isSafeInteger(v) && Number(v) >= min && Number(v) <= max;
    if (
      !(s.level === null || integer(s.level, 0, 20)) ||
      !integer(s.gold, 0) ||
      !integer(s.stones, 0) ||
      !integer(s.durability, 0, 10) ||
      !integer(s.tickets, 0) ||
      !Array.isArray(s.known) ||
      !s.known.every((v: unknown) => integer(v, 0, 20)) ||
      !Array.isArray(s.items) ||
      s.items.length !== 3 ||
      !s.items.every((v: unknown) => integer(v, 0)) ||
      typeof s.mine !== "boolean" ||
      !s.stats ||
      !["attempts", "hunts", "breaks", "started"].every((k) =>
        integer(s.stats[k], 0),
      ) ||
      !s.settings ||
      typeof s.settings.fast !== "boolean" ||
      typeof s.settings.mute !== "boolean" ||
      !integer(s.sinceBreak, 0) ||
      typeof s.gift !== "boolean" ||
      typeof s.ending !== "boolean" ||
      typeof s.endingSeen !== "boolean"
    )
      return fresh();
    if (
      s.broken &&
      (!integer(s.broken.level, 1, 20) || !integer(s.broken.durability, 0, 10))
    )
      return fresh();
    if (s.pending) {
      const p = s.pending;
      if (p.kind === "forge") {
        if (
          !integer(p.from, 0, 19) ||
          !(p.to === null || integer(p.to, 0, 20)) ||
          !["성공", "유지", "하락", "파괴"].includes(p.outcome) ||
          typeof p.first !== "boolean"
        )
          return fresh();
      } else if (p.kind === "hunt") {
        if (
          !integer(p.monster, 0, 2) ||
          !integer(p.pack, 2, 6) ||
          !integer(p.kills, 1, 6) ||
          !integer(p.stones, 0, 12) ||
          typeof p.loan !== "boolean" ||
          typeof p.weapon !== "string" ||
          !integer(p.before, 0, 10)
        )
          return fresh();
      } else return fresh();
    }
    return s as State;
  } catch {
    return fresh();
  }
}
export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
