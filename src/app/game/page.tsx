import type { Metadata } from "next";
import { GameScreen } from "@/components/game/GameScreen";

export const metadata: Metadata = {
  title: "반대신문",
};

export default function GamePage() {
  return <GameScreen />;
}
