import type { Metadata } from "next";
import { GameScreen } from "@/components/game/GameScreen";

export const metadata: Metadata = {
  title: "말싸움",
};

export default function GamePage() {
  return <GameScreen />;
}
