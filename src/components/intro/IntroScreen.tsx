"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearAuthSession, readAuthSession } from "@/lib/auth/auth";
import { clearGameSession, startNewGameSession } from "@/lib/game/session";
import type { AuthSession } from "@/types/auth";
import { COURT_CASE } from "@/lib/game/case";

const rules = [
  { icon: "?", title: "자유 심문", detail: "정해진 선택지 없이 직접 질문하세요" },
  { icon: "▣", title: "수사 정보", detail: "정보는 자동 제출되지 않습니다" },
  { icon: "%", title: "자백 게이지", detail: "용의자의 심리 변화를 읽으세요" },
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
    router.push("/game");
  }

  function handleLogout() {
    clearGameSession();
    clearAuthSession();
    router.replace("/login");
  }

  return (
    <main className="intro-canvas min-h-dvh px-5 py-6 sm:py-10">
      <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-5xl items-center justify-center sm:min-h-[calc(100dvh-5rem)]">
        <section className="relative w-full overflow-hidden rounded-[2rem] border border-white/75 bg-white/90 shadow-[0_30px_90px_rgba(37,55,67,0.14)] backdrop-blur">
          <div aria-hidden className="intro-glow" />

          <header className="relative flex items-center justify-between border-b border-[#e5ebee] px-6 py-5 sm:px-9">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-[#8f2228] font-black text-white">白</span>
              <div>
                <p className="text-sm font-black tracking-[-0.02em] text-[#26343c]">자백</p>
                <p className="text-[0.68rem] font-bold tracking-[0.14em] text-[#81919a]">INTERROGATION GAME</p>
              </div>
            </div>

            <button className="rounded-full bg-[#edf2f4] px-3 py-2 text-xs font-bold text-[#5b6d76] transition hover:bg-[#e2e9ec]" onClick={handleLogout} type="button">
              {authSession.user.nickname} · 나가기
            </button>
          </header>

          <div className="relative grid lg:grid-cols-[1fr_0.82fr]">
            <div className="px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
              <p className="text-xs font-black tracking-[0.2em] text-[#8f2228]">{COURT_CASE.episode}</p>
              <h1 className="mt-4 text-4xl font-black leading-[1.13] tracking-[-0.06em] text-[#202a30] sm:text-5xl">
                {COURT_CASE.title}
                <br />진실을 말하게 하라.
              </h1>

              <p className="mt-6 max-w-lg text-[0.95rem] font-medium leading-7 text-[#5f717b] sm:text-base">
                {COURT_CASE.summary}
              </p>
              <p className="mt-3 text-[0.95rem] font-extrabold text-[#354852] sm:text-base">
                수사 정보를 조합해 진술을 흔들고 자백을 받아내세요.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:max-w-2xl">
                {rules.map((rule) => (
                  <div className="rounded-2xl border border-[#e3e9ec] bg-[#f8fafb] p-4" key={rule.title}>
                    <span className="flex size-7 items-center justify-center rounded-lg bg-[#e7eef1] text-xs font-black text-[#465b66]">{rule.icon}</span>
                    <p className="mt-3 text-sm font-extrabold text-[#2c3a42]">{rule.title}</p>
                    <p className="mt-1 text-xs font-medium leading-5 text-[#7a8991]">{rule.detail}</p>
                  </div>
                ))}
              </div>

              <button className="intro-start-button mt-8" disabled={isStarting} onClick={handleStart} type="button">
                <span>{isStarting ? "취조실 준비 중..." : "심문 시작"}</span>
                <span aria-hidden>→</span>
              </button>
            </div>

            <div className="relative hidden min-h-[570px] items-center justify-center overflow-hidden bg-[#31221d] p-10 lg:flex">
              <div aria-hidden className="intro-phone-orb" />
              <div className="relative w-full max-w-[340px] rounded-xl border-4 border-[#b99c58] bg-[#e8dcc1] p-5 shadow-[0_28px_60px_rgba(0,0,0,0.35)]">
                <p className="mb-5 text-center text-xs font-black tracking-[0.18em] text-[#6c512c]">SUSPECT STATEMENT</p>
                <div className="space-y-3">
                  <div className="rounded-lg border border-[#d3c39f] bg-[#fffaf0] px-4 py-3 text-sm font-semibold leading-5 text-[#3b3022] shadow-sm">저는 밤 8시 전에 미디어실을 떠났습니다.</div>
                  <div className="rounded-lg border border-[#d3c39f] bg-[#fffaf0] px-4 py-3 text-sm font-semibold leading-5 text-[#3b3022] shadow-sm">그 뒤로는 절대 다시 들어가지 않았어요.</div>
                  <div className="rounded-lg bg-[#8f2228] px-4 py-3 text-sm font-black leading-6 text-white shadow-lg">8시 42분 출입 기록은 어떻게 설명하시죠?</div>
                  <div className="rounded-lg border-2 border-[#ad8439] bg-white px-4 py-3 text-sm font-bold leading-5 text-[#392d1d]">자백 가능성 <span className="float-right text-[#8f2228]">64%</span></div>
                </div>
                <div className="mt-7 text-center text-xs font-black text-[#755a30]">진실은 기록 속에 있다.</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
