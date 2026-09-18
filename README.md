# 동생참교육 (sibling-battle)

킹받는 AI 동생과 자유롭게 받아치는 모바일 우선 웹 말싸움 게임입니다.

## 현재 상태

PHASE 13까지 MVP 구현과 검증이 완료되었습니다.

- Next.js 16 App Router + TypeScript
- Tailwind CSS 4
- ESLint 및 strict TypeScript 설정
- 한국어 메타데이터와 모바일 viewport
- 모바일 우선 로그인·회원가입 UI
- Guest 임시 닉네임과 브라우저 세션
- 로그인 세션 확인과 로그아웃
- 실제 게임 소개 화면과 세션 가드
- 새 GameSession 생성 및 브라우저 세션 저장
- 모바일 우선 메신저 게임 화면
- 채팅 헤더, 말풍선, 입력창, 타이핑 표시 컴포넌트
- Enter 전송 및 Shift + Enter 줄바꿈 입력 UX
- 게임마다 달라지는 첫 시비와 자연스러운 타이핑 딜레이
- 최근 메시지 주제·역공·반복·욕설을 반영하는 Local Mock AI
- 무제한 메시지 송수신과 새로고침 세션 복구
- `/api/sibling` 서버 Route Handler와 요청 검증
- Gemini API provider 및 structured JSON schema
- 서버 AI provider의 안전한 Mock fallback
- `/api/judge` 독립 Judge Route Handler와 별도 prompt/schema/provider
- 매 턴 공격·방어·역공·재치·일관성·관련성 및 반복·모순 감점 평가
- UI에는 노출하지 않는 턴별 판정 기록과 기존 세션 자동 마이그레이션
- 실제 AI 장애 시 대화 내용 기반 deterministic Judge fallback
- 최소 5턴과 최근 3회 승리 신호를 요구하는 보수적인 종료 조건
- 최근 흐름과 최근 5턴 누적 점수를 함께 보는 승패 엔진
- 단발성 판정, 반대 판정, 즉각적인 흐름 회복 시 게임 계속
- 엄마 입장 시스템 메시지와 자연스러운 순차 대화 연출
- 승패별 훈계·사과 시나리오와 엄마 전용 말풍선·입력 표시
- 시퀀스 진행 단계 저장 및 새로고침 복구
- `/result` 승패 화면, 5개 세부 점수, 종합 등급, 결정타와 판정 이유
- 전체 Judge 기록 기반 결과 집계와 다시 싸우기
- 모바일·데스크톱 반응형, 키보드 접근성, reduced-motion 대응
- 네트워크 오류 재시도 UI와 실패 단계 보존
- 오래된 응답의 중복 반영 방지와 비정상 세션 자동 정규화
- 6개 게임 규칙 회귀 테스트와 API·라우트·브라우저 E2E 검증
- 기술 설계 문서

현재 계정 로그인은 서버 인증이 아닌 MVP 브라우저 세션 어댑터입니다. 비밀번호는 저장하지 않으며, 실제 계정과 영구 전적 저장은 Supabase 연결 단계에서 교체합니다. `GEMINI_API_KEY`가 설정되면 실제 Sibling/Judge AI를 사용하고, 키가 없거나 provider 호출이 실패하면 서버가 동일한 API 계약의 Mock provider로 자동 전환됩니다. 브라우저와 서버 연결 자체가 실패하면 현재 게임 단계를 보존한 재시도 UI를 표시합니다.

## AI 환경 설정

`.env.example`을 참고해 루트에 `.env.local`을 만듭니다.

```bash
GEMINI_API_KEY=your_gemini_api_key
GEMINI_SIBLING_MODEL=gemini-3.5-flash-lite
GEMINI_JUDGE_MODEL=gemini-3.5-flash-lite
```

환경변수를 설정하지 않아도 Local Mock AI로 전체 대화 흐름을 실행할 수 있습니다. API 키는 서버 Route Handler에서만 읽으며 브라우저 번들로 전달하지 않습니다.

## 현재 경로

- `/`: 로그인 화면으로 이동
- `/login`: 이메일 로그인과 Guest Login
- `/signup`: MVP 계정 세션 생성
- `/intro`: 상황 설명, 핵심 규칙, 새 게임 시작
- `/game`: 모바일 메신저 형태의 말싸움 화면
- `/result`: 점수, 등급, 결정타와 다시 싸우기
- `/api/sibling`: 실제 AI 또는 Mock provider를 통한 동생 응답 생성
- `/api/judge`: 실제 AI 또는 Mock provider를 통한 숨은 턴 판정

## 로컬 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000`을 엽니다.

## 검증

```bash
npm test
npm run lint
npm run build
```

최종 검증 내역은 [`docs/test-report.md`](docs/test-report.md)에 정리되어 있습니다.

## 설계

전체 구조와 구현 순서는 [`docs/architecture.md`](docs/architecture.md)에 정리되어 있습니다.
