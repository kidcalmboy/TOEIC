import styles from "./game.module.css";

type TypingIndicatorProps = {
  sender?: "SIBLING" | "MOM";
};

export function TypingIndicator({ sender = "SIBLING" }: TypingIndicatorProps) {
  const isMom = sender === "MOM";
  const name = isMom ? "엄마" : "동생";
  const subject = isMom ? "엄마가" : "동생이";

  return (
    <div className="flex items-start gap-2.5" role="status" aria-label={`${subject} 입력 중`}>
      <div className={`grid size-9 shrink-0 place-items-center rounded-[0.8rem] text-sm font-black ${isMom ? "bg-[#f1d9d4] text-[#754b44]" : "bg-[#dbe9f0] text-[#3d5866]"}`}>{isMom ? "엄" : "동"}</div>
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
