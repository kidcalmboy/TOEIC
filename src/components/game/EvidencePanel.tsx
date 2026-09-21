"use client";

import { COURT_CASE } from "@/lib/game/case";

type EvidencePanelProps = {
  confessionLevel: number;
  isAnalyzing: boolean;
};

function gaugeLabel(level: number) {
  if (level >= 100) return "자백 완료";
  if (level >= 76) return "무너지기 직전";
  if (level >= 51) return "크게 흔들림";
  if (level >= 26) return "동요 중";
  return "완강히 부인";
}

export function EvidencePanel({ confessionLevel, isAnalyzing }: EvidencePanelProps) {
  return (
    <aside className="shrink-0 border-t border-[#373b40] bg-[#171a1d] px-3 py-3 text-white sm:px-5" aria-label="수사 정보">
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.68rem] font-black tracking-[0.15em] text-[#abb5bd]">CONFESSION PRESSURE</p>
            <p className="text-xs font-extrabold text-[#f0c96b]">
              {isAnalyzing ? "심리 분석 중..." : `${gaugeLabel(confessionLevel)} · ${confessionLevel}%`}
            </p>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-black/35" role="progressbar" aria-label="자백 가능성" aria-valuemin={0} aria-valuemax={100} aria-valuenow={confessionLevel}>
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#c99835,#f1d57f,#d84d4d)] transition-[width] duration-700 ease-out"
              style={{ width: `${confessionLevel}%` }}
            />
          </div>
        </div>

        <div className="mb-2 flex items-center justify-between">
          <p className="text-[0.68rem] font-black tracking-[0.16em] text-[#aeb8bf]">CASE FILE · 수사 정보</p>
          <p className="text-[0.65rem] font-semibold text-[#7f8b93]">정보를 직접 질문에 활용하세요</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {COURT_CASE.evidence.map((evidence) => (
            <article className="min-h-20 rounded-xl border border-white/10 bg-[#22272b] px-2.5 py-2.5" key={evidence.id}>
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-[#d8b45d]">{evidence.icon}</span>
                <h2 className="text-[0.68rem] font-extrabold leading-4 text-white sm:text-xs">{evidence.name}</h2>
              </div>
              <p className="mt-1.5 text-[0.62rem] font-medium leading-4 text-[#aeb8bf] sm:text-[0.68rem]">{evidence.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </aside>
  );
}
