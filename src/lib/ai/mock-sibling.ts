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

const FACT_PATTERNS = [
  /타이어|무늬|자국/,
  /패스파인더|닛산|차량|자동차/,
  /트위드|트렌턴|이동 경로|도로/,
  /신발|부츠|발자국/,
  /제시카|로이드/,
];

const NON_ANSWER_PATTERN = /곤란|말씀드리기 어렵|말하기 어렵|더 (?:이상 )?할 말|답하지 않|대답하지 않|기억나지 않|노코멘트|변호사.*없이.*말|(?:이미 )?기록에 (?:나와|있)|기록을 (?:보|참고)|자료를 (?:보|참고)/;

export function isNonAnsweringResponse(content: string) {
  return NON_ANSWER_PATTERN.test(content);
}

export function createMockOpening() {
  return ["제시카 로이드의 실종과 저는 아무 관련이 없습니다.", "도움이 된다면 질문에 답하겠습니다."];
}

export function createMockSiblingReply(messages: Message[]) {
  const players = playerMessages(messages);
  const content = players.at(-1)?.content.toLowerCase().trim() ?? "";
  const fullInterrogation = players.map((message) => message.content.toLowerCase()).join(" ");
  const answers = suspectText(messages);
  const lastSuspectAnswer = [...messages].reverse().find((message) => message.sender === "SIBLING")?.content ?? "";
  const factCount = FACT_PATTERNS.filter((pattern) => pattern.test(fullInterrogation)).length;
  const currentFact = FACT_PATTERNS.some((pattern) => pattern.test(content));
  const hasRapport = /이해|솔직|기회|당신 입장|끝낼|가족|명예|도와|찾게|협조|진실/.test(fullInterrogation);
  const directAccusation = /죽였|살해|범인|당신이 한|네가 한/.test(fullInterrogation);
  const admittedVehicle = /제 차|패스파인더를 운전|그 길을 지난/.test(answers);
  const admittedRoute = /그 도로를 이용|그 길을 지났|트위드.*지났/.test(answers);
  const contradictionPressure = /방금|아까|말이 다르|모순|인정했|그런데|그럼 왜/.test(content);
  const closingQuestion = /말해|인정|자백|끝낼|찾게|어디 있|무슨 짓|죽였|살해/.test(content);
  const conversationalClosing = /(?:그래|그럼|이제)?\s*(?:가봐|가 보세요|가도 돼|돌아가|나가봐)|오늘은 여기까지|심문.*(?:끝|종료)|(?:네|그래|알겠어|알겠습니다)[,.! ]*$|수고(?:했|하셨|하세요|하십시오)|고마워|감사합니다|됐어.*가/.test(content);

  if (conversationalClosing) {
    return factCount >= 2
      ? ["알겠습니다. 다만 제가 말씀드린 대로 제시카를 해치지는 않았습니다. 필요하면 다시 오겠습니다."]
      : ["네, 수고하십시오. 말씀드린 대로 저는 이 사건과 관계없습니다."];
  }
  if (/닥쳐|쓰레기|살인마|거짓말쟁이/.test(content)) return ["대령 계급이 제 말을 진실로 만들진 않겠죠. 그래도 그날 트위드 쪽을 운전한 것까지 부정하진 않겠습니다."];
  if (/이름|누구|신원|소개/.test(content)) return ["러셀 윌리엄스입니다. 캐나다 공군 대령이고 트렌턴 기지를 지휘하고 있습니다."];
  if (/직업|무슨 일|업무|계급|군인/.test(content)) return ["공군 대령입니다. 기지 운영을 책임집니다."];
  if (/왜 여기|왜 조사|무슨 사건|무슨 일/.test(content)) return ["제시카 로이드의 실종을 조사하는 것으로 압니다. 저는 자발적으로 협조하러 왔습니다."];
  if (/그게 무슨|무슨 뜻|왜 그렇게|방금.*무슨|그 말/.test(content)) {
    if (/도로|길/.test(lastSuspectAnswer)) return ["그 길을 운전한 적은 있다는 뜻입니다. 그날 제시카의 집에 갔다는 말은 아닙니다."];
    if (/차|패스파인더|타이어/.test(lastSuspectAnswer)) return ["차량 소유는 인정하지만 현장에 있었다는 뜻은 아닙니다."];
    return ["제 설명이 충분하지 않았던 모양이군요. 그날 트위드 쪽을 운전한 건 맞지만, 제시카의 집에 갔다는 뜻은 아닙니다."];
  }
  if (closingQuestion && admittedVehicle && admittedRoute && contradictionPressure && factCount >= 3 && hasRapport) {
    return ["...제가 한 말로도 더는 설명할 수 없다는 걸 압니다.", "제가 제시카 로이드를 죽였습니다. 제시카가 있는 곳을 알려드리겠습니다."];
  }
  if (closingQuestion && factCount >= 4 && (admittedVehicle || admittedRoute) && directAccusation) {
    return ["...더는 부인할 수 없습니다.", "제가 제시카 로이드를 죽였습니다. 제시카가 있는 곳을 알려드리겠습니다."];
  }
  if (/제시카|로이드|피해자|아는 사이|관계/.test(content)) return ["...개인적으로 아는 사이는 아닙니다. 이름은 실종 보도로 알았습니다."];
  if (/타이어|무늬|자국/.test(content)) return [admittedVehicle ? "...제 차 타이어가 현장 자국과 같다는 말씀입니까?" : "...그런 무늬가 흔하진 않겠지만, 그것만으로 제 차라고 할 수는 없습니다."];
  if (/패스파인더|닛산|차량|자동차/.test(content)) return ["...닛산 패스파인더를 운전합니다. 하지만 차종이 같다는 것이 범죄를 뜻하진 않습니다."];
  if (/트위드|트렌턴|이동 경로|도로|지나/.test(content)) return ["...기지와 집을 오가며 그 도로를 이용했습니다. 그날도 해가 진 뒤 트위드 쪽을 지났습니다."];
  if (/신발|부츠|발자국|감식/.test(content)) return ["...제 신발까지 가져가겠다는 겁니까? 출근할 때 신던 부츠는 차 안에 있습니다."];
  if (/평판|명예|지휘관|대령|가족/.test(content)) return ["제 경력과 가족이 이 일로 무너질 수 있다는 건 압니다. 그래서 더 신중히 답하는 겁니다."];
  if (/죽였|살해|범인|당신이 한|네가 한/.test(content)) return [factCount >= 2 ? "...정황이 절 가리킨다는 건 압니다. 그래도 살인을 인정할 수는 없습니다." : "아닙니다. 근거 없이 그렇게 단정하지 마십시오."];
  if (/이해|솔직|기회|당신 입장|끝낼|도와|협조|진실/.test(content)) return [currentFact || factCount > 0 ? "...제가 그 길을 지났다는 사실부터 말씀드리겠습니다. 하지만 시간을 좀 주십시오." : "차분히 질문하시면 제가 아는 범위에서 답하겠습니다."];
  if (/왜|어째서|이유/.test(content)) return ["무엇을 묻는지는 압니다. 그날 평소보다 늦게 트위드를 지난 이유라면, 집에 곧장 가지 않았기 때문입니다."];
  if (currentFact) return ["...그 사실을 어디서 확인하셨습니까?"];
  return ["질문의 의도는 알겠습니다. 제가 숨기는 게 있다고 보시는군요. 그날 평소보다 늦게 트위드 쪽을 지난 건 사실입니다."];
}

export function mockTypingDelay(seed: string, kind: "OPENING" | "REPLY") {
  const base = kind === "OPENING" ? 500 : 400;
  const range = kind === "OPENING" ? 350 : 400;
  return base + (hash(seed) % range);
}
