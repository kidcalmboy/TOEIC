"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { readAuthSession } from "@/lib/auth/auth";
import { readGameSession } from "@/lib/game/session";

const lines = [
  "2003년 11월 17일, 밤 10시 40분.",
  "노스브리지 레코드사 지하에서 한 남자의 시신이 발견됐다.",
  "피해자는 회계 담당자 마이클 해리스, 서른네 살.",
  "사망 추정 시각은 밤 9시 20분에서 9시 50분 사이.",
  "유력한 용의자는 그의 동료, 제임스 밀러.",
  "제임스는 밤 9시에 퇴근한 뒤 돌아오지 않았다고 주장한다.",
  "당신에게 주어진 것은 증거가 아니라 그의 말뿐이다.",
  "그가 스스로 진실을 말하게 하라.",
];

export function CaseBriefing() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);
  const [characterIndex, setCharacterIndex] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentLine = lines[lineIndex];
  const isLineComplete = characterIndex >= currentLine.length;

  useEffect(() => {
    if (!readAuthSession()) {
      router.replace("/login");
      return;
    }
    if (!readGameSession()) router.replace("/intro");
  }, [router]);

  const playKeySound = useCallback(() => {
    const context = audioContextRef.current;
    if (!context || context.state !== "running") return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = 118 + Math.random() * 34;
    gain.gain.setValueAtTime(0.018, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.025);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.028);
  }, []);

  useEffect(() => {
    if (!started || isLineComplete) return;
    const delay = /[,.?!]/.test(currentLine[characterIndex] ?? "") ? 115 : 42;
    const timer = window.setTimeout(() => {
      setCharacterIndex((value) => value + 1);
      playKeySound();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [characterIndex, currentLine, isLineComplete, playKeySound, started]);

  const advance = useCallback(() => {
    if (!started) {
      const AudioContextClass = window.AudioContext;
      audioContextRef.current = new AudioContextClass();
      void audioContextRef.current.resume();
      setStarted(true);
      return;
    }
    if (!isLineComplete) return;
    if (lineIndex === lines.length - 1) {
      router.replace("/game");
      return;
    }
    setLineIndex((value) => value + 1);
    setCharacterIndex(0);
  }, [isLineComplete, lineIndex, router, started]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;
      event.preventDefault();
      advance();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [advance]);

  return (
    <main className="briefing-screen" onClick={advance} role="button" tabIndex={0} aria-label="사건 브리핑 진행">
      <div className="briefing-grain" aria-hidden />
      <section className="relative z-10 w-full max-w-4xl px-7 sm:px-12">
        {!started ? (
          <div className="text-center">
            <p className="text-xs font-bold tracking-[0.35em] text-white/45">CASE FILE 01</p>
            <h1 className="mt-5 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">화면을 클릭하거나 Space를 누르세요</h1>
            <p className="mt-4 text-xs text-white/35">소리를 켜면 타자기 효과와 함께 재생됩니다</p>
          </div>
        ) : (
          <div>
            <p className="mb-8 text-[0.65rem] font-bold tracking-[0.32em] text-[#9b1f27]">CONFIDENTIAL · 2003</p>
            <p className="min-h-32 text-2xl font-medium leading-[1.65] tracking-[-0.025em] text-[#e8e6df] sm:text-4xl sm:leading-[1.55]">
              {currentLine.slice(0, characterIndex)}
              {!isLineComplete ? <span className="briefing-cursor" aria-hidden /> : null}
            </p>
            <div className={`mt-14 flex items-center gap-3 text-[0.68rem] font-semibold tracking-[0.18em] text-white/35 transition-opacity ${isLineComplete ? "opacity-100" : "opacity-0"}`}>
              <span className="h-px w-10 bg-white/25" />
              {lineIndex === lines.length - 1 ? "ENTER THE INTERROGATION" : "CLICK OR SPACE TO CONTINUE"}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
