import styles from "./game.module.css";

type TypingIndicatorProps = {
  sender?: "SIBLING" | "MOM";
};

export function TypingIndicator({ sender = "SIBLING" }: TypingIndicatorProps) {
  const isMom = sender === "MOM";
  const name = isMom ? "수사반장" : "용의자 러셀 윌리엄스";
  const subject = isMom ? "수사반장이" : "용의자가";

  return (
    <div className="flex items-start gap-2.5" role="status" aria-label={`${subject} 입력 중`}>
      <div className={`grid size-9 shrink-0 place-items-center rounded-[0.45rem] border text-sm font-black ${isMom ? "border-[#b89b52] bg-[#3c2920] text-[#f5d98e]" : "border-[#b96a66] bg-[#7b272c] text-white"}`}>{isMom ? "반" : "용"}</div>
      <div>
        <p className="mb-1.5 text-xs font-bold text-[#344852]">{name}</p>
        <div className={`flex w-fit items-center gap-1 rounded-2xl rounded-tl-[0.35rem] px-4 py-3.5 shadow-[0_1px_1px_rgba(45,58,65,0.08)] ${isMom ? "bg-[#fff4ef]" : "bg-white"}`}>
          <span className={styles.typingDot} /><span className={styles.typingDot} /><span className={styles.typingDot} />
        </div>
        <p className="mt-1.5 text-[0.65rem] font-medium text-[#5d717b]">{subject} 입력 중...</p>
      </div>
    </div>
  );
}
