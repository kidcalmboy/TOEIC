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
    content: "재판장이 판결을 위해 법봉을 들었습니다.",
    delay: 450,
  },
  {
    sender: "MOM",
    content: "양측의 주장과 법정 기록을 모두 확인했습니다.",
    delay: 800,
  },
];

const PLAYER_WIN_SEQUENCE: MomSequenceCue[] = [
  ...COMMON_ENTRANCE,
  {
    sender: "MOM",
    content: "증인의 핵심 진술은 증거와 명백히 모순됩니다. 변호인의 이의를 받아들입니다!",
    delay: 950,
  },
  { sender: "SIBLING", content: "...제가 다시 들어간 건 맞습니다.", delay: 750 },
  { sender: "SIBLING", content: "USB에 대해서도 사실대로 말하겠습니다.", delay: 600 },
];

const SIBLING_WIN_SEQUENCE: MomSequenceCue[] = [
  ...COMMON_ENTRANCE,
  {
    sender: "MOM",
    content: "변호인은 증언의 모순을 입증하지 못했습니다. 이 반대신문을 종료합니다.",
    delay: 950,
  },
  { sender: "SIBLING", content: "제 진술은 처음부터 사실이었습니다.", delay: 650 },
  { sender: "MOM", content: "법정에서는 정숙하십시오.", delay: 700 },
];

export function getMomSequence(status: GameStatus): MomSequenceCue[] {
  if (status === "PLAYER_WIN") return PLAYER_WIN_SEQUENCE;
  if (status === "SIBLING_WIN") return SIBLING_WIN_SEQUENCE;
  return [];
}
