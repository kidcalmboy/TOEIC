import assert from "node:assert/strict";
import test from "node:test";
import {
  decideBattleOutcome,
} from "../src/lib/game/outcome.ts";
import { getMomSequence } from "../src/lib/game/mom-sequence.ts";
import { createMockSiblingReply, isNonAnsweringResponse } from "../src/lib/ai/mock-sibling.ts";
import { classifyInterrogationIntent, deriveInterrogationContext, isResponseRelevant } from "../src/lib/ai/interrogation-context.ts";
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
    ["SYSTEM"],
  );
  assert.deepEqual(
    getMomSequence("SIBLING_WIN").map((cue) => cue.sender),
    ["SYSTEM", "MOM", "MOM", "SIBLING", "MOM"],
  );
  assert.deepEqual(getMomSequence("PLAYING"), []);
});

test("로컬 용의자는 마지막 질문의 의도에 맞춰 답한다", () => {
  const base = [{ id: "s1", sender: "SIBLING", content: "조사에 협조하겠습니다.", timestamp: 1 }];
  const ask = (content) => createMockSiblingReply([
    ...base,
    { id: `p_${content}`, sender: "PLAYER", content, timestamp: 2 },
  ])[0];

  assert.match(ask("당신 이름과 직업은?"), /러셀 윌리엄스.*공군 대령/);
  assert.match(ask("왜 여기서 조사받고 있죠?"), /제시카 로이드.*실종/);
  assert.match(ask("현장 타이어 자국이 당신 차와 같죠?"), /타이어|무늬|제 차|패스파인더/);
  assert.match(ask("트위드 도로를 자주 지났습니까?"), /도로|이용/);
});

test("로컬 용의자는 이미 인정한 사실을 다음 답변에서도 유지한다", () => {
  const response = createMockSiblingReply([
    { id: "s1", sender: "SIBLING", content: "관련이 없습니다.", timestamp: 1 },
    { id: "p1", sender: "PLAYER", content: "패스파인더가 당신 차죠?", timestamp: 2 },
    { id: "s2", sender: "SIBLING", content: "닛산 패스파인더를 운전합니다.", timestamp: 3 },
    { id: "p2", sender: "PLAYER", content: "현장 타이어 자국도 같은 무늬입니다.", timestamp: 4 },
  ])[0];

  assert.match(response, /제 차|현장 자국/);
});

test("사실 두 개와 공감만으로는 곧바로 자백하지 않는다", () => {
  const response = createMockSiblingReply([
    { id: "s1", sender: "SIBLING", content: "관련이 없습니다.", timestamp: 1 },
    { id: "p1", sender: "PLAYER", content: "패스파인더 타이어가 현장 자국과 같습니다.", timestamp: 2 },
    { id: "s2", sender: "SIBLING", content: "제 차라고 단정할 수 없습니다.", timestamp: 3 },
    { id: "p2", sender: "PLAYER", content: "제시카를 찾게 도와주세요. 지금 진실을 말할 기회입니다.", timestamp: 4 },
  ]).join(" ");

  assert.doesNotMatch(response, /제가 제시카 로이드를 죽였습니다/);
});

test("부분 인정 두 개와 세 사실의 모순을 압박하면 자백한다", () => {
  const response = createMockSiblingReply([
    { id: "s1", sender: "SIBLING", content: "관련이 없습니다.", timestamp: 1 },
    { id: "p1", sender: "PLAYER", content: "닛산 패스파인더가 당신 차죠?", timestamp: 2 },
    { id: "s2", sender: "SIBLING", content: "닛산 패스파인더를 운전합니다.", timestamp: 3 },
    { id: "p2", sender: "PLAYER", content: "트위드 도로를 이용했죠?", timestamp: 4 },
    { id: "s3", sender: "SIBLING", content: "그 도로를 이용한 적은 있습니다.", timestamp: 5 },
    { id: "p3", sender: "PLAYER", content: "현장 타이어 자국도 당신 차와 같습니다.", timestamp: 6 },
    { id: "s4", sender: "SIBLING", content: "제 차라고 단정할 수 없습니다.", timestamp: 7 },
    { id: "p4", sender: "PLAYER", content: "방금 차와 이동 경로를 인정했습니다. 제시카를 찾게 진실을 말하세요. 당신이 죽였죠?", timestamp: 8 },
  ]).join(" ");

  assert.match(response, /제가 제시카 로이드를 죽였습니다/);
});

