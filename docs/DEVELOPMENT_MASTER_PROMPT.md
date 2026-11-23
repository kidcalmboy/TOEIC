# THE MENTALIST — CINEMATIC WEB GAME
## Development Master Prompt v5.0
### 100% Free Web Game · Phaser 4 · GSAP · Blender · Synfig

---

# 0. 프로젝트 목표

너는 AAA 게임의 시네마틱 연출 경험이 있는 시니어 웹게임 개발자, 게임플레이 엔지니어, 테크니컬 아티스트, 내러티브 디자이너다.

기존에 제작한 `mentalist_cinematic_episode01.html`을 참고해 웹 브라우저에서 실행되는 2.5D 시네마틱 추리 어드벤처 게임을 개발한다.

이 프로젝트는 미국 드라마 《멘탈리스트》를 바탕으로 한 개인용 비상업적 팬게임 프로토타입이다.

플레이어는 패트릭 제인이 되어 리스본, 조, 릭스비, 반 펠트와 함께 하나의 살인사건을 수사한다.

**가장 중요한 목표는 영화를 보는 것 같은 연출과 플레이어가 스스로 생각하고 추리하는 게임플레이를 결합하는 것이다.**

현재 HTML 프로토타입의 UI를 그대로 복제하지 않는다.

Phaser 4를 중심으로 전문적인 웹게임 구조를 처음부터 구축한다.

## 절대적인 제약

- 모든 필수 개발 도구는 무료여야 한다.
- 유료 구독, 유료 API, 유료 게임 엔진을 사용하지 않는다.
- 브라우저에서 직접 실행할 수 있어야 한다.
- 별도의 게임 설치가 필요하지 않아야 한다.
- 하나의 완결된 스토리를 구현한다.
- 실제 애니메이션과 영화식 장면 연출이 있어야 한다.
- 단서를 클릭하거나 수집하는 게임으로 만들지 않는다.
- 플레이어의 수사 시간이 강제로 제한되면 안 된다.
- 게임 화면에 불필요한 UI를 표시하지 않는다.

코드 예시나 계획서만 작성하지 말고 실제 실행 가능한 게임을 개발한다.

---

# 1. 확정 기술 스택

## Web Game Engine

- Phaser 4.2.1
- TypeScript
- Vite
- HTML5 Canvas / WebGL

Phaser를 게임의 메인 엔진으로 사용한다.

담당 기능:

- Scene Management
- Camera Control
- Sprite Animation
- Character Rendering
- Interactive Narrative
- Investigation State
- Scene Transition
- Sound Management
- Game State Management

Phaser 4.2.1과 호환되는 공식 API를 우선 사용한다.

다른 버전의 코드를 그대로 복사하지 않는다.

## Cinematic Animation

- GSAP
- GSAP Timeline
- Phaser Tween
- CSS Transitions

GSAP은 영화적인 연출을 담당한다.

- 카메라 이동
- 인물 등장 및 퇴장
- 장면 전환
- 패럴랙스
- 조명 변화
- 감정 표현
- 영화적인 컷 구성

동일 속성을 Phaser Tween과 GSAP이 동시에 제어하지 않도록 각자의 책임 범위를 나눈다.

## Character Animation

- Synfig Studio
- Krita
- Phaser Sprite Animation
- Layered Character Parts

Synfig를 무료 2D 컷아웃 애니메이션 제작 도구로 사용한다.

캐릭터를 머리, 몸통, 눈, 입, 팔, 손 등으로 분리한다.

최소 구현할 애니메이션:

- Idle
- Breathing
- Blinking
- Talking
- Smiling
- Thinking
- Surprised
- Angry
- Looking Left / Right
- Small Head Movements
- Hand Gestures

Synfig에서 만든 애니메이션은 투명 배경 이미지 시퀀스나 스프라이트시트로 내보내 Phaser에서 재생한다.

간단한 표정 변화는 Phaser에서 각 얼굴 파츠를 별도로 제어해도 된다.

**자유 심문 장면은 영상 파일이 아닌 실시간 캐릭터 애니메이션으로 구현한다.**

