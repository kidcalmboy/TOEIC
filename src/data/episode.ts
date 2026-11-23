import type { Shot } from "./case";
export interface EpisodeShot extends Shot {
  proof?: string;
  subject?: "laura" | "sara" | "marcus";
}
export const opening: EpisodeShot[] = [
  {
    place: "exterior",
    speaker: "캘리포니아 · 오전 10시 18분",
    text: "웨스트 저택. 제인은 출입문 앞에 멈춰, 안쪽에서 들려오는 낮은 목소리를 듣는다.",
  },
  {
    place: "study",
    speaker: "리스본",
    text: "피해자는 에런 웨스트, 52세. 가정부가 일곱 시에 발견했어요. 먼저 법의관 설명부터 듣죠.",
  },
  {
    place: "study",
    speaker: "법의관",
    text: "후두부에 둔기에 의한 손상이 있습니다. 날카로운 물건이 아니라 무게와 모서리가 있는 물체에 맞은 것으로 보입니다.",
  },
  {
    place: "study",
    speaker: "법의관",
    text: "현장 소견상 사망 시각은 어젯밤 열 시에서 열 시 사십오 분 사이입니다. 체온과 사후 변화를 바탕으로 한 추정이라 추가 검사가 필요합니다.",
  },
  {
    place: "study",
    speaker: "법의관",
    text: "책상 옆에서 쓰러진 것으로 보입니다. 시신이 발견된 자세만으로 누가, 왜 그랬는지는 말할 수 없습니다. 정확한 상처 형태는 부검 뒤 전달하죠.",
  },
  {
    place: "study",
    speaker: "제인",
    text: "열 시에서 열 시 사십오 분. 고맙습니다. 저 시계는 다른 생각을 하는 모양이군요.",
  },
  {
    place: "study",
    speaker: "리스본",
    text: "전 로라와 세라, 사업 관계자들을 만나 볼게요. 제인은 집 안을 살펴봐요. 조는 출입 기록, 릭스비는 주변 목격자를 확인하고요.",
  },
  {
    place: "study",
    speaker: "제인",
    text: "좋아요. 사람들에게는 당신이 질문하고, 저는 그 사람들이 남긴 자리에 물어보죠.",
  },
  {
    place: "interview",
    speaker: "리스본",
    subject: "laura",
    text: "웨스트 부인, 어젯밤 마지막으로 남편과 연락한 때가 언제죠?",
  },
  {
    place: "interview",
    speaker: "로라",
    subject: "laura",
    text: "행사에 가기 전이요. 이혼 이야기를 했어요. 사이가 좋지 않았다는 건 숨기지 않겠어요.",
  },
  {
    place: "interview",
    speaker: "리스본",
    subject: "sara",
    text: "세라 씨는 퇴근 뒤 어디에 들렀나요? 시간과 확인할 기록을 부탁해요.",
  },
  {
    place: "interview",
    speaker: "세라",
    subject: "sara",
    text: "아홉 시 이십 분쯤 나왔어요. 주유소 영수증을 드릴게요. 사장님은 누군가를 기다리는 것 같았어요.",
  },
  {
    place: "study",
    speaker: "제인 · 같은 시각",
    text: "조용하네요. 누가 기다렸고, 누가 떠났는지. 아직은 이 방이 가장 솔직하겠군요.",
  },
];
export const reports: EpisodeShot[] = [
  {
    place: "office",
    speaker: "리스본 · 현장 면담 정리",
    text: "로라는 남편과 이혼을 준비 중이었어요. 어젯밤 자선행사에 있었다고 했고, 참석 사진과 목격자를 확인하고 있어요.",
  },
  {
    place: "office",
    speaker: "리스본",
    text: "비서 세라는 아홉 시 이십 분에 퇴근했다고 해요. 주유소 영수증을 냈고요. 피해자에게 돈을 빌렸다는 사실은 처음엔 숨겼어요.",
  },
  {
    place: "office",
    speaker: "리스본",
    text: "마커스는 열 시 무렵 시내 자재업체 미팅에 있었다고 했어요. 저택에는 가지 않았다고요. 깨진 창문 이야기를 듣자 외부 침입이라고 단정했어요.",
  },
  {
    place: "office",
    speaker: "반 펠트",
    text: "피해자가 마커스에게 보낸 아홉 시 삼십일 분 문자가 있어요. “오늘 밤 장부 얘기를 끝냅시다.” 사망 전 남긴 기록입니다.",
  },
  {
    place: "office",
    speaker: "리스본",
    text: "아직은 모두 진술이에요. 제인, 집에서 본 것과 어떤 부분이 맞지 않죠? 한 사람을 고르기 전에 그 연결을 설명해 봐요.",
  },
];
export const additional: EpisodeShot[] = [
  {
    place: "office",
    speaker: "조",
    text: "마커스가 말한 미팅은 취소됐습니다. 업체 담당자에게 직접 확인했어요.",
  },
  {
    place: "office",
    speaker: "반 펠트",
    text: "밤 열 시 십이 분, 마커스의 전화기가 저택 무선망에 접속했습니다. 하지만 전화기만으로 소지자까지 단정할 수는 없어요.",
  },
  {
    place: "office",
    speaker: "반 펠트",
    text: "공동 사업 계좌에서 빠져나간 돈이 있습니다. 돈을 받은 회사의 실제 대표가 마커스예요. 피해자는 감사를 준비 중이었어요.",
  },
  {
    place: "office",
    speaker: "법의관 · 전화",
    text: "상처의 형태는 각진 금속 장식물과 양립합니다. 아직 흉기를 확보한 것은 아닙니다. 일치 여부는 실물을 감정해야 합니다.",
  },
  {
    place: "office",
    speaker: "리스본",
    text: "시간과 동기, 거짓 알리바이는 보여요. 하지만 의심과 증거는 달라요. 누구를 의심하는지 정리한 다음, 검증할 작전을 짜죠.",
  },
];
export const rehearsals: Record<string, EpisodeShot[]> = {
  ledger: [
    {
      place: "office",
      speaker: "작전 시뮬레이션 · 실제 증거 아님",
      text: "장부 복원을 언급한다. 숨긴 원본이 있다고 믿는 사람이 움직일 수 있지만, 아무도 반응하지 않을 수도 있다.",
    },
    {
      place: "office",
      speaker: "리스본",
      text: "반 펠트는 회계 기록을 대조하고, 조와 릭스비는 별도 위치에서 관찰해요. 제인은 혼자 뒤따라가지 않아요.",
    },
    {
      place: "office",
      speaker: "제인",
      text: "움직임만으로 체포하지 않아요. 무엇을 회수하는지 확인하고 감식 결과까지 연결해야죠.",
    },
  ],
  clock: [
    {
      place: "office",
      speaker: "작전 시뮬레이션 · 실제 증거 아님",
      text: "멈춘 시간을 공개하지 않은 채 시계를 수리한다고 말한다. 누군가 구체적 시간을 말한다면 정보의 출처를 다시 확인한다.",
    },
    {
      place: "office",
      speaker: "리스본",
      text: "경찰에게 들었거나 우연히 봤을 수도 있어요. 반응은 다음 질문의 근거일 뿐, 물증을 대신하지 못해요.",
    },
  ],
  weapon: [
    {
      place: "office",
      speaker: "작전 시뮬레이션 · 실제 증거 아님",
      text: "서재 장식물의 목록을 다시 확인한다고 알린다. 없어진 물건을 숨긴 사람이 접근하는지 팀이 지켜본다.",
    },
    {
      place: "office",
      speaker: "조",
      text: "정원 동선은 제가, 출입문은 릭스비가 맡겠습니다. 물건이 나오면 위치와 취급 기록부터 남기죠.",
    },
  ],
};
const recovery: EpisodeShot[] = [
  {
    place: "exterior",
    speaker: "릭스비 · 관찰",
    text: "마커스가 정원으로 나왔습니다. 테라스 아래 배수로 쪽에 멈췄어요. 아직은 지켜보겠습니다.",
  },
  {
    place: "exterior",
    speaker: "조",
    text: "지금 덮개 아래에서 천으로 감싼 물건을 꺼냈습니다. 마커스 씨, 그 물건은 그대로 내려놓으세요.",
    proof: "recovery",
  },
  {
    place: "exterior",
    speaker: "조",
    text: "회수 위치와 시간을 기록했습니다. 황동 장식물, 포장 천, 접촉 흔적을 분리해서 감식에 넘깁니다.",
    proof: "custody",
  },
  {
    place: "office",
    speaker: "법의관 · 감식 결과",
    text: "장식물에서 검출된 혈흔은 피해자와 일치합니다. 모서리 형태와 손상 양상도 상처와 부합합니다.",
    proof: "bloodmatch",
  },
  {
    place: "office",
    speaker: "반 펠트",
    text: "물건을 싼 천 안쪽에 빠진 장부 일부가 있었어요. 송금 기록과 마커스 회사의 계좌 자료가 이어집니다.",
    proof: "ledgertrace",
  },
];
export const operations: Record<string, EpisodeShot[]> = {
  ledger: recovery,
  weapon: recovery,
  clock: [
    {
      place: "study",
      speaker: "제인",
      text: "시계는 수리해 두려고요. 어젯밤 언제 멈췄는지 짐작 가세요?",
    },
    {
      place: "study",
      speaker: "마커스",
      text: "열한 시 십칠 분 아닙니까. 그 시간엔 이미 식당에 있었다고요.",
    },
    {
      place: "study",
      speaker: "리스본",
      text: "그 시간의 출처는 확인하겠어요. 하지만 아직 흉기나 혈흔은 확보하지 못했어요. 반응만으로 사건을 끝낼 수 없어요.",
      proof: "privilegedTime",
    },
  ],
};
export const confrontation: EpisodeShot[] = [
  {
    place: "study",
    speaker: "리스본",
    text: "마커스 리드 씨. 회수한 장식물에서 피해자의 혈흔과 상처에 부합하는 형태가 확인됐어요. 회수 과정도 기록돼 있습니다.",
  },
  {
    place: "study",
    speaker: "마커스",
    text: "그 사람이 먼저 제 인생을 끝내려고 했어요. 장부를 이사회에 넘기겠다고…",
  },
  {
    place: "study",
    speaker: "제인",
    text: "그래서 없어진 장식물과 장부를 같은 곳에 숨겼군요. 창문과 시계를 꾸미는 데는 시간을 썼지만, 다시 찾으러 올 이유는 없애지 못했어요.",
  },
  {
    place: "study",
    speaker: "조",
    text: "함께 가시죠. 리스본이 절차와 권리를 안내할 겁니다.",
  },
  { place: "exterior", speaker: "리스본", text: "당신은 처음부터 알았어요?" },
  {
    place: "exterior",
    speaker: "제인",
    text: "의심했죠. 아는 것과 증명하는 건 다르잖아요.",
  },
];
