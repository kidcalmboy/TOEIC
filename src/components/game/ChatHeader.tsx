type ChatHeaderProps = {
  onBack: () => void;
};

export function ChatHeader({ onBack }: ChatHeaderProps) {
  return (
    <header className="relative z-10 flex min-h-16 shrink-0 items-center border-b border-[#c9b98f] bg-[#2c1d17]/95 px-3 text-white backdrop-blur sm:min-h-[4.5rem] sm:px-5">
      <button className="grid size-10 place-items-center rounded-full text-[#f5e8c9] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7c76c]" onClick={onBack} type="button" aria-label="사건 파일로 돌아가기">
        <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>

      <div className="ml-1 flex min-w-0 flex-1 items-center gap-3">
        <div className="relative grid size-10 shrink-0 place-items-center rounded-[0.4rem] border border-[#d8bd76] bg-[#5b3428] text-base font-black text-[#ffe7a5]">
          용
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-[0.95rem] font-extrabold tracking-[-0.02em] text-white">용의자 러셀 윌리엄스 · 심문 중</h1>
          <p className="mt-0.5 text-[0.68rem] font-semibold text-[#e5c77b]">특별수사팀 취조실 3</p>
        </div>
      </div>

      <div aria-hidden className="size-10" />
    </header>
  );
}
