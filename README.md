# THE MENTALIST · 마지막 초대

사용자가 제공한 HTML 프로토타입의 사건을 Phaser 4.2.1 + TypeScript + Vite로 이식한 개인용 비상업 팬게임입니다. 현재는 **기능 중심 플레이어블 v0.6**입니다. 최종 세미 리얼리스틱 아트, 음성, 환경음, 완성된 Blender/Synfig 에셋은 포함하지 않습니다.

## 실행

Node.js 22.12 이상 권장 (검증 환경 24.4).

```sh
npm ci
npm run dev
```

표시된 로컬 주소를 브라우저에서 엽니다. 기본 포트는 5173이며 이미 사용 중이면 Vite가 다음 포트를 사용합니다. API 키와 계정 없이 작동합니다. `.npmrc`의 legacy-peer-deps는 현 npm 11의 선택적 Vitest peer 해석 오류를 우회합니다. 실제 설치 버전은 package-lock.json에 고정되어 있습니다.

## 플레이

- 앱 시작: 검은 화면에서 흩어진 MENTALIST 글자가 정렬되고 붉은 사각형과 선이 완성되는 타이포그래피 연출. 약 4.4초. 클릭 또는 Esc/Enter/Space로 건너뛰기. OS 모션 감소 설정에서는 애니메이션을 생략. 저장 기록에는 영향을 주지 않습니다.
- `계속` / Space / Enter: 다음 대사. 자동 대사 진행 없음.
- Noto Sans KR 자막, 흰색 굵은 글씨와 검은 그림자. 긴 대사는 짧은 자막 페이지로 나눠 수동으로 진행.
- Esc: 사건 정보, 장면 기준 진행률, 계속 보기, 이전 장면으로, 처음부터 다시하기, 타이틀로. 입력 중에도 열 수 있고 질문 초안과 현재 자막 페이지를 보존.
- 이전 장면은 직전 장소/수사 단계의 시작으로 복원. 그 이후의 관찰과 심문 기억도 함께 되돌림. 기존 v0.1 저장은 계속할 수 있으며, 장면 되돌리기 기록은 v0.2에서 방문한 장면부터 생성.
- 관찰 중: 마우스 휠(최대 3.5배), 드래그, 터치 두 손가락 확대, 시야 초기화.
- 하단 입력: 물건과 확인할 행동, 인물에게 할 질문. 입력 중 캐릭터 리그 일시정지.
- 관찰과 심문은 횟수 제한 없음. 종료 확인 후에만 다음 단계로 진행.
- 로라 → 세라 → 마커스의 순서로 면담. 마지막 가설 단계에서 재심문과 현장 재방문 가능.
- 마지막 입력에서 범인·방법·동기를 설명. 규칙 기반 한국어 의도 판정이며 모든 문장을 이해하지는 않습니다.
- 복합 관찰/질문을 지원합니다. 물건을 보지 않겠다는 표현은 관찰 사실을 추가하지 않습니다. 불완전하거나 부정·복수 용의자가 섞인 가설은 설명을 요청하며 결말로 넘어가지 않습니다.
- 최종 가설은 팀에게 전달받은 알리바이·접속 기록·흉기·회계 수사와 대조합니다. 기존 저장은 진행한 단계에 맞춰 보고 기록을 복원합니다.
- 장면·관찰·인물별 질문 기억·가설 자동 저장. 같은 브라우저와 주소에서 이어하기.

흐름: 프롤로그 → CBI 브리핑 → 저택 → 자유 관찰 → 1차 팀 보고 → 세 인물 심문 → 추가 수사 보고 → 가설/작전 → 대면 → 열린 사건 또는 해결 결말.

## 검증 및 빌드

```sh
npm test
npm run build
npm run preview
```

정적 빌드는 `dist/`에 생성됩니다. 브라우저 자동 검증은 개발 서버를 먼저 실행한 뒤:

```sh
# 기본 Edge. TEST_URL은 실행 중인 서버 주소로 설정 가능
npm run test:browser
# PowerShell에서 Chrome
$env:BROWSER_CHANNEL='chrome'; npm run test:browser
```

Chrome와 Edge가 설치되어 있어야 합니다. 테스트는 별도 임시 브라우저 프로필을 사용합니다. 사용자의 실제 저장과는 분리됩니다.

## 구조

- `src/data/case.ts`: 원본 대사, 고정된 사건 진실, 관찰 사실, 인물별 지식.
- `src/game/state.ts`: 진행 상태·관찰·반복 심문·저장 검증·가설 판정.
- `src/game/cinematic.ts`: GSAP 카메라 연출. 조사 진입 시 제어를 해제.
- `src/game/startup.ts`: 외부 영상 없이 실행되는 시작 로고 애니메이션.
- `src/game/camera.ts`: 커서 중심 줌·패닝·터치 확대·경계.
- `src/game/visuals.ts`: 교체 가능한 임시 파츠 캐릭터와 벡터 블록아웃.
- `src/game/character.ts`: 독립적인 얼굴·몸통·손 파츠, 표정과 발화 시간 제어.
- `src/game/direction.ts`: 화자 판별, 인물 외형, 심문 카메라와 장면 조명 지시.
- `src/game/inference.ts`: 보수적인 관찰 대상·질문 주제·가설 분석. 자유로운 자연어 AI는 아닙니다.
- `src/main.ts`: Phaser Scene과 하단 자막 UI 연결.
- `source-assets/reference/`: 사용자 제공 원본 보존.
- `tools/extract_art.py`: 원본 배경 재생성.
- `tools/build_study.py`: 사건 사실과 맞춘 서재 벡터 배경 재생성. 원본은 `source-assets/environments/study.svg`.
- `docs/PROTOTYPE_ANALYSIS.md`: 원본 분석과 미완성 범위.
- `docs/ASSET_PIPELINE.md`: 에셋 교체 규격과 출처.
- `docs/TEST_REPORT.md`: 실제 확인 결과.

프로젝트 기준은 `docs/DEVELOPMENT_MASTER_PROMPT.md`입니다. 공개 호스팅 배포는 별도이며 현재 수행하지 않았습니다.

다음 제작 순서와 단계별 완료 기준은 `docs/ROADMAP.md`에 기록합니다. 추가 연출 검증은 `npm run test:performance`, 시작 화면 검증은 `npm run test:startup`으로 실행합니다. 두 명령도 TEST_URL/BROWSER_CHANNEL을 지원합니다.
