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
    content: "엄마가 채팅방에 들어왔습니다.",
    delay: 450,
  },
  {
    sender: "MOM",
    content: "야 너희 둘 지금 뭐 하는 거야?",
    delay: 800,
  },
];

const PLAYER_WIN_SEQUENCE: MomSequenceCue[] = [
  ...COMMON_ENTRANCE,
  {
    sender: "MOM",
    content: "야 너 말버릇이 그게 뭐야.\n당장 형한테 사과해!",
    delay: 950,
  },
  { sender: "SIBLING", content: "...알겠어", delay: 750 },
  { sender: "SIBLING", content: "형 미안 ㅡㅡ", delay: 600 },
];

const SIBLING_WIN_SEQUENCE: MomSequenceCue[] = [
  ...COMMON_ENTRANCE,
  {
    sender: "MOM",
    content: "야 형이 돼가지고 동생한테 말버릇이 그게 뭐야.\n당장 동생한테 사과해!",
    delay: 950,
  },
  { sender: "SIBLING", content: "ㅋㅋㅋㅋㅋㅋ", delay: 650 },
  { sender: "MOM", content: "너도 조용히 해.", delay: 700 },
];

export function getMomSequence(status: GameStatus): MomSequenceCue[] {
  if (status === "PLAYER_WIN") return PLAYER_WIN_SEQUENCE;
  if (status === "SIBLING_WIN") return SIBLING_WIN_SEQUENCE;
  return [];
}
