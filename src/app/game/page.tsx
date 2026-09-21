import type { Metadata } from "next";
import { GameScreen } from "@/components/game/GameScreen";

export const metadata: Metadata = {
  title: "용의자 심문",
};

export default function GamePage() {
  return <GameScreen />;
}