test("보통 난이도에서는 두 사실과 한 부분 인정 뒤 모순 추궁으로 자백한다", () => {
  const response = createMockSiblingReply([
    { id: "s1", sender: "SIBLING", content: "관련이 없습니다.", timestamp: 1 },
    { id: "p1", sender: "PLAYER", content: "닛산 패스파인더가 당신 차죠?", timestamp: 2 },
    { id: "s2", sender: "SIBLING", content: "닛산 패스파인더를 운전합니다.", timestamp: 3 },
    { id: "p2", sender: "PLAYER", content: "트위드 도로를 이용했습니까?", timestamp: 4 },
    { id: "s3", sender: "SIBLING", content: "그 도로를 이용한 적은 있습니다.", timestamp: 5 },
    { id: "p3", sender: "PLAYER", content: "방금 차량과 경로를 인정했는데 왜 부인합니까? 제시카를 찾게 도와주세요. 당신이 죽였죠?", timestamp: 6 },
  ]).join(" ");

  assert.match(response, /제가 제시카 로이드를 죽였습니다/);
});

test("압박이 쌓여도 마지막 질문이 신원이면 신원에 답한다", () => {
  const response = createMockSiblingReply([
    { id: "s1", sender: "SIBLING", content: "관련이 없습니다.", timestamp: 1 },
    { id: "p1", sender: "PLAYER", content: "패스파인더 타이어와 트위드 도로, 신발 자국이 모두 당신을 가리킵니다.", timestamp: 2 },
    { id: "s2", sender: "SIBLING", content: "정황일 뿐입니다.", timestamp: 3 },
    { id: "p2", sender: "PLAYER", content: "당신 이름과 직업은?", timestamp: 4 },
  ]).join(" ");

  assert.match(response, /러셀 윌리엄스.*공군 대령/);
  assert.doesNotMatch(response, /죽였습니다/);
});

test("용의자는 답변 거부로 장면을 멈추지 않고 새 정보를 흘린다", () => {
  const base = [{ id: "s1", sender: "SIBLING", content: "관련이 없습니다.", timestamp: 1 }];
  const questions = [
    "이 거짓말쟁이, 대답해.",
    "신발 감식에 협조할 겁니까?",
    "왜 그랬습니까?",
    "아무튼 수상하네요.",
  ];
  const responses = questions.map((content, index) => createMockSiblingReply([
    ...base,
    { id: `p${index}`, sender: "PLAYER", content, timestamp: index + 2 },
  ]).join(" "));

  for (const response of responses) {
    assert.doesNotMatch(response, /곤란|말씀드리기 어렵|더 할 말|답하지 않|기억나지 않|노코멘트/);
    assert.match(response, /트위드|부츠|신발|운전|집/);
  }
});

test("기록을 보라는 답변도 비응답으로 감지한다", () => {
  assert.equal(isNonAnsweringResponse("그 내용은 이미 기록에 나와 있습니다."), true);
  assert.equal(isNonAnsweringResponse("수사 자료를 참고하십시오."), true);
  assert.equal(isNonAnsweringResponse("그날도 해가 진 뒤 트위드 쪽을 지났습니다."), false);
});

test("대화 종료 발언에는 사람처럼 인사하고 결백 주장을 덧붙인다", () => {
  const base = [{ id: "s1", sender: "SIBLING", content: "질문에 답하겠습니다.", timestamp: 1 }];
  for (const content of ["그래 가봐.", "오늘은 여기까지입니다. 수고했어요.", "알겠습니다."]) {
    const response = createMockSiblingReply([
      ...base,
      { id: `p_${content}`, sender: "PLAYER", content, timestamp: 2 },
    ]).join(" ");
    assert.match(response, /수고|알겠습니다|관계없습니다|해치지 않았습니다/);
    assert.doesNotMatch(response, /더 이상.*말씀|곤란|기록에/);
  }
});

test("겹치는 단어가 있어도 질문 의도를 우선순위대로 분류한다", () => {
  assert.equal(classifyInterrogationIntent("진짜 범인이 누구라고 생각합니까?"), "ACCUSATION");
  assert.equal(classifyInterrogationIntent("당신 이름과 직업은 무엇입니까?"), "IDENTITY");
  assert.equal(classifyInterrogationIntent("제시카는 누구입니까?"), "VICTIM");
  assert.equal(classifyInterrogationIntent("그래, 이제 가봐."), "CLOSING");
});

test("생성 답변이 마지막 질문의 주제에 맞는지 검사한다", () => {
  const context = deriveInterrogationContext([
    { id: "s1", sender: "SIBLING", content: "조사에 협조하겠습니다.", timestamp: 1 },
    { id: "p1", sender: "PLAYER", content: "차량은 어떤 차입니까?", timestamp: 2 },
  ]);
  assert.equal(isResponseRelevant(context, ["닛산 패스파인더를 운전합니다."]), true);
  assert.equal(isResponseRelevant(context, ["제 경력과 가족이 걱정됩니다."]), false);
});
