import type { Metadata } from "next";
import { CaseBriefing } from "@/components/briefing/CaseBriefing";

export const metadata: Metadata = {
  title: "사건 브리핑",
  description: "심문 전 사건 기록을 확인합니다.",
};

export default function BriefingPage() {
  return <CaseBriefing />;
}
