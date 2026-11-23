# 새 미술 에셋 제작 기록

방식: Codex 내장 image_gen 도구. 별도의 CLI/API 키나 유료 외부 앱 연결은 사용하지 않았다. 방송 캡처와 배우 사진을 입력하지 않고 텍스트 지시로 생성했다. 아래 이미지는 생성된 신규 팬게임 에셋이며 공개 이용 허가를 의미하지 않는다.

| 저장 파일 | 실제 크기 | 역할 |
|---|---:|---|
| public/assets/cinematic/environments-v1.png | 1672×941 RGB | 2×2: CBI 사무실/저택 외관/서재/심문실 |
| public/assets/cinematic/study-detail-v1.png | 1672×941 RGB | 확대 관찰용 서재 단독 원본 |
| public/assets/cinematic/cast-team-v1.png | 1254×1254 RGBA | 4×4: 제인/리스본/조/반 펠트 × 중립/발화/깜박임/생각 |
| public/assets/cinematic/cast-case-v1.png | 1254×1254 RGBA | 4×4: 릭스비/로라/세라/마커스 × 동일 표정 순서 |

요청 프롬프트는 더 큰 출력 해상도를 요구했지만 실제 결과는 위 크기다. 4K 원본이나 무손실 확대를 제공한다고 주장하지 않는다. 원본 PNG를 잘라 재저장하거나 투명도를 훼손하지 않았고, Phaser에서 정수 좌표로 프레임을 분할한다.

## 환경 아틀라스 프롬프트

Use case: stylized-concept. Asset type: 2x2 environment texture atlas for a cinematic 2.5D detective adventure inspired by the warm naturalistic visual atmosphere of The Mentalist, California 2009. One image divided into four equal 16:9 panels, no borders or gutters. No text, logos, watermarks, people or UI. High-end semi-realistic matte painting, convincing film-lit materials and perspective, natural muted beige wood olive blue, restrained film contrast, not flat vector or cartoons. Top left: warm CBI office with tall windows/blinds, leather sofa left/desks right. Top right: affluent California estate exterior, sandstone house, mature trees, morning. Bottom left: study with bookcase, missing left bronze bookend, two tea cups, open drawer/scattered ledgers, antique clock at 11:17, broken terrace window and outside glass, covered non-graphic body. Bottom right: empty CBI interview room, gray-green wall, observation mirror and wood table. Lower quarter usable for subtitles.

## 팀 인물 프롬프트

Transparent character expression atlas, exact equal 4 columns by 4 rows, no borders/text/background, true alpha. Waist-up centered busts with matching head height, shoulders/hands visible. Detailed semi-realistic film concept art, realistic anatomy and natural skin, soft warm daylight, not vector/cartoon/anime. Every row repeats one character in identical clothes/light/identity. Columns: neutral eyes open/mouth closed; speaking slightly parted lips/small gesture; blink eyes closed/mouth closed; thoughtful head tilt. Rows: Patrick Jane, curly blond hair/charcoal suit/open pale shirt; Teresa Lisbon, brunette/dark blazer/pale blue shirt; Kimball Cho, short black hair/navy suit/restrained tie; Grace Van Pelt, auburn hair/gray-green blazer/cream blouse. No props or signage.

## 사건 인물 프롬프트

Transparent exact 4×4 atlas with the same neutral/speaking/blink/thoughtful column order, consistent human busts and head scale. Rows: Wayne Rigsby, brown hair/charcoal suit/striped tie; Laura West, fictional affluent widow age48, chestnut shoulder-length hair/burgundy blazer/cream blouse; Sara Bell, fictional assistant age30, tied-back dark blonde hair/muted olive blazer/ivory blouse; Marcus Reed, fictional partner age52, graying dark hair/navy suit/pale blue shirt/burgundy tie. Natural detailed faces/hands, cinematic painted realism, no background/text/gutters.

## 서재 단독 프롬프트

Single wide 16:9 production background, realistic California mansion study in warm late-morning daylight, 2009 crime drama film look. Polished walnut furniture, old books, subdued olive/beige/blue, subtle film grain, soft natural contrast. Left tall bookcase with symmetrical bronze horse bookend bases, left horse missing/dusty outline, only right remains. Center desk: open drawer/scattered ledgers/two cups (nearly empty/untouched). Upper mantel clock stopped at 11:17. Right broken terrace window with missing lower pane and glass outside. Low left covered victim, non-graphic with little dark hair visible. No standing people, no glowing objects, labels/UI/watermarks. Lower 20 percent kept useful for subtitles.
