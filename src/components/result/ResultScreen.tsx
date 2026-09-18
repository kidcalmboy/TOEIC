"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ResultCard } from "@/components/result/ResultCard";
import { readAuthSession } from "@/lib/auth/auth";
import { createGameResult } from "@/lib/game/result";
import { readGameSession, startNewGameSession } from "@/lib/game/session";
import type { AuthSession } from "@/types/auth";
import type { GameResult } from "@/types/result";

export function ResultScreen() {
  const router = useRouter();
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const auth = readAuthSession();
      if (!auth) {
        router.replace("/login");
        return;
      }

      const game = readGameSession();
      if (!game || game.playerId !== auth.user.id) {
        router.replace("/intro");
        return;
      }
      if (game.phase !== "FINISHED") {
        router.replace("/game");
        return;
      }

      const calculated = createGameResult(game);
      if (!calculated) {
        router.replace("/intro");
        return;
      }

      setAuthSession(auth);
      setResult(calculated);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [router]);

  function handlePlayAgain() {
    if (!authSession || isStarting) return;
    setIsStarting(true);
    startNewGameSession(authSession.user.id);
    router.push("/game");
  }

  if (!result) {
    return (
      <main className="result-canvas grid min-h-dvh place-items-center px-5">
        <div className="flex items-center gap-3 text-sm font-bold text-[#526670]">
          <span className="typing-dot" />
          판정 결과를 정리하고 있어요
        </div>
      </main>
    );
  }

  return (
    <main className="result-canvas min-h-dvh px-4 py-5 sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-5xl items-center justify-center sm:min-h-[calc(100dvh-5rem)]">
        <ResultCard
          result={result}
          isStarting={isStarting}
          onBackToIntro={() => router.push("/intro")}
          onPlayAgain={handlePlayAgain}
        />
      </div>
    </main>
  );
}
