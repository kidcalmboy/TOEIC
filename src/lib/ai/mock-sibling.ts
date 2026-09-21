import type { Message } from "@/types/message";

function hash(value: string) {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function playerMessages(messages: Message[]) {
  return messages.filter((message) => message.sender === "PLAYER");
}

function suspectText(messages: Message[]) {
  return messages.filter((message) => message.sender === "SIBLING").map((message) => message.content.toLowerCase()).join(" ");
}

export function createMockOpening() {
  return ["밤 9시에 회사를 나왔습니다. 마이클은 그때 살아 있었어요.", "그 뒤로는 돌아가지 않았습니다."];
}

export function createMockSiblingReply(messages: Message[]) {
  const players = playerMessages(messages);
  const content = players.at(-1)?.content.toLowerCase().trim() ?? "";
  const fullInterrogation = players.map((message) => message.content.toLowerCase()).join(" ");
  const priorQuestions = players.slice(0, -1).map((message) => message.content.toLowerCase());
  const answers = suspectText(messages);
  const admittedReturn = /돌아간 건|잠깐 돌아|다시 들어/.test(answers);
  const admittedArgument = /다퉜|사이가 좋진|말다툼/.test(answers);
  const hasReturnPressure = /9시 26분|다시 돌아|돌아왔|재입실|지하 출입|회사로 다시/.test(fullInterrogation);
  const hasArgumentPressure = /말다툼|다퉜|마이클|횡령|폭로/.test(fullInterrogation);
  const hasProfileRead = /배신|분노|폭로|두려|실수|고의가 아니|순간적/.test(fullInterrogation);
  const hasRapport = /이해|솔직|기회|당신 입장|힘들|말해도|믿/.test(fullInterrogation);
  const isRepeated = priorQuestions.some((question) => {
    const meaningful = content.split(/\s+/).filter((token) => token.length >= 2);
    return meaningful.length >= 2 && meaningful.filter((token) => question.includes(token)).length >= 2;
  });

  if (hasReturnPressure && hasArgumentPressure && hasProfileRead && hasRapport) {
    return ["...마이클이 횡령을 폭로하겠다고 했습니다. 순간 눈이 뒤집혔어요.", "제가 마이클을 죽였습니다. 손전등으로 한 번 내리쳤습니다."];
  }
  if (/닥쳐|쓰레기|살인마|거짓말쟁이/.test(content)) return ["그런 식으로 말하면 더는 대답하지 않겠습니다."];
  if (/이름|누구|신원|소개|나이|몇 살/.test(content)) return ["제임스 밀러, 서른여덟입니다. 여기서 기록관리 책임자로 7년 일했습니다."];
  if (/직업|무슨 일|업무|회사에서/.test(content)) return ["지하 기록보관소와 음원 원본을 관리했습니다. 마이클은 회계 담당이었고요."];
  if (/왜 여기|왜 잡|왜 조사|무슨 사건|무슨 일/.test(content)) return ["마이클이 죽었고 제가 마지막으로 다툰 사람이라서겠죠. 그렇다고 제가 죽인 건 아닙니다."];
  if (/관계|사이|어떤 사람|친했|마이클.*누구/.test(content)) return [admittedArgument ? "7년을 같이 일했습니다. 최근 돈 문제로 틀어진 건 사실입니다." : "오래 함께 일한 동료였습니다. 최근엔 업무 문제로 조금 불편했고요."];
  if (/마지막|언제.*봤|마지막으로.*봤|살아 있/.test(content)) return ["퇴근 직전 복도에서 봤습니다. 밤 9시쯤이었고, 그때는 분명 살아 있었습니다."];
  if (/9시.*왜|왜.*9시|정확히.*시간|시간.*정확|어떻게.*기억/.test(content)) return ["주차장에 내려가 차 시계를 봤습니다. 매일 같은 시간에 나가니 기억하는 겁니다."];
  if (/퇴근.*후|그 뒤|어디.*갔|알리바이|집에/.test(content)) return [admittedReturn ? "차를 돌려 회사에 잠깐 들른 뒤 집으로 갔습니다. 그 부분은 아까 말했습니다." : "곧장 집으로 갔습니다. 혼자였기 때문에 그걸 증명할 사람은 없습니다."];
  if (/9시 26분|다시 돌아|돌아왔|재입실|지하 출입|회사로 다시/.test(content)) return [admittedReturn ? "네, 잠깐 돌아왔습니다. 하지만 마이클을 해치지는 않았습니다." : "...회사에 잠깐 돌아간 건 맞습니다. 두고 온 서류가 있었어요."];
  if (/말다툼|다퉜|싸웠|횡령|폭로|돈 문제/.test(content)) return [admittedArgument ? "마이클이 제 장부 처리를 문제 삼았습니다. 언성이 높아졌지만 그게 전부입니다." : "사이가 좋진 않았습니다. 돈 문제로 언쟁한 적은 있어도 사람을 죽이진 않았습니다."];
  if (/손전등|흉기|무기|무엇으로|뭘로.*때/.test(content)) return [admittedReturn ? "기록보관소에 금속 손전등이 있었던 건 압니다. 전 그걸 들지 않았습니다." : "무슨 흉기가 쓰였는지도 모릅니다. 왜 그걸 저한테 묻는 겁니까?"];
  if (/죽였|살해|범인|때렸|내리쳤|네가 한|당신이 한/.test(content)) return ["아닙니다. 마이클과 갈등이 있었다고 해서 제가 죽였다는 건 비약입니다."];
  if (/기분|감정|화났|분노|배신|어땠/.test(content)) return ["화가 난 건 맞습니다. 마이클이 절 범죄자 취급했으니까요. 하지만 분노와 살인은 다릅니다."];
  if (/이해|솔직|기회|당신 입장|힘들|말해도/.test(content)) return [hasReturnPressure ? "...돌아간 사실을 숨긴 건 겁이 났기 때문입니다. 그게 살인을 인정하는 건 아닙니다." : "절 범인으로 정해 놓지 않는다면 말하겠습니다. 마이클과 심하게 틀어져 있었습니다."];
  if (/왜|어째서|이유/.test(content)) return ["무엇에 대한 이유를 묻는 겁니까? 질문을 구체적으로 해주십시오."];
  if (/네|예|아니|맞아|맞습니까|했습니까/.test(content)) return ["그 질문에는 아니라고 답하겠습니다. 제가 인정한 건 방금 말한 부분까지입니다."];
  if (isRepeated) return ["그 질문에는 이미 답했습니다. 어느 부분이 납득되지 않는지 정확히 말해주십시오."];
  return ["질문의 뜻을 정확히 모르겠습니다. 마이클에 관해 무엇을 알고 싶은지 구체적으로 물어보세요."];
}

export function mockTypingDelay(seed: string, kind: "OPENING" | "REPLY") {
  const base = kind === "OPENING" ? 500 : 400;
  const range = kind === "OPENING" ? 350 : 400;
  return base + (hash(seed) % range);
}
