# 무료 에셋 파이프라인

## v0.8 현재 런타임

현재 미술은 public/assets/cinematic의 PNG 아틀라스와 서재 단독 이미지다. 내장 image_gen으로 신규 생성했으며, source-assets/generated/PROMPTS.md에 경로/실제 크기/프롬프트를 기록한다. CLI나 사용자 API 키는 사용하지 않았다. 원본 알파를 유지하고 Phaser 프레임 좌표로만 분할한다.

인물은 4×4 이미지 2개(8명×4프레임), 배경은 2×2 아틀라스와 서재 단독 원본이다. 런타임의 registerCast와 배경 프레임 등록이 파일의 실제 크기에서 경계를 반올림한다. 상세 서재는 관찰 시에만 추가 로딩한다.

아래는 보존한 이전 벡터/외부 도구 대체 제작 규격이다. 현재 PNG를 5760×3240 디테일 원본으로 오해하지 않는다.

현재 필수 빌드는 Node.js와 npm만 사용한다. 외부 유료 서비스와 API는 없다.

`python tools/extract_art.py`로 사용자 제공 HTML의 SVG 배경을 재생성한다. 출력은 `public/assets/environments/{study,office,exterior,interview}.svg`. Phaser가 서재만 5760×3240, 일반 장면은 1920×1080으로 읽는다. 카메라 확대의 최대는 3.5배다.

v0.5 서재는 `python tools/build_study.py`로 재생성한다. `source-assets/environments/study.svg`와 런타임 서재 파일을 함께 출력한다. 이후 extract_art.py를 실행해도 이 새 원본을 보존한다. 외부 그림·사진·API 없이 프로젝트에서 제작한 벡터이며, 원근/책/시계/창문/가구의 생성 규칙을 소스로 수정할 수 있다.

캐릭터 원본은 `src/game/character.ts`의 Character 클래스다. 몸통·머리·눈·입·팔을 독립 컨테이너와 그래픽으로 구성한다. 입력 중에는 리그와 카메라를 멈춘다. 인물 프로필과 표정/조명/구도 지시는 direction.ts, 대사 데이터와 렌더링의 연결은 main.ts에서 관리한다.

## Blender 교체 규격

Blender에서 16:9 카메라와 투명 필름으로 배경/중경/전경/그림자/조명 패스를 각각 PNG로 출력한다. 일반 장면 1920×1080, 조사 장면 6720×3780 이상을 권장한다. 피벗은 좌상단 (0,0), 캐릭터 기준 바닥은 화면 y=850. 레이어는 동일한 카메라와 해상도를 사용한다. `tools/blender/room.py`는 무료 Blender Python 입력 예제이며 현 환경에서는 실행 검증하지 못했다.

## Synfig 교체 규격

Krita에서 머리/몸통/눈/입/왼팔/오른팔/손 PNG를 투명 배경으로 분리하고 Synfig에 동일한 캔버스 위치로 가져온다. idle, blink, talk, think, smile, surprise, angry, look-left, look-right, gesture를 각각 24fps PNG 시퀀스로 출력한다. 캐릭터 캔버스 1024×1536, 발 피벗 (512,1450), 파일명 `character/state/0001.png`. PNG 시퀀스를 Phaser atlas로 교체할 때 이 피벗을 유지한다. Synfig CLI는 현재 설치되지 않았으므로 미검증 명령을 빌드에 넣지 않았다.

에셋 출처: 사용자 제공 원본의 SVG와 대사. 새 파츠 리그/보완 도형은 이 프로젝트에서 제작. 방송 캡처·배우 사진·외부 음원은 사용하지 않았다. 원본 제3자 저작권과 공개 허가는 별도로 확인해야 하며 자동 공개 배포는 하지 않는다.

자막 글꼴: Fontsource의 Noto Sans KR, SIL Open Font License 1.1. 런타임에 WOFF2 400/700을 로컬 번들에서 읽는다. 원문 라이선스는 `docs/FONT_LICENSE.txt`에 보관한다.

v0.7 음향: `src/game/audio.ts`에서 재현 가능한 시드 잡음, 저역 필터, 저주파 변조와 사인파를 직접 생성한다. 외부 음원과 녹음 파일을 사용하지 않으므로 별도 음원 다운로드/빌드가 없다. 장소별 필터·게인 프로필을 바꾸어 조절한다. 모든 출력을 마스터 게인으로 통합해 음소거와 일시정지에 효과음도 함께 반응한다.
