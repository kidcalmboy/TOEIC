type ChatHeaderProps = {
  onBack: () => void;
};

export function ChatHeader({ onBack }: ChatHeaderProps) {
  return (
    <header className="relative z-10 flex min-h-16 shrink-0 items-center border-b border-black/5 bg-white/95 px-3 backdrop-blur sm:min-h-[4.5rem] sm:px-5">
      <button className="grid size-10 place-items-center rounded-full text-[#354750] transition hover:bg-[#eef2f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78909c]" onClick={onBack} type="button" aria-label="게임 소개로 돌아가기">
        <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>

      <div className="ml-1 flex min-w-0 flex-1 items-center gap-3">
        <div className="relative grid size-10 shrink-0 place-items-center rounded-[0.9rem] bg-[#d8e8f0] text-base font-black text-[#39515e]">
          동
          <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white bg-[#55b77b]" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-[0.95rem] font-extrabold tracking-[-0.02em] text-[#232d33]">동생</h1>
          <p className="mt-0.5 text-[0.68rem] font-semibold text-[#72a186]">온라인</p>
        </div>
      </div>

      <button className="grid size-10 place-items-center rounded-full text-[#53656e] transition hover:bg-[#eef2f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78909c]" type="button" aria-label="대화 메뉴">
        <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
          <circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" />
        </svg>
      </button>
    </header>
  );
}
