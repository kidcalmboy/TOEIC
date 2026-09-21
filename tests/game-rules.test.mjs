import assert from "node:assert/strict";
import test from "node:test";
import {
  decideBattleOutcome,
} from "../src/lib/game/outcome.ts";
import { getMomSequence } from "../src/lib/game/mom-sequence.ts";
import {
  calculateResultScores,
  createGameResult,
  gradeForScore,
} from "../src/lib/game/result.ts";

function score(value, penalties = {}) {
  return {
    attack: value,
    defense: value,
    counter: value,
    wit: value,
    consistency: value,
    relevance: value,
    repetitionPenalty: penalties.repetition ?? 0,
    contradictionPenalty: penalties.contradiction ?? 0,
  };
}

function evaluation(turn, battleState, player, sibling) {
  return {
    turn,
    evaluatedAt: turn,
    battleState,
    confessionLevel: battleState === "PLAYER_WIN" ? 100 : 20,
    rapportLevel: 30,
    anxietyLevel: 40,
    resistanceLevel: 60,
    playerScore: player,
    siblingScore: sibling,
    reason: "실제 대화 흐름을 기준으로 한 판정",
    playerBestLine: turn === 5 ? "그 논리면 네가 더 불리한데?" : null,
  };
}

test("최신 심판의 승패 판정을 즉시 반영한다", () => {
  assert.equal(decideBattleOutcome([]), "PLAYING");
  assert.equal(
    decideBattleOutcome([evaluation(1, "CONTINUE", score(70), score(60))]),
    "PLAYING",
  );
  assert.equal(
    decideBattleOutcome([evaluation(1, "PLAYER_WIN", score(82), score(50))]),
    "PLAYER_WIN",
  );
  assert.equal(
    decideBattleOutcome([evaluation(1, "SIBLING_WIN", score(50), score(82))]),
    "SIBLING_WIN",
  );
});

test("반복과 자기모순 감점은 결과 점수를 낮춘다", () => {
  const clean = [evaluation(1, "CONTINUE", score(80), score(60))];
  const penalized = [
    evaluation(
      1,
      "CONTINUE",
      score(80, { repetition: 20, contradiction: 20 }),
      score(60),
    ),
  ];
  const cleanScores = calculateResultScores(clean);
  const penalizedScores = calculateResultScores(penalized);
  assert.ok(penalizedScores.comeback < cleanScores.comeback);
  assert.ok(penalizedScores.consistency < cleanScores.consistency);
});

test("등급 경계와 최종 결과를 안정적으로 계산한다", () => {
  assert.equal(gradeForScore(49), "D");
  assert.equal(gradeForScore(50), "C");
  assert.equal(gradeForScore(60), "B");
  assert.equal(gradeForScore(69), "A");
  assert.equal(gradeForScore(77), "S");
  assert.equal(gradeForScore(85), "SS");
  assert.equal(gradeForScore(93), "SSS");

  const judgeHistory = Array.from({ length: 5 }, (_, index) =>
    evaluation(index + 1, index >= 3 ? "PLAYER_WIN" : "CONTINUE", score(82), score(50)),
  );
  const result = createGameResult({
    version: 3,
    id: "game_test",
    playerId: "guest_test",
    messages: [],
    status: "PLAYER_WIN",
    phase: "FINISHED",
    turnCount: 5,
    judgeHistory,
    momSequenceIndex: 5,
    createdAt: 1,
    updatedAt: 2,
  });
  assert.equal(result?.status, "PLAYER_WIN");
  assert.equal(result?.turnCount, 5);
  assert.equal(result?.bestLine, "그 논리면 네가 더 불리한데?");
  assert.ok((result?.overallScore ?? 0) > 0);
});

test("엄마 시퀀스는 승패별 올바른 발화 순서를 가진다", () => {
  assert.deepEqual(
    getMomSequence("PLAYER_WIN").map((cue) => cue.sender),
    ["SYSTEM", "MOM", "MOM", "SIBLING", "SIBLING"],
  );
  assert.deepEqual(
    getMomSequence("SIBLING_WIN").map((cue) => cue.sender),
    ["SYSTEM", "MOM", "MOM", "SIBLING", "MOM"],
  );
  assert.deepEqual(getMomSequence("PLAYING"), []);
});
