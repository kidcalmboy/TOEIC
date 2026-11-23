import { describe, it, expect } from "vitest";
import { fresh, observe, interrogate, judge, decode } from "../src/game/state";
describe("player-led investigation", () => {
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
    expect(judge(s, "로라가 황동 장식물로 회계 비리를 감췄다")).toBe("open");
    expect(judge(s, "마커스")).toBe("open");
    expect(judge(s, "마커스가 회계 비리를 감추려고 황동 장식물로 죽였다")).toBe(
      "solved",
    );
    expect(s.phase).toBe("confrontation");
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