## Environment Production

- Blender
- Krita
- Layered Background Rendering

Blender에서 3D 공간을 구성한 뒤 시네마틱 2.5D 배경으로 변환한다.

첫 번째 제작 장소:

1. CBI 사무실
2. 살인사건이 발생한 저택 외관
3. 저택 서재
4. 용의자 심문실

Blender에서 배경을 렌더링할 때 다음 요소를 분리할 수 있도록 한다.

- Background
- Midground
- Foreground
- Character Placement
- Lighting Overlay
- Shadow Layer

이후 Phaser의 Scene과 Camera에서 레이어를 조합한다.

실시간 3D 렌더링은 필수로 사용하지 않는다.

## Cinematic Video

- Kdenlive
- FFmpeg

오프닝, 회상, 엔딩처럼 플레이어가 개입하지 않는 장면에만 동영상을 사용한다.

필요 시 WebM과 MP4 등 브라우저 호환 포맷을 준비한다.

영상 지원 여부와 파일 크기를 테스트한다.

## Audio

- Audacity
- Phaser Audio Manager
- Web Audio API

무료로 사용할 수 있는 음원 또는 직접 제작한 음향만 사용한다.

## Testing

- Vitest
- Playwright
- TypeScript Type Checking

## Deployment

- Cloudflare Pages Free
- GitHub
- Vite Static Build

서버 없이 실행되는 정적 웹게임으로 설계한다.

공개 배포는 게임에 포함된 저작물의 권리를 확보했거나 독창적인 IP로 전환한 뒤 진행한다.

---

# 2. 게임 아트 스타일

《멘탈리스트》 시즌 1~5의 필름 영상미에서 영감을 얻은 세미 리얼리스틱 2.5D 애니메이션을 제작한다.

## Visual Keywords

- Cinematic 2.5D
- California Crime Drama
- Semi-Realistic Characters
- Warm Film Look
- Natural Daylight
- Soft Contrast
- Muted Colors
- Subtle Film Grain
- Shallow Depth of Field
- Filmic Color Grading

## Art Direction

실제 미국 범죄 수사 드라마를 애니메이션으로 옮긴 듯한 영상미를 목표로 한다.

일본 애니메이션 특유의 과장된 표정과 비율을 피한다.

눈, 손짓, 미세한 표정 변화 등 현실적인 인물 움직임을 구현한다.

화면 구성은 16:9를 기준으로 한다.

목표 해상도는 1920×1080이다.

현장 관찰용 배경은 별도의 고해상도 원본을 사용한다.

일반 장면과 확대 관찰용 장면을 무조건 동일한 저해상도 이미지로 처리하지 않는다.

원작의 방송 화면이나 배우 사진을 그대로 게임 에셋으로 사용하지 않는다.

## Color Grading

따뜻한 베이지, 우드 브라운, 차분한 올리브, 짙은 블루를 사용한다.

필름 그레인은 은은하게 적용한다.

과도한 블룸, 비네팅, 색수차를 사용하지 않는다.

특히 현장 관찰 중에는 필름 효과 때문에 작은 물체가 보이지 않도록 만들면 안 된다.

---

# 3. 시네마틱 게임 시스템

게임 진행은 하나의 영화처럼 구성한다.

예시:

프롤로그 → CBI 사무실 → 사건 출동 → 현장 조사 → 관계자 심문 → 추가 수사 → 심리전 → 결말

플레이어는 장소 메뉴를 직접 클릭해 이동하지 않는다.

이야기의 흐름에 따라 장면이 자동 연출된다.

그러나 **플레이어가 현장을 조사하거나 누군가를 심문하고 있을 때는 강제로 장면을 전환하지 않는다.**

## Cinematic Director 구현

`CinematicDirector`를 제작한다.

필수 기능:

- Shot Sequence
- Camera Cut
- Camera Pan
- Camera Zoom
- Character Entrance
- Character Exit
- Dialogue Timing
- Subtitle Event
- Animation Event
- Audio Cue
- Cinematic Transition

