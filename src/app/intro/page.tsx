import type { Metadata } from "next";
import { IntroScreen } from "@/components/intro/IntroScreen";

export const metadata: Metadata = {
  title: "게임 소개",
  description: "수사 정보를 조합해 용의자의 진술을 흔들고 자백을 받아내세요.",
};

export default function IntroPage() {
  return <IntroScreen />;
}
