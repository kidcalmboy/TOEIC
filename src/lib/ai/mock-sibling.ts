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
    "선서하겠습니다. 저는 밤 8시 전에 미디어실을 떠났습니다.",
    "그 뒤로는 다시 들어간 적이 없습니다.",
  ];
}

export function createMockSiblingReply(messages: Message[]) {
  const content = findLastPlayerMessage(messages)?.content.toLowerCase() ?? "";

  if (content.includes("출입 카드") || content.includes("8시 42분")) {
    return ["그 기록이 남아 있었나요... 제가 다시 들어간 건 맞습니다."];
  }

  if (content.includes("단체 채팅") || content.includes("usb 챙겨")) {
    return ["...그 메시지는 제가 보낸 게 맞습니다. 진술을 정정하겠습니다."];
  }

  if (content.includes("카페 영수증")) {
    return ["그건 8시 10분 영수증이잖아요. 제가 8시 전에 나왔다는 말과 모순되지 않습니다."];
  }

  return ["제 진술은 같습니다. 저는 밤 8시 전에 나왔고, 이후에는 돌아가지 않았습니다."];
}

export function mockTypingDelay(seed: string, kind: "OPENING" | "REPLY") {
  const base = kind === "OPENING" ? 700 : 550;
  const range = kind === "OPENING" ? 500 : 600;
  return base + (hash(seed) % range);
}
