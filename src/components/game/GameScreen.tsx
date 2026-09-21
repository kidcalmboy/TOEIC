"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChatHeader } from "@/components/game/ChatHeader";
import { ChatInput } from "@/components/game/ChatInput";
import { ChatWindow } from "@/components/game/ChatWindow";
import { EvidencePanel } from "@/components/game/EvidencePanel";
import { GameErrorNotice } from "@/components/game/GameErrorNotice";
import styles from "./game.module.css";
import { mockTypingDelay } from "@/lib/ai/mock-sibling";
import { requestJudgeVerdict } from "@/lib/ai/judge-client";
import { requestSiblingMessages } from "@/lib/ai/sibling-client";
import { readAuthSession } from "@/lib/auth/auth";
import { decideBattleOutcome } from "@/lib/game/outcome";
import { getMomSequence } from "@/lib/game/mom-sequence";
import { readGameSession, saveGameSession } from "@/lib/game/session";
import type { GameSession } from "@/types/game";
import type { Message } from "@/types/message";

export function GameScreen() {
  const router = useRouter();
  const [gameSession, setGameSession] = useState<GameSession | null>(null);
  const [gameError, setGameError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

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

  useEffect(() => {
    if (!gameSession) return;
    if (
      gameSession.phase !== "OPENING_TYPING" &&
      gameSession.phase !== "SIBLING_TYPING"
    ) {
      return;
    }

    const expectedPhase = gameSession.phase;
    const controller = new AbortController();
    const delay = mockTypingDelay(
      `${gameSession.id}:${gameSession.messages.length}`,
      expectedPhase === "OPENING_TYPING" ? "OPENING" : "REPLY",
    );

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const current = readGameSession();
      if (
        !current ||
        current.id !== gameSession.id ||
        current.phase !== expectedPhase
      ) {
        return;
      }

      let contents: string[];
      try {
        setGameError(null);
        contents = await requestSiblingMessages(
          { gameId: current.id, messages: current.messages },
          controller.signal,
        );
      } catch (error) {
        if (controller.signal.aborted || cancelled) return;
        console.error("Sibling request failed", error);
        setGameError("연결을 확인한 뒤 같은 단계부터 다시 시도할 수 있습니다.");
        return;
      }
      if (cancelled) return;

      const latest = readGameSession();
      if (!latest || latest.id !== current.id || latest.phase !== expectedPhase) {
        return;
      }
      const timestamp = Date.now();
      const siblingMessages: Message[] = contents.map((content, index) => ({
        id: `message_${crypto.randomUUID()}`,
        sender: "SIBLING",
        content,
        timestamp: timestamp + index,
      }));
      const updated: GameSession = {
        ...latest,
        messages: [...latest.messages, ...siblingMessages],
        phase: latest.turnCount > 0 ? "JUDGING" : "PLAYER_TURN",
        updatedAt: timestamp,
      };

      saveGameSession(updated);
      setGameSession(updated);
    }, delay);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [gameSession, retryToken]);

  useEffect(() => {
    if (!gameSession || gameSession.phase !== "MOM_SEQUENCE") return;

    const sequence = getMomSequence(gameSession.status);
    const cue = sequence[gameSession.momSequenceIndex];
    if (!cue) {
      const finishTimer = window.setTimeout(() => {
        const latest = readGameSession();
        if (
          !latest ||
          latest.id !== gameSession.id ||
          latest.phase !== "MOM_SEQUENCE"
        ) {
          return;
        }

        const finished: GameSession = {
          ...latest,
          phase: "FINISHED",
          updatedAt: Date.now(),
        };
        saveGameSession(finished);
        setGameSession(finished);
      }, 0);

      return () => window.clearTimeout(finishTimer);
    }

    const expectedIndex = gameSession.momSequenceIndex;
    const timer = window.setTimeout(() => {
      const latest = readGameSession();
      if (
        !latest ||
        latest.id !== gameSession.id ||
        latest.phase !== "MOM_SEQUENCE" ||
        latest.momSequenceIndex !== expectedIndex
      ) {
        return;
      }

      const timestamp = Date.now();
      const nextIndex = expectedIndex + 1;
      const updated: GameSession = {
        ...latest,
        messages: [
          ...latest.messages,
          {
            id: `message_${crypto.randomUUID()}`,
            sender: cue.sender,
            content: cue.content,
            timestamp,
          },
        ],
        momSequenceIndex: nextIndex,
        phase: nextIndex >= sequence.length ? "FINISHED" : "MOM_SEQUENCE",
        updatedAt: timestamp,
      };

      saveGameSession(updated);
      setGameSession(updated);
    }, cue.delay);

    return () => window.clearTimeout(timer);
  }, [gameSession]);

  useEffect(() => {
    if (!gameSession || gameSession.phase !== "JUDGING") return;

    let cancelled = false;
    const controller = new AbortController();
    const evaluate = async () => {
      const current = readGameSession();
      if (!current || current.id !== gameSession.id || current.phase !== "JUDGING") {
        return;
      }

      let verdict;
      try {
        setGameError(null);
        verdict = await requestJudgeVerdict(
          {
            gameId: current.id,
            turnCount: current.turnCount,
            messages: current.messages,
          },
          controller.signal,
        );
      } catch (error) {
        if (controller.signal.aborted || cancelled) return;
        console.error("Judge request failed", error);
        setGameError("심리 분석을 마치지 못했습니다. 대화는 보존되어 있습니다.");
        return;
      }
      if (cancelled) return;

      const latest = readGameSession();
      if (!latest || latest.id !== current.id || latest.phase !== "JUDGING") {
        return;
      }

      const timestamp = Date.now();
      const evaluation = {
        ...verdict,
        turn: latest.turnCount,
        evaluatedAt: timestamp,
      };
      const judgeHistory = [...latest.judgeHistory, evaluation];
      const outcome = decideBattleOutcome(judgeHistory);
      const updated: GameSession = {
        ...latest,
        judgeHistory,
        status: outcome,
        phase: outcome === "PLAYING" ? "PLAYER_TURN" : "MOM_SEQUENCE",
        updatedAt: timestamp,
      };

      saveGameSession(updated);
      setGameSession(updated);
    };

    void evaluate();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [gameSession, retryToken]);

  useEffect(() => {
    if (!gameSession || gameSession.phase !== "FINISHED") return;
    const timer = window.setTimeout(() => router.replace("/result"), 1100);
    return () => window.clearTimeout(timer);
  }, [gameSession, router]);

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

  function handleRetry() {
    setGameError(null);
    setRetryToken((value) => value + 1);
  }

  if (!gameSession) {
    return <main className={`${styles.stage} grid place-items-center px-5 text-sm font-bold text-[#6d5738]`}>심문 기록을 불러오는 중...</main>;
  }

  const nextMomCue =
    gameSession.phase === "MOM_SEQUENCE"
      ? getMomSequence(gameSession.status)[gameSession.momSequenceIndex]
      : undefined;
  const typingSender =
    nextMomCue?.sender === "MOM" || nextMomCue?.sender === "SIBLING"
      ? nextMomCue.sender
      : undefined;
  const confessionLevel = gameSession.judgeHistory.at(-1)?.confessionLevel ?? 8;
  const latestAnalysis = gameSession.judgeHistory.at(-1);

  return (
    <main className={`${styles.stage} flex items-center justify-center`}>
      <section className={`${styles.messenger} flex w-full max-w-4xl flex-col overflow-hidden`} aria-label="용의자 심문">
        <ChatHeader onBack={() => router.push("/intro")} />
        <ChatWindow
          messages={gameSession.messages}
          phase={gameSession.phase}
          typingSender={typingSender}
        />
        {gameError ? (
          <GameErrorNotice message={gameError} onRetry={handleRetry} />
        ) : null}
        <EvidencePanel
          confessionLevel={confessionLevel}
          rapportLevel={latestAnalysis?.rapportLevel ?? 12}
          anxietyLevel={latestAnalysis?.anxietyLevel ?? 18}
          resistanceLevel={latestAnalysis?.resistanceLevel ?? 78}
          isAnalyzing={gameSession.phase === "JUDGING"}
        />
        <ChatInput disabled={gameSession.phase !== "PLAYER_TURN"} onSend={handleSend} />
      </section>
    </main>
  );
}
