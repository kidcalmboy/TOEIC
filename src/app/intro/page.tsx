import type { Metadata } from "next";
import { SessionHandoff } from "@/components/auth/SessionHandoff";

export const metadata: Metadata = {
  title: "게임 준비",
};

export default function IntroHandoffPage() {
  return <SessionHandoff />;
}
