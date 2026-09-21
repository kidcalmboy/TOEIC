type GameErrorNoticeProps = {
  message: string;
  onRetry: () => void;
};

export function GameErrorNotice({ message, onRetry }: GameErrorNoticeProps) {
  return (
    <div className="shrink-0 border-t border-[#e6d4aa] bg-[#fff8e8] px-4 py-3" role="alert">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold text-[#594b2a]">법정 기록을 잠시 불러오지 못했습니다.</p>
          <p className="mt-0.5 text-xs font-medium text-[#84734b]">{message}</p>
        </div>
        <button
          className="shrink-0 rounded-xl border border-[#d9bd76] bg-white px-3.5 py-2 text-xs font-extrabold text-[#5c4a1f] transition hover:bg-[#fffdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a7b34]"
          onClick={onRetry}
          type="button"
        >
          다시 시도
        </button>
      </div>
    </div>
  );
}
