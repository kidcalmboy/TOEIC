import type { Metadata } from "next";
import { IntroScreen } from "@/components/intro/IntroScreen";

export const metadata: Metadata = {
  title: "게임 소개",
  description: "동생이 또 시비를 걸기 시작했습니다. 끝까지 받아칠 준비를 하세요.",
};

export default function IntroPage() {
  return <IntroScreen />;
}
