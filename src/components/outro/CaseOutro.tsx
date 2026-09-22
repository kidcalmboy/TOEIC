"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { readAuthSession } from "@/lib/auth/auth";
import { readGameSession } from "@/lib/game/session";

const solvedLines = [
  "침묵 끝에 러셀 윌리엄스의 방어가 무너졌다.",
  "그는 제시카 로이드를 살해했다고 인정하고, 그녀가 있는 곳을 알려 주었다.",
  "수사관은 그의 진술을 따라 제시카를 찾아 가족에게 돌려보낼 수 있었다.",
  "자백은 또 다른 피해자, 마리-프랑스 코모 사건으로 이어졌다.",
  "러셀은 두 건의 살인과 다수의 침입·성범죄 혐의를 인정했다.",
  "2010년, 그는 종신형을 선고받았고 최소 25년간 가석방될 수 없었다.",
  "진실을 연 것은 고함이 아니라, 사실을 연결해 도망갈 설명을 없앤 질문이었다.",
  "CASE FILE 01 · CLOSED",
];

const unresolvedLines = [
  "심문실의 녹음기가 멈췄다.",
  "러셀 윌리엄스는 끝내 입을 열지 않았다.",
  "흩어진 사실은 있었지만, 그의 설명을 무너뜨릴 하나의 흐름으로 이어지지 못했다.",
  "사건 기록은 다음 심문을 기다린다.",
  "CASE FILE 01 · UNRESOLVED",
];

export function CaseOutro() {
  const router = useRouter();
  const [lines, setLines] = useState<string[] | null>(null);
  const [lineIndex, setLineIndex] = useState(0);
  const [characterIndex, setCharacterIndex] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const auth = readAuthSession();
      const game = readGameSession();
      if (!auth) return router.replace("/login");
      if (!game || game.playerId !== auth.user.id) return router.replace("/intro");
      if (game.phase !== "FINISHED") return router.replace("/game");
      setLines(game.status === "PLAYER_WIN" ? solvedLines : unresolvedLines);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [router]);

  const currentLine = lines?.[lineIndex] ?? "";
  const isLineComplete = characterIndex >= currentLine.length;

  const playKeySound = useCallback(() => {
    const context = audioContextRef.current;
    if (!context || context.state !== "running") return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = 108 + Math.random() * 30;
    gain.gain.setValueAtTime(0.014, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.025);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.028);
  }, []);

  useEffect(() => {
    if (!lines || isLineComplete) return;
    const delay = /[,.?!]/.test(currentLine[characterIndex] ?? "") ? 115 : 42;
    const timer = window.setTimeout(() => {
      setCharacterIndex((value) => value + 1);
      playKeySound();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [characterIndex, currentLine, isLineComplete, lines, playKeySound]);

  const advance = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new window.AudioContext();
      void audioContextRef.current.resume();
    }
    if (!lines || !isLineComplete) return;
    if (lineIndex === lines.length - 1) return router.replace("/result");
    setLineIndex((value) => value + 1);
    setCharacterIndex(0);
  }, [isLineComplete, lineIndex, lines, router]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;
      event.preventDefault();
      advance();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [advance]);

  if (!lines) return <main className="briefing-screen" aria-label="사건 기록을 불러오는 중" />;

  return (
    <main className="briefing-screen" onClick={advance} role="button" tabIndex={0} aria-label="사건 아웃트로 진행">
      <div className="briefing-grain" aria-hidden />
      <section className="relative z-10 w-full max-w-4xl px-7 sm:px-12">
        <p className="mb-8 text-[0.65rem] font-bold tracking-[0.32em] text-[#9b1f27]">INVESTIGATION RECORD · 2010</p>
        <p className="min-h-32 text-2xl font-medium leading-[1.65] tracking-[-0.025em] text-[#e8e6df] sm:text-4xl sm:leading-[1.55]">
          {currentLine.slice(0, characterIndex)}
          {!isLineComplete ? <span className="briefing-cursor" aria-hidden /> : null}
        </p>
        <div className={`mt-14 flex items-center gap-3 text-[0.68rem] font-semibold tracking-[0.18em] text-white/35 transition-opacity ${isLineComplete ? "opacity-100" : "opacity-0"}`}>
          <span className="h-px w-10 bg-white/25" />
          {lineIndex === lines.length - 1 ? "VIEW INTERROGATION REPORT" : "CLICK OR SPACE TO CONTINUE"}
        </div>
      </section>
    </main>
  );
}
