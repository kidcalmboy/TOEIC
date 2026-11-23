export type Place = "office" | "exterior" | "study" | "interview";
export interface Shot {
  place: Place;
  speaker: string;
  text: string;
  zoom?: number;
}
export const opening: Shot[] = [
  { place: "study", speaker: "나레이션", text: "2009년 가을, 캘리포니아." },
  {
    place: "study",
    speaker: "알 수 없는 목소리",
    text: "이렇게까지 할 필요는 없었잖아.",
  },
  {
    place: "study",
    speaker: "나레이션",
    text: "무언가가 바닥에 떨어지는 소리. 잠시 뒤, 깨지는 유리 소리가 밤을 가른다.",
  },
  { place: "office", speaker: "나레이션", text: "다음 날 아침." },
  { place: "office", speaker: "리스본", text: "제인. 일어나요. 사건이에요." },
  { place: "office", speaker: "제인", text: "안 자고 있어요. 생각 중이죠." },
  { place: "office", speaker: "리스본", text: "눈은 감고 있었잖아요." },
  {
    place: "office",
    speaker: "제인",
    text: "생각할 때 눈을 뜨고 있으면 피곤하거든요.",
  },
  {
    place: "office",
    speaker: "조",
    text: "피해자는 에런 웨스트, 52세. 투자회사 대표입니다. 자택 서재에서 발견됐어요.",
  },
  {
    place: "office",
    speaker: "릭스비",
    text: "가정부가 오전 일곱 시에 신고했어요. 출입문 강제 개방 흔적은 없습니다.",
  },
  {
    place: "office",
    speaker: "반 펠트",
    text: "가족과 사업 관계자 명단을 확인하고 있어요.",
  },
  {
    place: "office",
    speaker: "리스본",
    text: "좋아요. 출발하죠. 제인, 따라와요.",
  },
  {
    place: "exterior",
    speaker: "나레이션",
    text: "짧은 자동차 행렬이 언덕길을 올라 저택 앞에 멈춰 선다.",
  },
  {
    place: "exterior",
    speaker: "제인",
    text: "멋진 집이네요. 정원사한테 꽤 많은 돈을 쓰겠어요.",
  },
  { place: "exterior", speaker: "리스본", text: "사람이 죽었어요." },
  { place: "exterior", speaker: "제인", text: "저도 알아요." },
  {
    place: "study",
    speaker: "나레이션",
    text: "서재. 감식반이 현장을 촬영하고 있다. 책상 옆에는 천으로 덮인 시신이 놓여 있다.",
  },
  {
    place: "study",
    speaker: "조",
    text: "외상은 머리 쪽입니다. 법의관이 사망 시각을 확인 중이에요.",
  },
  { place: "study", speaker: "리스본", text: "제인, 뭘 보고 있어요?" },
];
export const reports: Shot[] = [
  {
    place: "study",
    speaker: "법의관",
    text: "머리 뒤쪽 둔기 손상이 치명적이었을 가능성이 높아요. 사망 시각은 어젯밤 열 시에서 열 시 사십오 분 사이로 추정합니다.",
  },
  { place: "study", speaker: "제인", text: "추정 시간이군요." },
  { place: "study", speaker: "법의관", text: "네. 추가 검사가 필요합니다." },
  {
    place: "study",
    speaker: "제인",
    text: "좋아요. 숫자는 늘 사람보다 정직하죠.",
  },
  {
    place: "office",
    speaker: "나레이션",
    text: "한 시간 뒤. CBI 팀원들이 확보한 정보가 사무실에 모이기 시작한다.",
  },
  {
    place: "office",
    speaker: "반 펠트",
    text: "가족은 아내 로라 웨스트. 개인 비서 세라 벨, 동업자 마커스 리드가 주요 관계자예요.",
  },
  {
    place: "office",
    speaker: "릭스비",
    text: "세라는 어젯밤 아홉 시 이십 분에 퇴근했다고 합니다. 주유소 영수증이 있어요.",
  },
  {
    place: "office",
    speaker: "조",
    text: "로라는 자선행사에 있었다고 합니다. 사진과 참석자 진술을 확인 중이에요.",
  },
  {
    place: "office",
    speaker: "리스본",
    text: "세 사람 모두 만나야겠네요. 누구부터 볼까요?",
  },
];
export const additional: Shot[] = [
  {
    place: "office",
    speaker: "조",
    text: "동업자 마커스가 말했다던 자재업체 미팅은 취소됐습니다. 업체 담당자에게 직접 확인했어요.",
  },
  {
    place: "office",
    speaker: "반 펠트",
    text: "그리고 피해자가 밤 아홉 시 삼십일 분에 마커스에게 문자를 보냈어요. “오늘 밤 장부 얘기를 끝냅시다.”",
  },
  {
    place: "office",
    speaker: "릭스비",
    text: "서재 창문의 유리 조각은 상당 부분 테라스 쪽에서 발견됐어요. 바깥에서 침입했다는 주장과는 잘 맞지 않습니다.",
  },
  {
    place: "office",
    speaker: "리스본",
    text: "누가 침입한 것처럼 꾸민 걸 수도 있겠군요. 단정은 못 하지만요.",
  },
  {
    place: "office",
    speaker: "제인",
    text: "살인범도 인테리어 취향이 있나 보죠.",
  },
  {
    place: "office",
    speaker: "반 펠트",
    text: "저택 무선망 기록도 나왔어요. 밤 열 시 십이 분, 마커스의 휴대전화가 자동 접속했습니다.",
  },
  {
    place: "office",
    speaker: "조",
    text: "전화기 소지자가 누구였는지는 더 확인해야 해요.",
  },
  {
    place: "office",
    speaker: "릭스비",
    text: "정원 배수로에 황동 장식물이 있었습니다. 혈흔 감식에서 피해자 혈액과 일치하는 결과가 나왔어요.",
  },
  {
    place: "office",
    speaker: "반 펠트",
    text: "피해자는 공동 사업 계좌를 감사하려던 중이었어요. 돈이 빠져나간 회사의 실제 대표가 마커스로 확인됐습니다.",
  },
  { place: "office", speaker: "리스본", text: "이제 어떻게 하죠, 제인?" },
];
export const confrontation: Shot[] = [
  {
    place: "study",
    speaker: "제인",
    text: "마커스 씨, 그 시계가 왜 열한 시 십칠 분에 멈췄을까요?",
  },
  {
    place: "study",
    speaker: "제인",
    text: "현장 기록과 당신의 진술이 전혀 맞지 않아요.",
  },
  {
    place: "study",
    speaker: "마커스",
    text: "그건 경찰이 알아내야 하는 거 아닙니까?",
  },
  {
    place: "study",
    speaker: "제인",
    text: "물론이죠. 그래서 조가 당신의 알리바이를 확인했고, 반 펠트가 휴대전화 접속기록을 찾았어요.",
  },
  {
    place: "study",
    speaker: "조",
    text: "자재업체 미팅은 취소됐습니다. 밤 열 시 십이 분에는 당신 전화기가 저택 와이파이에 접속됐고요.",
  },
  {
    place: "study",
    speaker: "마커스",
    text: "전화기만 여기 있었을 수도 있죠.",
  },
  {
    place: "study",
    speaker: "제인",
    text: "그럴 수도 있죠. 그런데 회계자료에 숨긴 돈이 꽤 많더군요. 에런은 그걸 알고 있었고.",
  },
  { place: "study", speaker: "마커스", text: "증명해 보시죠." },
  {
    place: "study",
    speaker: "리스본",
    text: "정원 배수로에서 나온 황동 장식물에서 피해자의 혈액이 검출됐어요. 추가 감정도 진행 중입니다.",
  },
  {
    place: "study",
    speaker: "제인",
    text: "그렇다면 사망한 시간은 언제라고 생각하세요?",
  },
  {
    place: "study",
    speaker: "마커스",
    text: "시계가 멈춘 열한 시 십칠 분 아닙니까? 그땐 제가 이미 식당에 있었다고요.",
  },
  {
    place: "study",
    speaker: "제인",
    text: "열한 시 십칠 분. 재미있네요. 경찰이 공개하지 않은 시간을 어떻게 아셨죠?",
  },
  {
    place: "study",
    speaker: "나레이션",
    text: "마커스의 시선이 처음으로 문을 향한다. 조가 한 발 앞으로 나온다.",
  },
  {
    place: "study",
    speaker: "조",
    text: "마커스 리드 씨, 추가 조사를 위해 동행해 주시죠.",
  },
  {
    place: "study",
    speaker: "리스본",
    text: "변호인 선임 등 권리를 안내하겠습니다.",
  },
  { place: "study", speaker: "제인", text: "좋은 차를 낭비했군요." },
];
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
    text: "남자는 책상 옆에 쓰러져 있다. 머리 쪽에 외상이 보인다. 감식반이 자세와 상처를 기록하고 있다.",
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
