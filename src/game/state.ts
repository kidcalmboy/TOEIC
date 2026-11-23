import { facts, topics, replies, type Topic, type Suspect } from "../data/case";
import { opening, reports, additional, confrontation } from "../data/episode";
import { sequenceFor } from "./progression";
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
  | "ending"
  | StoryPhase;
export type StoryPhase =
  "compare" | "planning" | "rehearsal" | "execute" | "operation" | "evidence";
export interface State {
  version: 2;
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
  lead?: { suspect: Suspect; reason: string };
  proof: string[];
  observationPlace: "study" | "exterior";
  returnPhase?: Phase;
}
export type Snapshot = Omit<State, "checkpoints">;
export function sceneKey(s: State): string {
  const sequence = sequenceFor(s);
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
    reports: [30, 35],
    interrogate: [45, 55],
    additional: [55, 65],
    deduce: [65, 70],
    confrontation: [90, 99],
    ending: [100, 100],
    compare: [35, 45],
    planning: [70, 76],
    rehearsal: [76, 80],
    execute: [80, 80],
    operation: [80, 91],
    evidence: [91, 94],
  };
  const [start, end] = ranges[s.phase];
  const seq = sequenceFor(s);
  return Math.round(
    seq
      ? start + ((end - start) * s.shot) / Math.max(1, seq.length)
      : s.phase === "interrogate"
        ? 45 + Math.min(2, s.interviewed.length) * 5
        : start,
  );
}
export const fresh = (): State => ({
  version: 2,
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
  proof: [],
  observationPlace: "study",
});
export function observe(s: State, input: string) {
  if (/테라스|정원|현관/.test(input) && /가|이동|나가|둘러|돌아/.test(input)) {
    s.observationPlace = "exterior";
    return "제인은 테라스로 나온다. 창문 바깥 돌바닥과 배수로, 저택 출입문을 천천히 살펴볼 수 있다.";
  }
  if (/서재/.test(input) && /돌아|들어|가|이동/.test(input)) {
    s.observationPlace = "study";
    return "서재로 돌아왔다. 사물의 위치는 그대로다. 리스본은 별도의 면담을 계속하고 있다.";
  }
  const targets = observationTargets(input);
  if (s.observationPlace === "exterior" && targets.some((id) => id !== "glass"))
    return "그 물건은 서재 안에 있다. 서재로 돌아가 확인할 수 있다.";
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
const KEY = "mentalist.save.v2";
export function save(s: State) {
  localStorage.setItem(KEY, JSON.stringify(s));
}
export function decode(raw: string): State {
  const x = JSON.parse(raw);
  const people = ["laura", "sara", "marcus"];
  if (
    x?.version !== 2 ||
    ![
      "opening",
      "observe",
      "reports",
      "interrogate",
      "additional",
      "deduce",
      "confrontation",
      "ending",
      "compare",
      "planning",
      "rehearsal",
      "execute",
      "operation",
      "evidence",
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
  if (
    x.lead !== undefined &&
    (!x.lead ||
      !people.includes(x.lead.suspect) ||
      typeof x.lead.reason !== "string")
  )
    throw Error("Invalid lead");
  if (
    x.returnPhase !== undefined &&
    !["compare", "deduce"].includes(x.returnPhase)
  )
    throw Error("Invalid return phase");
  if (
    ["rehearsal", "execute", "operation"].includes(x.phase) &&
    !["ledger", "clock", "weapon"].includes(x.strategy)
  )
    throw Error("Invalid operation");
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
    !Array.isArray(x.proof) ||
    !x.proof.every((v: unknown) => typeof v === "string") ||
    !["study", "exterior"].includes(x.observationPlace)
  )
    throw Error("Invalid story state");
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
  if (!s.lead) {
    s.hypothesisFeedback =
      "먼저 관찰한 사실과 리스본의 면담 내용을 대조해 용의자를 좁혀야 해요.";
    s.phase = "compare";
    return "incomplete";
  }
  if (result.status === "incomplete") {
    delete s.ending;
    s.phase = "deduce";
    return "incomplete";
  }
  if (result.status === "wrong") {
    s.hypothesisFeedback =
      "그 가설로는 현장과 출입 기록의 모순을 설명하지 못해요. 진술을 다시 대조하죠.";
    s.phase = "compare";
    return "incomplete";
  }
  delete s.ending;
  s.phase = "planning";
  s.shot = 0;
  return "suspected";
}
export function proposeLead(s: State, input: string) {
  const person = /마커스|리드/.test(input)
    ? "marcus"
    : /로라/.test(input)
      ? "laura"
      : /세라/.test(input)
        ? "sara"
        : undefined;
  const matched =
    (s.observations.includes("clock") &&
      /시계|시간/.test(input) &&
      /사망|법의관|다르|모순|불일치|맞지/.test(input)) ||
    (s.observations.includes("glass") &&
      /유리|창문|파편/.test(input) &&
      /밖|바깥|테라스|침입|꾸몄/.test(input)) ||
    (s.observations.includes("shelf") &&
      /장식|황동|둔기/.test(input) &&
      /상처|없|사라|흉기/.test(input)) ||
    (s.observations.includes("cups") &&
      /잔|차/.test(input) &&
      /손님|방문|거짓/.test(input));
  if (!person || !matched)
    return "누구의 어떤 진술이, 직접 본 사실과 맞지 않는지 연결해 봐요. 단순히 이름을 고르지는 말고요.";
  s.lead = { suspect: person, reason: input };
  s.suspect = person;
  s.lastTopic = undefined;
  s.phase = "interrogate";
  s.shot = 0;
  return null;
}
export function planOperation(s: State, input: string) {
  const strategy = /장부|회계|원본/.test(input)
    ? "ledger"
    : /황동|장식|흉기|배수로/.test(input)
      ? "weapon"
      : /시계|시간/.test(input)
        ? "clock"
        : undefined;
  if (!strategy || /폭행|협박|체포부터/.test(input))
    return "무엇을 제시해 어떤 행동을 관찰하고, 팀이 무엇을 확인할지 구체적으로 설명해 주세요.";
  s.strategy = strategy;
  s.phase = "rehearsal";
  s.shot = 0;
  return null;
}
export function executeOperation(s: State) {
  if (
    s.phase !== "execute" ||
    !["ledger", "clock", "weapon"].includes(s.strategy)
  )
    return false;
  s.phase = "operation";
  s.shot = 0;
  return true;
}
export function recordProof(s: State, id?: string) {
  if (s.phase === "operation" && id && !s.proof.includes(id)) s.proof.push(id);
}
export function verifyEvidence(s: State, input: string) {
  if (
    !["recovery", "custody", "bloodmatch", "ledgertrace"].every((id) =>
      s.proof.includes(id),
    )
  )
    return "아직 반응만 확인했어요. 회수된 물건, 감식 결과와 취급 기록이 필요해요. 작전을 보완하죠.";
  if (assessHypothesis(input, s.teamFacts ?? []).status !== "supported")
    return "확보한 물건과 감식 결과를 누구의 범행에 어떻게 연결하는지 설명해 주세요.";
  s.phase = "confrontation";
  s.shot = 0;
  return null;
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
