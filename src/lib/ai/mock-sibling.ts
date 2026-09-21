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
    "전 이미 말씀드렸습니다. 밤 8시 전에 미디어실을 떠났어요.",
    "그 뒤로는 다시 들어간 적이 없습니다.",
  ];
}

export function createMockSiblingReply(messages: Message[]) {
  const content = findLastPlayerMessage(messages)?.content.toLowerCase() ?? "";
  const fullInterrogation = messages
    .filter((message) => message.sender === "PLAYER")
    .map((message) => message.content.toLowerCase())
    .join(" ");
  const hasAccessRecord = fullInterrogation.includes("출입 카드") || fullInterrogation.includes("8시 42분");
  const hasGroupChat = fullInterrogation.includes("단체 채팅") || fullInterrogation.includes("usb 챙겨");

  if (hasAccessRecord && hasGroupChat) {
    return [
      "...알겠습니다. 더는 부인할 수 없네요. 제가 USB를 가져갔습니다.",
      "경쟁작을 탈락시키고 싶어서 다시 미디어실에 들어갔습니다.",
    ];
  }

  if (content.includes("출입 카드") || content.includes("8시 42분")) {
    return ["그 기록이 남아 있었나요... 다시 들어간 건 맞지만 USB는 건드리지 않았습니다."];
  }

  if (content.includes("단체 채팅") || content.includes("usb 챙겨")) {
    return ["...그 메시지는 제가 보낸 게 맞습니다. 하지만 USB를 가져갔다는 뜻은 아니었어요."];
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
