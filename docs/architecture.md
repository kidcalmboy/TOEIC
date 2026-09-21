# 이의 있습니다! MVP 기술 설계

## 1. 최종 기술 구조

단일 Next.js 애플리케이션 안에서 화면과 서버 API를 함께 운영한다. 브라우저는 화면 상태와 임시 세션만 관리하고, 비밀 키가 필요한 인증·LLM 호출·판정은 서버 경계 뒤에서 처리한다.

- Framework: Next.js 16 App Router, React 19, TypeScript strict mode
- Styling: Tailwind CSS 4와 소량의 전역 디자인 토큰
- Authentication: 교체 가능한 Auth adapter. 초기 구현은 Guest session, 이후 Supabase Auth 연결
- Persistence: MVP의 게임 진행은 `sessionStorage`, 계정/전적 확장은 Supabase PostgreSQL
- AI: UI와 분리된 `SiblingProvider`, `JudgeProvider` adapter
- Validation: AI JSON 응답을 서버에서 schema validation한 뒤 정규화
- Testing: 순수 상태 전이와 점수 집계 단위 테스트, 핵심 한 사이클 E2E 테스트

서버 API는 클라이언트가 보낸 세션을 그대로 신뢰하지 않는다. 메시지 길이, sender, 턴 순서와 게임 상태를 검증하고 LLM 비밀 키 및 Judge 원문은 브라우저에 노출하지 않는다.

## 2. 페이지 구조

| 경로 | 역할 | 접근 조건 |
| --- | --- | --- |
| `/` | 세션 확인 후 `/login` 또는 `/intro`로 연결 | 공개 |
| `/login` | 이메일 로그인, 회원가입 진입, Guest Login | 공개 |
| `/intro` | 짧은 상황 설명과 게임 시작 | 인증 또는 Guest |
| `/game` | 증언 심문, 증거 제시, AI 응답, 숨은 판정 | 활성 게임 세션 |
| `/result` | 결과, 점수, 결정타, 다시 싸우기 | 종료된 게임 세션 |
| `/api/sibling` | 최초 증언과 증인 답변 생성 | 서버 API |
| `/api/judge` | 매 턴 중립 판정과 최종 결과 생성 | 서버 API |

페이지 접근 규칙은 인증과 게임 세션이 구현되는 단계에서 route guard로 고정한다. 주소 직접 입력 시 유효한 이전 상태가 없으면 가장 가까운 안전한 화면으로 이동한다.

## 3. 컴포넌트 구조

```text
src/
  app/
    login/page.tsx
    intro/page.tsx
    game/page.tsx
    result/page.tsx
    api/sibling/route.ts
    api/judge/route.ts
  components/
    auth/LoginForm.tsx
    game/ChatHeader.tsx
    game/ChatWindow.tsx
    game/MessageBubble.tsx
    game/ChatInput.tsx
    game/TypingIndicator.tsx
    game/MomEntrance.tsx
    result/ResultCard.tsx
    result/ScoreItem.tsx
  lib/
    ai/sibling.ts
    ai/judge.ts
    ai/prompts.ts
    ai/schemas.ts
    auth/auth.ts
    game/machine.ts
    game/mom-sequence.ts
    game/outcome.ts
    game/result.ts
    game/session.ts
  types/
    game.ts
    message.ts
```

페이지는 조합과 라우팅만 맡는다. 메시지 렌더링, 입력, 결과 표현은 컴포넌트로 분리하고 게임 규칙과 상태 전이는 `lib/game`의 순수 함수에 둔다.

## 4. 데이터 흐름

```text
로그인/Guest 생성
  → Intro
  → 새 GameSession 생성 및 sessionStorage 저장
  → Game 화면이 첫 시비 요청
  → 사용자 입력을 즉시 로컬 메시지에 반영
  → Sibling API 응답을 메시지에 반영
  → Judge API 평가를 내부 상태에 반영
  → CONTINUE면 입력 재활성화
  → 승패면 MOM_ENTERING 시퀀스
  → 최종 결과를 저장하고 Result로 이동
```

브라우저 저장 데이터에는 UI 복구에 필요한 메시지, status, turn count, 구조화된 턴별 판정 결과만 둔다. 모델 키, 내부 prompt, Judge의 비공개 추론 정보는 저장하지 않는다.

