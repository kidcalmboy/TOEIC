import type { Metadata } from "next";
import { IntroScreen } from "@/components/intro/IntroScreen";

export const metadata: Metadata = {
  title: "게임 소개",
  description: "증언을 심문하고 법정 기록에서 결정적인 모순을 찾으세요.",
};

export default function IntroPage() {
  return <IntroScreen />;
}
