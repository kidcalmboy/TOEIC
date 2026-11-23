export type Place = "office" | "exterior" | "study" | "interview";
export interface Shot {
  place: Place;
  speaker: string;
  text: string;
  zoom?: number;
}
export const truth = {
  culprit: "마커스",
  method: "황동 장식물",
  motive: "회계 비리",
  time: "22:00–22:45",
} as const;
export const facts = [
  {
    id: "clock",
    pattern: /시계|11시|열한|시간|태엽/,
    text: "선반 위 시계는 11시 17분에 멈춰 있다. 유리는 깨지지 않았다.",
  },
  {
    id: "glass",
    pattern: /창문|유리|파편|테라스|커튼/,
    text: "테라스 쪽 창문이 깨져 있다. 바깥쪽 바닥에도 유리가 흩어져 있다.",
  },
  {
    id: "shelf",
    pattern: /책장|장식|황동|문진/,
    text: "책장 양쪽 끝에는 장식물을 놓던 흔적이 있지만, 한쪽에만 황동 장식물이 놓여 있다.",
  },
  {
    id: "cups",
    pattern: /컵|잔|차|커피/,
    text: "책상에는 찻잔 두 개가 있다. 하나는 거의 비었고, 다른 하나는 손대지 않은 듯하다.",
  },
  {
    id: "body",
    pattern: /시신|시체|사망|상처|몸|피해자/,
    text: "책상 옆의 시신은 천으로 덮여 있다. 머리 외상과 사망추정시간은 법의관이 설명한 내용이며, 지금 보이는 자세만으로 사망 원인을 새로 판단할 수는 없다.",
  },
  {
    id: "papers",
    pattern: /서랍|서류|장부|문서|종이/,
    text: "책상 서랍이 열린 채 종이가 흩어져 있다. 서류 뭉치 하나가 빠진 듯한 먼지 자국이 남아 있다.",
  },
];
export type Suspect = "laura" | "sara" | "marcus";
export const suspects: Suspect[] = ["laura", "sara", "marcus"];
export const names = {
  laura: "로라 웨스트",
  sara: "세라 벨",
  marcus: "마커스 리드",
};
export type Topic = "alibi" | "clock" | "money" | "relationship" | "glass";
export const topics: { id: Topic; pattern: RegExp }[] = [
  { id: "clock", pattern: /시계|열한|11시/ },
  { id: "glass", pattern: /창문|유리|침입/ },
  { id: "money", pattern: /장부|회사|돈|회계|문자|빚|서류|감사/ },
  {
    id: "alibi",
    pattern: /어디|언제|시간|어제|밤|알리바이|미팅|행사|퇴근|떠|몇 시/,
  },
  {
    id: "relationship",
    pattern: /관계|남편|이혼|초대|에런|왜|비밀|피해자|동업/,
  },
];
export const replies: Record<Suspect, Record<Topic, [string, string]>> = {
  laura: {
    alibi: [
      "어젯밤엔 자선행사에 있었어요. 사진도 있고요. 열한 시가 넘어서 끝났어요.",
      "행사 사진과 참석자들에게 확인해 보세요. 저택에는 없었어요.",
    ],
    clock: [
      "어젯밤엔 집에 없었어요. 시계는 못 봤어요.",
      "멈춘 시간은 모르겠어요.",
    ],
    glass: ["경찰에게 창문 이야기를 들었어요.", "직접 본 건 오늘 아침이에요."],
    money: [
      "이혼하면 재산도 정리할 생각이었어요.",
      "돈 때문에 다퉜지만 남편을 죽이지 않았어요.",
    ],
    relationship: [
      "이혼할 생각이었던 건 맞아요. 하지만 그걸로 제가 남편을 죽였다는 건가요?",
      "우리는 사이가 좋지 않았어요. 그건 숨길 생각 없어요.",
    ],
  },
  sara: {
    alibi: [
      "아홉 시 이십 분쯤 나왔어요. 주유소에도 들렀고요. 영수증이 있어요.",
      "영수증을 제출했어요. 그 뒤에는 집에 갔어요.",
    ],
    clock: [
      "퇴근할 때는 시계를 자세히 보지 않았어요.",
      "그 뒤 서재에서 무슨 일이 있었는지는 몰라요.",
    ],
    glass: [
      "퇴근할 때 창문 깨지는 소리는 못 들었어요.",
      "저는 아홉 시 이십 분에 나왔어요.",
    ],
    money: [
      "돈을 빌린 건 사실이에요. 그분은 제가 갚을 거라고 믿어 주셨어요.",
      "숨긴 건 빚이에요. 장부를 가져가지는 않았어요.",
    ],
    relationship: [
      "사장님은 늦게까지 일하셨어요. 어젯밤에도 누군가 기다리는 것 같았고요.",
      "누구인지는 말하지 않으셨어요.",
    ],
  },
  marcus: {
    alibi: [
      "그 시간엔 시내에 있었습니다. 저택에 간 적 없어요. 몇 번을 말해야 합니까?",
      "자재업체 미팅이 있었습니다. 담당자에게 물어보세요.",
    ],
    clock: [
      "시계가 멈췄잖습니까. 그때 죽었겠죠. 제가 그걸 어떻게 압니까?",
      "시계에 관해서는 더 할 말 없습니다.",
    ],
    glass: [
      "창문이 깨졌다면 누군가 침입한 거겠죠. 경찰이 그 정도도 모르나요?",
      "경찰이 알아볼 일 아닙니까?",
    ],
    money: [
      "에런은 늘 과민했어요. 장부 문제는 오해입니다. 변호사에게 물어보세요.",
      "회계 문제로 의견 차이가 있었을 뿐입니다.",
    ],
    relationship: [
      "에런과 사업을 했을 뿐입니다.",
      "사람이 죽었다고 다 저를 의심할 필요는 없잖아요.",
    ],
  },
};
