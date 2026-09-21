import type { GameStatus } from "@/types/game";
import type { MessageSender } from "@/types/message";

export type MomSequenceCue = {
  sender: Extract<MessageSender, "SYSTEM" | "MOM" | "SIBLING">;
  content: string;
  delay: number;
};

const COMMON_ENTRANCE: MomSequenceCue[] = [
  {
    sender: "SYSTEM",
    content: "수사반장이 심문 기록을 확인합니다.",
    delay: 450,
  },
  {
    sender: "MOM",
    content: "용의자의 진술과 수사 기록을 모두 확인했다.",
    delay: 800,
  },
];

const PLAYER_WIN_SEQUENCE: MomSequenceCue[] = [
  ...COMMON_ENTRANCE,
  {
    sender: "MOM",
    content: "자백을 확보했다. 이 사건은 종결하지.",
    delay: 950,
  },
  { sender: "SIBLING", content: "...제가 마이클을 죽였습니다.", delay: 750 },
  { sender: "SIBLING", content: "폭로하겠다는 말을 듣고 순간적으로 손전등을 휘둘렀습니다.", delay: 600 },
];

const SIBLING_WIN_SEQUENCE: MomSequenceCue[] = [
  ...COMMON_ENTRANCE,
  {
    sender: "MOM",
    content: "더 이상 유효한 심문을 이어갈 수 없다. 오늘 조사는 여기까지다.",
    delay: 950,
  },
  { sender: "SIBLING", content: "전 더 할 말 없습니다.", delay: 650 },
  { sender: "MOM", content: "심문을 종료한다.", delay: 700 },
];

export function getMomSequence(status: GameStatus): MomSequenceCue[] {
  if (status === "PLAYER_WIN") return PLAYER_WIN_SEQUENCE;
  if (status === "SIBLING_WIN") return SIBLING_WIN_SEQUENCE;
  return [];
}
