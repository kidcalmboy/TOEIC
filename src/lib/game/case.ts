export const COURT_CASE = {
  episode: "CASE 01",
  title: "사라진 결승전 USB",
  summary:
    "교내 영상제 결승작이 담긴 USB가 밤 8시 30분에서 9시 사이 미디어실에서 사라졌다.",
  witness: "한민수",
  testimony:
    "용의자는 밤 8시 전에 미디어실을 떠났으며 이후 다시 들어간 적이 없다고 주장한다.",
  behaviorNotes: [
    "실력을 인정받는 이야기에는 길게 답하지만 비교당하면 즉시 방어적으로 변한다.",
    "시간을 묻는 질문에서 시선을 피하고 사소한 행동을 과도하게 설명한다.",
    "강한 비난보다 자신의 선택을 합리화할 기회를 줄 때 말이 많아진다.",
  ],
  evidence: [
    {
      id: "access-log",
      name: "출입 카드 기록",
      icon: "▣",
      detail: "밤 8시 42분, 한민수 명의 카드로 미디어실 문이 열렸다.",
    },
    {
      id: "cafe-receipt",
      name: "카페 영수증",
      icon: "▤",
      detail: "밤 8시 10분, 학교 건너편 카페에서 음료 한 잔이 결제됐다.",
    },
    {
      id: "group-chat",
      name: "단체 채팅 캡처",
      icon: "◆",
      detail: "밤 8시 35분, 한민수가 ‘USB 챙겨서 곧 갈게’라고 보냈다.",
    },
  ],
} as const;

export type InvestigationClue = (typeof COURT_CASE.evidence)[number];
