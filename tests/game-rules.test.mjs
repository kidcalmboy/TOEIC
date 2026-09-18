import assert from "node:assert/strict";
import test from "node:test";
import {
  decideBattleOutcome,
  MINIMUM_BATTLE_TURNS,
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
    playerScore: player,
    siblingScore: sibling,
    reason: "실제 대화 흐름을 기준으로 한 판정",
    playerBestLine: turn === 5 ? "그 논리면 네가 더 불리한데?" : null,
  };
}

test("승패는 최소 턴 이전에 확정되지 않는다", () => {
  const history = Array.from({ length: MINIMUM_BATTLE_TURNS - 1 }, (_, index) =>
    evaluation(index + 1, "PLAYER_WIN", score(95), score(30)),
  );
  assert.equal(decideBattleOutcome(history), "PLAYING");
});

test("단발성 승리 신호와 상충 판정은 무시한다", () => {
  const singleSignal = [
    evaluation(1, "CONTINUE", score(72), score(55)),
    evaluation(2, "CONTINUE", score(72), score(55)),
    evaluation(3, "CONTINUE", score(72), score(55)),
    evaluation(4, "CONTINUE", score(72), score(55)),
    evaluation(5, "PLAYER_WIN", score(82), score(50)),
  ];
  assert.equal(decideBattleOutcome(singleSignal), "PLAYING");

  const opposingSignal = [
    ...singleSignal.slice(0, 2),
    evaluation(3, "PLAYER_WIN", score(82), score(50)),
    evaluation(4, "SIBLING_WIN", score(50), score(82)),
    evaluation(5, "PLAYER_WIN", score(82), score(50)),
  ];
  assert.equal(decideBattleOutcome(opposingSignal), "PLAYING");
});

test("누적 우세가 확인되면 양쪽 승리를 각각 확정한다", () => {
  const playerHistory = Array.from({ length: 5 }, (_, index) =>
    evaluation(
      index + 1,
      index >= 3 ? "PLAYER_WIN" : "CONTINUE",
      score(82),
      score(50),
    ),
  );
  assert.equal(decideBattleOutcome(playerHistory), "PLAYER_WIN");

  const siblingHistory = Array.from({ length: 5 }, (_, index) =>
    evaluation(
      index + 1,
      index >= 3 ? "SIBLING_WIN" : "CONTINUE",
      score(50),
      score(82),
    ),
  );
  assert.equal(decideBattleOutcome(siblingHistory), "SIBLING_WIN");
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
