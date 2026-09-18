# 동생참교육 (sibling-battle)

킹받는 AI 동생과 자유롭게 받아치는 모바일 우선 웹 말싸움 게임입니다.

## 현재 상태

PHASE 5가 완료되었습니다.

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
- 기술 설계 문서

현재 계정 로그인은 서버 인증이 아닌 MVP 브라우저 세션 어댑터입니다. 비밀번호는 저장하지 않으며, 실제 계정과 영구 전적 저장은 Supabase 연결 단계에서 교체합니다. 대화는 외부 API 없이 흐름을 검증하기 위한 Local Mock AI로 동작하며, 다음 단계에서 서버 기반 Sibling AI adapter로 교체합니다.

## 현재 경로

- `/`: 로그인 화면으로 이동
- `/login`: 이메일 로그인과 Guest Login
- `/signup`: MVP 계정 세션 생성
- `/intro`: 상황 설명, 핵심 규칙, 새 게임 시작
- `/game`: 모바일 메신저 형태의 말싸움 화면

## 로컬 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000`을 엽니다.

## 검증

```bash
npm run lint
npm run build
```

## 설계

전체 구조와 구현 순서는 [`docs/architecture.md`](docs/architecture.md)에 정리되어 있습니다.
