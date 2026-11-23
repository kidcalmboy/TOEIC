import type { State } from "./state";
export type CharacterKind =
  | "jane"
  | "lisbon"
  | "cho"
  | "rigsby"
  | "vanpelt"
  | "laura"
  | "sara"
  | "marcus";
export type Emotion =
  "listening" | "thinking" | "amused" | "tense" | "angry" | "surprised";
export type Framing = "wide" | "two-shot" | "close-up" | "reaction";
export type Lighting = "day" | "night" | "evening";
export function speakerKind(speaker: string): CharacterKind | undefined {
  const names: Record<string, CharacterKind> = {
    제인: "jane",
    리스본: "lisbon",
    조: "cho",
    릭스비: "rigsby",
    "반 펠트": "vanpelt",
    로라: "laura",
    세라: "sara",
    마커스: "marcus",
  };
  return Object.entries(names).find(([name]) => speaker.startsWith(name))?.[1];
}
/** Performance direction is not a lie detector. Innocent characters can be tense. */
export function performance(
  s: State,
  hasResponse: boolean,
): { emotion: Emotion; framing: Framing; lighting: Lighting } {
  const lighting: Lighting =
    s.phase === "opening" && s.shot < 3
      ? "night"
      : s.phase === "confrontation"
        ? "evening"
        : "day";
  if (s.phase === "interrogate") {
    const emotion: Emotion =
      s.lastTopic === "money"
        ? s.suspect === "laura"
          ? "angry"
          : "tense"
        : s.lastTopic === "relationship"
          ? "thinking"
          : "listening";
    return {
      emotion,
      framing: hasResponse ? "close-up" : "two-shot",
      lighting,
    };
  }
  return {
    emotion: s.phase === "confrontation" ? "tense" : "listening",
    framing: "wide",
    lighting,
  };
}
export const appearance: Record<
  CharacterKind,
  { skin: number; hair: number; coat: number; shirt: number; longHair: boolean }
> = {
  jane: {
    skin: 0xcba786,
    hair: 0xb89a63,
    coat: 0x4b5960,
    shirt: 0xe2ddcc,
    longHair: false,
  },
  lisbon: {
    skin: 0xc2a58d,
    hair: 0x443a32,
    coat: 0x293c3d,
    shirt: 0xb8c1b9,
    longHair: true,
  },
  cho: {
    skin: 0xc1a086,
    hair: 0x202a2b,
    coat: 0x29343d,
    shirt: 0xb7bdc1,
    longHair: false,
  },
  rigsby: {
    skin: 0xd0ac8d,
    hair: 0x5b4937,
    coat: 0x3c4548,
    shirt: 0xd1c9b8,
    longHair: false,
  },
  vanpelt: {
    skin: 0xd6b59a,
    hair: 0x9d603e,
    coat: 0x4e5652,
    shirt: 0xdcd6c8,
    longHair: true,
  },
  laura: {
    skin: 0xcba78e,
    hair: 0x644636,
    coat: 0x5a3541,
    shirt: 0xbda99b,
    longHair: true,
  },
  sara: {
    skin: 0xd1af8e,
    hair: 0x86633d,
    coat: 0x717366,
    shirt: 0xe0d7c5,
    longHair: false,
  },
  marcus: {
    skin: 0xbfa18a,
    hair: 0x393b37,
    coat: 0x303e51,
    shirt: 0xc2cbd0,
    longHair: false,
  },
};
