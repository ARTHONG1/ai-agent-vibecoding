// 30 · 인공지능, 껍데기를 벗겨 보면 — 3층 분해 · 두뇌 파일 · 껍데기 교체 · 웹 구독/API/로컬 재배치 시뮬레이션
(() => {
  const slide = document.querySelector('#s-aicore');
  if (!slide) return;
  const $ = s => slide.querySelector(s);
  const $$ = s => [...slide.querySelectorAll(s)];

  const el = {
    h2: $('h2'),
    run: $('#acRun'),
    reset: $('#acReset'),
    caption: $('.sx-caption'),
    rail: $('.sx-rail'),
    canvas: $('#acCanvas'),
    coreCv: $('#acCoreCv'),
    ui: $('#acLayerUI'),
    eng: $('#acLayerEng'),
    mod: $('#acLayerMod'),
    chatView: $('#acChatView'),
    myAppView: $('#acMyAppView'),
    chatTyped: $('#acChatTyped'),
    uiTitle: $('#acUiTitle'),
    uiFoot: $('#acUiFoot'),
    engLoad: $('#acEngLoad'),
    engStatus: $('#acEngStatus'),
    engOut: $('#acEngOut'),
    modFileName: $('#acModFileName'),
    modFileSize: $('#acModFileSize'),
    modWeights: $('#acModWeights'),
    modSmall: $('#acModSmall'),
    modLarge: $('#acModLarge'),
    zoneLocal: $('#acZoneLocal'),
    zoneCloud: $('#acZoneCloud'),
    zoneLocalFoot: $('#acZoneLocalFoot'),
    zoneCloudFoot: $('#acZoneCloudFoot'),
    netGate: $('#acNetGate'),
    netPill: $('#acNetPill'),
    focus: $('#acFocus'),
    focusKicker: $('#acFocusKicker'),
    focusTitle: $('#acFocusTitle'),
    focusDesc: $('#acFocusDesc'),
    btnSplit: $('#acBtnSplit'),
    btnSwap: $('#acBtnSwap'),
    modeBtns: $$('.ac-mode-card')
  };

  const TONE = { aqua: '#76e6ff', amber: '#ffd076', iris: '#c7abff', jade: '#64efbf', rose: '#ff94cb' };
  const duration = 48;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const set = (node, val) => { if (node && node.textContent !== String(val)) node.textContent = val; };

  const chapters = [
    [0, '완성품 채팅창', TONE.aqua],
    [4.5, '3층 분해', TONE.amber],
    [13, '두뇌 파일 실체', TONE.iris],
    [21, '껍데기 교체', TONE.aqua],
    [28.5, '웹 구독', TONE.rose],
    [34.5, 'AI API', TONE.iris],
    [41, '로컬 AI', TONE.jade]
  ];

  // 타임라인 내러티브: [시작초, H2, 하단 자막, 초점 색, 초점 키커, 초점 제목, 초점 설명]
  const timeline = [
    [
      0,
      'ChatGPT · Gemini, 진짜 인공지능은 어디 있을까요?',
      '평소엔 <strong class="c">채팅창 하나</strong>가 곧 인공지능처럼 보입니다.',
      TONE.aqua, 'STEP 01 · 완성품 서비스', '겉으로 보이는 건 채팅 앱',
      '우리가 매일 쓰는 ChatGPT·Gemini는 <strong>완성된 웹사이트</strong>입니다. 껍데기를 벗겨 안쪽 구조를 열어 볼까요?'
    ],
    [
      4.5,
      '채팅 껍데기를 벗겨 보면, 세 개의 층이 나타납니다.',
      '<strong class="c">① 껍데기(UI)</strong> · <strong class="y">② 실행 엔진</strong> · <strong class="v">③ 두뇌 파일(모델)</strong>로 나뉩니다.',
      TONE.amber, 'STEP 02 · 3층 구조 분해', 'UI · 엔진 · 모델은 따로 존재합니다',
      '화면(UI)은 스스로 생각하지 못합니다. <strong>실행 엔진</strong>이 질문을 넣어 <strong>두뇌 파일</strong>에서 답을 뽑아냅니다.'
    ],
    [
      13,
      '진짜 AI의 실체는 ‘거대한 두뇌 파일(모델)’입니다.',
      '컴퓨터 안에서 AI는 결국 <strong class="v">수 GB ~ 수백 GB짜리 거대한 숫자 파일</strong>입니다.',
      TONE.iris, 'STEP 03 · AI 모델의 실체', '마법이 아니라 거대한 파일 덩어리',
      '소형 모델은 <strong>3~8 GB(노트북 가능)</strong>, 초대형 모델은 <strong>수백 GB+(대형 GPU 서버실 필요)</strong> 크기입니다.'
    ],
    [
      21,
      '내 앱에 AI를 붙인다는 건, 껍데기를 바꾸는 일입니다.',
      '채팅창 대신 <strong class="c">내가 바이브코딩한 퀴즈 앱</strong>을 ①번 자리에 끼우면 됩니다.',
      TONE.aqua, 'STEP 04 · 껍데기 교체', '껍데기는 내가, 두뇌는 연결해서',
      '아래의 <strong>② 엔진</strong>과 <strong>③ 두뇌 파일</strong>은 그대로 두고, <strong>①번 화면</strong>만 우리 반 과학 퀴즈 앱으로 바꿉니다.'
    ],
    [
      28.5,
      '방식 ① 웹 구독 — 왜 내 앱에 못 붙일까요?',
      '웹 구독은 <strong class="p">①②③ 세 층이 모두 회사 안에 묶여</strong> 있어 사람이 직접 채팅만 합니다.',
      TONE.rose, 'MODE 01 · 웹 구독 (월정액)', '식당 가서 밥 사 먹기',
      'ChatGPT·Gemini 사이트 구독은 <strong>완성품 채팅창 이용권</strong>입니다. 내가 만든 앱에 코드로 연결할 수 없습니다.'
    ],
    [
      34.5,
      '방식 ② AI API — 내 앱에 초대형 두뇌를 빌려 쓰기',
      '<strong class="c">① 내 앱</strong>만 내 쪽에 두고, <strong class="v">② 엔진과 ③ 초대형 두뇌</strong>는 회사 서버에서 호출합니다.',
      TONE.iris, 'MODE 02 · AI API (종량제)', '거대 주방에서 배달받아 내 가게 손님에게',
      '내 PC 사양과 무관하게 <strong>최상급 대형 모델</strong>을 연결합니다. 대신 <strong>인터넷이 필요</strong>하고 <strong>쓴 만큼 별도 과금</strong>됩니다.'
    ],
    [
      41,
      '방식 ③ 로컬 AI — 두뇌 파일을 내 컴퓨터에 직접 두기',
      '<strong class="g">①②③ 세 층 모두 내 컴퓨터 안</strong>에서 돌아가므로 인터넷과 요금이 필요 없습니다.',
      TONE.jade, 'MODE 03 · 로컬 AI (내 PC 설치)', '내 주방에 요리사를 직접 들이기',
      '소형 두뇌 파일(3~8 GB)을 내려받아 돌립니다. <strong>데이터가 밖으로 안 나가지만</strong> 내 컴퓨터 사양에 성능이 묶입니다.'
    ]
  ];

  // 상태: 자동 재생 타임라인 vs 수동 오버라이드
  let time = 0, running = false, origin = 0, raf = 0;
  let manual = null; // null | { kind: 'merged'|'exploded'|'swap'|'deploy', deployMode?: 'sub'|'api'|'local', swapped?: boolean, focusLayer?: 'ui'|'eng'|'mod' }
  let activeLine = null;
  let animClock = 0;

  // 챕터 레일 생성
  const railBtns = chapters.map(([at, label, tone]) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.append(document.createElement('i'));
    b.style.setProperty('--ink', tone);
    b.onclick = () => { manual = null; seek(at, true); };
    el.rail.append(b);
    return b;
  });

  // 3D 두뇌 파일 코어 Canvas (회전하는 숫자/노드 볼륨 크리스탈)
  const coreCtx = el.coreCv.getContext('2d');
  const corePts = Array.from({ length: 240 }, (_, i) => {
    const y = 1 - (i + 0.5) / 120;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = i * 2.39996;
    return [r * Math.cos(th), y, r * Math.sin(th), (i % 9) - 4];
  });
  const weightSamples = [
    ['0.42  -0.18  0.91  -0.63', '0.77   0.05 -0.84   0.31'],
    ['-0.29  0.88 -0.14   0.52', '0.64  -0.71  0.39  -0.08'],
    ['0.93  -0.46  0.22   0.79', '-0.55  0.61 -0.19   0.85'],
    ['0.17   0.74 -0.92   0.48', '-0.33  0.26  0.81  -0.67']
  ];

  function drawBrainCore(clk, isLocal, pulse) {
    if (!coreCtx) return;
    const w = el.coreCv.width, h = el.coreCv.height;
    coreCtx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.44;
    const a = reduced.matches ? 0.5 : clk * 0.65;
    const ca = Math.cos(a), sa = Math.sin(a);
    const baseR = (isLocal ? 66 : 86) + pulse * 8;
    const mainCol = isLocal ? '#64efbf' : '#c7abff';
    const subCol = isLocal ? '#76e6ff' : '#8ef0ff';

    // 외곽 오비트 링
    coreCtx.save();
    coreCtx.translate(cx, cy);
    for (let k = 0; k < 2; k++) {
      coreCtx.save();
      coreCtx.rotate(k * 1.15 + a * 0.35);
      coreCtx.beginPath();
      coreCtx.ellipse(0, 0, baseR * 1.28, baseR * 0.44, 0, 0, Math.PI * 2);
      coreCtx.strokeStyle = k ? subCol : mainCol;
      coreCtx.globalAlpha = 0.28 + pulse * 0.25;
      coreCtx.lineWidth = 2;
      coreCtx.stroke();
      coreCtx.restore();
    }

    // 3D 점군
    for (const [x, y, z] of corePts) {
      const rx = x * ca - z * sa;
      const rz = x * sa + z * ca;
      const rr = baseR + Math.sin(rx * 5 + y * 4 + a * 2.4) * (4 + pulse * 6);
      const px = rx * rr, py = y * rr * 0.88;
      coreCtx.globalAlpha = 0.28 + (rz + 1) * 0.34;
      coreCtx.fillStyle = rz > 0.45 ? '#ffffff' : (y > 0.2 ? subCol : mainCol);
      coreCtx.beginPath();
      coreCtx.arc(px, py, 1.8 + (rz + 1) * 1.15, 0, Math.PI * 2);
      coreCtx.fill();
    }

    // 중심 발광
    const g = coreCtx.createRadialGradient(0, 0, 4, 0, 0, baseR * 0.72);
    g.addColorStop(0, isLocal ? 'rgba(100,239,191,.5)' : 'rgba(205,176,255,.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    coreCtx.globalAlpha = 1;
    coreCtx.fillStyle = g;
    coreCtx.beginPath();
    coreCtx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
    coreCtx.fill();
    coreCtx.restore();
  }

  // 메인 스테이지 패킷 & 배선 Canvas (1920 x 704)
  const ctx = el.canvas.getContext('2d');
  function drawFlowLine(x1, y1, x2, y2, color, clk, speed, label, dashed, labelOffsetY = -18) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 4;
    if (dashed) ctx.setLineDash([10, 10]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 흐르는 빛 패킷 2개
    if (!reduced.matches) {
      for (let p = 0; p < 2; p++) {
        const u = ((clk * speed + p * 0.5) % 1 + 1) % 1;
        const px = x1 + (x2 - x1) * u;
        const py = y1 + (y2 - y1) * u;
        const tx = x1 + (x2 - x1) * Math.max(0, u - 0.16);
        const ty = y1 + (y2 - y1) * Math.max(0, u - 0.16);

        const grad = ctx.createLinearGradient(tx, ty, px, py);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(1, color);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 7;
        ctx.globalAlpha = 0.9;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(px, py, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;
        ctx.globalAlpha = 1;
        ctx.fill();
      }
    }

    if (label) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + labelOffsetY;
      ctx.font = '800 18px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.95;
      ctx.fillText(label, mx, my);
    }
    ctx.restore();
  }

  function drawStageFlows(viewState, clk) {
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 704);
    const ox = 74, oy = 10; // .ac-arena offset

    if (viewState.phase === 'exploded') {
      // UI(24..380) ↔ Engine(438..794) ↔ Model(852..1208)
      drawFlowLine(ox + 374, oy + 295, ox + 444, oy + 295, TONE.aqua, clk, 0.72, '질문', false);
      drawFlowLine(ox + 444, oy + 368, ox + 374, oy + 368, TONE.amber, clk + 0.35, 0.72, '답변', false);

      drawFlowLine(ox + 788, oy + 295, ox + 858, oy + 295, TONE.amber, clk + 0.15, 0.85, '계산', false);
      drawFlowLine(ox + 858, oy + 368, ox + 788, oy + 368, TONE.iris, clk + 0.55, 0.85, '읽기', false);
    } else if (viewState.phase === 'deploy') {
      if (viewState.deployMode === 'sub') {
        // 왼쪽 브라우저(58+454=512) ↔ 오른쪽 ①채팅UI(678) — 중앙 pill 위/아래로 여유 배치
        drawFlowLine(ox + 516, oy + 252, ox + 678, oy + 252, TONE.rose, clk, 0.58, '직접 입력', true, -14);
        drawFlowLine(ox + 678, oy + 428, ox + 516, oy + 428, TONE.rose, clk + 0.45, 0.58, '화면 표시', true, 26);
      } else if (viewState.deployMode === 'api') {
        // 왼쪽 ①내 앱(142 + 299 = 441) ↔ 오른쪽 ②엔진(686) ↔ ③두뇌(950)
        drawFlowLine(ox + 446, oy + 252, ox + 686, oy + 252, TONE.iris, clk, 0.72, 'API 요청', false, -14);
        drawFlowLine(ox + 686, oy + 428, ox + 446, oy + 428, TONE.aqua, clk + 0.4, 0.72, 'API 응답', false, 26);
        drawFlowLine(ox + 924, oy + 332, ox + 954, oy + 332, TONE.amber, clk, 1.0, '', false);
      } else if (viewState.deployMode === 'local') {
        // 왼쪽 존 안에서만 ①↔②↔③ 순환!
        drawFlowLine(ox + 194, oy + 295, ox + 212, oy + 295, TONE.jade, clk, 1.1, '', false);
        drawFlowLine(ox + 372, oy + 295, ox + 390, oy + 295, TONE.jade, clk + 0.3, 1.1, '', false);
        drawFlowLine(ox + 390, oy + 355, ox + 372, oy + 355, TONE.aqua, clk + 0.6, 1.1, '', false);
        drawFlowLine(ox + 212, oy + 355, ox + 194, oy + 355, TONE.aqua, clk + 0.9, 1.1, '', false);
      }
    }
  }

  // 레이어 3장 위치 적용 (transform-origin: 0 0 기준 정밀 좌표)
  function applyLayerLayout(viewState) {
    const { phase, deployMode, focusLayer } = viewState;
    let tfUI, tfEng, tfMod;
    let litUI = false, litEng = false, litMod = false;
    let dimUI = false, dimEng = false, dimMod = false;

    if (phase === 'merged') {
      tfUI = 'translate3d(428px, 66px, 40px) scale(1.05)';
      tfEng = 'translate3d(448px, 78px, 0px) scale(1.01)';
      tfMod = 'translate3d(468px, 90px, -40px) scale(0.97)';
      litUI = true;
    } else if (phase === 'exploded') {
      if (focusLayer === 'mod') {
        tfUI = 'translate3d(24px, 92px, 0px) rotateY(-10deg) scale(0.94)';
        tfEng = 'translate3d(430px, 92px, 0px) rotateY(-7deg) scale(0.94)';
        tfMod = 'translate3d(834px, 62px, 30px) rotateY(0deg) scale(1.05)';
        litMod = true; dimUI = true;
      } else if (focusLayer === 'ui') {
        tfUI = 'translate3d(18px, 62px, 30px) rotateY(0deg) scale(1.05)';
        tfEng = 'translate3d(444px, 90px, 0px) rotateY(-6deg) scale(0.95)';
        tfMod = 'translate3d(856px, 90px, 0px) rotateY(-8deg) scale(0.95)';
        litUI = true;
      } else if (focusLayer === 'eng') {
        tfUI = 'translate3d(24px, 92px, 0px) rotateY(-8deg) scale(0.94)';
        tfEng = 'translate3d(428px, 62px, 30px) rotateY(0deg) scale(1.05)';
        tfMod = 'translate3d(858px, 92px, 0px) rotateY(-8deg) scale(0.94)';
        litEng = true;
      } else {
        tfUI = 'translate3d(24px, 80px, 0px) rotateY(-8deg) scale(1)';
        tfEng = 'translate3d(438px, 80px, 0px) rotateY(-6deg) scale(1)';
        tfMod = 'translate3d(852px, 80px, 0px) rotateY(-8deg) scale(1)';
        litUI = litEng = litMod = true;
      }
    } else if (phase === 'deploy') {
      if (deployMode === 'sub') {
        // 오른쪽 AI 회사 서버실 안에 ①②③ 모두 묶임
        tfUI = 'translate3d(678px, 192px, 0px) scale(0.47)';
        tfEng = 'translate3d(856px, 192px, 0px) scale(0.47)';
        tfMod = 'translate3d(1034px, 192px, 0px) scale(0.47)';
        litUI = litEng = litMod = true;
      } else if (deployMode === 'api') {
        // 왼쪽: ①내 앱 큼직하게 / 오른쪽: ②엔진 + ③초대형 모델 나란히
        tfUI = 'translate3d(142px, 112px, 0px) scale(0.84)';
        tfEng = 'translate3d(686px, 152px, 0px) scale(0.68)';
        tfMod = 'translate3d(950px, 152px, 0px) scale(0.68)';
        litUI = litMod = true;
      } else {
        // 로컬 AI: 왼쪽 내 컴퓨터 안에 ①②③ 모두 이동!
        tfUI = 'translate3d(30px, 192px, 0px) scale(0.47)';
        tfEng = 'translate3d(208px, 192px, 0px) scale(0.47)';
        tfMod = 'translate3d(386px, 192px, 0px) scale(0.47)';
        litUI = litEng = litMod = true;
      }
    }

    el.ui.style.transform = tfUI;
    el.eng.style.transform = tfEng;
    el.mod.style.transform = tfMod;

    el.ui.classList.toggle('lit', litUI);
    el.eng.classList.toggle('lit', litEng);
    el.mod.classList.toggle('lit', litMod);
    el.ui.classList.toggle('dim', dimUI);
    el.eng.classList.toggle('dim', dimEng);
    el.mod.classList.toggle('dim', dimMod);
  }

  function computeState(t) {
    if (manual) {
      if (manual.kind === 'merged') {
        return { phase: 'merged', swapped: false, deployMode: null, focusLayer: 'ui', isLocalModel: false };
      }
      if (manual.kind === 'exploded') {
        return {
          phase: 'exploded',
          swapped: !!manual.swapped,
          deployMode: null,
          focusLayer: manual.focusLayer || null,
          isLocalModel: false
        };
      }
      if (manual.kind === 'deploy') {
        const m = manual.deployMode || 'api';
        return {
          phase: 'deploy',
          swapped: m !== 'sub',
          deployMode: m,
          focusLayer: null,
          isLocalModel: m === 'local'
        };
      }
    }

    if (t < 4.5) return { phase: 'merged', swapped: false, deployMode: null, focusLayer: 'ui', isLocalModel: false };
    if (t < 13) return { phase: 'exploded', swapped: false, deployMode: null, focusLayer: null, isLocalModel: false };
    if (t < 21) return { phase: 'exploded', swapped: false, deployMode: null, focusLayer: 'mod', isLocalModel: false };
    if (t < 28.5) return { phase: 'exploded', swapped: true, deployMode: null, focusLayer: 'ui', isLocalModel: false };
    if (t < 34.5) return { phase: 'deploy', swapped: false, deployMode: 'sub', focusLayer: null, isLocalModel: false };
    if (t < 41) return { phase: 'deploy', swapped: true, deployMode: 'api', focusLayer: null, isLocalModel: false };
    return { phase: 'deploy', swapped: true, deployMode: 'local', focusLayer: null, isLocalModel: true };
  }

  const sampleReply = '고래는 아가미가 아닌 폐로 숨을 쉬는 포유류예요. 수면 위로 올라와 숨구멍으로 공기를 들이마십니다!';

  function updateFocusCard(color, kicker, title, descHtml) {
    el.focus.style.setProperty('--tone', color);
    set(el.focusKicker, kicker);
    set(el.focusTitle, title);
    if (el.focusDesc.innerHTML !== descHtml) el.focusDesc.innerHTML = descHtml;
  }

  function render(t, clk) {
    time = t;
    const st = computeState(t);

    // 슬라이드 상태 클래스
    slide.classList.toggle('state-merged', st.phase === 'merged');
    slide.classList.toggle('mode-deploy', st.phase === 'deploy');
    slide.classList.toggle('deploy-sub', st.phase === 'deploy' && st.deployMode === 'sub');
    slide.classList.toggle('deploy-api', st.phase === 'deploy' && st.deployMode === 'api');
    slide.classList.toggle('deploy-local', st.phase === 'deploy' && st.deployMode === 'local');

    // 레이어 3D 배치
    applyLayerLayout(st);

    // ① 껍데기 전환 (채팅창 vs 내가 만든 고래 퀴즈 앱)
    el.chatView.hidden = st.swapped;
    el.myAppView.hidden = !st.swapped;
    set(el.uiTitle, st.swapped ? '내가 만든 앱 UI' : '채팅 껍데기 (UI)');
    el.uiFoot.innerHTML = st.swapped
      ? '<strong>바이브코딩으로 만든 화면</strong> · 두뇌만 연결'
      : '<strong>우리가 보는 대화창</strong> · 스스로 생각 ✕';

    // 채팅창 타이핑 애니메이션
    const chars = reduced.matches ? sampleReply.length : Math.min(sampleReply.length, Math.floor(((clk * 14) % (sampleReply.length + 18))));
    set(el.chatTyped, sampleReply.slice(0, Math.max(8, chars)));

    // ② 실행 엔진 실시간 부하 & 출력 토큰
    const pulse = reduced.matches ? 0.5 : (0.5 + 0.5 * Math.sin(clk * 3.4));
    el.engLoad.style.width = (st.isLocalModel ? (74 + pulse * 18) : (48 + pulse * 30)).toFixed(0) + '%';
    set(el.engStatus, st.isLocalModel ? '로컬 실행 (Ollama 등)' : '서버 GPU 추론 엔진');
    const tokSeq = ['고래', '→ 는', '→ 폐로', '→ 쉼'];
    const tokCount = reduced.matches ? 4 : (Math.floor(clk * 2.0) % 4) + 1;
    set(el.engOut, tokSeq.slice(0, tokCount).join(' '));

    // ③ AI 모델 파일 정보 & 가중치 샘플
    set(el.modFileName, st.isLocalModel ? 'gemma-4b.gguf' : 'frontier-ai.weights');
    set(el.modFileSize, st.isLocalModel ? '3.2 GB' : '400+ GB');
    el.modSmall.classList.toggle('hi-jade', st.isLocalModel);
    el.modLarge.classList.toggle('hi-iris', !st.isLocalModel);
    const wIdx = reduced.matches ? 0 : Math.floor(clk * 1.4) % weightSamples.length;
    el.modWeights.innerHTML = `${weightSamples[wIdx][0]}<br>${weightSamples[wIdx][1]}`;

    // 물리적 경계 존 상태 (장면 5)
    el.zoneLocal.classList.toggle('active-zone', st.deployMode === 'local' || st.deployMode === 'api');
    el.zoneLocal.classList.toggle('dim-zone', st.deployMode === 'sub');
    el.zoneCloud.classList.toggle('active-zone', st.deployMode === 'sub' || st.deployMode === 'api');
    el.zoneCloud.classList.toggle('dim-zone', st.deployMode === 'local');

    el.netGate.classList.toggle('offline', st.deployMode === 'local');
    el.netPill.className = 'ac-net-pill' + (st.deployMode === 'local' ? ' offline' : st.deployMode === 'sub' ? ' sub-mode' : '');
    if (st.deployMode === 'local') {
      el.netPill.innerHTML = '오프라인 ✓<br>전송 0B';
      el.zoneLocalFoot.innerHTML = '<span>데이터 이동</span><strong class="g">내 PC 안에서만 ✓</strong>';
      el.zoneCloudFoot.innerHTML = '<span>외부 연결</span><strong>사용 안 함</strong>';
    } else if (st.deployMode === 'api') {
      el.netPill.innerHTML = 'API 연결<br>인터넷 ⇄';
      el.zoneLocalFoot.innerHTML = '<span>내 쪽 역할</span><strong class="c">앱 화면만 제작</strong>';
      el.zoneCloudFoot.innerHTML = '<span>과금 방식</span><strong class="v">쓴 만큼 별도 과금</strong>';
    } else {
      el.netPill.innerHTML = '웹 접속<br>로그인';
      el.zoneLocalFoot.innerHTML = '<span>내 앱 연결</span><strong class="p">불가 (직접 채팅만)</strong>';
      el.zoneCloudFoot.innerHTML = '<span>서비스 구조</span><strong class="p">①②③ 전부 회사 안</strong>';
    }

    // 퀵 조작 버튼 상태
    el.btnSplit.classList.toggle('on', st.phase !== 'merged');
    set(el.btnSplit, st.phase === 'merged' ? '◫ 3층으로 분해하기' : '▣ 완성품으로 합치기');
    el.btnSwap.classList.toggle('on', st.swapped);
    set(el.btnSwap, st.swapped ? '⇄ 채팅 껍데기로 되돌리기' : '⇄ 내 퀴즈 앱으로 교체');

    // 우측 3가지 방식 카드 강조
    el.modeBtns.forEach(btn => {
      btn.classList.toggle('on', st.phase === 'deploy' && btn.dataset.mode === st.deployMode);
    });

    // 텍스트 (수동 모드 vs 타임라인 자동)
    if (!manual) {
      const cur = timeline.findLast(([at]) => at <= t) || timeline[0];
      if (activeLine !== cur) {
        activeLine = cur;
        set(el.h2, cur[1]);
        el.caption.innerHTML = cur[2];
        updateFocusCard(cur[3], cur[4], cur[5], cur[6]);
      }
    } else {
      activeLine = null;
    }

    // 재생 버튼 & 레일 진행도
    set(el.run, running ? 'Ⅱ 일시정지' : t >= duration ? '↻ 다시 재생' : t > 0 ? '▶ 계속' : '▶ 재생');
    railBtns.forEach((btn, i) => {
      const a = chapters[i][0], b = chapters[i + 1]?.[0] ?? duration;
      btn.firstElementChild.style.transform = `scaleX(${clamp((t - a) / (b - a))})`;
      if (!manual && t >= a && (t < b || i === railBtns.length - 1)) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });

    // Canvas 렌더링
    drawBrainCore(clk, st.isLocalModel, pulse);
    drawStageFlows(st, clk);
  }

  function loop(now) {
    animClock = now / 1000;
    if (running) {
      const t = Math.min(duration, Math.max(0, (now - origin) / 1000));
      if (t >= duration) running = false;
      render(t, animClock);
    } else {
      render(time, animClock);
    }
    if (slide.classList.contains('active')) {
      raf = requestAnimationFrame(loop);
    }
  }

  function startLoop() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function seek(t, play) {
    manual = null;
    time = clamp(t / duration) * duration;
    running = !!play && time < duration;
    origin = performance.now() - time * 1000;
    render(time, performance.now() / 1000);
    if (slide.classList.contains('active')) startLoop();
  }

  function reset(play = false) {
    manual = null;
    activeLine = null;
    seek(0, play);
  }

  // 컨트롤 이벤트
  el.run.onclick = () => {
    manual = null;
    if (time >= duration) reset(true);
    else seek(time, !running);
  };
  el.reset.onclick = () => reset(false);

  // 직접 조작 버튼 1: 합체 / 3층 분해
  el.btnSplit.onclick = () => {
    running = false;
    const st = computeState(time);
    if (st.phase === 'merged') {
      manual = { kind: 'exploded', swapped: false, focusLayer: null };
      set(el.h2, '채팅 껍데기를 벗겨 보면, 세 개의 층이 나타납니다.');
      el.caption.innerHTML = '<strong class="c">① 껍데기(UI)</strong> · <strong class="y">② 실행 엔진</strong> · <strong class="v">③ 두뇌 파일(모델)</strong>을 직접 눌러 살펴보세요.';
      updateFocusCard(TONE.amber, '직접 조작 · 3층 분해', '각 층을 눌러 역할을 확인하세요',
        '<strong>① 화면</strong>은 입력·출력만, <strong>② 엔진</strong>은 실행만, 진짜 지능은 <strong>③ 거대한 두뇌 파일</strong>에 담겨 있습니다.');
    } else {
      manual = { kind: 'merged' };
      set(el.h2, '합쳐 놓으면 하나의 채팅 앱처럼 보입니다.');
      el.caption.innerHTML = '겉으로 보이는 건 <strong class="c">채팅 껍데기 하나</strong>지만, 그 뒤에 엔진과 두뇌 파일이 숨어 있습니다.';
      updateFocusCard(TONE.aqua, '직접 조작 · 완성품 상태', '평소 우리가 보는 AI 서비스',
        '<strong>[3층으로 분해하기]</strong>를 눌러 채팅 화면 뒤에 숨어 있는 엔진과 두뇌 파일을 열어 보세요.');
    }
    render(time, performance.now() / 1000);
  };

  // 직접 조작 버튼 2: 채팅창 ↔ 내 퀴즈 앱 교체
  el.btnSwap.onclick = () => {
    running = false;
    const st = computeState(time);
    const nextSwap = !st.swapped;
    manual = { kind: 'exploded', swapped: nextSwap, focusLayer: 'ui' };
    if (nextSwap) {
      set(el.h2, '껍데기만 내가 만든 ‘고래 퀴즈 앱’으로 바꿨습니다.');
      el.caption.innerHTML = '엔진과 두뇌는 그대로 두고 <strong class="c">①번 껍데기만 내가 바이브코딩</strong>하면 내 AI 앱이 됩니다.';
      updateFocusCard(TONE.aqua, '직접 조작 · 껍데기 교체', '바이브코딩 = ①번 껍데기 만들기',
        'AI를 처음부터 새로 만드는 게 아닙니다. <strong>내 수업에 맞는 화면(UI)</strong>을 만들고 기존 두뇌에 연결하는 일입니다.');
    } else {
      set(el.h2, '다시 기본 채팅 껍데기로 되돌렸습니다.');
      el.caption.innerHTML = '같은 두뇌라도 <strong class="c">어떤 껍데기를 씌우느냐</strong>에 따라 완전히 다른 앱이 됩니다.';
      updateFocusCard(TONE.aqua, '직접 조작 · 기본 채팅 UI', '채팅창도 수많은 껍데기 중 하나',
        '챗봇 화면은 AI를 쓰는 가장 단순한 껍데기일 뿐입니다. 버튼·퀴즈·채점표 등 어떤 화면으로도 바꿀 수 있습니다.');
    }
    render(time, performance.now() / 1000);
  };

  // 개별 레이어 클릭 시 해당 층 집중 설명
  el.ui.onclick = () => {
    running = false;
    const st = computeState(time);
    if (st.phase === 'merged') { el.btnSplit.click(); return; }
    manual = { kind: 'exploded', swapped: st.swapped, focusLayer: 'ui' };
    set(el.h2, '① 껍데기(UI) — 사용자가 보고 누르는 화면');
    el.caption.innerHTML = '<strong class="c">껍데기(UI)</strong>는 질문을 받고 답을 예쁘게 보여 줄 뿐, 스스로 생각하지 않습니다.';
    updateFocusCard(TONE.aqua, 'LAYER 01 · 화면 껍데기 (UI)', '우리가 직접 만드는 부분',
      'ChatGPT 채팅창도 결국 껍데기입니다. 바이브코딩으로 <strong>우리 반 퀴즈 앱·피드백 도구</strong>로 바꿀 수 있습니다.');
    render(time, performance.now() / 1000);
  };
  el.eng.onclick = () => {
    running = false;
    const st = computeState(time);
    manual = { kind: 'exploded', swapped: st.swapped, focusLayer: 'eng' };
    set(el.h2, '② 실행 엔진 — 두뇌 파일을 읽고 답을 뽑는 프로그램');
    el.caption.innerHTML = '두뇌 파일만 있으면 아무 일도 안 일어납니다. <strong class="y">실행 엔진</strong>이 GPU 위에서 계산합니다.';
    updateFocusCard(TONE.amber, 'LAYER 02 · 실행 엔진 (Engine)', '질문을 계산해 답을 생성',
      '서버에서는 AI 회사의 추론 엔진이, 내 컴퓨터에서는 <strong>Ollama·LM Studio</strong> 같은 프로그램이 이 역할을 맡습니다.');
    render(time, performance.now() / 1000);
  };
  el.mod.onclick = () => {
    running = false;
    const st = computeState(time);
    manual = { kind: 'exploded', swapped: st.swapped, focusLayer: 'mod' };
    set(el.h2, '③ AI 모델 — 진짜 인공지능의 실체는 ‘거대한 파일’');
    el.caption.innerHTML = '컴퓨터 안에서 AI는 결국 <strong class="v">수 GB ~ 수백 GB짜리 거대한 숫자 덩어리 파일</strong>입니다.';
    updateFocusCard(TONE.iris, 'LAYER 03 · AI 모델 (두뇌 파일)', '크기에 따라 놓이는 곳이 달라집니다',
      '<strong>3~8 GB 소형 파일</strong>은 내 노트북에 내려받을 수 있지만, <strong>수백 GB+ 초대형 파일</strong>은 거대 서버실에만 둘 수 있습니다.');
    render(time, performance.now() / 1000);
  };

  // 우측 3가지 사용 방식 카드 클릭 시 물리적 경계 재배치!
  const modeCopy = {
    sub: [
      '방식 ① 웹 구독 — 완성품 사이트에서 내가 직접 채팅',
      '<strong class="p">①②③ 세 층이 모두 회사 안에 묶여</strong> 있어 월 구독을 내도 내 앱에 붙일 수 없습니다.',
      TONE.rose, 'MODE 01 · 웹 구독 (월정액)', '식당 가서 밥 사 먹기',
      'ChatGPT·Gemini 웹사이트에서 사람이 직접 대화할 때 씁니다. <strong>내가 만든 프로그램에 연결하려면 API가 별도로 필요</strong>합니다.'
    ],
    api: [
      '방식 ② AI API — 내 앱에 회사의 초대형 두뇌를 연결',
      '<strong class="c">① 내 앱</strong>만 내 쪽에 두고, <strong class="v">② 엔진과 ③ 초대형 두뇌</strong>는 인터넷 너머 서버에서 빌려 씁니다.',
      TONE.iris, 'MODE 02 · AI API (종량제)', '거대 주방에서 배달받아 내 가게 손님에게',
      '내 PC 사양이 낮아도 <strong>최상급 모델</strong>을 쓰고 링크로 배포할 수 있습니다. 대신 <strong>데이터가 외부로 나가고 쓴 만큼 과금</strong>됩니다.'
    ],
    local: [
      '방식 ③ 로컬 AI — 두뇌 파일을 내 컴퓨터에 직접 설치',
      '<strong class="g">①②③ 세 층 모두 내 컴퓨터 안</strong>으로 들어와 인터넷·요금·외부 전송 없이 작동합니다.',
      TONE.jade, 'MODE 03 · 로컬 AI (내 PC 설치)', '내 주방에 요리사를 직접 들이기',
      '<strong>학생 자료가 밖으로 나가지 않는 게 최대 장점</strong>입니다. 다만 내 컴퓨터 RAM·GPU 크기만큼의 소형 모델만 돌릴 수 있습니다.'
    ]
  };
  el.modeBtns.forEach(btn => {
    btn.onclick = () => {
      running = false;
      const m = btn.dataset.mode;
      manual = { kind: 'deploy', deployMode: m };
      const c = modeCopy[m];
      set(el.h2, c[0]);
      el.caption.innerHTML = c[1];
      updateFocusCard(c[2], c[3], c[4], c[5]);
      render(time, performance.now() / 1000);
    };
  });

  // 키보드 충돌 방지 & 탭 전환 시 일시정지
  slide.addEventListener('keydown', e => {
    if (e.target.closest('button') && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) { running = false; render(time, performance.now() / 1000); }
  });

  window.HOOKS ||= {};
  HOOKS['s-aicore'] = {
    enter() { reset(true); },
    leave() { cancelAnimationFrame(raf); running = false; }
  };
})();
