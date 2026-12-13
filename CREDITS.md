# 미디어 출처 (credits)

| 파일 | 원본 | 저작자 | 라이선스 |
|---|---|---|---|
| images/eniac.jpg | [Two women operating ENIAC](https://commons.wikimedia.org/wiki/File:Two_women_operating_ENIAC_(full_resolution).jpg) | U.S. Army 사진가(미상) | Public domain |
| images/karpathy.webp | [Andrej karpathy 2016](https://commons.wikimedia.org/wiki/File:Andrej_karpathy_2016.webp) | Sk aman khan | CC0 |
| videos/autonomous-lab.webm | [Robot arm R1 … autonomous laboratory](https://commons.wikimedia.org/wiki/File:Robot_arm_R1_operation_of_the_autonomous_laboratory_for_the_accelerated_synthesis_of_novel_materials_(handling_powders_and_slurries_in_the_sample_preparation_station).webm) | Szymanski et al. (Nature 624, 86–91, 2023) | CC BY 4.0 |
| videos/keyboard.webm | [System76 Launch keyboard video soothing](https://commons.wikimedia.org/wiki/File:System76_Launch_keyboard_video_soothing.webm) | System76 | CC BY-SA 4.0 |

- 각 슬라이드 오른쪽 아래에도 출처를 표기했습니다.
- A-Lab 수치(17일, 353회 실험, 57개 목표 중 36개 합성)는 [Nature 논문](https://www.nature.com/articles/s41586-023-06734-w) 현재 게재본 기준입니다. 초기 보도의 "41개"는 이후 정정된 수치입니다.

## 강사 소개 (슬라이드 2~3) — images/instructor/
- profile.png: classddok.com/about 게시 프로필 사진 (본인 자료)
- book-vibe.jpg, book-agent.jpg: YES24 상품 이미지 (goods/152079426, 195612765)
- book-gemini.jpg: 교보문고 상품 이미지 (9791192775975)
- app1~10.jpg: 개인 포트폴리오 사이트 /projects 스크린샷 (본인 자료, 1200px로 축소)
- 활동 122·수상 10: classddok.com/about 프로필 → instructor-data.js (2026-12-11 수집)
- 2번 슬라이드 '활동 은하수': Three.js(WebGL)로 직접 구현 (instructor-gl.js). 구성 아이디어는 classddok.com/about 프로필의 '활동 은하수'를 참고

## 04 AI 에이전트란? (s-what)
- 영상: Anthropic 공식 YouTube, 2024-10-22 — "Claude | Computer use for coding" (vH2f7cjXjKI, 3:03), "…for automating operations" (ODaHJzOyVCQ, 2:03), "…for orchestrating tasks" (jqx18KgIzAE, 2:04). YouTube 임베드로 재생(파일 미보관).
- 설명 문구 근거: anthropic.com/news/3-5-models-and-computer-use (2024-10-22) — "use computers the way people do—by looking at a screen, moving a cursor, clicking buttons, and typing text", OSWorld 14.9%.
- 정의 근거: anthropic.com/research/building-effective-agents (2024-12-19).

## 05 하네스 해부도 (s-hn)
- 3D 오브젝트: Three.js로 직접 생성(외부 이미지·모델 없음).
- 근거: ReAct arXiv 2210.03629 (2022.10.6) · OpenAI 함수 호출 (2023.6.13) · Anthropic computer use (2024.10.22, 픽셀 세기 훈련: anthropic.com/news/developing-computer-use) · MCP (2024.11.25, anthropic.com/news/model-context-protocol).
- 시나리오·도구 이름은 개념 예시.

## 06 웹앱 vs 데스크탑 (s-wd)
- Claude Code 플랫폼 비교(CLI·Desktop·IDE·Web, 웹은 접속을 끊어도 계속): code.claude.com/docs/en/platforms
- Claude 데스크탑 Chat·Cowork·Code(로컬 폴더·컴퓨터 사용은 데스크탑 앱): academy.claude.com/courses/claude-101/claude-desktop-app-chat-cowork-code
- ChatGPT Work(데스크탑 앱에서 로컬 파일·앱·브라우저): help.openai.com/en/articles/20001275-chatgpt-work-and-codex
- Antigravity 2.0 / CLI / IDE / SDK: cloud.google.com/blog (2026.6.10 "Choosing your surface") · blog.google I/O 2026 (2026.5.19)
- 사례(학부모 안내문)는 개념 예시.

## 07 작동 방식 (s-fl)
- SVG 도식·애니메이션은 코드로 직접 작성. 시나리오는 개념 예시.
- 근거: 데스크탑 앱도 모델은 클라우드 API에서 실행, 도구 실행만 로컬(Claude Code Docs platforms) · 웹 에이전트는 클라우드 샌드박스/가상 컴퓨터에서 실행(Claude Code on the web, Codex Cloud, ChatGPT agent).

## 08 Gemini 웹앱 vs Antigravity (s-gm)
- 로고: Gemini sparkle (gstatic.com/lamda/images, gemini.google 공식 페이지) · Antigravity 로고 (antigravity.google/assets/image/antigravity-logo.png). 상표 © Google. 교육용 발표에서 제품 식별 목적으로만 사용.
- Gemini Spark(24/7 클라우드 에이전트, Gemini 3.5, Antigravity 하네스 기반): blog.google/innovation-and-ai/products/gemini-app/next-evolution-gemini-app (2026.5.19) · blog.google I/O 2026 100가지 발표.
- Gemini macOS 앱 Spark 로컬 파일 작업(2026.6.30, Ultra·영어): gemini.google/release-notes
- Antigravity 2.0 / IDE / CLI: cloud.google.com/blog "Choosing your surface" (2026.6.10)

## 09 피클 · 뮤즈 (s-pm)
- 아이콘: Pickle 앱 아이콘(App Store id 6795790129) © Pickle · Muse from Meta 앱 아이콘(App Store id 6760173601) © Meta
- 영상(YouTube 임베드): 크랩 KLAB「한국을 뒤집어 놓은 AI 비서의 정체｜크랩」INzmDe0wrGM · Muse 공식「Take the full tour of Muse」wHn0hTjvFoo
- 수치·사실: 연합뉴스 yna.co.kr/view/AKR20261113158900017 · Korea Herald koreaherald.com/article/10958329 (약 70만 명, 2026.12.3) · 헤럴드경제 biz.heraldcorp.com/article/10966479 (11월 MAU, 모바일인덱스) · 한국경제 hankyung.com/article/2026111574381 · pickle.com
- Muse: about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/ · axios.com/2026/09/08/meta-debuts-muse-personal-ai-agent · Reuters · AP
- KTX 예매 시나리오, 좌석·금액(59,800원)은 구조 설명용 개념 예시. 뮤즈의 비밀번호 저장 위치는 공식 확인되지 않아 표시하지 않음.

## 10 스킬이 뭔가요 (s-sk)
- 정의·구조·지원 제품: agentskills.io (Agent Skills 공개 표준 — "SKILL.md가 든 폴더", "한 번 만들어 여러 에이전트에서 재사용")
- 영상(YouTube 임베드): Anthropic 공식「Creating custom Skills with Claude」kS1MJFZWMq4 (48초)
- 로고: Claude · OpenAI · Cursor · GitHub Copilot — Simple Icons(CC0) 경로, 상표 © 각 회사 / Gemini · Antigravity © Google
- 가정통신문 매뉴얼은 설명용 개념 예시

## 11 스킬 시뮬레이션 (s-ks)
- AI 캐릭터·책장·지침서·결과 종이 모두 코드(SVG/CSS)로 직접 그림. 외부 이미지 없음.
- 가정통신문 내용, 학교 이름·날짜·연락처는 가상의 개념 예시.

## 12 MCP · 플러그인 (s-mc)
- MCP 정의·USB-C 비유: modelcontextprotocol.io/docs/getting-started/intro
- 기증·채택 현황: anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation (2025.12.9, 공개 MCP 서버 1만 개 이상, ChatGPT·Cursor·Gemini·Microsoft Copilot·VS Code 채택)
- 플러그인 정의: docs.claude.com/en/docs/claude-code/plugins (스킬·에이전트·훅·MCP 서버를 묶은 폴더)
- 영상(YouTube 임베드): IBM Technology「What is MCP? Integrate AI Agents with Databases & APIs」eur8dUO9mvE
- 로고: Google Calendar·Google Drive·Gmail·Notion·Slack·GitHub·Figma·Google Chrome — Simple Icons(CC0) 경로, 상표 © 각 회사
- 로봇·상자 그림은 코드로 직접 그림. "학교 업무 플러그인"은 개념 예시

## 13 MCP 시뮬레이션 (s-ag)
- 로고: YouTube · Canva · Google Classroom — Simple Icons(CC0) 경로, 상표 © 각 회사
- 로봇·앱 화면·활동지 그림은 코드로 직접 그림. 영상 제목·학급·시간은 가상의 개념 예시이며, 실제 연결 방식은 제품마다 다름

## 14 · 컨텍스트 — AI의 책상 (s-cx)
- Anthropic, "Effective context engineering for AI agents" (2025-09-29): https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
  - 컨텍스트 = 한정된 자원(attention budget), context rot 개념
  - 해결법: compaction, structured note-taking(NOTES.md·할 일 목록), sub-agent(요약 1,000~2,000토큰 반환), just-in-time 컨텍스트
  - 포켓몬 플레이 사례(노트로 수천 단계 진행 유지) — 발표 노트에만 사용
- 로봇·책상·아이콘 그림: 코드(SVG/CSS)로 직접 제작

## 15 · 컨텍스트 시뮬레이션 — AI는 「메멘토」의 주인공 (s-mm)
- 모티프: 영화 「메멘토」(Memento, 2000, 감독 크리스토퍼 놀란) — 주인공의 전향성 기억상실, 사진·메모·문신 장치 (Wikipedia 확인). 포스터·스틸컷은 쓰지 않고 장면을 코드(SVG/CSS)로 새로 그림
- 기법 근거: Anthropic, "Effective context engineering for AI agents" (2025-09-29) — structured note-taking
- 폰트: Nanum Pen Script, Nanum Myeongjo (Google Fonts, SIL OFL)
- 로고: YouTube, Canva, GitHub (Simple Icons, © 각 회사)
- 예고편: "Memento 2000 | Official Trailer | HD", Syncopy Inc. (놀란 감독 제작사 공식 채널), https://www.youtube.com/watch?v=xpmSH3nx6Sw (2분 18초, 임베드 허용 확인)

## 16 · IDE vs CLI — 같은 AI, 두 가지 작업 화면 (s-ic)
- IDE 화면: Google Antigravity 공식 제품 이미지 `assets/image/product/artifacts.jpg` (https://antigravity.google/product/antigravity-ide/) © Google → `assets/shots/agy-ide.jpg` (가로 1400으로 축소)
- CLI 화면: Google Antigravity 공식 제품 이미지 `assets/image/product/antigravity-cli/hero.png` (https://antigravity.google/product/antigravity-cli/) © Google → `assets/shots/agy-cli.jpg` (가로 1400, JPEG 변환)
- 기능 설명 근거: 위 두 공식 제품 페이지 문구 (IDE: 편집기·터미널·브라우저를 넘나드는 에이전트, 결과물 검토 / CLI: 터미널 중심, 자연어, 서브에이전트 병렬, 가장 가벼운 방식)
- "시각 작업은 IDE, 맡기는 일은 CLI"는 발표자 정리(해석)
- (수정 2026-12-13) 16장 화면을 발표자 본인의 실제 작업 캡처로 교체: `assets/shots/my-ide.jpg`(영상 카드 제작 대화 화면), `assets/shots/my-cli.jpg`(터미널 CLI 서비스 점검 보고). 공식 이미지는 `_backup-…/agy-*.official.jpg`로 보관

## 17. 바이브코딩 시뮬레이션 (s-vb)
- 룰렛·IDE·터미널 화면: 코드(SVG/CSS)로 직접 제작한 재현 화면. 외부 이미지·폰트 추가 없음.
- 효과음: Web Audio API로 생성한 짧은 틱 소리.

## 18. 바이브코딩이란? (s-vc)
- 인용: Andrej Karpathy, X 게시물 (2025-02-02) — "There's a new kind of coding I call \"vibe coding\"..." (원문 인용: Business Insider 2025-11, threadreaderapp 1886192184808149383)
- Collins Dictionary Word of the Year 2025: https://blog.collinsdictionary.com/language-lovers/collins-word-of-the-year-2025-ai-meets-authenticity-as-society-shifts/
- X 로고: 게시물 출처 표시용 단색 아이콘(코드로 그림). 프로필은 이니셜로 대체(사진 미사용).

## 19. 실제 사례 · 클래스똑딱 (s-cd)
- 앱 목록·분류(수업 9 · 업무 6 · 기타 3, 제작자 AI찬우쌤 18개): https://classddok.com/apps (2026-12-13 확인)
- 앱 썸네일 `assets/shots/cd/*.jpg`: classddok.com 앱 대표 이미지 및 제작자 본인 YouTube 영상 썸네일(축소)
- 똑딱작업실 첫 화면 `assets/shots/tt/tt-home.jpg`: 공개 첫 화면 직접 캡처 (/app 화면은 자동 접속 차단으로 캡처하지 않음)
- `screen-after.jpg`, `intro.mp4`, `app-icon-256.png`: https://github.com/ARTHONG1/ttokttak-workspace 공식 README 자료
- QR `qr-classddok.svg`: https://classddok.com 을 qrcode(npm)로 생성

## 20. 실제 사례 · ACE 플랜 (s-ace)
- 게임: https://arthong1.github.io/rabbit-heaven/ (ARTHONG1 제작). `assets/shots/ace/heaven·hell·exile·menu.jpg`는 실제 게임 화면 직접 캡처(2026-12-13, 세계 화면은 혼자 모드 `?solo`에서 촬영)
- 기능·숫자(초등학교 6,286곳, 방당 100명, 대결 5종): github.com/ARTHONG1/rabbit-heaven README
- 하루 타임라인: 같은 저장소 커밋 기록(2026-12-12 09:52 첫 배포 ~ 12-13)
- `abyss.webp`: Abyssal Garden © 2026 Maksymilian Dendura (Noniv), MIT License (rabbit-heaven/story 페이지 게시본)
- 프롬프트 문구: rabbit-heaven/story/prompt.txt
- QR `qr-ace.svg`: qrcode(npm)로 생성, 화면 캡처에서 판독 확인

## 21. 앱 해부도 · 다섯 가지 개념
- Gemini 로고: 기존 assets/logos/gemini-sparkle.svg 재사용
- 칭찬 게시판·서버 코드·DB·API 응답은 모두 개념 설명용 시뮬레이션(실제 서버/Gemini 호출 없음). 화면 색만 localStorage(ace-deck-an-color)에 실제 저장, 슬라이드를 떠나면 삭제

## 22. 프론트엔드 · HTML CSS JS (s-fe)
- 로고: HTML5 · CSS3 · JavaScript · Google Chrome — Simple Icons(CC0) 경로(색은 각 언어 대표색 적용), 상표 © 각 소유자(HTML5 로고 W3C CC BY 3.0)
- 코드·미리보기는 설명용 예시(칭찬 게시판, 21번과 동일 예시)

## 23. 프론트엔드 시뮬레이션 (s-fs)
- 코드·화면·AI 요청은 모두 설명용 시뮬레이션(실제 AI 호출 없음). 미리보기는 슬라이드 안 실제 DOM·CSS로 그림

## 24. 백엔드란? (s-be)
- 정의·역할 근거: MDN “Introduction to the server side” (server-side programming = back-end scripting; 요청→처리→응답, DB·세션·권한)
- 확인·저장·보관은 설명용 묶음(공식 분류 아님). 아이콘은 직접 그린 SVG

## 25. 앞면과 뒷면 · 프론트엔드와 백엔드 (s-fb)
- 휴대폰·서버·반 전체 연결은 모두 CSS/SVG로 그린 설명용 시뮬레이션(실제 서버 호출 없음)

## 26. 로컬스토리지와 데이터베이스 (s-st) · 2026-12-13 재구성
- localStorage(출처별 · 문자열 값 · 보통 약 5MB): MDN Web Storage API
- 유튜브 예시(음량 설정 vs 구독·댓글)는 원리 설명용 일반 예시이며 실제 서비스의 저장 방식 전부를 뜻하지 않음
- 휴대폰 · 서랍 · 장부 · 서버 · 비교 아이콘은 직접 그린 HTML/CSS/SVG

## 27. 음량은 내 폰에만, 댓글은 친구 폰에도? (s-sx)
- 영상 서비스의 동작을 단순화한 예시. 브라우저별 음량과 공개 댓글을 가상으로 처리하며 네트워크나 실제 사이트 데이터는 변경하지 않음.
- [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) · [MDN 서버 측 웹 프로그래밍](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Introduction)
- 고래 일러스트, 기기, 서랍, 서버, DB, 화면 전환은 이 발표용으로 직접 제작한 SVG 및 JavaScript.

## 28. API란? (s-api) · 29. 고래 퀴즈로 보는 웹앱의 다섯 역할 (s-ais)
- [MDN API](https://developer.mozilla.org/en-US/docs/Glossary/API) · [Gemini API 키](https://ai.google.dev/gemini-api/docs/api-key) · [요금](https://ai.google.dev/gemini-api/docs/pricing) · [이미지 이해](https://ai.google.dev/gemini-api/docs/image-understanding) · [구조화된 출력](https://ai.google.dev/gemini-api/docs/structured-output)
- Google Maps와 카카오 로그인 예시의 로고: [Simple Icons v13](https://github.com/simple-icons/simple-icons/tree/13.0.0/icons) Google Maps · KakaoTalk (색상 적용). OpenAI, Gemini, Claude는 기존 로고 사용. 상표는 각 권리자 소유.
- 날씨와 퀴즈 내용은 예시. 27쪽의 고래 SVG를 재사용하고, 두 기기·서버·브라우저 저장소·데이터베이스·입체 구체와 전송 효과는 HTML/SVG·Canvas·JS로 직접 제작함. 저장 방식의 출처는 27쪽과 동일. 실제 모델 내부 구조를 재현한 것이 아니며 API 호출·인증·과금·데이터 저장 없음.
