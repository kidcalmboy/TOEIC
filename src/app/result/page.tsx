import type { Metadata } from "next";
import { ResultScreen } from "@/components/result/ResultScreen";

export const metadata: Metadata = {
  title: "심문 결과",
};

export default function ResultPage() {
  return <ResultScreen />;
}
