import styles from "./game.module.css";
import type { Message } from "@/types/message";

type MessageBubbleProps = {
  message: Message;
};

const senderName = {
  SIBLING: "용의자 러셀 윌리엄스",
  MOM: "수사반장",
} as const;

function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(timestamp);
}

export function MessageBubble({ message }: MessageBubbleProps) {
  if (message.sender === "SYSTEM") {
    return (
      <div className={`${styles.messageEnter} flex justify-center py-2`}>
        <p className="rounded-full bg-[#718590]/18 px-3 py-1.5 text-center text-[0.7rem] font-semibold text-[#566a75]">{message.content}</p>
      </div>
    );
  }

  if (message.sender === "PLAYER") {
    return (
      <div className={`${styles.messageEnter} flex items-end justify-end gap-1.5`}>
        <time className="mb-0.5 shrink-0 text-[0.6rem] font-medium text-[#5e717b]">{formatTime(message.timestamp)}</time>
        <div className={`${styles.bubble} ${styles.bubblePlayer} rounded-2xl rounded-tr-[0.35rem] bg-[#ffdc63] px-3.5 py-2.5 text-[0.9rem] font-medium leading-[1.55] text-[#252b2f] shadow-[0_1px_1px_rgba(45,58,65,0.08)]`}>{message.content}</div>
      </div>
    );
  }

  const isMom = message.sender === "MOM";

  return (
    <div className={`${styles.messageEnter} flex items-start gap-2.5`}>
      <div className={`grid size-9 shrink-0 place-items-center rounded-[0.45rem] border text-sm font-black ${isMom ? "border-[#b89b52] bg-[#3c2920] text-[#f5d98e]" : "border-[#b96a66] bg-[#7b272c] text-white"}`}>{isMom ? "반" : "용"}</div>
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 text-xs font-bold text-[#344852]">{senderName[message.sender]}</p>
        <div className="flex items-end gap-1.5">
          <div className={`${styles.bubble} ${isMom ? styles.bubbleMom : styles.bubbleSibling} rounded-2xl rounded-tl-[0.35rem] ${isMom ? "bg-[#fff4ef]" : "bg-white"} px-3.5 py-2.5 text-[0.9rem] font-medium leading-[1.55] text-[#252b2f] shadow-[0_1px_1px_rgba(45,58,65,0.08)]`}>{message.content}</div>
          <time className="mb-0.5 shrink-0 text-[0.6rem] font-medium text-[#5e717b]">{formatTime(message.timestamp)}</time>
        </div>
      </div>
    </div>
  );
}
