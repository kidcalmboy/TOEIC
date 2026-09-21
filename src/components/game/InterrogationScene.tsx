"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./game.module.css";
import type { GamePhase } from "@/types/game";
import type { JudgeEvaluation } from "@/types/judge";
import type { Message } from "@/types/message";

type InterrogationSceneProps = {
  messages: Message[];
  phase: GamePhase;
  analysis?: JudgeEvaluation;
  onBack: () => void;
};

function behavior(analysis?: JudgeEvaluation) {
  if (!analysis) return "경계하며 당신을 바라본다.";
  if (analysis.resistanceLevel >= 82) return "입을 굳게 다문다.";
  if (analysis.anxietyLevel >= 72 && analysis.rapportLevel >= 32) return "시선을 피하며 당황해한다.";
  if (analysis.anxietyLevel >= 56) return "대답하기 전에 잠시 망설인다.";
  if (analysis.rapportLevel >= 58 && analysis.resistanceLevel < 55) return "조금씩 경계를 푼다.";
  if (analysis.resistanceLevel >= 66) return "경계하며 몸을 굳힌다.";
  return "침착한 척 표정을 감춘다.";
}

export function InterrogationScene({ messages, phase, analysis, onBack }: InterrogationSceneProps) {
  const latestMessage = messages.at(-1);
  const isSuspectThinking = phase === "OPENING_TYPING" || phase === "SIBLING_TYPING";
  const content = latestMessage?.content ?? "";

  const speaker = useMemo(() => {
    if (!latestMessage) return "제임스 밀러";
    if (latestMessage.sender === "PLAYER") return "수사관 · 나";
    if (latestMessage.sender === "MOM") return "수사반장";
    if (latestMessage.sender === "SYSTEM") return "상황";
    return "용의자 · 제임스 밀러";
  }, [latestMessage]);

  return (
    <section className={`${styles.interrogationScene} ${isSuspectThinking ? styles.suspectThinking : ""}`} aria-label="취조실">
      <div className={styles.sceneVignette} aria-hidden />
      <header className={styles.sceneHud}>
        <button className={styles.sceneBack} onClick={onBack} type="button" aria-label="사건 파일로 돌아가기">←</button>
        <div>
          <p>CASE 01 · INTERROGATION</p>
          <h1>용의자 제임스 밀러</h1>
        </div>
        <span className={styles.recording}><i /> REC</span>
      </header>

      <div className={styles.behaviorCaption} aria-live="polite">
        <span>관찰</span>
        {phase === "JUDGING" ? "그의 표정을 살피는 중이다..." : behavior(analysis)}
      </div>

      <aside className={styles.caseMemo} aria-label="사건 메모">
        <p>CASE MEMO</p>
        <dl>
          <div><dt>피해자</dt><dd>마이클 해리스, 34세</dd></div>
          <div><dt>발견 장소</dt><dd>노스브리지 레코드사 지하 기록보관소</dd></div>
          <div><dt>사망 추정</dt><dd>11월 17일 21:20–21:50</dd></div>
          <div><dt>제임스의 주장</dt><dd>21:00 퇴근 후 돌아오지 않았다</dd></div>
        </dl>
      </aside>

      <div className={styles.dialogueWrap}>
        {isSuspectThinking ? (
          <div className={styles.thinkingCaption}>제임스가 대답을 고르고 있다<span>...</span></div>
        ) : null}
        <div className={styles.gameDialogue} aria-live="polite">
          <div className={styles.speakerLabel}>{speaker}</div>
          <DialogueText key={latestMessage?.id ?? "empty"} content={content} />
        </div>
      </div>
    </section>
  );
}

function DialogueText({ content }: { content: string }) {
  const [visibleCharacters, setVisibleCharacters] = useState(0);

  useEffect(() => {
    if (!content || visibleCharacters >= content.length) return;
    const timer = window.setTimeout(
      () => setVisibleCharacters((value) => value + 1),
      /[,.?!…]/.test(content[visibleCharacters] ?? "") ? 90 : 26,
    );
    return () => window.clearTimeout(timer);
  }, [content, visibleCharacters]);

  return (
    <p>
      {content.slice(0, visibleCharacters)}
      {content && visibleCharacters < content.length ? <span className={styles.dialogueCursor} aria-hidden /> : null}
      {!content ? "그는 말없이 당신의 질문을 기다린다." : null}
    </p>
  );
}
