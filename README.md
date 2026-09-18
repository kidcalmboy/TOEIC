# 동생참교육 (sibling-battle)

킹받는 AI 동생과 자유롭게 받아치는 모바일 우선 웹 말싸움 게임입니다.

## 현재 상태

PHASE 3이 완료되었습니다.

- Next.js 16 App Router + TypeScript
- Tailwind CSS 4
- ESLint 및 strict TypeScript 설정
- 한국어 메타데이터와 모바일 viewport
- 모바일 우선 로그인·회원가입 UI
- Guest 임시 닉네임과 브라우저 세션
- 로그인 세션 확인과 로그아웃
- 실제 게임 소개 화면과 세션 가드
- 새 GameSession 생성 및 브라우저 세션 저장
- 기술 설계 문서

현재 계정 로그인은 서버 인증이 아닌 MVP 브라우저 세션 어댑터입니다. 비밀번호는 저장하지 않으며, 실제 계정과 영구 전적 저장은 Supabase 연결 단계에서 교체합니다. 메신저 게임 UI와 AI 기능은 이후 단계에서 순차적으로 추가합니다.

## 현재 경로

- `/`: 로그인 화면으로 이동
- `/login`: 이메일 로그인과 Guest Login
- `/signup`: MVP 계정 세션 생성
- `/intro`: 상황 설명, 핵심 규칙, 새 게임 시작
- `/game`: 생성된 게임 세션 확인 및 PHASE 4 인계 화면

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
