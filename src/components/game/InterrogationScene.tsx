"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./game.module.css";
import { COURT_CASE } from "@/lib/game/case";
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

function statesKnownFact(content: string) {
  return /타이어|패스파인더|닛산|트위드|제시카|신발|부츠|이동 경로|트렌턴/.test(content);
}

export function InterrogationScene({ messages, phase, analysis, onBack }: InterrogationSceneProps) {
  const latestMessage = messages.at(-1);
  const isSuspectThinking = phase === "OPENING_TYPING" || phase === "SIBLING_TYPING";
  const content = latestMessage?.content ?? "";
  const latestPlayerMessage = [...messages].reverse().find((message) => message.sender === "PLAYER");
  const factPressure = statesKnownFact(latestPlayerMessage?.content ?? "");

  const speaker = useMemo(() => {
    if (!latestMessage) return "러셀 윌리엄스";
    if (latestMessage.sender === "PLAYER") return "수사관 · 나";
    if (latestMessage.sender === "MOM") return "수사반장";
    if (latestMessage.sender === "SYSTEM") return "상황";
    return "용의자 · 러셀 윌리엄스";
  }, [latestMessage]);

  return (
    <section className={`${styles.interrogationScene} ${isSuspectThinking ? styles.suspectThinking : ""}`} aria-label="취조실">
      <div className={styles.sceneVignette} aria-hidden />
      <header className={styles.sceneHud}>
        <button className={styles.sceneBack} onClick={onBack} type="button" aria-label="사건 파일로 돌아가기">←</button>
        <div>
          <p>CASE 01 · INTERROGATION</p>
          <h1>용의자 러셀 윌리엄스</h1>
        </div>
        <span className={styles.recording}><i /> REC</span>
      </header>

      <div className={styles.behaviorCaption} aria-live="polite">
        <span>관찰</span>
        {phase === "JUDGING"
          ? "그의 표정을 살피는 중이다..."
          : isSuspectThinking && factPressure
            ? "동공이 흔들린다. 대답하기 전 숨을 고른다."
            : behavior(analysis)}
      </div>

      <aside className={styles.caseMemo} aria-label="사건 메모">
        <div className={styles.memoHeading}><span>CASE MEMO</span><small>수사 자료</small></div>
        <p className={styles.memoDisclaimer}>{COURT_CASE.disclaimer}</p>
        <div className={styles.memoScroll}>
          {COURT_CASE.publicDossier.map((section) => (
            <section className={styles.memoSection} key={section.id}>
              <h2>{section.title}</h2>
              <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
          ))}
        </div>
      </aside>

      <div className={styles.dialogueWrap}>
        {isSuspectThinking ? (
          <div className={styles.thinkingCaption}>{factPressure ? "러셀이 시선을 피하며 답을 고른다" : "러셀이 대답을 고르고 있다"}<span>...</span></div>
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
