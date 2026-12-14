// 32 · 회사별 대표 AI API 모델 비교 탐색기 (순수 코드 SVG 로고 + 실시간 Canvas 5축 레이더 + 공식 2026.12 단가)
(() => {
  const slide = document.querySelector('#s-api-models');
  if (!slide) return;
  const $ = s => slide.querySelector(s);

  // 순수 인라인 SVG 브랜드 로고 5종 (외부 이미지 의존 0)
  const LOGOS = {
    google: `<svg viewBox="0 0 192 192" aria-hidden="true"><defs><linearGradient id="amGemG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4285F4"/><stop offset="50%" stop-color="#76e6ff"/><stop offset="100%" stop-color="#c084fc"/></linearGradient></defs><path fill="url(#amGemG)" d="M164.93 86.68c-13.56-5.84-25.42-13.84-35.6-24.01-10.17-10.17-18.18-22.04-24.01-35.6-2.23-5.19-4.04-10.54-5.42-16.02C99.45 9.26 97.85 8 96 8s-3.45 1.26-3.9 3.05c-1.38 5.48-3.18 10.81-5.42 16.02-5.84 13.56-13.84 25.43-24.01 35.6-10.17 10.16-22.04 18.17-35.6 24.01-5.19 2.23-10.54 4.04-16.02 5.42C9.26 92.55 8 94.15 8 96s1.26 3.45 3.05 3.9c5.48 1.38 10.81 3.18 16.02 5.42 13.56 5.84 25.42 13.84 35.6 24.01 10.17 10.17 18.18 22.04 24.01 35.6 2.24 5.2 4.04 10.54 5.42 16.02A4.03 4.03 0 0 0 96 184c1.85 0 3.45-1.26 3.9-3.05 1.38-5.48 3.18-10.81 5.42-16.02 5.84-13.56 13.84-25.42 24.01-35.6 10.17-10.17 22.04-18.18 35.6-24.01 5.2-2.24 10.54-4.04 16.02-5.42A4.03 4.03 0 0 0 184 96c0-1.85-1.26-3.45-3.05-3.9-5.48-1.38-10.81-3.18-16.02-5.42"/></svg>`,
    openai: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34d399" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>`,
    anthropic: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#f59e0b" d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"/></svg>`,
    deepseek: `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#818cf8" d="M11 36c3-13 15-21 29-19 7 1 12 6 15 12-5-2-9-1-12 2 5 1 9 4 11 8-9 7-21 10-33 6-7-2-11-5-10-9z"/><path fill="#c7d2fe" d="M19 37c6 4 15 5 24 2-6 5-15 6-23 3-2-1-2-3-1-5z"/><circle cx="24" cy="28" r="2.8" fill="#0b1024"/><path d="M51 29c4-6 8-7 10-4-3 3-4 6 0 10-4 1-8-1-10-6z" fill="#a5b4fc"/></svg>`,
    xai: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="23" fill="none" stroke="#f472b6" stroke-width="5" stroke-dasharray="116 28" stroke-linecap="round"/><path d="M19 45L45 19" stroke="#f8fafc" stroke-width="6.5" stroke-linecap="round"/><path d="M24 21L41 44" stroke="#f472b6" stroke-width="5.5" stroke-linecap="round"/></svg>`
  };

  // 2026.12 공식 API 문서 기반 5대 회사 대표 모델 데이터
  // scores: [추론·지능, 응답속도, 가성비, 멀티모달, 코딩·글쓰기] (0~100 상대 지표)
  const VENDORS = [
    {
      id: 'google', company: 'Google', family: 'Gemini 4', badge: '무료 티어 ✓',
      c1: '#60a5fa', c2: '#76e6ff', sub: 'Flash-Lite · Hydrogen · Carbon',
      models: [
        {
          short: '4 Hydrogen', tier: '표준 · 무료 O', name: 'Gemini 4 Hydrogen',
          tagline: '무료 티어로 시작해 사진·영상·검색 연동까지 가장 쉽게 붙이는 만능 API',
          inP: '$1.50', outP: '$7.50', free: '무료 티어 ✓', ctx: '1M 토큰',
          krw: '고래 퀴즈 100회 생성 시 약 ₩200 미만 (무료 한도 내 ₩0)',
          costPos: 34, scores: [84, 88, 86, 98, 86],
          pros: [
            '<strong>무료 API 티어</strong>가 있어 교사 연수·프로토타입 실습 부담이 가장 적음',
            '<strong>1M 긴 컨텍스트</strong>와 사진·영상·음성 멀티모달 처리에 매우 강함',
            'Google 검색 그라운딩·구조화 출력(JSON)을 기본 도구로 지원'
          ],
          cons: [
            '<strong>무료 티어 입력 데이터</strong>는 Google 제품 개선에 활용될 수 있음',
            '학생 개인정보가 담긴 자료는 반드시 유료 티어 또는 비식별 처리 필요',
            '복잡한 최상위 추론이 필요하면 상위 모델(Neon · Carbon)로 전환 필요'
          ],
          rec: '사진·음성 기반 과학 퀴즈 앱, 바이브코딩 첫 API 실습'
        },
        {
          short: '3.5 Flash-Lite', tier: '초고속 · 초저가', name: 'Gemini 3.5 Flash-Lite',
          tagline: '30명이 동시에 눌러도 1초 안에 답하는 교실 대량 호출 특화 모델',
          inP: '$0.30', outP: '$2.50', free: '무료 티어 ✓', ctx: '1M 입력 / 64K',
          krw: '단어 퀴즈·채점 100회 생성 시 약 ₩50 미만 (무료 한도 내 ₩0)',
          costPos: 14, scores: [66, 99, 97, 82, 70],
          pros: [
            '<strong>가장 빠른 응답 속도</strong>와 매우 저렴한 단가($0.30 / $2.50)',
            '무료 티어 제공으로 학급 단위 체험 앱 테스트에 최적화',
            '1M 긴 입력을 받으면서도 지연 시간이 짧아 실시간 앱에 유리'
          ],
          cons: [
            '깊은 다단계 추론이나 정교한 서술형 첨삭 품질은 상위 모델보다 낮음',
            '출력 길이 상한이 64K로 Gemini 4 통합 1M 출력 대비 짧음',
            '무료 티어 사용 시 데이터 정책 확인 필수'
          ],
          rec: '받아쓰기 자동 채점, OX 퀴즈, 실시간 단답 피드백 앱'
        },
        {
          short: '4 Carbon', tier: '최상위 추론', name: 'Gemini 4 Carbon',
          tagline: '긴 문서 분석·복잡한 수업 설계·에이전트 작업용 Google 플래그십',
          inP: '$4.00', outP: '$20.00', free: '유료 전용', ctx: '1M 통합 윈도우',
          krw: '긴 보고서 심층 분석 100회 시 약 ₩3,000~₩5,000대',
          costPos: 74, scores: [97, 62, 54, 98, 95],
          pros: [
            '<strong>최상위 추론·멀티모달 이해</strong>로 긴 탐구 보고서·자료 분석에 탁월',
            '유료 API 기본 정책상 입력 데이터가 <strong>모델 학습에 사용되지 않음</strong>',
            '코드 실행·검색·컴퓨터 사용 등 에이전트 도구와 높은 호환성'
          ],
          cons: [
            '무료 티어 미지원 — 결제 계정 연결 및 예산 상한 설정 필수',
            '사고(thinking) 토큰까지 출력 단가($20)로 과금되어 비용 관리 필요',
            '단순 퀴즈 앱에 쓰면 응답이 느리고 과금 효율이 떨어짐'
          ],
          rec: '복잡한 루브릭 채점, 긴 교육과정 문서·연구 보고서 분석'
        }
      ]
    },
    {
      id: 'openai', company: 'OpenAI', family: 'GPT-6', badge: '$0.10 ~ $8',
      c1: '#34d399', c2: '#6ee7b7', sub: 'Luna · Sol · Astra',
      models: [
        {
          short: 'GPT-6.2 Sol', tier: '주력 표준', name: 'GPT-6.2 Sol',
          tagline: '일상 앱·코딩·에이전트까지 가장 참고자료가 많은 표준 API',
          inP: '$2.00', outP: '$10.00', free: '유료 (선불)', ctx: '1.05M 토큰',
          krw: '퀴즈·피드백 100회 생성 시 약 ₩300~₩500대',
          costPos: 45, scores: [90, 84, 78, 90, 92],
          pros: [
            '<strong>전 세계 표준 생태계</strong> — 바이브코딩 시 예제·코드 호환성 최상',
            '이미지 생성(GPT-Image)·실시간 음성(GPT-Realtime)까지 한 계정에서 통합',
            '프롬프트 캐싱($0.10)과 Batch API(50% 할인)로 대량 비용 절감 가능'
          ],
          cons: [
            '<strong>ChatGPT 월 구독과 완전 별도</strong> — API 크레딧을 따로 선불 충전해야 함',
            '무료 API 티어가 없어 처음부터 카드 등록 필요',
            '실시간 음성(Realtime)·이미지 생성은 별도 단가로 요금이 빠르게 증가'
          ],
          rec: '안정적인 범용 교실 웹앱, 영어 말하기·실시간 음성 튜터 앱'
        },
        {
          short: 'GPT-6 Luna', tier: '초저가 고속', name: 'GPT-6 Luna',
          tagline: '100만 입력 토큰 $0.10 — 대규모 학급·전교생용 초경량 API',
          inP: '$0.10', outP: '$0.50', free: '유료 (선불)', ctx: '1.05M 토큰',
          krw: '단답 퀴즈·분류 1,000회 호출해도 약 ₩100 안팎',
          costPos: 6, scores: [68, 98, 99, 76, 74],
          pros: [
            '<strong>입력 $0.10 / 출력 $0.50</strong>의 파격적인 초저가 단가',
            '1.05M 긴 컨텍스트를 유지하면서도 즉각적인 응답 속도 제공',
            '배치 API 적용 시 절반($0.05 / $0.25)으로 대량 채점 비용 최소화'
          ],
          cons: [
            '고난도 수학 풀이·복잡한 교육과정 설계에는 상위 모델(Sol·Astra) 필요',
            '선불 크레딧 충전 없이는 호출 불가',
            '복잡한 지시문을 길게 주면 형식 준수력이 상위 모델보다 떨어질 수 있음'
          ],
          rec: '전교생 동시 접속 단어장·형성평가·문장 분류 앱'
        },
        {
          short: 'GPT-6.3 Astra', tier: '최상위 플래그십', name: 'GPT-6.3 Astra',
          tagline: '오디오 이해·컴퓨터 사용·최고난도 추론까지 담은 OpenAI 최상위 모델',
          inP: '$8.00', outP: '$40.00', free: '유료 (선불)', ctx: '1.05M 토큰',
          krw: '복잡한 분석 100회 시 약 ₩6,000~₩12,000대 (고단가 주의)',
          costPos: 96, scores: [99, 58, 35, 96, 97],
          pros: [
            '<strong>최고 수준의 추론·오디오 이해·에이전트 도구 실행</strong> 능력',
            '추론 강도(low~max)를 조절해 난이도별 품질 제어 가능',
            '고난도 코딩·수리·과학 문제 검증 정확도가 최상위권'
          ],
          cons: [
            '<strong>출력 $40/1M 토큰</strong>으로 단가가 매우 높아 학급 공용 앱엔 부담 큼',
            '호출 제한 없이 열어 두면 단시간에 요금 폭탄 위험',
            '일반 교실 퀴즈·요약 용도에는 과스펙(Sol·Luna로 충분)'
          ],
          rec: '교사 전용 고난도 문항 검토, 복잡한 코드·데이터 정밀 분석'
        }
      ]
    },
    {
      id: 'anthropic', company: 'Anthropic', family: 'Claude 5.5', badge: '글쓰기·코딩',
      c1: '#f59e0b', c2: '#fcd34d', sub: 'Haiku · Sonnet · Opus',
      models: [
        {
          short: 'Sonnet 5.5', tier: '균형 최강', name: 'Claude Sonnet 5.5',
          tagline: '자연스러운 한국어 피드백과 바이브코딩 신뢰도의 대표 주자',
          inP: '$2.00', outP: '$10.00', free: '유료 (선불)', ctx: '대용량 200K+',
          krw: '독서록·글쓰기 피드백 100회 생성 시 약 ₩350~₩550대',
          costPos: 45, scores: [91, 86, 78, 82, 97],
          pros: [
            '<strong>한국어 문장력·어조가 자연스러워</strong> 학생 피드백·생활기록부 문구 보조에 강함',
            '지시문(프롬프트) 준수력과 코드 생성 안정성이 매우 높음',
            '프롬프트 캐시 히트($0.10) 활용 시 반복 지침 비용을 95% 절감'
          ],
          cons: [
            '<strong>무료 API 티어 없음</strong> — Claude Pro 구독과 별도로 콘솔 충전 필요',
            '자체 이미지·영상·음성 생성 API는 제공하지 않아 타 API와 조합 필요',
            '단순 반복 작업에 쓰면 Haiku 대비 비용이 20배 높음'
          ],
          rec: '국어 글쓰기 첨삭, 독서록 피드백, 깔끔한 교사용 웹앱 제작'
        },
        {
          short: 'Haiku 5.5', tier: '초저가 고속', name: 'Claude Haiku 5.5',
          tagline: 'Claude 특유의 깔끔한 문장력을 $0.10 초저가로 빠르게 쓰는 모델',
          inP: '$0.10', outP: '$0.50', free: '유료 (선불)', ctx: '100K 기본',
          krw: '짧은 분류·문항 생성 1,000회 호출 시 약 ₩100 안팎',
          costPos: 6, scores: [70, 98, 98, 72, 82],
          pros: [
            '<strong>입력 $0.10 / 출력 $0.50</strong>(100K 이하)로 압도적 가성비와 초고속 응답',
            '분류·핵심 추출·짧은 안내 문구 생성에서 높은 지시 준수율',
            '실시간 대화형 학습 도구의 1차 응답·라우팅에 매우 적합'
          ],
          cons: [
            '프롬프트가 100K 토큰을 넘으면 단가가 5배($0.50 / $2.50)로 상승',
            '복잡한 추론이나 긴 논술 심층 첨삭에는 Sonnet·Opus 필요',
            '무료 티어 없음'
          ],
          rec: '실시간 퀴즈 힌트, 학생 의견 분류, 빠른 요약 도구'
        },
        {
          short: 'Opus 5.5', tier: '고난도 코딩·지식', name: 'Claude Opus 5.5',
          tagline: '장기 에이전트 코딩과 깊이 있는 문서·지식 분석용 상위 모델',
          inP: '$4.00', outP: '$20.00', free: '유료 (선불)', ctx: '대용량 200K+',
          krw: '심층 문서 분석 100회 시 약 ₩3,000~₩5,000대',
          costPos: 74, scores: [96, 68, 55, 82, 99],
          pros: [
            '<strong>복잡한 바이브코딩·장기 에이전트 작업</strong>에서 최상위 안정성',
            '긴 교육 자료의 맥락을 꼼꼼히 파악해 논리적 피드백 작성',
            'Batch API(50% 할인)로 야간 일괄 채점·분석 비용 절감 가능'
          ],
          cons: [
            'Sonnet 5.5 대비 2배 단가($4 / $20), Fable 5.2($8 / $40)는 4배 단가',
            '이미지·음성 생성 기능 미지원',
            '일반 교실 웹앱 실시간 호출용으로는 속도와 비용 부담이 큼'
          ],
          rec: '복잡한 프로그램 자동 설계, 긴 논술·연구 보고서 정밀 검토'
        }
      ]
    },
    {
      id: 'deepseek', company: 'DeepSeek', family: 'DeepSeek-V4', badge: '초가성비',
      c1: '#818cf8', c2: '#a5b4fc', sub: 'V4.1 Flash · V4 Pro',
      models: [
        {
          short: 'V4.1 Flash', tier: '초저가 · 비전 O', name: 'DeepSeek-V4.1 Flash',
          tagline: '오프피크 $0.15 / $0.60 — 1M 컨텍스트와 비전까지 지원하는 가성비 강자',
          inP: '$0.30', outP: '$1.20', free: '유료 (야간 50%↓)', ctx: '1M 토큰',
          krw: '퀴즈 100회 생성 시 약 ₩30~₩60대 (오프피크 반값)',
          costPos: 12, scores: [84, 82, 98, 80, 86],
          pros: [
            '<strong>압도적 가성비</strong> — 오프피크(야간·주말) $0.15 / $0.60, 캐시 히트 $0.003',
            '<strong>OpenAI · Anthropic API 포맷 모두 호환</strong>되어 기존 코드 주소만 바꾸면 동작',
            '1M 긴 컨텍스트 + 이미지 이해(Vision) + 사고 모드 온/오프 지원'
          ],
          cons: [
            '<strong>해외 서버 데이터 보관·보안 정책</strong>상 학생·학교 자료 전송은 비권장',
            '피크 시간대(주간) 단가 2배 및 트래픽 혼잡 시 지연 발생 가능',
            '한국 교육 현장 고유 맥락·표현 자연스러움은 상위 모델 대비 편차 있음'
          ],
          rec: '공개 자료 기반 대량 퀴즈 생성·번역·개인 개발 테스트'
        },
        {
          short: 'V4 Pro', tier: '고성능 추론', name: 'DeepSeek-V4 Pro',
          tagline: '타사 플래그십의 1/5 가격으로 깊은 수학·코딩 추론을 수행하는 모델',
          inP: '$1.32', outP: '$3.96', free: '유료 (야간 50%↓)', ctx: '1M 토큰',
          krw: '고난도 추론 100회 시 약 ₩250~₩450대 (타사 대비 초저렴)',
          costPos: 26, scores: [93, 66, 94, 30, 91],
          pros: [
            '타사 최상위 추론 모델 대비 <strong>5~10배 저렴한 출력 단가($3.96)</strong>',
            '수학·논리·알고리즘 코딩 추론 성능이 가격 대비 매우 뛰어남',
            'OpenAI · Anthropic 호환 인터페이스로 기존 앱에 쉽게 교체 가능'
          ],
          cons: [
            '<strong>이미지(Vision) 입력 미지원</strong> — 텍스트 전용으로만 사용 가능',
            '학생 개인정보·학교 내부 문서 처리 용도로는 보안 검토상 부적합',
            '동시 요청 한도(500)가 Flash(2500)보다 낮고 응답이 다소 느림'
          ],
          rec: '공개 수학·과학 문제 풀이 검증, 개인 코딩 보조(비식별·공개 자료)'
        }
      ]
    },
    {
      id: 'xai', company: 'xAI', family: 'Grok 4', badge: '텍스트+영상',
      c1: '#f472b6', c2: '#fbcfe8', sub: 'Grok 4.3 · 4.7 · Imagine',
      models: [
        {
          short: 'Grok 4.7', tier: '플래그십', name: 'Grok 4.7',
          tagline: '코딩·도구 호출에 강하고 출력 단가가 합리적인 xAI 플래그십',
          inP: '$2.00', outP: '$6.00', free: '유료 (선불)', ctx: '500K 토큰',
          krw: '퀴즈·분석 100회 생성 시 약 ₩250~₩400대',
          costPos: 36, scores: [92, 82, 82, 86, 91],
          pros: [
            '플래그십급 성능이면서도 <strong>출력 단가($6.00)가 타사 대비 합리적</strong>',
            '같은 API 계정으로 <strong>이미지(Imagine 2.0)·영상(Video 1.5) 생성</strong>까지 연동 가능',
            '에이전트 도구 호출과 OpenAI 호환 SDK 지원으로 연동 간편'
          ],
          cons: [
            '무료 API 티어 없음',
            '200K 토큰을 초과하는 롱컨텍스트 요청 시 <strong>전체 단가가 2배($4/$12)</strong>로 상승',
            '한국 교육 현장 참고 예제·커뮤니티 자료는 OpenAI·Google보다 적음'
          ],
          rec: '텍스트 + 이미지·영상 생성을 한 번에 붙이는 창작 수업 앱'
        },
        {
          short: 'Grok 4.3', tier: '1M 가성비', name: 'Grok 4.3',
          tagline: '1M 긴 컨텍스트를 $1.25 / $2.50으로 다루는 장문 처리 특화 모델',
          inP: '$1.25', outP: '$2.50', free: '유료 (선불)', ctx: '1M 토큰',
          krw: '긴 자료 요약 100회 생성 시 약 ₩150~₩250대',
          costPos: 20, scores: [82, 88, 89, 80, 82],
          pros: [
            '<strong>1M 롱컨텍스트</strong>와 저렴한 출력 단가($2.50)로 장문 요약 가성비 우수',
            '빠른 응답 속도와 OpenAI 호환 포맷 지원',
            '캐시 입력($0.20) 활용 시 반복 자료 조회 비용 절감'
          ],
          cons: [
            '200K 초과 요청 시 단가 2배($2.50 / $5.00) 적용 주의',
            '최고난도 추론·코딩 정확도는 Grok 4.7 대비 한 단계 낮음',
            '무료 티어 없음'
          ],
          rec: '긴 공개 자료 요약, 빠른 멀티미디어 수업 보조 앱'
        }
      ]
    }
  ];

  const AXES = ['추론·지능', '응답 속도', '가성비', '멀티모달', '코딩·글쓰기'];
  const dock = $('#amDock');
  const tabsWrap = $('#amTabs');
  const radarCv = $('#amRadar');
  const rCtx = radarCv.getContext('2d');

  let vIdx = 0, mIdx = 0;
  let curScores = [80, 80, 80, 80, 80];
  let targetScores = [84, 88, 86, 98, 86];
  let raf = 0;

  // 상단 5개 회사 도크 렌더링
  const vendorBtns = VENDORS.map((v, i) => {
    const btn = document.createElement('button');
    btn.className = 'am-vendor';
    btn.style.setProperty('--c1', v.c1);
    btn.innerHTML = `
      <div class="am-v-top">
        <div class="am-v-logo">${LOGOS[v.id]}</div>
        <span class="am-v-badge">${v.badge}</span>
      </div>
      <div class="am-v-name"><b>${v.company}</b><span>${v.family}</span></div>
      <div class="am-v-sub">${v.sub}</div>
    `;
    btn.onclick = () => selectVendor(i, 0);
    dock.append(btn);
    return btn;
  });

  function selectVendor(vi, mi = 0) {
    vIdx = vi; mIdx = mi;
    const v = VENDORS[vIdx];
    slide.style.setProperty('--brand', v.c1);
    slide.style.setProperty('--brand2', v.c2);
    vendorBtns.forEach((b, i) => b.classList.toggle('on', i === vIdx));

    // 세부 모델 탭 재생성
    tabsWrap.innerHTML = '';
    v.models.forEach((m, j) => {
      const t = document.createElement('button');
      t.className = 'am-tab' + (j === mIdx ? ' on' : '');
      t.innerHTML = `<b>${m.short}</b><small>${m.tier}</small>`;
      t.onclick = () => selectModel(j);
      tabsWrap.append(t);
    });
    selectModel(mIdx);
  }

  function selectModel(mi) {
    mIdx = mi;
    const v = VENDORS[vIdx];
    const m = v.models[mIdx];
    [...tabsWrap.children].forEach((el, j) => el.classList.toggle('on', j === mIdx));

    // 우측 브랜드 히어로 & 장단점
    $('#amHeroLogo').innerHTML = LOGOS[v.id];
    $('#amHeroKicker').textContent = `${v.company.toUpperCase()} API · ${m.tier}`;
    $('#amHeroName').textContent = m.name;
    $('#amHeroTag').textContent = m.tagline;
    $('#amPros').innerHTML = m.pros.map(p => `<li>${p}</li>`).join('');
    $('#amCons').innerHTML = m.cons.map(c => `<li>${c}</li>`).join('');
    $('#amRec').textContent = m.rec;

    // 좌측 비용·스펙
    $('#amInPrice').textContent = m.inP;
    $('#amOutPrice').textContent = m.outP;
    const freeEl = $('#amFree');
    freeEl.textContent = m.free;
    freeEl.classList.toggle('free', m.free.includes('✓'));
    $('#amCtx').textContent = m.ctx;
    $('#amKrw').innerHTML = `💡 <strong>체감 비용:</strong> ${m.krw}`;
    $('#amScalePin').style.left = m.costPos + '%';
    $('#amScaleLabel').textContent = `입력 ${m.inP} / 출력 ${m.outP}`;

    targetScores = m.scores.slice();
  }

  function drawRadar() {
    const w = radarCv.width, h = radarCv.height;
    const cx = w / 2, cy = h / 2 + 8, maxR = 104;
    const v = VENDORS[vIdx];

    // 부드러운 점수 보간
    let moving = false;
    for (let i = 0; i < 5; i++) {
      const diff = targetScores[i] - curScores[i];
      if (Math.abs(diff) > 0.25) { curScores[i] += diff * 0.16; moving = true; }
      else curScores[i] = targetScores[i];
    }

    rCtx.clearRect(0, 0, w, h);

    // 4단계 오각형 거미줄
    for (let ring = 1; ring <= 4; ring++) {
      const r = (maxR * ring) / 4;
      rCtx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        i === 0 ? rCtx.moveTo(x, y) : rCtx.lineTo(x, y);
      }
      rCtx.closePath();
      rCtx.strokeStyle = ring === 4 ? 'rgba(190,212,248,.28)' : 'rgba(190,212,248,.13)';
      rCtx.lineWidth = ring === 4 ? 1.8 : 1.2;
      rCtx.stroke();
    }

    // 축 선 & 라벨
    rCtx.font = '800 17px Pretendard, sans-serif';
    rCtx.textAlign = 'center';
    rCtx.textBaseline = 'middle';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      rCtx.beginPath();
      rCtx.moveTo(cx, cy);
      rCtx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      rCtx.strokeStyle = 'rgba(190,212,248,.18)';
      rCtx.lineWidth = 1.2;
      rCtx.stroke();

      const lx = cx + Math.cos(a) * (maxR + 30);
      const ly = cy + Math.sin(a) * (maxR + 24);
      rCtx.fillStyle = '#d7e5fc';
      rCtx.fillText(AXES[i], lx, ly);
    }

    // 성능 다각형 채우기
    rCtx.beginPath();
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const r = (maxR * curScores[i]) / 100;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      pts.push([x, y, Math.round(curScores[i])]);
      i === 0 ? rCtx.moveTo(x, y) : rCtx.lineTo(x, y);
    }
    rCtx.closePath();
    rCtx.fillStyle = v.c1 + '38';
    rCtx.fill();
    rCtx.strokeStyle = v.c2;
    rCtx.lineWidth = 3;
    rCtx.shadowColor = v.c1;
    rCtx.shadowBlur = 16;
    rCtx.stroke();
    rCtx.shadowBlur = 0;

    // 꼭짓점 포인트
    for (const [x, y] of pts) {
      rCtx.beginPath();
      rCtx.arc(x, y, 5.5, 0, Math.PI * 2);
      rCtx.fillStyle = '#fff';
      rCtx.fill();
      rCtx.strokeStyle = v.c1;
      rCtx.lineWidth = 2.5;
      rCtx.stroke();
    }

    if (slide.classList.contains('active')) {
      raf = requestAnimationFrame(drawRadar);
    }
  }

  // 숫자 키 1~5로 회사 빠른 전환, 버튼 위 Space/Enter 충돌 방지
  slide.addEventListener('keydown', e => {
    if (e.target.closest('button') && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });
  addEventListener('keydown', e => {
    if (!slide.classList.contains('active')) return;
    if (['1', '2', '3', '4', '5'].includes(e.key)) {
      selectVendor(Number(e.key) - 1, 0);
    }
  });

  selectVendor(0, 0);
  window.HOOKS ||= {};
  HOOKS['s-api-models'] = {
    enter() { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawRadar); },
    leave() { cancelAnimationFrame(raf); }
  };
})();
