import type { JudgeRequest } from "@/lib/ai/judge-schemas";
import type { JudgeScore, JudgeVerdict } from "@/types/judge";
import type { Message, MessageSender } from "@/types/message";

const CONFESSION_PATTERN = /(?:제가|내가).*(?:제시카|로이드).*(?:죽였|살해)|(?:제시카|로이드).*(?:제가|내가).*(?:죽였|살해)|제가\s*범인/;
const GIVE_UP_PATTERN = /(?:심문|수사).*(?:포기|그만)|더\s*이상\s*못하겠/;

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

export function createMockJudgeVerdict({ messages }: JudgeRequest): JudgeVerdict {
  const playerMessages = messagesFor(messages, "PLAYER");
  const siblingMessages = messagesFor(messages, "SIBLING");
  const playerScore = scoreSide(playerMessages, siblingMessages);
  const siblingScore = scoreSide(siblingMessages, playerMessages);
  const playerText = normalize(playerMessages.map((message) => message.content).join(" "));
  const siblingText = normalize(siblingMessages.map((message) => message.content).join(" "));
  const confessed = CONFESSION_PATTERN.test(siblingText);
  const gaveUp = GIVE_UP_PATTERN.test(normalize(playerMessages.at(-1)?.content ?? ""));
  const evidenceCount = ["타이어", "패스파인더", "트위드", "신발", "제시카"].filter((term) =>
    playerText.includes(term),
  ).length;
  const rapportSignals = ["이해", "솔직", "힘들", "당신 입장", "기회", "도와", "명예", "진실"].filter((term) =>
    playerText.includes(term),
  ).length;
  const hostileSignals = ["닥쳐", "거짓말쟁이", "범인 확실", "감옥", "협박"].filter((term) =>
    playerText.includes(term),
  ).length;
  const motiveSignals = ["통제", "평판", "명예", "두려", "가족"].filter((term) =>
    playerText.includes(term),
  ).length;
  const rapportLevel = clamp(24 + rapportSignals * 20 - hostileSignals * 20, 0, 95);
  const anxietyLevel = confessed ? 100 : clamp(20 + evidenceCount * 24 + motiveSignals * 10, 0, 98);
  const resistanceLevel = confessed
    ? 0
    : clamp(66 + hostileSignals * 15 - rapportSignals * 15 - evidenceCount * 11, 5, 100);
  const confessionLevel = confessed
    ? 100
    : clamp(10 + evidenceCount * 18 + motiveSignals * 9 + rapportLevel / 4 - resistanceLevel / 10, 0, 95);
  const battleState = confessed ? "PLAYER_WIN" : gaveUp ? "SIBLING_WIN" : "CONTINUE";

  const reason = confessed
    ? "용의자가 제시카 로이드 살해를 명확하게 자백했다."
    : gaveUp
      ? "수사관이 심문을 포기했다."
      : evidenceCount > 0
        ? "용의자의 진술에서 얻은 단서를 연결한 질문이 심리를 흔들고 있다."
        : "아직 자백을 이끌어낼 결정적인 심리 압박이 부족하다.";

  return {
    battleState,
    confessionLevel,
    rapportLevel,
    anxietyLevel,
    resistanceLevel,
    playerScore,
    siblingScore,
    reason,
    playerBestLine: playerMessages.reduce<string | null>((best, message) =>
      best === null || message.content.length > best.length ? message.content : best, null),
  };
}
