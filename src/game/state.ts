import { facts, topics, replies, type Topic, type Suspect } from "../data/case";
import { opening, reports, additional, confrontation } from "../data/case";
import {
  observationTargets,
  questionTopics,
  assessHypothesis,
} from "./inference";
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
  teamFacts?: string[];
  hypothesisFeedback?: string;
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
  teamFacts: [],
});
export function observe(s: State, input: string) {
  const targets = observationTargets(input);
  const found = targets
    .map((id) => facts.find((f) => f.id === id)!)
    .filter(Boolean);
  for (const f of found)
    if (!s.observations.includes(f.id)) s.observations.push(f.id);
  return (
    found.map((f) => f.text).join(" ") ||
    "그 행동으로는 새로운 사실을 확인하기 어렵다. 살펴볼 대상과 행동을 조금 더 구체적으로 표현해 보자."
  );
}
export function interrogate(s: State, input: string) {
  const selected = questionTopics(input, s.lastTopic);
  let answer =
    "어떤 일을 묻는 건가요? 시간이나 물건처럼 대상을 구체적으로 말해 주세요.";
  if (selected.length) {
    answer = selected
      .map((id) => {
        const n = s.memory[s.suspect][id] ?? 0;
        s.memory[s.suspect][id] = n + 1;
        s.lastTopic = id;
        return replies[s.suspect][id][n ? 1 : 0];
      })
      .join(" ");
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
  if (x.lastTopic !== undefined && !topics.some((t) => t.id === x.lastTopic))
    throw Error("Invalid last topic");
  if (x.checkpoints !== undefined) {
    if (!Array.isArray(x.checkpoints) || x.checkpoints.length > 100)
      throw Error("Invalid checkpoints");
    x.checkpoints = x.checkpoints.map((checkpoint: Snapshot) => {
      if (!checkpoint || "checkpoints" in checkpoint)
        throw Error("Invalid checkpoint");
      const { checkpoints: _, ...snapshot } = decode(
        JSON.stringify(checkpoint),
      );
      return snapshot;
    });
  }
  x.checkpoints ??= [];
  if (
    x.teamFacts !== undefined &&
    (!Array.isArray(x.teamFacts) ||
      !x.teamFacts.every((id: unknown) => typeof id === "string"))
  )
    throw Error("Invalid team facts");
  if (
    x.hypothesisFeedback !== undefined &&
    typeof x.hypothesisFeedback !== "string"
  )
    throw Error("Invalid hypothesis feedback");
  if (x.teamFacts === undefined) {
    x.teamFacts = [];
    const count =
      x.phase === "additional"
        ? x.shot + 1
        : ["deduce", "confrontation", "ending"].includes(x.phase)
          ? additional.length
          : 0;
    for (const shot of additional.slice(0, count))
      recordTeamReport(x, shot.text);
  }
  return x;
}
export function load() {
  const raw = localStorage.getItem(KEY);
  return raw ? decode(raw) : null;
}
export function judge(s: State, input: string) {
  s.hypothesis = input;
  const result = assessHypothesis(input, s.teamFacts ?? []);
  s.hypothesisFeedback = result.feedback;
  if (result.status === "incomplete") {
    delete s.ending;
    s.phase = "deduce";
    return "incomplete";
  }
  s.ending = result.status === "supported" ? "solved" : "open";
  s.phase = s.ending === "solved" ? "confrontation" : "ending";
  s.shot = 0;
  return s.ending;
}
export function recordTeamReport(s: State, text: string) {
  s.teamFacts ??= [];
  const patterns: Record<string, RegExp> = {
    alibi: /미팅은 취소/,
    network: /열 시 십이 분.*접속/,
    weapon: /황동.*피해자.*일치/,
    financial: /실제 대표.*마커스/,
  };
  for (const [id, re] of Object.entries(patterns))
    if (re.test(text) && !s.teamFacts.includes(id)) s.teamFacts.push(id);
}
