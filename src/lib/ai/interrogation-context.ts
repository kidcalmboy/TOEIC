import type { Message } from "@/types/message";

export type InterrogationIntent =
  | "CLOSING"
  | "IDENTITY"
  | "OCCUPATION"
  | "CASE_REASON"
  | "VICTIM"
  | "VEHICLE"
  | "ROUTE"
  | "FORENSICS"
  | "EMOTION"
  | "FOLLOW_UP"
  | "ACCUSATION"
  | "GENERAL";

export type InterrogationContext = {
  intent: InterrogationIntent;
  latestPlayerText: string;
  latestSuspectText: string;
  factTopics: string[];
  admittedVehicle: boolean;
  admittedRoute: boolean;
  deniedVictimRelationship: boolean;
  hasRapport: boolean;
  hasContradictionPressure: boolean;
  playerTurnCount: number;
};

const CLOSING = /(?:그래|그럼|이제)?\s*(?:가봐|가 보세요|가도 돼|돌아가|나가봐)|오늘은 여기까지|심문.*(?:끝|종료)|(?:네|그래|알겠어|알겠습니다)[,.! ]*$|수고(?:했|하셨|하세요|하십시오)|고마워|감사합니다|됐어.*가/;

export function classifyInterrogationIntent(raw: string): InterrogationIntent {
  const text = raw.toLowerCase().trim();
  if (CLOSING.test(text)) return "CLOSING";
  if (/범인.*누구|누가.*죽|당신이.*죽|네가.*죽|살해|죽였|자백|범행.*인정/.test(text)) return "ACCUSATION";
  if (/그게 무슨|무슨 뜻|왜 그렇게|방금.*(?:말|뜻)|그 말|아까.*말/.test(text)) return "FOLLOW_UP";
  if (/제시카|로이드|피해자|아는 사이|관계/.test(text)) return "VICTIM";
  if (/타이어|패스파인더|닛산|차량|자동차|무슨 차|어떤 차/.test(text)) return "VEHICLE";
  if (/트위드|트렌턴|이동 경로|도로|어디.*갔|지나|동선/.test(text)) return "ROUTE";
  if (/신발|부츠|발자국|감식|압수|채취/.test(text)) return "FORENSICS";
  if (/기분|감정|어떻|느낌|두렵|불안|평판|명예|가족/.test(text)) return "EMOTION";
  if (/이름|신원|소개|당신은 누구|누구십니까/.test(text)) return "IDENTITY";
  if (/직업|무슨 일|업무|계급|군인|기지.*일/.test(text)) return "OCCUPATION";
  if (/왜 여기|왜 조사|무슨 사건|조사.*이유/.test(text)) return "CASE_REASON";
  return "GENERAL";
}

export function deriveInterrogationContext(messages: Message[]): InterrogationContext {
  const playerTexts = messages.filter((message) => message.sender === "PLAYER").map((message) => message.content);
  const suspectTexts = messages.filter((message) => message.sender === "SIBLING").map((message) => message.content);
  const latestPlayerText = playerTexts.at(-1) ?? "";
  const latestSuspectText = suspectTexts.at(-1) ?? "";
  const playerText = playerTexts.join(" ").toLowerCase();
  const suspectText = suspectTexts.join(" ").toLowerCase();
  const factTopics = [
    ["현장 타이어", /타이어|무늬|자국/],
    ["닛산 패스파인더", /패스파인더|닛산|차량|자동차/],
    ["트위드 이동 경로", /트위드|트렌턴|이동 경로|도로|동선/],
    ["신발 감식", /신발|부츠|발자국|감식/],
    ["제시카 로이드", /제시카|로이드/],
  ].filter(([, pattern]) => (pattern as RegExp).test(playerText)).map(([label]) => label as string);

  return {
    intent: classifyInterrogationIntent(latestPlayerText),
    latestPlayerText,
    latestSuspectText,
    factTopics,
    admittedVehicle: /제 차|패스파인더를 운전|닛산 패스파인더|차량 소유/.test(suspectText),
    admittedRoute: /그 도로를 이용|그 길을 지났|트위드.*지났|트위드 쪽을 운전/.test(suspectText),
    deniedVictimRelationship: /개인적으로.*(?:모르|아는 사이.*아니)|제시카.*관계없/.test(suspectText),
    hasRapport: /이해|솔직|기회|당신 입장|가족|명예|도와|찾게|협조|진실/.test(playerText),
    hasContradictionPressure: /방금|아까|말이 다르|모순|인정했|그런데|그럼 왜/.test(latestPlayerText),
    playerTurnCount: playerTexts.length,
  };
}

const RELEVANCE_PATTERNS: Record<Exclude<InterrogationIntent, "GENERAL" | "FOLLOW_UP">, RegExp> = {
  CLOSING: /네|알겠습니다|수고|감사|협조|다시 오|관계없|해치지 않았/,
  IDENTITY: /러셀|윌리엄스|이름|대령/,
  OCCUPATION: /공군|대령|군인|기지|지휘|업무/,
  CASE_REASON: /제시카|실종|조사|협조/,
  VICTIM: /제시카|로이드|알|모르|관계|보도/,
  VEHICLE: /닛산|패스파인더|차|차량|타이어/,
  ROUTE: /트위드|트렌턴|도로|길|운전|지났|이동/,
  FORENSICS: /신발|부츠|발자국|감식|차 안|압수|확인/,
  EMOTION: /기분|당황|불안|걱정|화|두렵|경력|명예|가족|침착|염려|컨디션/,
  ACCUSATION: /아니|제시카|살해|죽|범인|정황|인정|부인/,
};

function meaningfulTokens(value: string) {
  return value.toLowerCase().match(/[가-힣a-z0-9]{2,}/g) ?? [];
}

export function isResponseRelevant(context: InterrogationContext, messages: string[]) {
  const response = messages.join(" ");
  if (context.intent === "GENERAL") return response.trim().length >= 4;
  if (context.intent === "FOLLOW_UP") {
    const priorTokens = meaningfulTokens(context.latestSuspectText).filter((token) => token.length >= 2);
    return priorTokens.some((token) => response.includes(token)) || /방금|말씀|뜻|설명/.test(response);
  }
  return RELEVANCE_PATTERNS[context.intent].test(response);
}
