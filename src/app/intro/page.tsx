import type { Metadata } from "next";
import { IntroScreen } from "@/components/intro/IntroScreen";

export const metadata: Metadata = {
  title: "게임 소개",
  description: "증거 목록 없이 용의자의 말과 행동을 분석해 자백을 받아내세요.",
};

export default function IntroPage() {
  return <IntroScreen />;
}
