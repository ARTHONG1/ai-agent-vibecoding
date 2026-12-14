// 30 · 인공지능, 껍데기를 벗겨 보면 — 2중 구조 (① 채팅 껍데기 ↔ ② AI 모델 파일) 3단계 시뮬레이션
(() => {
  const slide = document.querySelector('#s-aicore');
  if (!slide) return;
  const $ = s => slide.querySelector(s);
  const $$ = s => [...slide.querySelectorAll(s)];

  const h2 = $('h2');
  const claim = $('#acClaim');
  const hint = $('#acHint');
  const stage = $('#acStage');
  const shell = $('#acShell');
  const model = $('#acModel');
  const typed = $('#acTyped');
  const matrix = $('#acMatrixNums');
  const bgCv = $('#acBgCv');
  const orbCv = $('#acOrbCv');
  const stepBtns = $$('.ac-steps button');
  const frags = $$('.f');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0; // 0: 합체, 1: 2중 분리, 2: 거대한 파일 클로즈업
  let raf = 0;

  const COPY = [
    [
      'ChatGPT · Gemini, 진짜 AI는 어디 있을까요?',
      '우리는 보통 <strong class="c">이 채팅 화면 자체</strong>를 인공지능이라고 생각합니다.',
      '→ 키 또는 화면 클릭으로 채팅 껍데기 벗겨 보기 (1 / 3)'
    ],
    [
      '채팅 껍데기를 벗겨 보면, 진짜 AI는 뒤에 따로 있습니다.',
      '<strong class="c">① 채팅 껍데기</strong>는 보여 주는 화면일 뿐, 답을 만드는 건 <strong class="v">② AI 모델</strong>입니다.',
      '→ 키 또는 화면 클릭으로 AI 모델의 정체 살펴보기 (2 / 3)'
    ],
    [
      '진짜 인공지능의 실체는 ‘거대한 파일(AI 모델)’입니다.',
      'AI는 마법이 아니라 <strong class="v">‘거대한 파일’</strong>입니다. <strong class="g">이 파일이 어디에 있느냐</strong>가 로컬과 API를 가릅니다.',
      '다음 쪽에서 이 파일을 내 컴퓨터(로컬)와 회사 서버(API)로 비교합니다 (3 / 3)'
    ]
  ];

  // 3D 모델 점군 (1,100개 입자)
  const pts = Array.from({ length: 1100 }, (_, i) => {
    const y = 1 - (i + 0.5) / 550;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = i * 2.39996;
    return [r * Math.cos(th), y, r * Math.sin(th)];
  });

  const weights = [
    '0.42  -0.18   0.91  -0.63   0.27  -0.84   0.51\n0.77   0.05  -0.84   0.31  -0.49   0.66  -0.12',
    '-0.29  0.88  -0.14   0.52  -0.73   0.19   0.94\n0.64  -0.71   0.39  -0.08   0.82  -0.35   0.47',
    '0.93  -0.46   0.22   0.79  -0.11   0.68  -0.57\n-0.55  0.61  -0.19   0.85   0.34  -0.77   0.28'
  ];

  const replyText = '고래는 아가미가 아닌 폐로 숨을 쉬는 포유류예요! 물 밖으로 올라와 숨구멍으로 공기를 들이마십니다.';

  const bgCtx = bgCv.getContext('2d');
  const orbCtx = orbCv.getContext('2d');

  // 단계별 3D 배치 적용
  function applyStep(n) {
    step = Math.max(0, Math.min(2, n));
    slide.classList.remove('st-0', 'st-1', 'st-2');
    slide.classList.add('st-' + step);

    // deck.js .f 상태와 동기화
    frags.forEach((f, idx) => f.classList.toggle('on', idx < step));
    stepBtns.forEach((b, idx) => b.classList.toggle('on', idx === step));

    h2.textContent = COPY[step][0];
    claim.innerHTML = COPY[step][1];
    hint.textContent = COPY[step][2];

    if (step === 0) {
      // 합체: 채팅창 정중앙, AI 모델은 바로 뒤 깊숙이 숨김
      shell.style.transform = 'translate3d(690px, 86px, 40px) rotateY(0deg) scale(1.03)';
      shell.style.opacity = '1';
      model.style.transform = 'translate3d(650px, 78px, -160px) rotateY(0deg) scale(0.86)';
      model.style.opacity = '0.28';
    } else if (step === 1) {
      // 2중 분리: 왼쪽 얇은 유리 껍데기 ↔ 오른쪽 거대한 AI 모델
      shell.style.transform = 'translate3d(172px, 92px, 0px) rotateY(17deg) scale(0.96)';
      shell.style.opacity = '1';
      model.style.transform = 'translate3d(1108px, 84px, 20px) rotateY(-11deg) scale(1.02)';
      model.style.opacity = '1';
    } else {
      // 파일 실체 클로즈업: ①껍데기 왼쪽으로 물러남, ②AI 모델 중앙 좌측, 오른쪽에 크기 비교 패널 등장
      shell.style.transform = 'translate3d(26px, 118px, -120px) rotateY(26deg) scale(0.68)';
      shell.style.opacity = '0.26';
      model.style.transform = 'translate3d(446px, 84px, 40px) rotateY(0deg) scale(1.03)';
      model.style.opacity = '1';
    }
  }

  function drawOrb(clk) {
    if (!orbCtx) return;
    const w = orbCv.width, h = orbCv.height;
    orbCtx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    const a = reduced.matches ? 0.6 : clk * 0.48;
    const ca = Math.cos(a), sa = Math.sin(a);
    const boost = step === 2 ? 1.12 : step === 1 ? 1.04 : 0.9;
    const baseR = 148 * boost;

    orbCtx.save();
    orbCtx.translate(cx, cy);

    // 3중 기울어진 궤도 링
    for (let k = 0; k < 3; k++) {
      orbCtx.save();
      orbCtx.rotate(k * Math.PI / 3 + 0.35 + a * 0.28);
      orbCtx.beginPath();
      orbCtx.ellipse(0, 0, baseR * 1.32, baseR * 0.42, 0, 0, Math.PI * 2);
      orbCtx.strokeStyle = k === 2 ? '#76e6ff' : '#c7abff';
      orbCtx.globalAlpha = step === 0 ? 0.16 : 0.42;
      orbCtx.lineWidth = 2.2;
      orbCtx.stroke();

      if (!reduced.matches) {
        const oa = k * 2.1 + a * 2.8;
        orbCtx.beginPath();
        orbCtx.arc(baseR * 1.32 * Math.cos(oa), baseR * 0.42 * Math.sin(oa), 5.5, 0, Math.PI * 2);
        orbCtx.fillStyle = '#fff';
        orbCtx.shadowColor = '#c7abff';
        orbCtx.shadowBlur = 18;
        orbCtx.globalAlpha = 0.95;
        orbCtx.fill();
      }
      orbCtx.restore();
    }

    // 3D 점군 구체
    for (const [x, y, z] of pts) {
      const rx = x * ca - z * sa;
      const rz = x * sa + z * ca;
      const wave = Math.sin(rx * 5.5 + y * 4.5 + a * 3) * (step === 2 ? 11 : 7);
      const rr = baseR + wave;
      orbCtx.globalAlpha = 0.24 + (rz + 1) * 0.36;
      orbCtx.fillStyle = rz > 0.55 ? '#ffffff' : (rx + y > 0.35 ? '#76e6ff' : '#b794ff');
      orbCtx.beginPath();
      orbCtx.arc(rx * rr, y * rr, 1.8 + (rz + 1) * 1.25, 0, Math.PI * 2);
      orbCtx.fill();
    }

    // 중심 광원
    const g = orbCtx.createRadialGradient(0, 0, 6, 0, 0, baseR * 0.72);
    g.addColorStop(0, 'rgba(220,200,255,.55)');
    g.addColorStop(0.5, 'rgba(139,92,246,.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    orbCtx.globalAlpha = 1;
    orbCtx.fillStyle = g;
    orbCtx.beginPath();
    orbCtx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
    orbCtx.fill();
    orbCtx.restore();
  }

  function drawStream(x1, y1, x2, y2, color, clk, label, labelDy) {
    bgCtx.save();
    bgCtx.beginPath();
    bgCtx.moveTo(x1, y1);
    bgCtx.lineTo(x2, y2);
    bgCtx.strokeStyle = color;
    bgCtx.globalAlpha = 0.36;
    bgCtx.lineWidth = 5;
    bgCtx.lineCap = 'round';
    bgCtx.stroke();

    // 화살촉
    const dir = x2 > x1 ? 1 : -1;
    bgCtx.beginPath();
    bgCtx.moveTo(x2 - dir * 16, y2 - 11);
    bgCtx.lineTo(x2, y2);
    bgCtx.lineTo(x2 - dir * 16, y2 + 11);
    bgCtx.strokeStyle = color;
    bgCtx.globalAlpha = 0.85;
    bgCtx.lineWidth = 4;
    bgCtx.stroke();

    // 흐르는 빛 패킷 3개
    if (!reduced.matches) {
      for (let p = 0; p < 3; p++) {
        const u = ((clk * 0.52 + p / 3) % 1 + 1) % 1;
        const px = x1 + (x2 - x1) * u;
        const py = y1 + (y2 - y1) * u;
        const tx = x1 + (x2 - x1) * Math.max(0, u - 0.22);
        const ty = y1 + (y2 - y1) * Math.max(0, u - 0.22);

        const gr = bgCtx.createLinearGradient(tx, ty, px, py);
        gr.addColorStop(0, 'rgba(255,255,255,0)');
        gr.addColorStop(1, color);
        bgCtx.beginPath();
        bgCtx.moveTo(tx, ty);
        bgCtx.lineTo(px, py);
        bgCtx.strokeStyle = gr;
        bgCtx.lineWidth = 9;
        bgCtx.globalAlpha = 0.92;
        bgCtx.stroke();

        bgCtx.beginPath();
        bgCtx.arc(px, py, 8, 0, Math.PI * 2);
        bgCtx.fillStyle = '#fff';
        bgCtx.shadowColor = color;
        bgCtx.shadowBlur = 22;
        bgCtx.globalAlpha = 1;
        bgCtx.fill();
      }
    }

    bgCtx.shadowBlur = 0;
    bgCtx.font = '800 26px Pretendard, sans-serif';
    bgCtx.textAlign = 'center';
    bgCtx.fillStyle = color;
    bgCtx.globalAlpha = 0.96;
    bgCtx.fillText(label, (x1 + x2) / 2, y1 + labelDy);
    bgCtx.restore();
  }

  function drawBg(clk) {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, 1920, 696);
    if (step === 1) {
      // ① 껍데기(우측 x≈710) ↔ ② AI 모델(좌측 x≈1095) 사이 빛 패킷
      drawStream(734, 296, 1084, 296, '#76e6ff', clk, '질문 전달 →', -24);
      drawStream(1084, 412, 734, 412, '#c7abff', clk + 0.35, '← 답변 생성', 42);
    }
  }

  function frame(now) {
    const clk = now / 1000;
    // 채팅 타이핑
    const n = reduced.matches ? replyText.length : Math.min(replyText.length, Math.floor((clk * 13) % (replyText.length + 24)));
    const txt = replyText.slice(0, Math.max(12, n));
    if (typed.textContent !== txt) typed.textContent = txt;

    // 가중치 숫자 샘플 순환
    const wTxt = weights[reduced.matches ? 0 : Math.floor(clk * 1.1) % weights.length];
    if (matrix.textContent !== wTxt) matrix.textContent = wTxt;

    drawOrb(clk);
    drawBg(clk);
    if (slide.classList.contains('active')) raf = requestAnimationFrame(frame);
  }

  // 클릭 상호작용
  stepBtns.forEach((btn, idx) => {
    btn.onclick = e => { e.stopPropagation(); applyStep(idx); };
  });
  stage.onclick = () => applyStep((step + 1) % 3);
  slide.addEventListener('keydown', e => {
    if (e.target.closest('button') && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });

  // deck.js 훅 연동 (→ / ← 키로 3단계 자연스럽게 이동)
  function syncFromFrags() {
    applyStep(frags.filter(f => f.classList.contains('on')).length);
  }
  window.HOOKS ||= {};
  HOOKS['s-aicore'] = {
    enter() {
      syncFromFrags();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
    leave() {
      cancelAnimationFrame(raf);
    },
    frag() { syncFromFrags(); },
    unfrag() { syncFromFrags(); }
  };
})();