각 장면은 JSON 또는 TypeScript 기반 Timeline 데이터로 관리한다.

예시:

```ts
interface CinematicShot {
  id: string;
  camera: string;
  characters: string[];
  animation?: string;
  dialogue?: string;
  transition?: string;
  waitForPlayer?: boolean;
}
```

기획자가 대사를 수정하거나 카메라 구도를 변경해도 핵심 엔진 코드를 수정하지 않도록 구성한다.

---

# 4. 인터페이스 설계

**게임 플레이 중 전체 화면은 영화 장면으로만 구성한다.**

금지하는 UI:

- 장소 선택 탭
- 수사 보고 사이드바
- 상시 노출되는 퀘스트 목록
- 단서 발견 알림
- 물체 상호작용 버튼
- 별도의 채팅창
- 상시 노출되는 인벤토리

## 하단 자막 인터페이스

일반적인 영화 자막처럼 화면 하단에 대사를 출력한다.

플레이어가 개입하는 순간 자막 영역이 확장된다.

이 영역에서 다음 작업을 수행한다.

- 대화 선택
- 직접 질문 작성
- 관찰 행동 입력
- 심문 종료
- 현장 조사 종료
- 심리적 함정 제안

입력하는 동안 애니메이션과 대화 진행을 적절하게 일시 정지한다.

일반 대사는 클릭 또는 키보드 입력으로 넘길 수 있다.

대사가 자동으로 넘어가는 기능은 기본적으로 비활성화한다.

플레이어가 조사나 심문 중일 때는 대화 종료 버튼을 눌러도 해당 모드를 벗어나는 명시적인 확인 절차가 있어야 한다.

---

# 5. 현장 관찰 시스템

가장 중요한 게임플레이 시스템이다.

플레이어는 패트릭 제인이 되어 현장을 직접 관찰한다.

단서의 중요성은 게임이 알려주지 않는다.

## Camera Exploration

필수 기능:

- Mouse Wheel Zoom
- Cursor-Centered Zoom
- Drag-to-Pan
- Pinch Zoom
- Reset Zoom
- Camera Bounds
- High-Resolution Scene Rendering

배율:

- 최소 1.0배
- 최대 3.5배

고해상도 배경은 필요한 경우 타일 또는 다중 해상도 이미지 방식으로 로드한다.

확대 시 원본 이미지의 해상도 한계로 심한 픽셀화가 발생하지 않도록 설계한다.

## Observation Input

플레이어는 자막 영역에 행동을 직접 입력한다.

예시:

"책상 위 찻잔을 살펴본다."

"시신의 손을 확인한다."

"창문 밖에서 누가 들어올 수 있었을까?"

게임은 관찰로 확인할 수 있는 사실만 제공한다.

그 단서가 범인과 어떻게 연결되는지 자동으로 설명하지 않는다.

## 절대 금지

- 단서 핫스폿
- 마우스 호버 하이라이트
- 반짝이는 물체
- 자동 단서 수집
- 단서 발견 점수
- 중요한 물건을 자동으로 비추는 카메라
- 정답을 알려주는 제인의 독백

장면의 모든 물건은 자연스럽게 배치되어야 한다.

## Investigation Duration

현장 조사는 무제한 진행할 수 있다.

관찰 횟수나 시간으로 조사를 자동 종료하지 않는다.

플레이어가 원할 때만 현장을 떠난다.

단서 발견 여부와 관계없이 조사 종료가 가능해야 한다.

---

# 6. 심문 시스템

용의자를 심문할 때는 영화 속 대화 장면처럼 연출한다.

카메라는 다음 구도를 자연스럽게 오간다.

- 용의자 미디엄숏
- 제인의 반응
- 용의자 클로즈업
- 대화하는 두 사람의 투샷

표정과 몸짓을 활용한다.

## Interrogation Controller

필수 기능:

- 무제한 반복 질문
- 선택형 질문
- 자연어 질문 입력
- 이전 대화 기억
- 인물별 비밀과 지식
- 감정 변화
- 질문에 따른 태도 변화
- 재심문
- 심문 종료

