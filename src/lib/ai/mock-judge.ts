import type { JudgeRequest } from "@/lib/ai/judge-schemas";
import type { JudgeScore, JudgeVerdict } from "@/types/judge";
import type { Message, MessageSender } from "@/types/message";

const MOCK_WIN_SIGNAL_MARGIN = 14;

const CONCESSION_PATTERN = /^(?:아[ ,]?|그래[ ,]?|응[ ,]?|어[ ,]?)*(?:그건\s*)?(?:인정|내가\s*(?:틀렸|잘못)|할\s*말\s*없|반박\s*못|졌(?:다|어)?)/;

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^가-힣a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function tokens(value: string) {
  return new Set(normalize(value).split(" ").filter((token) => token.length >= 2));
}

function overlap(left: string, right: string) {
  const leftTokens = tokens(left);
  const rightTokens = tokens(right);
  if (leftTokens.size === 0 || rightTokens.size === 0) return 0;
  return [...leftTokens].filter((token) => rightTokens.has(token)).length / Math.min(leftTokens.size, rightTokens.size);
}

function messagesFor(messages: Message[], sender: MessageSender) {
  return messages.filter((message) => message.sender === sender);
}

function repetitionPenalty(messages: Message[]) {
  const normalized = messages.map((message) => normalize(message.content));
  return clamp(normalized.length - new Set(normalized).size, 0, 3) * 8;
}

function scoreSide(own: Message[], opponent: Message[]): JudgeScore {
  const latest = own.at(-1)?.content ?? "";
  const opponentLatest = opponent.at(-1)?.content ?? "";
  const length = normalize(latest).length;
  const relevance = clamp(38 + overlap(latest, opponentLatest) * 50 + (/그래서|근데|방금|그럼|너도|형은|동생은/.test(latest) ? 10 : 0));
  const counter = clamp(32 + overlap(latest, opponentLatest) * 42 + (/아니|그럼|근데|오히려|부터|잖아|면서/.test(latest) ? 15 : 0));
  const wit = clamp(35 + (/ㅋㅋ|드립|인정|증거|논점/.test(latest) ? 17 : 0) + (length >= 8 && length <= 70 ? 10 : 0));
  const attack = clamp(42 + (/[?？]|왜|뭔|뭐|없|못/.test(latest) ? 14 : 0) + Math.min(length, 50) / 5);
  const defense = clamp(38 + (/아니|왜냐|근데|그래도|사실|증거/.test(latest) ? 18 : 0) + relevance / 8);
  const consistency = clamp(64 - repetitionPenalty(own) - (/몰라|아무튼|됐어|닥쳐/.test(latest) ? 18 : 0));

  return {
    attack,
    defense,
    counter,
    wit,
    consistency,
    relevance,
    repetitionPenalty: repetitionPenalty(own),
    contradictionPenalty: /몰라|아무튼|됐어/.test(latest) ? 10 : 0,
  };
}

function total(score: JudgeScore) {
  return (
    score.attack +
    score.defense +
    score.counter +
    score.wit +
    score.consistency +
    score.relevance -
    score.repetitionPenalty * 2 -
    score.contradictionPenalty * 2
  ) / 6;
}

export function createMockJudgeVerdict({ messages }: JudgeRequest): JudgeVerdict {
  const playerMessages = messagesFor(messages, "PLAYER");
  const siblingMessages = messagesFor(messages, "SIBLING");
  const playerScore = scoreSide(playerMessages, siblingMessages);
  const siblingScore = scoreSide(siblingMessages, playerMessages);
  const difference = total(playerScore) - total(siblingScore);
  const playerConceded = CONCESSION_PATTERN.test(normalize(playerMessages.at(-1)?.content ?? ""));
  const siblingConceded = CONCESSION_PATTERN.test(normalize(siblingMessages.at(-1)?.content ?? ""));
  const battleState =
    siblingConceded || difference >= MOCK_WIN_SIGNAL_MARGIN
      ? "PLAYER_WIN"
      : playerConceded || difference <= -MOCK_WIN_SIGNAL_MARGIN
        ? "SIBLING_WIN"
        : "CONTINUE";

  const reason = siblingConceded
    ? "동생이 더 이상 반박하지 못하고 형의 주장을 인정했다."
    : playerConceded
      ? "형이 더 이상 반박하지 못하고 동생의 주장을 인정했다."
      : Math.abs(difference) < MOCK_WIN_SIGNAL_MARGIN
      ? "양쪽 모두 직전 주장에 대응해 아직 흐름이 팽팽하다."
      : difference > 0
        ? "형이 직전 공격을 더 직접적으로 받아치며 흐름을 가져왔다."
        : "동생이 형의 논점을 더 직접적으로 되받아쳐 흐름을 가져왔다.";

  return {
    battleState,
    playerScore,
    siblingScore,
    reason,
    playerBestLine: playerMessages.reduce<string | null>((best, message) =>
      best === null || message.content.length > best.length ? message.content : best, null),
  };
}
