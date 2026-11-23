import {
  opening,
  reports,
  additional,
  confrontation,
  rehearsals,
  operations,
  type EpisodeShot,
} from "../data/episode";
import type { State, Phase } from "./state";
export function sequenceFor(s: State): EpisodeShot[] | null {
  return s.phase === "opening"
    ? opening
    : s.phase === "reports"
      ? reports
      : s.phase === "additional"
        ? additional
        : s.phase === "confrontation"
          ? confrontation
          : s.phase === "rehearsal"
            ? (rehearsals[s.strategy] ?? null)
            : s.phase === "operation"
              ? (operations[s.strategy] ?? null)
              : null;
}
export function advanceBeat(s: State) {
  const seq = sequenceFor(s);
  if (!seq) return;
  if (s.shot < seq.length - 1) {
    s.shot++;
    return;
  }
  const next: Partial<Record<Phase, Phase>> = {
    opening: "observe",
    reports: "compare",
    additional: "deduce",
    rehearsal: "execute",
    operation: "evidence",
    confrontation: "ending",
  };
  s.phase = next[s.phase] ?? s.phase;
  s.shot = 0;
  if (s.phase === "ending") s.ending = "solved";
}
