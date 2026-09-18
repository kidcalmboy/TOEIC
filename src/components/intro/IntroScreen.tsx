"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearAuthSession, readAuthSession } from "@/lib/auth/auth";
import { clearGameSession, startNewGameSession } from "@/lib/game/session";
import type { AuthSession } from "@/types/auth";

const rules = [
  { icon: "✦", title: "자유롭게 받아치기", detail: "정해진 선택지는 없어요" },
  { icon: "∞", title: "턴 제한 없음", detail: "한쪽이 말릴 때까지 계속" },
  { icon: "!", title: "엄마의 최종 판정", detail: "승패가 정해지면 게임 종료" },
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
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#ffda5c] font-black text-[#252a2d]">동</span>
              <div>
                <p className="text-sm font-black tracking-[-0.02em] text-[#26343c]">동생참교육</p>
                <p className="text-[0.68rem] font-bold tracking-[0.14em] text-[#81919a]">SIBLING BATTLE</p>
              </div>
            </div>

            <button className="rounded-full bg-[#edf2f4] px-3 py-2 text-xs font-bold text-[#5b6d76] transition hover:bg-[#e2e9ec]" onClick={handleLogout} type="button">
              {authSession.user.nickname} · 나가기
            </button>
          </header>

          <div className="relative grid lg:grid-cols-[1fr_0.82fr]">
            <div className="px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
              <p className="text-xs font-black tracking-[0.2em] text-[#768b96]">EPISODE 01</p>
              <h1 className="mt-4 text-4xl font-black leading-[1.13] tracking-[-0.06em] text-[#202a30] sm:text-5xl">
                평화로운 어느 날,
                <br />동생이 또 시작했다.
              </h1>

              <p className="mt-6 max-w-lg text-[0.95rem] font-medium leading-7 text-[#5f717b] sm:text-base">
                이번에도 참고 넘어갈 것인가,
                <br />아니면 끝까지 받아칠 것인가?
              </p>
              <p className="mt-3 text-[0.95rem] font-extrabold text-[#354852] sm:text-base">
                말싸움에서 밀리는 순간 엄마가 나타난다.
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
                <span>{isStarting ? "채팅방 여는 중..." : "게임 시작"}</span>
                <span aria-hidden>→</span>
              </button>
            </div>

            <div className="relative hidden min-h-[570px] items-center justify-center overflow-hidden bg-[#b6c8d3] p-10 lg:flex">
              <div aria-hidden className="intro-phone-orb" />
              <div className="relative w-full max-w-[320px] rounded-[2rem] border-[7px] border-[#27343b] bg-[#afc1cc] p-4 shadow-[0_28px_60px_rgba(34,48,56,0.25)]">
                <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[#27343b]" />
                <p className="mb-5 text-center text-xs font-black text-[#344750]">동생 · 온라인</p>
                <div className="space-y-3">
                  <div className="mr-10 rounded-2xl rounded-tl-md bg-white px-4 py-3 text-sm font-semibold leading-5 text-[#29363d] shadow-sm">형 오늘 왜 이렇게 일찍 일어남?</div>
                  <div className="mr-20 rounded-2xl rounded-tl-md bg-white px-4 py-3 text-sm font-semibold leading-5 text-[#29363d] shadow-sm">해 서쪽에서 뜸? ㅋㅋ</div>
                  <div className="ml-12 rounded-2xl rounded-tr-md bg-[#ffda5c] px-4 py-3 text-sm font-semibold leading-5 text-[#252a2d] shadow-sm">네가 일어난 시간 보고 다시 잔 거야</div>
                  <div className="mr-16 rounded-2xl rounded-tl-md bg-white px-4 py-3 text-sm font-semibold leading-5 text-[#29363d] shadow-sm">뭔 소리야 ㅋㅋ 긁힘?</div>
                </div>
                <div className="mt-8 flex items-center rounded-xl bg-white/85 px-3 py-2.5 text-[0.68rem] font-medium text-[#89969c]">동생에게 받아치기...</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
