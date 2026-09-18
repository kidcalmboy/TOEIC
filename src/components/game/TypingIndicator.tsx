import styles from "./game.module.css";

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5" role="status" aria-label="동생이 입력 중">
      <div className="grid size-9 shrink-0 place-items-center rounded-[0.8rem] bg-[#dbe9f0] text-sm font-black text-[#3d5866]">동</div>
      <div>
        <p className="mb-1.5 text-xs font-bold text-[#344852]">동생</p>
        <div className="flex w-fit items-center gap-1 rounded-2xl rounded-tl-[0.35rem] bg-white px-4 py-3.5 shadow-[0_1px_1px_rgba(45,58,65,0.08)]">
          <span className={styles.typingDot} /><span className={styles.typingDot} /><span className={styles.typingDot} />
        </div>
        <p className="mt-1.5 text-[0.65rem] font-medium text-[#5d717b]">동생이 입력 중...</p>
      </div>
    </div>
  );
}