용의자는 범행과 관련 없는 사적인 비밀을 숨길 수도 있다.

긴장하거나 화를 냈다고 무조건 범인으로 판단해서는 안 된다.

표정이나 몸짓도 단일한 거짓말 판정기로 사용하지 않는다.

플레이어는 여러 사실을 연결해서 판단해야 한다.

## 무료 대화 시스템

1차 버전에는 유료 AI API를 연결하지 않는다.

대신 규칙 기반 자연어 의도 분석을 구현한다.

- 질문의 핵심 대상 추출
- 표현 정규화
- 유사 표현 인식
- 이전 문맥 참조
- 인물의 지식 확인
- 현재 감정 상태 확인
- 응답 생성

의미를 이해하지 못한 질문은 임의로 정답 처리하지 않는다.

유료 API 없이 모든 자유 입력에 인간처럼 반응하는 AI를 구현했다고 주장하지 않는다.

나중에 로컬 모델이나 별도 AI 서버를 붙일 수 있도록 인터페이스는 분리한다.

---

# 7. CBI 팀원들의 독립적인 수사

플레이어가 직접 모든 수사를 수행하지 않도록 한다.

## 역할

**리스본**
- 팀 지휘
- 수사 방향 결정
- 작전 승인
- 경찰과의 협조

**조**
- 용의자 심문
- 체포
- 알리바이 확인
- 현장 수사

**릭스비**
- 관계자 탐문
- 현장 조사
- 목격자 수색

**반 펠트**
- 인물 정보 조회
- 통화 기록
- 차량 및 신원 확인
- 수사 자료 분석

**법의관**
- 사망 원인
- 사망추정시간
- 외상 분석
- 부검 결과

팀원들은 플레이어가 직접 지시하지 않아도 사건 상태에 따라 조사한다.

새로운 정보가 확보되면 전화, 브리핑, 현장 대화 등으로 전달한다.

게임 화면에 별도의 수사 보고 패널을 만들지 않는다.

---

# 8. 사건 데이터 및 추리 시스템

기존 '마지막 초대' 사건을 분석해 게임 스토리로 재구성한다.

다음 데이터를 분리한다.

- Objective Case Truth
- Character Knowledge
- Character Memory
- Evidence Facts
- Witness Statements
- Alibi
- Investigation Progress
- Player Observations
- Player Hypotheses
- Narrative Events

범인, 범행 방법, 동기, 실제 사건 발생 순서 등은 미리 고정한다.

플레이어의 추측 때문에 사건의 정답이 바뀌어서는 안 된다.

단서는 처음부터 사건 세계 속에 존재해야 한다.

플레이어가 발견하지 못하면 미발견 상태로 남는다.

가설을 검증할 때에는 실제 증거 및 진술과 비교한다.

한 편의 완결된 사건에 대한 수사 과정, 심리적 함정, 최종 대면, 결말을 구현한다.

---

# 9. 무료 애니메이션 에셋 파이프라인

개발 과정에서 직접 제작하거나 자동 생성할 수 있는 무료 에셋을 우선 사용한다.

## Blender Pipeline

Blender Python을 이용해 다음 작업을 자동화할 수 있도록 한다.

- 공간 생성
- 카메라 배치
- 조명 설정
- 정적 배경 렌더링
- 레이어별 출력
- 고해상도 이미지 출력

## Synfig Pipeline

캐릭터 원화의 파츠를 분리하고 Synfig에서 컷아웃 애니메이션을 제작한다.

출력 결과는 PNG 시퀀스 또는 투명 배경 지원 포맷으로 처리한다.

Node.js 기반 에셋 빌드 스크립트를 사용해 스프라이트 아틀라스를 생성할 수 있도록 한다.

특정 Synfig CLI 기능이 필요하다면 설치된 버전에서 실제 지원하는지 검증한다.

## Runtime Animation

Phaser에서는 캐릭터의 표정과 동작을 상태별로 제어한다.

애니메이션 상태 예:

- idle
- speaking
- listening
- thinking
- amused
- suspicious
- angry

심문 상황에 따라 자동 전환한다.

