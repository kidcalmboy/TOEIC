import { ScoreItem } from "@/components/result/ScoreItem";
import type { GameResult } from "@/types/result";

type ResultCardProps = {
  result: GameResult;
  onPlayAgain: () => void;
  onBackToIntro: () => void;
  isStarting: boolean;
};

const scoreLabels = {
  comeback: "모순 포착",
  wit: "심문 기술",
  defense: "진술 분석",
  wordplay: "압박력",
  consistency: "수사 일관성",
} as const;

export function ResultCard({
  result,
  onPlayAgain,
  onBackToIntro,
  isStarting,
}: ResultCardProps) {
  const didWin = result.status === "PLAYER_WIN";

  return (
    <section className="result-card relative w-full overflow-hidden rounded-[2rem] border border-white/75 bg-white/95 shadow-[0_30px_90px_rgba(37,55,67,0.17)] backdrop-blur">
      <div className={`h-2 w-full ${didWin ? "bg-[#f2c63d]" : "bg-[#8fa5b0]"}`} />
      <div className="grid lg:grid-cols-[0.72fr_1.28fr]">
        <div className={`flex flex-col items-center justify-center px-6 py-10 text-center sm:px-10 lg:min-h-[640px] ${didWin ? "bg-[#fff9e6]" : "bg-[#edf3f5]"}`}>
          <p className="text-xs font-black tracking-[0.22em] text-[#73868f]">INTERROGATION REPORT</p>
          <div className={`result-grade mt-7 grid size-36 place-items-center rounded-[2.25rem] border-[6px] text-6xl font-black tracking-[-0.08em] shadow-[0_18px_45px_rgba(44,59,67,0.14)] ${didWin ? "border-[#f4d76f] bg-[#ffdf67] text-[#2d3336]" : "border-[#cbd8de] bg-white text-[#536a76]"}`}>
            {result.grade}
          </div>
          <h1 className="mt-7 text-4xl font-black tracking-[-0.06em] text-[#202a30]">
            {didWin ? "CASE CLOSED" : "심문 종료"}
          </h1>
          <p className="mt-3 max-w-xs text-sm font-semibold leading-6 text-[#667983]">
            {didWin
              ? "사건의 전모가 기록되고 수사가 종결되었습니다."
              : "용의자의 자백을 받아내지 못했습니다."}
          </p>
          <div className="mt-7 flex items-center gap-5 rounded-2xl bg-white/70 px-5 py-3">
            <div>
              <p className="text-[0.65rem] font-bold tracking-[0.12em] text-[#8a989f]">TOTAL TURN</p>
              <p className="mt-1 text-xl font-black tabular-nums text-[#28363d]">{result.turnCount}</p>
            </div>
            <span className="h-9 w-px bg-[#dce4e7]" />
            <div>
              <p className="text-[0.65rem] font-bold tracking-[0.12em] text-[#8a989f]">SCORE</p>
              <p className="mt-1 text-xl font-black tabular-nums text-[#28363d]">{result.overallScore}</p>
            </div>
          </div>
        </div>

        <div className="min-w-0 px-5 py-8 sm:px-9 sm:py-10 lg:px-12">
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(result.scores).map(([key, score]) => (
              <ScoreItem
                key={key}
                label={scoreLabels[key as keyof typeof scoreLabels]}
                score={score}
              />
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-[#eadfbd] bg-[#fffaf0] p-5">
            <p className="text-xs font-black tracking-[0.15em] text-[#9c7a22]">결정적 질문</p>
            <blockquote className="mt-3 text-lg font-black leading-7 tracking-[-0.025em] text-[#2f383c]">
              {result.bestLine ? `“${result.bestLine}”` : "결정적인 한마디를 찾지 못했습니다."}
            </blockquote>
          </div>

          <div className="mt-4 rounded-2xl border border-[#e3e9ec] bg-white p-5">
            <p className="text-xs font-black tracking-[0.15em] text-[#748791]">심리 분석 결과</p>
            <p className="mt-3 text-sm font-semibold leading-6 text-[#52656f]">{result.reason}</p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button className="result-primary-button" disabled={isStarting} onClick={onPlayAgain} type="button">
              {isStarting ? "취조실 준비 중..." : "다시 심문하기"}
              <span aria-hidden>→</span>
            </button>
            <button className="result-secondary-button" disabled={isStarting} onClick={onBackToIntro} type="button">
              사건 기록으로
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
