import type { Message } from "@/types/message";

function hash(value: string) {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function findLastPlayerMessage(messages: Message[]) {
  return [...messages].reverse().find((message) => message.sender === "PLAYER");
}

export function createMockOpening() {
  return [
    "밤 9시에 회사를 나왔습니다. 마이클은 그때 살아 있었어요.",
    "그 뒤로는 돌아가지 않았습니다.",
  ];
}

export function createMockSiblingReply(messages: Message[]) {
  const content = findLastPlayerMessage(messages)?.content.toLowerCase() ?? "";
  const fullInterrogation = messages
    .filter((message) => message.sender === "PLAYER")
    .map((message) => message.content.toLowerCase())
    .join(" ");
  const hasReturnTime = /9시 26분|다시 돌아|재입실|지하 출입/.test(fullInterrogation);
  const hasArgument = /말다툼|다퉜|마이클|횡령/.test(fullInterrogation);
  const hasProfileRead = /배신|분노|폭로|두려|실수|고의가 아니/.test(fullInterrogation);
  const hasRapport = /이해|솔직|기회|당신 입장|힘들/.test(fullInterrogation);

  if (hasReturnTime && hasArgument && hasProfileRead && hasRapport) {
    return [
      "...그가 모든 걸 폭로하겠다고 했습니다. 순간 눈이 뒤집혔어요.",
      "제가 마이클을 죽였습니다. 손전등으로 한 번 내리쳤습니다.",
    ];
  }

  if (hasReturnTime && hasArgument) {
    return [
      "돌아간 건 인정합니다. 하지만 그게 제가 마이클을 죽였다는 뜻은 아니잖아요.",
      "왜 다들 처음부터 제가 그랬다고 정해 놓고 묻는 겁니까?",
    ];
  }

  if (/9시 26분|다시 돌아|재입실|지하 출입/.test(content)) {
    return ["...잠깐 돌아간 건 맞습니다. 두고 온 물건이 있었을 뿐이에요."];
  }

  if (/마이클|말다툼|횡령/.test(content)) {
    return ["사이가 좋진 않았습니다. 그래도 다퉜다고 사람을 죽이는 건 아니잖습니까."];
  }

  return ["제 진술은 같습니다. 밤 9시에 회사를 나왔고 마이클을 다시 만나지 않았습니다."];
}

export function mockTypingDelay(seed: string, kind: "OPENING" | "REPLY") {
  const base = kind === "OPENING" ? 700 : 550;
  const range = kind === "OPENING" ? 500 : 600;
  return base + (hash(seed) % range);
}
