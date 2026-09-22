"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearAuthSession, readAuthSession } from "@/lib/auth/auth";
import { clearGameSession, startNewGameSession } from "@/lib/game/session";
import type { AuthSession } from "@/types/auth";
import { COURT_CASE } from "@/lib/game/case";

const rules = [
  { icon: "?", title: "자유 심문", detail: "정해진 선택지 없이 직접 질문하세요" },
  { icon: "◉", title: "행동 관찰", detail: "표정과 말투의 변화를 읽으세요" },
  { icon: "…", title: "심리 추론", detail: "질문만으로 숨은 진실을 찾으세요" },
];

export function IntroScreen() {
  const router = useRouter();
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const currentSession = readAuthSession();
      if (!currentSession) {
        router.replace("/login");
        return;
      }
      setAuthSession(currentSession);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [router]);

  if (!authSession) {
    return (
      <main className="intro-canvas grid min-h-dvh place-items-center px-5">
        <div className="flex items-center gap-3 text-sm font-bold text-[#526670]">
          <span className="typing-dot" />
          입장 정보를 확인하고 있어요
        </div>
      </main>
    );
  }

  function handleStart() {
    if (!authSession || isStarting) return;
    setIsStarting(true);
    startNewGameSession(authSession.user.id);
    router.push("/briefing");
  }

  function handleLogout() {
    clearGameSession();
    clearAuthSession();
    router.replace("/login");
  }

  return (
    <main className="intro-canvas min-h-dvh px-5 py-6 sm:py-10">
      <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-5xl items-center justify-center sm:min-h-[calc(100dvh-5rem)]">
        <section className="intro-panel relative w-full overflow-hidden">
          <div aria-hidden className="intro-glow" />

          <header className="relative flex items-center justify-between border-b border-white/10 px-6 py-5 sm:px-9">
            <div className="flex items-center gap-3">
              <span className="auth-case-mark flex size-10 items-center justify-center text-xs font-black text-white">01</span>
              <div>
                <p className="text-sm font-black tracking-[-0.02em] text-white/90">자백</p>
                <p className="text-[0.68rem] font-bold tracking-[0.14em] text-white/35">BEHAVIORAL INTERROGATION</p>
              </div>
            </div>

            <button className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-white/55 transition hover:bg-white/10" onClick={handleLogout} type="button">
              {authSession.user.nickname} · 나가기
            </button>
          </header>

          <div className="relative grid lg:grid-cols-[1fr_0.82fr]">
            <div className="intro-dossier px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
              <p className="text-xs font-black tracking-[0.2em] text-[#8f2228]">{COURT_CASE.episode}</p>
              <h1 className="mt-4 text-4xl font-black leading-[1.13] tracking-[-0.06em] text-[#ece8df] sm:text-5xl">
                {COURT_CASE.title}
                <br />진실을 말하게 하라.
              </h1>

              <p className="mt-6 max-w-lg text-[0.95rem] font-medium leading-7 text-white/48 sm:text-base">
                {COURT_CASE.summary}
              </p>
              <p className="mt-3 text-[0.95rem] font-extrabold text-[#b99a63] sm:text-base">
                사실을 연결하고, 부분 인정을 끌어내 마지막 모순을 압박하세요.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:max-w-2xl">
                {rules.map((rule) => (
                  <div className="intro-rule p-4" key={rule.title}>
                    <span className="flex size-7 items-center justify-center border border-[#8c7042] bg-[#a68a55]/10 text-xs font-black text-[#b99a63]">{rule.icon}</span>
                    <p className="mt-3 text-sm font-extrabold text-white/82">{rule.title}</p>
                    <p className="mt-1 text-xs font-medium leading-5 text-white/38">{rule.detail}</p>
                  </div>
                ))}
              </div>

              <button className="intro-start-button mt-8" disabled={isStarting} onClick={handleStart} type="button">
                <span>{isStarting ? "취조실 준비 중..." : "심문 시작"}</span>
                <span aria-hidden>→</span>
              </button>
            </div>

            <div className="intro-suspect relative hidden min-h-[570px] overflow-hidden p-10 lg:flex lg:items-end">
              <div className="intro-suspect-overlay" aria-hidden />
              <div className="relative w-full border-l-2 border-[#9b252b] bg-black/55 p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between text-[0.62rem] font-black tracking-[0.16em] text-white/36"><span>SUBJECT 01</span><span>REC ●</span></div>
                <p className="mt-4 text-xl font-bold leading-8 text-white/90">“제시카 로이드의 실종과<br />저는 아무 관련이 없습니다.”</p>
                <p className="mt-4 text-xs font-semibold tracking-[0.1em] text-[#b99a63]">관찰 · 질문 전 호흡이 길어진다</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
