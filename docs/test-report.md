# 이의 있습니다! MVP 최종 검증 보고서

검증일: 2026-09-18

## 자동 검증

- `npm test`: 게임 규칙 회귀 테스트 통과
  - 빈 기록과 계속 판정 유지
  - 사용자·동생 승패 판정 즉시 반영
  - 반복·자기모순 감점
  - 등급 경계와 최종 결과 집계
  - 승패별 엄마 시퀀스 순서
- `npm run lint`: ESLint 통과
- `npm run build`: Next.js production build와 strict TypeScript 검사 통과

## API 및 라우트 검증

- `POST /api/sibling`: 유효 요청 200 및 1~2개 메시지 schema 확인
- `POST /api/judge`: 유효 요청 200 및 구조화 판정 schema 확인
- 두 API의 잘못된 요청: 400 확인
- `/login`, `/intro`, `/game`, `/result`: 200 확인
- 존재하지 않는 경로: 404 확인

## 브라우저 E2E

- Guest Login → Intro → 새 게임 시작
- 게임별 첫 시비와 입력 활성화
- Enter 전송 또는 증거 카드 제시 → 증인 응답 → 숨은 Judge → 다음 입력 활성화
- 명시적 인정·말문 막힘·반박 불가 → 즉시 패배 판정
- 재판장 판결 시퀀스 완료 → 결과 화면 자동 이동
- 총 턴, 종합 점수, 5개 세부 점수, 등급, 결정타, 이유 표시
- 다시 싸우기 → 새로운 게임 세션과 다른 첫 시비 확인
- 브라우저 콘솔 오류 없음

## 반응형 및 접근성

- 데스크톱 1294×912 게임·결과 화면 시각 검증
- Chrome 모바일 breakpoint 500×844 로그인 화면 시각 검증
- 채팅 영역 `role="log"`와 live region 확인
- 입력창·전송·재시도·내비게이션의 접근 가능한 이름 확인
- `prefers-reduced-motion`에서 메시지·결과 애니메이션 비활성화 확인
