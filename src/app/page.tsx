const phases = [
  "로그인과 Guest 세션",
  "게임 소개와 진입 흐름",
  "메신저 UI와 로컬 Mock AI",
  "Sibling · Judge AI 연결",
  "엄마 등장과 결과 화면",
];

export default function Home() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-12">
      <div aria-hidden="true" className="ambient ambient-left" />
      <div aria-hidden="true" className="ambient ambient-right" />

      <section className="relative w-full max-w-md rounded-[2rem] border border-white/70 bg-white/85 px-7 py-10 shadow-[0_24px_80px_rgba(42,63,78,0.14)] backdrop-blur-sm sm:px-10 sm:py-12">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-[#ffd95b] text-xl font-black text-[#282a2d]">
            동
          </span>
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#687985]">
              SIBLING BATTLE
            </p>
            <p className="text-sm font-semibold text-[#2f3b43]">MVP 개발 중</p>
          </div>
        </div>

        <h1 className="text-[2.6rem] font-black leading-none tracking-[-0.07em] text-[#20282e] sm:text-5xl">
          동생참교육
        </h1>
        <p className="mt-4 text-base font-medium leading-7 text-[#586873]">
          오늘도 동생이 먼저 시비를 걸었다.
        </p>

        <div className="my-8 h-px bg-[#dde5e9]" />

        <div className="space-y-3">
          {phases.map((phase, index) => (
            <div className="flex items-center gap-3" key={phase}>
              <span
                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-black ${
                  index === 0
                    ? "bg-[#20282e] text-white"
                    : "bg-[#e9eef1] text-[#7d8c95]"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`text-sm ${
                  index === 0
                    ? "font-bold text-[#20282e]"
                    : "font-medium text-[#788891]"
                }`}
              >
                {phase}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-9 rounded-2xl bg-[#edf3f6] px-4 py-3 text-center text-sm font-semibold text-[#52636e]">
          PHASE 1 · 프로젝트 기반 구성 완료
        </div>
      </section>
    </main>
  );
}
