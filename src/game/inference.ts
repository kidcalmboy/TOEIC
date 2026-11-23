import type { Topic } from "../data/case";
export const normalize = (input: string) =>
  input.normalize("NFKC").replace(/\s+/g, " ").trim();
const observationPatterns: Record<string, RegExp> = {
  clock: /시계|태엽|열한|11\s*[:시]/,
  glass: /창문|창틀|유리|파편|테라스|커튼/,
  shelf: /책장|책꽂이|북엔드|장식물|황동|문진/,
  cups: /찻잔|티컵|컵|잔(?:을|은|이|에|의|$)|(?:^|\s)차(?:를|는|가|에|의|$)|커피/,
  body: /시신|시체|사망|상처|피해자|머리|뒤통수|몸/,
  papers: /서랍|서류|장부|문서|종이|봉투/,
};
const topicPatterns: Record<Topic, RegExp> = {
  clock: /시계|태엽|열한|11\s*[:시]/,
  glass: /창문|유리|침입|파편/,
  money: /장부|회사|돈|회계|문자|빚|서류|감사|횡령|재산/,
  alibi:
    /어디|언제|시간|어제|밤|알리바이|미팅|행사|퇴근|떠|몇 시|주유소|영수증/,
  relationship: /관계|남편|이혼|초대|에런|비밀|피해자|동업/,
};
function matched<T extends string>(
  text: string,
  patterns: Record<T, RegExp>,
): T[] {
  return (Object.entries(patterns) as [T, RegExp][])
    .map(([id, re]) => ({ id, index: text.search(re) }))
    .filter((x) => x.index >= 0)
    .sort((a, b) => a.index - b.index)
    .map((x) => x.id);
}
export function observationTargets(input: string): string[] {
  const text = normalize(input);
  const segments = text.split(/(말고|대신|그리고|하지만|[.!?;])/);
  const result: string[] = [];
  for (let i = 0; i < segments.length; i += 2) {
    const clause = segments[i];
    if (
      segments[i + 1] === "말고" ||
      /안\s*(보|살펴|확인)|(?:보|살펴보|확인하)지\s*않/.test(clause)
    )
      continue;
    for (const id of matched(clause, observationPatterns))
      if (!result.includes(id)) result.push(id);
  }
  return result;
}
export function questionTopics(input: string, last?: Topic): Topic[] {
  const text = normalize(input);
  const found = matched(text, topicPatterns);
  if (
    last &&
    /^(그때|그건|그것|그 시간|왜요|왜 그|다시|좀 더|자세히)/.test(text) &&
    found.every((t) => t === "alibi")
  )
    return [last];
  if (
    found.includes("clock") &&
    found.includes("alibi") &&
    !/어디|알리바이|미팅|행사|퇴근|떠|주유소|영수증|어젯밤|몇 시에/.test(text)
  )
    return found.filter((t) => t !== "alibi");
  return found;
}
export interface HypothesisAssessment {
  status: "supported" | "wrong" | "incomplete";
  feedback: string;
}
export function assessHypothesis(
  input: string,
  teamFacts: string[],
): HypothesisAssessment {
  const text = normalize(input);
  const subjects = [/마커스|리드/, /로라|웨스트 부인/, /세라|비서/]
    .map((r, i) => (r.test(text) ? i : -1))
    .filter((i) => i >= 0);
  if (
    subjects.length !== 1 ||
    /아니|않|무죄|무관|없|일지도|혹시|또는/.test(text)
  )
    return {
      status: "incomplete",
      feedback:
        "누구를 지목하는지 아직 분명하지 않아. 한 사람에 대한 가설을 명확하게 말해 봐.",
    };
  if (
    !/황동|장식물|둔기/.test(text) ||
    !/횡령|감사|돈|회계|장부|비리/.test(text) ||
    !/살해|죽였|죽이|내리쳤|가격했|때렸|때려|공격/.test(text)
  )
    return {
      status: "incomplete",
      feedback:
        "이름이나 물건을 나열하는 것만으로는 설명이 부족해. 누가 어떤 방법으로, 어떤 이유 때문에 범행했는지 연결해 봐.",
    };
  if (/독살|독약|총으로|총격|교살/.test(text))
    return {
      status: "incomplete",
      feedback:
        "서로 다른 범행 방법이 섞여 있어. 현장과 감식 결과에 맞는 설명 하나로 정리해 봐.",
    };
  if (
    !["alibi", "network", "weapon", "financial"].every((id) =>
      teamFacts.includes(id),
    )
  )
    return {
      status: "incomplete",
      feedback:
        "아직 팀에서 확인해야 할 사실이 남아 있어. 추측과 확인된 기록을 구분하자.",
    };
  return { status: subjects[0] === 0 ? "supported" : "wrong", feedback: "" };
}
