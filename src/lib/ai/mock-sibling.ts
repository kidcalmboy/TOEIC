import type { Message } from "@/types/message";

const OPENINGS: string[][] = [
  ["형 근데 오늘 머리 왜 그렇게 하고 나옴?ㅋㅋ"],
  ["형 또 게임함?", "공부한다며 ㅋㅋ"],
  ["형 그 옷 새로 산 거야?", "돈 주고?"],
  ["형 오늘 왜 이렇게 일찍 일어남?", "해 서쪽에서 뜸?ㅋㅋ"],
  ["형 또 라면 먹음?", "냄비랑 사귀냐?"],
  ["형 방 좀 치워", "내 방까지 더러워 보이잖아"],
  ["형 휴대폰만 보고 있으면 목 안 아픔?", "이미 거북이 다 됐던데ㅋㅋ"],
  ["형 운동한다더니", "숨쉬기 운동 말한 거였음?"],
  ["형 설거지 차례인 거 일부러 모르는 척하지?ㅋㅋ"],
  ["형 용돈 받은 지 며칠 됐다고 벌써 없음?"],
  ["형 친구 만나러 간다며", "온라인 친구였어?ㅋㅋ"],
  ["형이 형 노릇 한 게 뭐 있다고 자꾸 형이래ㅋㅋ"],
  ["엄마가 형 깨우래", "근데 저녁에 일어나도 아침임?"],
  ["형 또 소파에 누워 있음?", "소파가 형 키운 줄ㅋㅋ"],
  ["형 간식 숨겨둔 거 다 티 남", "숨기는 것도 못하냐ㅋㅋ"],
];

const TOPIC_REPLIES = [
  { keywords: ["게임", "티어", "랭크", "롤"], replies: ["게임 얘기 나오니까 바로 예민해지네ㅋㅋ 실력 얘기는 안 했는데?", "그래서 게임 말고 잘하는 게 뭔데? 그걸 먼저 말해봐ㅋㅋ"] },
  { keywords: ["공부", "시험", "성적", "숙제"], replies: ["공부 얘기만 나오면 갑자기 내 얘기로 돌리네ㅋㅋ 형 얘기 중이잖아", "성적은 입으로 올리는 게 아닌데 형은 말만 만점임ㅋㅋ"] },
  { keywords: ["옷", "패션", "티셔츠", "바지"], replies: ["검은 티 입으면 다 잘 입는 줄 아는 사람 등장ㅋㅋ", "적어도 난 옷장 앞에서 삼십 분 고민하고 그거 입진 않음ㅋㅋ"] },
  { keywords: ["머리", "헤어", "미용실"], replies: ["그 머리 하고 남 머리 지적하는 자신감은 인정ㅋㅋ", "미용실 탓하기 전에 거울이랑 합의부터 해ㅋㅋ"] },
  { keywords: ["방", "청소", "더러", "치워"], replies: ["내 방 끌고 와도 형 방이 깨끗해지는 건 아닌데?ㅋㅋ", "논점이 먼지처럼 날아갔네ㅋㅋ 그래서 형 방은 언제 치움?"] },
  { keywords: ["잠", "자", "일어", "늦잠"], replies: ["깨어 있는 시간보다 변명이 더 길어ㅋㅋ", "알람도 형 깨우다 지쳐서 먼저 잔다던데ㅋㅋ"] },
  { keywords: ["라면", "먹", "밥", "간식", "과자"], replies: ["먹는 얘기만 나오면 반응 속도 빨라지는 거 봐ㅋㅋ", "냉장고 위치는 눈 감고도 찾으면서 할 일은 못 찾네ㅋㅋ"] },
  { keywords: ["폰", "휴대폰", "핸드폰"], replies: ["폰 내려놓으랬더니 폰으로 반박 중인 게 제일 웃김ㅋㅋ", "스크린타임이 형보다 형 생활을 더 잘 알 듯ㅋㅋ"] },
  { keywords: ["설거지", "집안일", "빨래", "쓰레기"], replies: ["말 돌리지 말고 형 차례나 해ㅋㅋ 싱크대가 증거인데?", "집안일 얘기만 나오면 선택적 기억상실 시작됨ㅋㅋ"] },
  { keywords: ["돈", "용돈", "통장"], replies: ["돈 없다는 사람이 배달앱 등급은 왜 그렇게 높음?ㅋㅋ", "통장이 형 소비 습관 때문에 먼저 사과받아야 할 듯ㅋㅋ"] },
  { keywords: ["엄마"], replies: ["할 말 없으니까 바로 엄마 소환함?ㅋㅋ", "엄마 부르기 전에 형이 반박부터 해봐ㅋㅋ"] },
  { keywords: ["친구"], replies: ["갑자기 친구 수로 승부 보려고? 지금 형 말이 밀린 건 그대로인데ㅋㅋ", "친구 얘기로 돌리는 거 보니 방금 건 못 받아치겠네ㅋㅋ"] },
  { keywords: ["운동", "헬스", "근육"], replies: ["운동 계획 말고 운동한 얘기를 해봐ㅋㅋ 계획은 국가대표잖아", "입만 움직인 것도 운동으로 치는 거였음?ㅋㅋ"] },
  { keywords: ["게으", "귀찮"], replies: ["귀찮다는 말을 그렇게 부지런히 하는 것도 재능이다ㅋㅋ", "게으른 게 아니라 에너지 절약 중이라는 변명 또 나오겠네ㅋㅋ"] },
] as const;