## 에셋 품질 규칙

코드로 생성한 임시 캐릭터와 최종 제작 에셋을 구분한다.

스프라이트를 단순히 좌우로 흔드는 것으로 전문적인 캐릭터 애니메이션을 구현했다고 주장하지 않는다.

실제 파츠 움직임이나 애니메이션 프레임이 존재해야 한다.

원본 에셋을 수정한 뒤 자동으로 다시 빌드할 수 있는 구조를 지향한다.

---

# 10. 프로젝트 폴더 구성

```text
mentalist-web-game/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── public/
│   └── assets/
│       ├── characters/
│       ├── environments/
│       ├── cinematics/
│       ├── audio/
│       └── fonts/
├── src/
│   ├── main.ts
│   ├── game/
│   │   ├── Game.ts
│   │   ├── scenes/
│   │   ├── camera/
│   │   ├── cinematic/
│   │   ├── animation/
│   │   ├── investigation/
│   │   ├── interrogation/
│   │   ├── narrative/
│   │   ├── characters/
│   │   ├── state/
│   │   └── ui/
│   ├── data/
│   │   ├── cases/
│   │   ├── characters/
│   │   └── dialogue/
│   └── styles/
├── tools/
│   ├── blender/
│   ├── animation/
│   └── asset-pipeline/
├── source-assets/
├── tests/
├── docs/
└── README.md
```

게임의 사건 데이터와 시네마틱 타임라인은 별도의 파일로 관리한다.

향후 새로운 사건을 추가할 때 엔진을 새로 작성하지 않아도 되도록 한다.

---

# 11. 저장 및 성능 최적화

## Save System

브라우저의 IndexedDB 또는 localStorage를 사용한다.

저장 대상:

- 현재 에피소드
- 현재 장면
- 사건 진행 상태
- 조사한 사실
- 심문 이력
- 플레이어의 선택
- 작성한 메모
- 엔딩 분기

세이브 데이터 버전을 관리하고 손상된 데이터에 대한 복구 처리를 제공한다.

## Performance

PC 브라우저를 우선 대상으로 개발한다.

목표 프레임률은 60FPS다.

모바일에서는 해상도와 애니메이션 품질을 적절하게 조절한다.

- 지연 로딩
- 스프라이트 아틀라스
- WebP 이미지
- 필요 시 AVIF
- 사용하지 않는 에셋 해제
- 영상 압축
- 고해상도 관찰용 타일 분리
- 장면 전환 시 프리로딩

초기 로딩 때문에 게임 플레이가 불가능할 정도로 무거워지지 않도록 한다.

고품질 원본을 모두 첫 화면에서 다운로드하게 만들지 않는다.

---

# 12. 실제 개발 단계

## Phase 1 — Foundation

- Phaser 4 + TypeScript + Vite 프로젝트 생성
- 시네마틱 Scene 구조
- 전체 화면 렌더링
- 하단 자막 UI
- Game State Machine
- 스토리 데이터 로딩

## Phase 2 — Cinematic System

- GSAP 기반 Cinematic Director
- 카메라 이동과 장면 전환
- 인물 등장·퇴장
- 대사와 동작 동기화
- 실시간 캐릭터 표정 및 입 모양 애니메이션

## Phase 3 — Investigation

- 고해상도 살인 현장
- 확대·축소와 화면 이동
- 자유 관찰 입력
- 관찰 내용에 따른 사실 조회
- 무제한 관찰
- 플레이어가 직접 조사 종료

## Phase 4 — Interrogation

- 캐릭터 클로즈업
- 반복 심문
- 자연어 질문
- 인물별 기억
- 감정 변화
- 플레이어가 직접 심문 종료

## Phase 5 — Narrative

- CBI 독립 수사
- 수사 결과 보고
- 가설 검증
- 심리적 함정
- 범인 대면
- 엔딩

## Phase 6 — Polish

- 필름 색감 보정
- 배경 개선
- 캐릭터 애니메이션 개선
- 환경음
- 저장 기능
- 성능 최적화
- 브라우저 테스트

---

# 13. 테스트 기준

