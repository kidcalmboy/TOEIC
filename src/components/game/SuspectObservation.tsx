"use client";

type SuspectObservationProps = {
  rapportLevel: number;
  anxietyLevel: number;
  resistanceLevel: number;
  isAnalyzing: boolean;
};

function observation({ rapportLevel, anxietyLevel, resistanceLevel }: Omit<SuspectObservationProps, "isAnalyzing">) {
  if (resistanceLevel >= 82) return "입을 굳게 다문다.";
  if (anxietyLevel >= 72 && rapportLevel >= 32) return "시선을 피하며 당황해한다.";
  if (anxietyLevel >= 56) return "대답하기 전에 잠시 망설인다.";
  if (rapportLevel >= 58 && resistanceLevel < 55) return "조금씩 경계를 푼다.";
  if (resistanceLevel >= 66) return "경계하며 몸을 굳힌다.";
  return "침착한 척 표정을 감춘다.";
}

export function SuspectObservation(props: SuspectObservationProps) {
  return (
    <aside className="shrink-0 border-t border-[#31363a] bg-[#171a1d] px-4 py-3 text-center" aria-live="polite" aria-label="용의자 행동 관찰">
      <p className="text-[0.62rem] font-black tracking-[0.2em] text-[#747f86]">BEHAVIORAL OBSERVATION</p>
      <p className="mt-1.5 text-sm font-semibold tracking-[-0.01em] text-[#d5d8d9]">
        {props.isAnalyzing ? "그의 표정을 살피는 중이다..." : observation(props)}
      </p>
    </aside>
  );
}
