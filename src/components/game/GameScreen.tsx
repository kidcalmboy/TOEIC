"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChatHeader } from "@/components/game/ChatHeader";
import { ChatInput } from "@/components/game/ChatInput";
import { ChatWindow } from "@/components/game/ChatWindow";
import styles from "./game.module.css";
import { readAuthSession } from "@/lib/auth/auth";
import { readGameSession, saveGameSession } from "@/lib/game/session";
import type { GameSession } from "@/types/game";
import type { Message } from "@/types/message";

export function GameScreen() {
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

  function handleSend(content: string) {
    if (!gameSession || gameSession.phase !== "PLAYER_TURN") return;

    const message: Message = {
      id: `message_${crypto.randomUUID()}`,
      sender: "PLAYER",
      content,
      timestamp: Date.now(),
    };
    const updated: GameSession = {
      ...gameSession,
      messages: [...gameSession.messages, message],
      phase: "SIBLING_TYPING",
      turnCount: gameSession.turnCount + 1,
      updatedAt: Date.now(),
    };

    saveGameSession(updated);
    setGameSession(updated);
  }

  if (!gameSession) {
    return <main className={`${styles.stage} grid place-items-center px-5 text-sm font-bold text-[#526670]`}>채팅방을 불러오는 중...</main>;
  }

  return (
    <main className={`${styles.stage} flex items-center justify-center`}>
      <section className={`${styles.messenger} flex w-full max-w-3xl flex-col overflow-hidden`} aria-label="동생과의 말싸움 채팅방">
        <ChatHeader onBack={() => router.push("/intro")} />
        <ChatWindow messages={gameSession.messages} phase={gameSession.phase} />
        <ChatInput disabled={gameSession.phase !== "PLAYER_TURN"} onSend={handleSend} />
      </section>
    </main>
  );
}
