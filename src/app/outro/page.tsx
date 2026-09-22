import type { Metadata } from "next";
import { CaseOutro } from "@/components/outro/CaseOutro";

export const metadata: Metadata = {
  title: "사건의 전말",
  description: "심문 뒤 밝혀진 사건의 전말입니다.",
};

export default function OutroPage() {
  return <CaseOutro />;
}
