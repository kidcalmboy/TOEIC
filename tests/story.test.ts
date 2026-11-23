import { describe, it, expect } from "vitest";
import {
  fresh,
  observe,
  proposeLead,
  judge,
  planOperation,
  executeOperation,
  recordProof,
  verifyEvidence,
  decode,
} from "../src/game/state";
import { sequenceFor, advanceBeat } from "../src/game/progression";
describe("reconstructed detective story", () => {
  it("delivers medical findings before free investigation", () => {
    const s = fresh();
    const shots = sequenceFor(s)!;
    expect(
      shots.some((x) => x.speaker === "법의관" && x.text.includes("사망 시각")),
    ).toBe(true);
    s.shot = shots.length - 1;
    advanceBeat(s);
    expect(s.phase).toBe("observe");
  });
  it("requires an observed contradiction to narrow a suspect", () => {
    const s = fresh();
    s.phase = "compare";
    expect(proposeLead(s, "마커스의 침입 진술과 바깥 유리")).not.toBeNull();
    observe(s, "창문 유리");
    expect(
      proposeLead(s, "마커스의 침입 진술과 바깥 유리가 맞지 않는다"),
    ).toBeNull();
    expect(s.phase).toBe("interrogate");
  });
  it("separates a supported suspicion from proof and arrest", () => {
    const s = fresh();
    s.lead = { suspect: "marcus", reason: "현장 모순" };
    s.teamFacts = ["alibi", "network", "financial"];
    expect(judge(s, "마커스가 회계 비리 때문에 황동 장식물로 죽였다")).toBe(
      "suspected",
    );
    expect(s.phase).toBe("planning");
    expect(s.proof).toEqual([]);
    expect(s.ending).toBeUndefined();
  });
  it("does not create evidence during rehearsal or before execution approval", () => {
    const s = fresh();
    planOperation(s, "시계를 이용해 반응을 확인한다");
    recordProof(s, "bloodmatch");
    expect(s.proof).toEqual([]);
    expect(executeOperation(s)).toBe(false);
    s.shot = sequenceFor(s)!.length - 1;
    advanceBeat(s);
    expect(s.phase).toBe("execute");
    expect(executeOperation(s)).toBe(true);
  });
  it("a clock reaction cannot substitute for physical evidence", () => {
    const s = fresh();
    s.phase = "operation";
    recordProof(s, "privilegedTime");
    s.phase = "evidence";
    expect(
      verifyEvidence(s, "마커스가 회계 비리 때문에 황동으로 죽였다"),
    ).not.toBeNull();
    expect(s.phase).toBe("evidence");
  });
  it("requires recovery, custody, forensic match and ledger corroboration", () => {
    const s = fresh();
    s.teamFacts = ["alibi", "network", "financial"];
    s.proof = ["recovery", "custody", "bloodmatch"];
    expect(
      verifyEvidence(s, "마커스가 회계 비리 때문에 황동으로 죽였다"),
    ).not.toBeNull();
    s.proof.push("ledgertrace");
    expect(
      verifyEvidence(s, "마커스가 회계 비리 때문에 황동으로 죽였다"),
    ).toBeNull();
    expect(s.phase).toBe("confrontation");
    expect(decode(JSON.stringify(s)).proof).toHaveLength(4);
  });
  it("lets Jane explore without changing the hidden case truth", () => {
    const s = fresh();
    observe(s, "테라스로 나가 본다");
    expect(s.observationPlace).toBe("exterior");
    expect(observe(s, "시계")).toContain("서재");
    expect(s.observations).toEqual([]);
    observe(s, "서재로 돌아간다");
    observe(s, "시계");
    expect(s.observations).toEqual(["clock"]);
  });
});
