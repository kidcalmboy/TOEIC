"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { readAuthSession } from "@/lib/auth/auth";
import { readGameSession } from "@/lib/game/session";
import type { GameSession } from "@/types/game";

export function GameHandoff() {
  const router = useRouter();
  const [gameSession, setGameSession] = useState<GameSession | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const authSession = readAuthSession();
      if (!authSession) {
        router.replace("/login");
        return;
      }

      const currentGame = readGameSession();
      if (!currentGame || currentGame.playerId !== authSession.user.id) {
        router.replace("/intro");
        return;
      }

      setGameSession(currentGame);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [router]);

  if (!gameSession) {
    return <main className="intro-canvas grid min-h-dvh place-items-center px-5 text-sm font-bold text-[#526670]">게임 세션 확인 중...</main>;
  }

  return (
    <main className="intro-canvas grid min-h-dvh place-items-center px-5 py-10">
      <section className="w-full max-w-md rounded-[2rem] border border-white/75 bg-white/90 p-8 text-center shadow-[0_30px_90px_rgba(37,55,67,0.14)] backdrop-blur sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#ffda5c] text-2xl font-black">💬</span>
        <p className="mt-6 text-xs font-black tracking-[0.18em] text-[#71838d]">GAME SESSION READY</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.045em] text-[#202a30]">채팅방 생성 완료</h1>
        <p className="mt-4 text-sm font-medium leading-6 text-[#6a7a83]">새 게임 세션이 안전하게 저장되었습니다.<br />다음 PHASE에서 동생의 첫 시비가 시작됩니다.</p>
        <div className="mt-8 rounded-2xl bg-[#eef3f5] px-4 py-3 text-sm font-bold text-[#5b6d77]">PHASE 4 · 메신저 UI 준비 중</div>
        <button className="mt-5 text-sm font-bold text-[#70818a] underline decoration-[#b6c3c9] underline-offset-4" onClick={() => router.replace("/intro")} type="button">소개 화면으로 돌아가기</button>
      </section>
    </main>
  );
}
