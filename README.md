# 동생참교육 (sibling-battle)

킹받는 AI 동생과 자유롭게 받아치는 모바일 우선 웹 말싸움 게임입니다.

## 현재 상태

PHASE 1이 완료되었습니다.

- Next.js 16 App Router + TypeScript
- Tailwind CSS 4
- ESLint 및 strict TypeScript 설정
- 한국어 메타데이터와 모바일 viewport
- 제품 방향을 보여주는 초기 화면
- 기술 설계 문서

게임 기능은 이후 단계에서 순차적으로 추가합니다. 현재 화면에는 실제 로그인이나 게임 시작 동작이 포함되지 않습니다.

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
