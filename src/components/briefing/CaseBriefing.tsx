"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { readAuthSession } from "@/lib/auth/auth";
import { readGameSession } from "@/lib/game/session";

const lines = [
  "2010년 1월, 캐나다 온타리오주 트위드.",
  "스물일곱 살 제시카 로이드가 집에서 흔적도 없이 사라졌다.",
  "눈 위에는 낯선 차량의 독특한 타이어 자국만 남아 있었다.",
  "경찰은 도로 검문에서 같은 무늬의 닛산 패스파인더를 발견했다.",
  "운전자는 캐나다 공군 대령, 러셀 윌리엄스.",
  "그는 실종과 아무 관련이 없으며 자발적으로 협조한다고 말한다.",
  "그의 침착한 말 아래 감춰진 진실을 찾아라.",
  "실제 수사 기록을 바탕으로 한 비그래픽 드라마 재구성입니다.",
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
            <p className="mb-8 text-[0.65rem] font-bold tracking-[0.32em] text-[#9b1f27]">CONFIDENTIAL · 2010</p>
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
