import { describe, it, expect } from "vitest";
import { performance, speakerKind, appearance } from "../src/game/direction";
import { fresh } from "../src/game/state";
describe("cinematic performance", () => {
  it("resolves team and suspect speakers but not narration", () => {
    expect(speakerKind("반 펠트 · 12:05")).toBe("vanpelt");
    expect(speakerKind("조")).toBe("cho");
    expect(speakerKind("마커스 리드")).toBe("marcus");
    expect(speakerKind("나레이션")).toBeUndefined();
  });
  it("keeps night and evening grading out of observation mode", () => {
    const s = fresh();
    expect(performance(s, false).lighting).toBe("night");
    s.phase = "observe";
    expect(performance(s, false).lighting).toBe("day");
    s.phase = "confrontation";
    expect(performance(s, false).lighting).toBe("evening");
  });
  it("uses closeups for replies and permits innocent emotional responses", () => {
    const s = fresh();
    s.phase = "interrogate";
    s.lastTopic = "money";
    s.suspect = "laura";
    expect(performance(s, true)).toMatchObject({
      emotion: "angry",
      framing: "close-up",
    });
    s.suspect = "sara";
    expect(performance(s, true).emotion).toBe("tense");
    expect(performance(s, false).framing).toBe("two-shot");
  });
  it("provides distinct appearance profiles for all eight cast members", () => {
    expect(Object.keys(appearance)).toHaveLength(8);
    expect(new Set(Object.values(appearance).map((p) => p.coat)).size).toBe(8);
  });
});
