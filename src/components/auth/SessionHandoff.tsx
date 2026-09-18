"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearAuthSession, readAuthSession } from "@/lib/auth/auth";
import type { AuthSession } from "@/types/auth";

export function SessionHandoff() {
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const currentSession = readAuthSession();
      if (!currentSession) {
        router.replace("/login");
        return;
      }
      setSession(currentSession);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [router]);

  if (!session) {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#dce8ee] px-5">
        <p className="text-sm font-bold text-[#526670]">세션 확인 중...</p>
      </main>
    );
  }

  const isGuest = session.user.kind === "GUEST";

  return (
    <main className="auth-canvas grid min-h-dvh place-items-center px-5 py-10">
      <section className="w-full max-w-md rounded-[2rem] border border-white/75 bg-white/90 p-8 text-center shadow-[0_30px_90px_rgba(37,55,67,0.14)] backdrop-blur sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#ffda5c] text-2xl font-black">✓</span>
        <p className="mt-6 text-xs font-black tracking-[0.18em] text-[#71838d]">LOGIN COMPLETE</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.045em] text-[#202a30]">
          {session.user.nickname}님,
          <br />입장 준비 완료!
        </h1>
        <p className="mt-4 text-sm font-medium leading-6 text-[#6a7a83]">
          {isGuest ? "Guest 세션과 임시 닉네임이 생성되었습니다." : "현재 브라우저의 MVP 계정 세션으로 로그인했습니다."}
          <br />다음 PHASE에서 게임 소개 화면이 연결됩니다.
        </p>

        <div className="mt-8 rounded-2xl bg-[#eef3f5] px-4 py-3 text-sm font-bold text-[#5b6d77]">PHASE 3 · Intro 화면 준비 중</div>

        <button
          className="mt-4 text-sm font-bold text-[#70818a] underline decoration-[#b6c3c9] underline-offset-4"
          onClick={() => {
            clearAuthSession();
            router.replace("/login");
          }}
          type="button"
        >
          로그아웃
        </button>
      </section>
    </main>
  );
}
