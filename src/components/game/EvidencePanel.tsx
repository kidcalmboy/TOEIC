"use client";

import { COURT_CASE, type CourtEvidence } from "@/lib/game/case";

type EvidencePanelProps = {
  disabled: boolean;
  onPresent: (evidence: CourtEvidence) => void;
};

export function EvidencePanel({ disabled, onPresent }: EvidencePanelProps) {
  return (
    <aside className="shrink-0 border-t border-[#d7c9a6] bg-[#f3ead7] px-3 py-3 sm:px-5" aria-label="법정 기록">
      <div className="mx-auto max-w-3xl">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[0.68rem] font-black tracking-[0.16em] text-[#6f542e]">COURT RECORD · 증거 제시</p>
          <p className="text-[0.65rem] font-semibold text-[#8b7654]">결정적인 모순을 찾아보세요</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {COURT_CASE.evidence.map((evidence) => (
            <button
              className="group min-h-16 rounded-xl border border-[#cdbb94] bg-[#fffaf0] px-2 py-2 text-left transition hover:-translate-y-0.5 hover:border-[#9f7131] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9f7131] disabled:cursor-not-allowed disabled:opacity-45"
              disabled={disabled}
              key={evidence.id}
              onClick={() => onPresent(evidence)}
              title={evidence.detail}
              type="button"
            >
              <span className="block text-base font-black text-[#9b1c23]">{evidence.icon}</span>
              <span className="mt-1 block text-[0.68rem] font-extrabold leading-4 text-[#3d3222] sm:text-xs">{evidence.name}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
