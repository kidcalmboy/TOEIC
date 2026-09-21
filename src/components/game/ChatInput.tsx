"use client";

import { useEffect, useRef, useState } from "react";

type ChatInputProps = {
  disabled: boolean;
  onSend: (content: string) => void;
};

export function ChatInput({ disabled, onSend }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (disabled) return;

    const frame = window.requestAnimationFrame(() => {
      textAreaRef.current?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [disabled]);

  function resize() {
    const element = textAreaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 104)}px`;
  }

  function send() {
    const content = value.trim();
    if (!content || disabled) return;
    onSend(content);
    setValue("");
    window.requestAnimationFrame(resize);
  }

  return (
    <div className="shrink-0 border-t border-white/8 bg-[#080a09] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
      <div className="mx-auto flex max-w-4xl items-end gap-2 rounded-xl border border-white/12 bg-[#141716] p-1.5 pl-4 transition focus-within:border-[#7f6d4a] focus-within:bg-[#191c1a] focus-within:ring-3 focus-within:ring-[#9c813e]/10">
        <textarea
          ref={textAreaRef}
          aria-label="용의자를 심문하기"
          className="max-h-[104px] min-h-10 flex-1 resize-none bg-transparent py-2 text-[0.9rem] font-medium leading-6 text-[#e3e5e3] outline-none placeholder:text-[#66706b] disabled:cursor-not-allowed disabled:opacity-60"
          disabled={disabled}
          maxLength={500}
          onChange={(event) => { setValue(event.target.value); resize(); }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
          placeholder={disabled ? "답변을 기다리는 중..." : "용의자에게 직접 질문하세요..."}
          rows={1}
          value={value}
        />
        <button aria-label="메시지 전송" className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#8e272c] text-white transition hover:bg-[#a83237] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b99c58] disabled:cursor-not-allowed disabled:bg-[#292e2b] disabled:text-[#59615d]" disabled={disabled || !value.trim()} onClick={send} type="button">
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.1">
            <path d="m5 12 14-7-4.5 14-3.1-5.4L5 12Z" /><path d="m11.4 13.6 3.4-3.4" />
          </svg>
        </button>
      </div>
      <p className="mx-auto mt-1.5 hidden max-w-4xl px-1 text-[0.62rem] font-medium text-[#4e5652] sm:block">ENTER 질문 · SHIFT + ENTER 줄바꿈</p>
    </div>
  );
}
