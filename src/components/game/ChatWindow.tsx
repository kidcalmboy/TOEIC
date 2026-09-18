"use client";

import { useEffect, useRef } from "react";
import { MessageBubble } from "@/components/game/MessageBubble";
import { TypingIndicator } from "@/components/game/TypingIndicator";
import styles from "./game.module.css";
import type { GamePhase } from "@/types/game";
import type { Message } from "@/types/message";

type ChatWindowProps = {
  messages: Message[];
  phase: GamePhase;
  typingSender?: "SIBLING" | "MOM";
};

export function ChatWindow({ messages, phase, typingSender }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const activeTypingSender =
    phase === "OPENING_TYPING" || phase === "SIBLING_TYPING"
      ? "SIBLING"
      : typingSender;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, activeTypingSender]);

  return (
    <div className={`${styles.chatBackground} min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-7`} aria-live="polite" aria-label="말싸움 대화 내용" role="log">
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col">
        <div className="mb-6 flex justify-center">
          <span className="rounded-full bg-[#718590]/18 px-3 py-1.5 text-[0.68rem] font-bold text-[#566a75]">오늘</span>
        </div>

        <div className="space-y-4">
          {messages.map((message) => <MessageBubble key={message.id} message={message} />)}
          {activeTypingSender ? <TypingIndicator sender={activeTypingSender} /> : null}
        </div>

        <div className="min-h-4 flex-1" />
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