const FALLBACK_REPLIES = [
  "아니 그래서 그게 방금 말에 대한 반박임?ㅋㅋ",
  "말은 길어졌는데 반박은 어디 감?ㅋㅋ",
  "형 지금 말 돌리는 거 본인만 모름?",
  "그 논리면 형이 더 불리한데 왜 신났어ㅋㅋ",
  "오 자신감은 좋은데 내용이 없네ㅋㅋ",
  "그걸 받아치기라고 보낸 거야? 다시 기회 줄까ㅋㅋ",
];

function hash(value: string) {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function pick<T>(items: readonly T[], seed: string) {
  return items[hash(seed) % items.length];
}

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function findLastPlayerMessage(messages: Message[]) {
  return [...messages].reverse().find((message) => message.sender === "PLAYER");
}

function isRepeated(messages: Message[], content: string) {
  const normalized = normalize(content);
  return messages
    .filter((message) => message.sender === "PLAYER")
    .slice(-4)
    .filter((message) => normalize(message.content) === normalized).length >= 2;
}

function isMostlyInsult(content: string) {
  const compact = normalize(content).replace(/[^가-힣a-z0-9]/g, "");
  const insultPattern = /(닥쳐|꺼져|바보|멍청|병신|미친|찐따)/;
  return insultPattern.test(compact) && compact.length < 16;
}

export function createMockOpening(gameId: string) {
  return pick(OPENINGS, gameId);
}

export function createMockSiblingReply(messages: Message[]) {
  const playerMessage = findLastPlayerMessage(messages);
  if (!playerMessage) return ["형 말하다가 어디 감?ㅋㅋ"];

  const content = normalize(playerMessage.content);
  const seed = `${content}:${messages.length}`;

  if (isRepeated(messages, playerMessage.content)) {
    return ["그 말 아까도 했잖아ㅋㅋ", "새로운 건 없음?"];
  }

  if (isMostlyInsult(content)) {
    return ["할 말 없으니까 욕부터 나오네ㅋㅋ", "그게 반박임?"];
  }

  if (/몰라|아무튼|됐어|됐고/.test(content)) {
    return ["ㅋㅋㅋ 결국 대답 못하고 아무튼으로 끝?", "형이 먼저 말 꺼냈잖아"];
  }

  if (/너도|넌|니가|너는/.test(content)) {
    return [pick(["바로 나 끌고 오는 거 보니 형 얘기는 반박 못하겠네ㅋㅋ", "내 얘기로 돌려도 방금 형이 말린 건 안 사라짐ㅋㅋ", "그래서 나는 그렇다 치고 형은? 질문에 답을 해ㅋㅋ"], seed)];
  }

  if (/인정|맞아|그래 내가/.test(content)) {
    return ["어? 갑자기 인정하네ㅋㅋ", "그럼 내가 이긴 거지?"];
  }

  const topic = TOPIC_REPLIES.find(({ keywords }) =>
    keywords.some((keyword) => content.includes(keyword)),
  );
  const reply = topic ? pick(topic.replies, seed) : pick(FALLBACK_REPLIES, seed);

  if (hash(seed) % 5 === 0 && !reply.startsWith("ㅋㅋ")) {
    return ["ㅋㅋㅋㅋ", reply];
  }

  return [reply];
}

export function mockTypingDelay(seed: string, kind: "OPENING" | "REPLY") {
  const base = kind === "OPENING" ? 800 : 650;
  const range = kind === "OPENING" ? 700 : 750;
  return base + (hash(seed) % range);
}