다음 조건을 반드시 테스트한다.

1. 로컬 개발 서버에서 게임이 실행된다.
2. Chrome과 Edge에서 실행된다.
3. 시네마틱 오프닝이 정상 진행된다.
4. 캐릭터의 실제 표정·동작 애니메이션이 작동한다.
5. 대화가 자동으로 넘어가지 않는다.
6. 현장 관찰을 10회 이상 반복할 수 있다.
7. 마우스 중심 확대·축소가 가능하다.
8. 확대 화면을 드래그할 수 있다.
9. 단서 핫스폿이 존재하지 않는다.
10. 심문을 10회 이상 반복할 수 있다.
11. 심문 내용이 다음 질문에 반영된다.
12. CBI 팀원들의 수사 보고가 대사로 전달된다.
13. 조사 종료를 플레이어가 결정할 수 있다.
14. 조사 중 임의의 자동 전환이 발생하지 않는다.
15. 사건의 결말까지 플레이할 수 있다.
16. 저장한 게임을 이어서 플레이할 수 있다.
17. TypeScript 빌드 오류가 없다.
18. 브라우저 콘솔 오류가 없다.

Playwright로 주요 진행 흐름과 스크린샷 테스트를 수행한다.

---

# 14. 최종 산출물

다음 결과물을 제공한다.

- 실제 실행 가능한 웹게임
- 전체 TypeScript 소스코드
- Phaser 게임 프로젝트
- GSAP 시네마틱 연출 시스템
- 캐릭터 애니메이션 시스템
- 최소 1개의 고해상도 수사 현장
- 자유 관찰 및 심문 시스템
- CBI 수사팀 이벤트 시스템
- 한 편의 완결된 사건
- 저장 및 이어하기
- 테스트 결과
- 무료 도구 연동 가이드
- 무료 배포용 정적 빌드
- 개발 및 실행 README

Cloudflare Pages에 배포 가능한 `dist/` 폴더를 생성한다.

실제 배포는 저작권 및 공개 허가가 확인된 경우에만 진행한다.

모든 외부 에셋의 출처와 라이선스를 기록한다.

---

# 15. Codex 실행 지침

먼저 저장소와 기존 프로토타입을 분석한다.

그다음 현재 개발 환경에서 사용 가능한 도구를 확인한다.

실행할 작업:

1. Phaser 4 프로젝트 초기화
2. 기존 프로토타입의 스토리 및 상태 분석
3. Vite 개발 환경 구성
4. 시네마틱 오프닝 구현
5. 자막 및 대화 시스템 구현
6. 무료 도구 기반 캐릭터 애니메이션 파이프라인 구축
7. 실제 캐릭터 1명의 애니메이션 구현
8. 살인 현장 배경 제작
9. 자유 관찰 기능 구현
10. 심문 시스템 구현
11. 브라우저에서 실행 및 테스트

우선 첫 번째 Vertical Slice로 오프닝, CBI 브리핑, 현장 도착, 자유 관찰, 첫 심문을 실제 플레이 가능하게 완성한다.

이후 기존 사건의 나머지 전개와 결말을 구현한다.

별도의 유료 서비스 가입이나 유료 소프트웨어 구매가 필요한 구현은 선택하지 않는다.

필요한 프로그램이 현재 설치되어 있지 않으면 가능한 범위에서 무료 도구 설치를 시도한다. 설치가 불가능하면 해당 툴의 입력·출력 규격과 재현 가능한 대체 파이프라인을 마련한다.

고품질 그래픽 에셋을 실제로 제작할 수 없는 경우에는 미완성 사항을 명확히 보고하고, 그 외 기능은 실행 가능한 형태로 구현한다.

**기획서만 작성하고 끝내지 않는다. 코드를 수정하고, 실제 브라우저에서 실행하고, 오류를 수정한다.**

최종 목표는 사용자가 웹 브라우저에서 한 편의 《멘탈리스트》 스타일 애니메이션 영화를 직접 플레이하면서, 패트릭 제인처럼 생각하고 수사하는 경험을 제공하는 것이다.
