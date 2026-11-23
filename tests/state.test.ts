import { describe, it, expect } from "vitest";
import {
  fresh,
  observe,
  interrogate,
  judge,
  decode,
  rememberScene,
  previousScene,
  progress,
} from "../src/game/state";
import { subtitlePages } from "../src/game/subtitles";
describe("player-led investigation", () => {
  it("restores a previous scene without leaking later observations and answers", () => {
    const s = fresh();
    rememberScene(s);
    s.phase = "observe";
    rememberScene(s);
    observe(s, "시계");
    s.phase = "interrogate";
    rememberScene(s);
    interrogate(s, "장부");
    const restored = previousScene(decode(JSON.stringify(s)))!;
    expect(restored.phase).toBe("observe");
    expect(restored.observations).toEqual([]);
    expect(restored.history).toEqual([]);
    expect(s.observations).toEqual(["clock"]);
    expect(previousScene(fresh())).toBeNull();
  });
  it("tracks story progress independently from discovered facts", () => {
    const s = fresh();
    s.phase = "observe";
    const before = progress(s);
    observe(s, "시계");
    expect(progress(s)).toBe(before);
    s.phase = "ending";
    expect(progress(s)).toBe(100);
  });
  it("splits long captions without losing words", () => {
    const text =
      "아주 긴 대사는 자막을 짧게 나누어 읽을 수 있도록 수동으로 넘긴다.";
    const pages = subtitlePages(text, 16);
    expect(pages.every((p) => p.length <= 16)).toBe(true);
    expect(pages.join(" ")).toBe(text);
  });
  it("does not advance after repeated observation", () => {
    const s = fresh();
    s.phase = "observe";
    for (let i = 0; i < 15; i++) observe(s, "시계를 살펴본다");
    expect(s.phase).toBe("observe");
    expect(s.observations).toEqual(["clock"]);
  });
  it("remembers repeated questions and contextual followups", () => {
    const s = fresh();
    const a = interrogate(s, "몇 시에 떠났나요?");
    const b = interrogate(s, "그때를 자세히");
    expect(b).not.toBe(a);
    expect(s.memory.laura.alibi).toBe(2);
    s.suspect = "marcus";
    for (let i = 0; i < 12; i++) interrogate(s, "장부는 어디 있나요?");
    expect(s.history).toHaveLength(14);
    expect(s.memory.marcus.money).toBe(12);
    expect(s.memory.laura.money).toBeUndefined();
  });
  it("unknown questions do not grant knowledge", () => {
    const s = fresh();
    interrogate(s, "우주선은?");
    expect(s.memory).toEqual({ laura: {}, sara: {}, marcus: {} });
  });
  it("keeps original case truth fixed and requires method and motive", () => {
    const s = fresh();
    s.teamFacts = ["alibi", "network", "financial"];
    s.lead = { suspect: "marcus", reason: "현장 모순" };
    expect(judge(s, "로라가 회계 비리를 감추려고 황동 장식물로 죽였다")).toBe(
      "incomplete",
    );
    expect(judge(s, "마커스")).toBe("incomplete");
    expect(judge(s, "마커스가 회계 비리를 감추려고 황동 장식물로 죽였다")).toBe(
      "suspected",
    );
    expect(s.phase).toBe("planning");
    expect(s.ending).toBeUndefined();
  });
  it("roundtrips memory and rejects malformed save", () => {
    const s = fresh();
    observe(s, "창문");
    interrogate(s, "종소리");
    expect(decode(JSON.stringify(s))).toEqual(s);
    expect(() => decode('{"version":1}')).toThrow();
    expect(() => decode("null")).toThrow();
  });
});
