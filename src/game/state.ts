import { facts, topics, replies, type Topic, type Suspect } from "../data/case";
import { opening, reports, additional, confrontation } from "../data/case";
export type Phase =
  | "opening"
  | "observe"
  | "reports"
  | "interrogate"
  | "additional"
  | "deduce"
  | "confrontation"
  | "ending";
export interface State {
  version: 1;
  phase: Phase;
  shot: number;
  suspect: Suspect;
  interviewed: Suspect[];
  observations: string[];
  memory: Record<Suspect, Partial<Record<Topic, number>>>;
  history: { suspect: Suspect; question: string; answer: string }[];
  lastTopic?: Topic;
  hypothesis: string;
  strategy: string;
  ending?: "solved" | "open";
  checkpoints?: Snapshot[];
}
export type Snapshot = Omit<State, "checkpoints">;
export function sceneKey(s: State): string {
  const sequence =
    s.phase === "opening"
      ? opening
      : s.phase === "reports"
        ? reports
        : s.phase === "additional"
          ? additional
          : s.phase === "confrontation"
            ? confrontation
            : null;
  return (
    s.phase +
    ":" +
    (sequence?.[s.shot]?.place ??
      (s.phase === "interrogate" ? s.suspect : s.phase))
  );
}
export function rememberScene(s: State) {
  s.checkpoints ??= [];
  if (
    !s.checkpoints.length ||
    sceneKey(s) !== sceneKey(s.checkpoints.at(-1)!)
  ) {
    const { checkpoints: _, ...snapshot } = s;
    s.checkpoints.push(structuredClone(snapshot));
    if (s.checkpoints.length > 100) s.checkpoints.shift();
  }
}
export function previousScene(s: State): State | null {
  const entries = s.checkpoints ?? [];
  if (entries.length < 2) return null;
  const checkpoints = structuredClone(entries.slice(0, -1));
  return { ...structuredClone(checkpoints.at(-1)!), checkpoints };
}
export function progress(s: State) {
  const ranges: Record<Phase, [number, number]> = {
    opening: [0, 15],
    observe: [15, 30],
    reports: [30, 40],
    interrogate: [40, 70],
    additional: [70, 82],
    deduce: [82, 90],
    confrontation: [90, 99],
    ending: [100, 100],
  };
  const [start, end] = ranges[s.phase];
  const seq =
    s.phase === "opening"
      ? opening
      : s.phase === "reports"
        ? reports
        : s.phase === "additional"
          ? additional
          : s.phase === "confrontation"
            ? confrontation
            : null;
  return Math.round(
    seq
      ? start + ((end - start) * s.shot) / Math.max(1, seq.length)
      : s.phase === "interrogate"
        ? 40 + 10 * s.interviewed.length
        : start,
  );
}
export const fresh = (): State => ({
  version: 1,
  phase: "opening",
  shot: 0,
  suspect: "laura",
  interviewed: [],
  observations: [],
  memory: { laura: {}, sara: {}, marcus: {} },
  history: [],
  hypothesis: "",
  strategy: "",
  checkpoints: [],
});
export function observe(s: State, input: string) {
  const found = facts.find((f) => f.pattern.test(input.normalize("NFKC")));
  if (found && !s.observations.includes(found.id))
    s.observations.push(found.id);
  return (
    found?.text ??
    "그 행동으로는 새로운 사실을 확인하기 어렵다. 살펴볼 대상과 행동을 조금 더 구체적으로 표현해 보자."
  );
}
export function interrogate(s: State, input: string) {
  let topic = topics.find((t) => t.pattern.test(input.normalize("NFKC")));
  if (!topic && /그것|그건|다시|그때|왜요|자세히/.test(input))
    topic = topics.find((t) => t.id === s.lastTopic);
  let answer =
    "어떤 일을 묻는 건가요? 시간이나 물건처럼 대상을 구체적으로 말해 주세요.";
  if (topic) {
    const n = s.memory[s.suspect][topic.id] ?? 0;
    answer = replies[s.suspect][topic.id][n ? 1 : 0];
    s.memory[s.suspect][topic.id] = n + 1;
    s.lastTopic = topic.id;
  }
  s.history.push({ suspect: s.suspect, question: input, answer });
  return answer;
}
const KEY = "mentalist.save.v1";
export function save(s: State) {
  localStorage.setItem(KEY, JSON.stringify(s));
}
export function decode(raw: string): State {
  const x = JSON.parse(raw);
  const people = ["laura", "sara", "marcus"];
  if (
    x?.version !== 1 ||
    ![
      "opening",
      "observe",
      "reports",
      "interrogate",
      "additional",
      "deduce",
      "confrontation",
      "ending",
    ].includes(x.phase) ||
    !Number.isInteger(x.shot) ||
    x.shot < 0 ||
    x.shot > 30 ||
    !people.includes(x.suspect) ||
    !Array.isArray(x.interviewed) ||
    !x.interviewed.every((p: string) => people.includes(p)) ||
    !Array.isArray(x.observations) ||
    !x.observations.every((v: unknown) => typeof v === "string") ||
    !Array.isArray(x.history) ||
    !x.history.every(
      (v: State["history"][number]) =>
        v &&
        people.includes(v.suspect) &&
        typeof v.question === "string" &&
        typeof v.answer === "string",
    ) ||
    !x.memory ||
    people.some(
      (p) =>
        !x.memory[p] ||
        typeof x.memory[p] !== "object" ||
        Object.values(x.memory[p]).some(
          (v) => typeof v !== "number" || !Number.isFinite(v) || v < 0,
        ),
    ) ||
    typeof x.hypothesis !== "string" ||
    typeof x.strategy !== "string"
  )
    throw Error("Invalid save");
  if (x.checkpoints !== undefined) {
    if (!Array.isArray(x.checkpoints) || x.checkpoints.length > 100)
      throw Error("Invalid checkpoints");
    for (const checkpoint of x.checkpoints) {
      if (!checkpoint || "checkpoints" in checkpoint)
        throw Error("Invalid checkpoint");
      decode(JSON.stringify(checkpoint));
    }
  }
  x.checkpoints ??= [];
  return x;
}
export function load() {
  const raw = localStorage.getItem(KEY);
  return raw ? decode(raw) : null;
}
export function judge(s: State, input: string) {
  s.hypothesis = input;
  const named = /마커스|리드/.test(input),
    method = /황동|장식물|둔기/.test(input),
    motive = /횡령|감사|돈|회계|장부|비리/.test(input);
  s.ending = named && method && motive ? "solved" : "open";
  s.phase = s.ending === "solved" ? "confrontation" : "ending";
  s.shot = 0;
  return s.ending;
}
