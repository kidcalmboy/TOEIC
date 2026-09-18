import type { Metadata } from "next";
import { GameHandoff } from "@/components/game/GameHandoff";

export const metadata: Metadata = {
  title: "말싸움",
};

export default function GamePage() {
  return <GameHandoff />;
}
