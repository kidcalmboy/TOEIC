import { describe, it, expect } from "vitest";
import {
  observationTargets,
  questionTopics,
  assessHypothesis,
} from "../src/game/inference";
import {
  fresh,
  observe,
  interrogate,
  judge,
  recordTeamReport,
  decode,
} from "../src/game/state";
import { additional } from "../src/data/episode";
const supported = ["alibi", "network", "financial"];
describe("conservative rule-based inference", () => {
  it("collects actual team reports and migrates prior deduction saves", () => {
    const s = fresh();
    for (const shot of additional) recordTeamReport(s, shot.text);
    expect([...s.teamFacts!].sort()).toEqual([...supported].sort());
    const old = { ...fresh(), phase: "deduce" };
    delete old.teamFacts;
    expect(decode(JSON.stringify(old)).teamFacts?.sort()).toEqual(
      [...supported].sort(),
    );
  });
  it("distinguishes a car from tea and handles compound observations", () => {
    expect(observationTargets("자동차를 확인한다")).toEqual([]);
    expect(observationTargets("시계와 창문을 살펴본다")).toEqual([
      "clock",
      "glass",
    ]);
    const s = fresh();
    observe(s, "찻잔과 서랍을 본다");
    expect(s.observations).toEqual(["cups", "papers"]);
  });
  it("does not award an observation explicitly skipped", () => {
    expect(observationTargets("시계 말고 창문을 본다")).toEqual(["glass"]);
    expect(observationTargets("시계를 보지 않는다")).toEqual([]);
  });
  it("handles multiple question topics and last-topic references", () => {
    expect(questionTopics("시계가 멈춘 시간은?")).toEqual(["clock"]);
    expect(questionTopics("알리바이와 회계 문제를 말해 주세요")).toEqual([
      "alibi",
      "money",
    ]);
    expect(questionTopics("그 시간은 정확한가요?", "clock")).toEqual(["clock"]);
    const s = fresh();
    interrogate(s, "알리바이와 돈 문제");
    expect(s.memory.laura).toMatchObject({ alibi: 1, money: 1 });
  });
  it("rejects keyword bags, negation and conflicting suspects", () => {
    for (const q of [
      "마커스 황동 회계",
      "마커스는 황동 장식물로 회계 비리 때문에 죽이지 않았다",
      "로라 또는 마커스가 회계 비리 때문에 황동으로 죽였다",
    ])
      expect(assessHypothesis(q, supported).status).toBe("incomplete");
  });
  it("requires received team evidence and preserves fixed case truth", () => {
    const q = "마커스가 회계 비리를 숨기려고 황동 장식물로 에런을 죽였다";
    expect(assessHypothesis(q, []).status).toBe("incomplete");
    expect(assessHypothesis(q, supported).status).toBe("supported");
    expect(
      assessHypothesis(q.replace("마커스", "로라"), supported).status,
    ).toBe("wrong");
  });
  it("stays in deduction on unclear input and restores report knowledge", () => {
    const s = fresh();
    s.phase = "deduce";
    s.lead = { suspect: "marcus", reason: "현장 모순" };
    expect(judge(s, "마커스")).toBe("incomplete");
    expect(s.phase).toBe("deduce");
    expect(s.ending).toBeUndefined();
    recordTeamReport(s, "마커스의 미팅은 취소됐습니다.");
    expect(decode(JSON.stringify(s)).teamFacts).toEqual(["alibi"]);
  });
});