## 5. AI 호출 흐름

한 턴은 두 개의 독립된 서버 호출로 구성한다.

1. 클라이언트가 직전까지의 검증된 대화를 `/api/sibling`에 전송한다.
2. Sibling adapter가 캐릭터 prompt와 대화 문맥으로 1~2개 말풍선을 생성한다.
3. 서버가 길이·개수·안전 범위를 검증한 응답만 클라이언트에 반환한다.
4. 클라이언트가 양쪽의 새 메시지를 `/api/judge`에 전송한다.
5. Judge adapter는 별도 system prompt로 전체 대화와 최근 3~5턴을 평가한다.
6. `CONTINUE`면 다음 입력을 받고, 승패면 최종 점수·결정타·짧은 이유를 확정한다.

Sibling과 Judge는 같은 모델을 쓸 수 있지만 provider 호출, prompt, schema를 공유하지 않는다. 개발 환경에서는 동일 interface의 deterministic Mock provider로 전체 플로우를 먼저 완성한다.

## 6. 게임 상태 머신

```text
IDLE
  → OPENING_TYPING
  → PLAYER_TURN
  → SIBLING_TYPING
  → JUDGING
      ├─ CONTINUE → PLAYER_TURN
      ├─ PLAYER_WIN → MOM_ENTERING
      └─ SIBLING_WIN → MOM_ENTERING
  → MOM_SEQUENCE
  → FINISHED
  → IDLE (다시 싸우기)
```

`SIBLING_TYPING`, `JUDGING`, `MOM_SEQUENCE`에서는 중복 전송을 막는다. 네트워크 실패는 별도의 `ERROR` 상태를 영구 상태로 만들지 않고, 실패한 단계와 payload를 보존한 채 `RETRY` 이벤트로 같은 단계만 재실행한다.

Judge는 단순 점수 열세가 아니라 명시적 인정, 말문 막힘, 핵심 증거에 대한 반박 불가를 실제 패배로 판정한다. 승패 판정이 나오면 연속 신호나 최소 턴 수를 추가로 요구하지 않고 즉시 종료한다.

## 7. 개발 단계

1. **PHASE 1 — 기반**: 공식 Next.js 골격, TypeScript/Tailwind/ESLint, 메타데이터, 설계 문서
2. **PHASE 2 — 인증 (완료)**: 로그인 UI, 회원가입 진입, Guest nickname/session, auth adapter
3. **PHASE 3 — Intro (완료)**: 상황 설명, 접근 보호, 게임 세션 생성
4. **PHASE 4 — 메신저 UI (완료)**: 모바일 우선 채팅 레이아웃, 입력, 말풍선, 시간 표시
5. **PHASE 5 — Mock AI (완료)**: 첫 시비, 문맥형 로컬 응답, 무제한 대화와 세션 복구
6. **PHASE 6 — Sibling AI (완료)**: server route, provider adapter, schema와 안전 fallback
7. **PHASE 7 — Judge AI (완료)**: 독립 prompt/schema/provider, 실제 대화 기반 숨은 턴 평가와 fallback
8. **PHASE 8 — 승패 (완료)**: 명시적 인정·말문 막힘·반박 불가 판정을 즉시 반영하는 종료 조건
9. **PHASE 9 — 엄마 이벤트 (완료)**: 입장 시스템 메시지, 승패별 훈계·사과 시퀀스, 새로고침 복구
10. **PHASE 10 — 결과 (완료)**: 전체 판정 기반 점수, 등급, 결정타, 이유, 다시 싸우기
11. **PHASE 11 — 완성도 (완료)**: 모바일·데스크톱 반응형, 접근성, reduced-motion과 절제된 애니메이션
12. **PHASE 12 — 예외 처리 (완료)**: 단계 보존 retry, 요청 취소·중복 반영 방지, 비정상 세션 복구
13. **PHASE 13 — 전체 검증 (완료)**: lint/build/unit/API/E2E와 모바일·데스크톱 플레이 테스트

각 단계는 이전 단계의 실행 가능 상태를 유지하고, 실제 외부 AI 연결 전에도 Mock provider로 한 사이클을 검증할 수 있게 만든다.
