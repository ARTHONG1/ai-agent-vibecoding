// 31 · 그 거대한 파일, 어디에 두고 돌릴까요? (로컬 AI vs API AI) 3단계 시뮬레이션
(() => {
  const slide = document.querySelector('#s-local-api');
  if (!slide) return;
  const $ = s => slide.querySelector(s);
  const $$ = s => [...slide.querySelectorAll(s)];

  const h2 = $('h2');
  const claim = $('#laClaim');
  const hint = $('#laHint');
  const stage = $('#laStage');
  const bgCv = $('#laBgCv');
  const localOrbCv = $('#laLocalOrb');
  const cloudOrbCv = $('#laCloudOrb');
  const ramVal = $('#laRamVal');
  const ramBar = $('#laRamBar');
  const gpuVal = $('#laGpuVal');
  const gpuBar = $('#laGpuBar');
  const stepBtns = $$('.la-steps button');
  const frags = $$('.f');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bgCtx = bgCv.getContext('2d');
  const localCtx = localOrbCv.getContext('2d');
  const cloudCtx = cloudOrbCv.getContext('2d');

  let step = 0;
  let raf = 0;

  const COPY = [
    [
      '① 로컬 AI — 내 컴퓨터 안에 두뇌를 둘 때',
      '<strong class="g">① 로컬 AI</strong>는 두뇌 파일을 내 컴퓨터에 넣어 <strong class="g">오프라인·무료·유출 없이</strong> 돌립니다.',
      '→ 키 또는 화면 클릭으로 ② API AI 방식 살펴보기 (1 / 3)'
    ],
    [
      '② API AI — 회사 서버의 초대형 두뇌를 빌릴 때',
      '<strong class="v">② API AI</strong>는 초대형 두뇌를 회사 서버에 두고 <strong class="c">인터넷으로 질문만 보내 답을 받습니다.</strong>',
      '→ 키 또는 화면 클릭으로 로컬 AI vs API AI 한눈에 비교하기 (2 / 3)'
    ],
    [
      '로컬 AI vs API AI, 무엇이 다를까요?',
      '<strong class="g">로컬은 ‘내 PC 안의 작은 두뇌’</strong>, <strong class="v">API는 ‘서버실의 초대형 두뇌’</strong>입니다.',
      '차이는 단 하나 — AI 모델 파일이 놓인 위치입니다 (3 / 3)'
    ]
  ];

  // 3D 점군 생성 (소형 380개 / 초대형 960개 — 밀도·크기 차이 직관 표현)
  function makeSphere(count) {
    return Array.from({ length: count }, (_, i) => {
      const y = 1 - (i + 0.5) / (count / 2);
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * 2.39996;
      return [r * Math.cos(th), y, r * Math.sin(th)];
    });
  }
  const smallPts = makeSphere(380);
  const bigPts = makeSphere(960);

  function drawOrb(ctx, cv, pts, clk, isCloud) {
    if (!ctx) return;
    const w = cv.width, h = cv.height;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    const a = reduced.matches ? 0.6 : clk * (isCloud ? 0.55 : 0.42);
    const ca = Math.cos(a), sa = Math.sin(a);
    const baseR = isCloud ? 118 : 74;
    const mainC = isCloud ? '#c7abff' : '#64efbf';
    const subC = isCloud ? '#76e6ff' : '#a7ffdf';

    ctx.save();
    ctx.translate(cx, cy);

    const rings = isCloud ? 3 : 2;
    for (let k = 0; k < rings; k++) {
      ctx.save();
      ctx.rotate(k * Math.PI / rings + 0.3 + a * 0.25);
      ctx.beginPath();
      ctx.ellipse(0, 0, baseR * 1.32, baseR * 0.42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = k === 2 ? subC : mainC;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (!reduced.matches) {
        const oa = k * 2.1 + a * 2.6;
        ctx.beginPath();
        ctx.arc(baseR * 1.32 * Math.cos(oa), baseR * 0.42 * Math.sin(oa), 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.shadowColor = mainC;
        ctx.shadowBlur = 14;
        ctx.globalAlpha = 0.95;
        ctx.fill();
      }
      ctx.restore();
    }

    for (const [x, y, z] of pts) {
      const rx = x * ca - z * sa;
      const rz = x * sa + z * ca;
      const rr = baseR + Math.sin(rx * 5 + y * 4 + a * 2.6) * (isCloud ? 8 : 4);
      ctx.globalAlpha = 0.25 + (rz + 1) * 0.35;
      ctx.fillStyle = rz > 0.55 ? '#ffffff' : (rx + y > 0.35 ? subC : mainC);
      ctx.beginPath();
      ctx.arc(rx * rr, y * rr, (isCloud ? 1.7 : 1.5) + (rz + 1) * 1.05, 0, Math.PI * 2);
      ctx.fill();
    }

    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, baseR * 0.72);
    g.addColorStop(0, isCloud ? 'rgba(210,185,255,.52)' : 'rgba(100,239,191,.48)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStream(x1, y1, x2, y2, color, clk, label, labelDy, speed = 0.55) {
    bgCtx.save();
    bgCtx.beginPath();
    bgCtx.moveTo(x1, y1);
    bgCtx.lineTo(x2, y2);
    bgCtx.strokeStyle = color;
    bgCtx.globalAlpha = 0.38;
    bgCtx.lineWidth = 4.5;
    bgCtx.lineCap = 'round';
    bgCtx.stroke();

    const dir = x2 > x1 ? 1 : -1;
    bgCtx.beginPath();
    bgCtx.moveTo(x2 - dir * 13, y2 - 9);
    bgCtx.lineTo(x2, y2);
    bgCtx.lineTo(x2 - dir * 13, y2 + 9);
    bgCtx.strokeStyle = color;
    bgCtx.globalAlpha = 0.85;
    bgCtx.lineWidth = 3.5;
    bgCtx.stroke();

    if (!reduced.matches) {
      for (let p = 0; p < 2; p++) {
        const u = ((clk * speed + p * 0.5) % 1 + 1) % 1;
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
        bgCtx.lineWidth = 8;
        bgCtx.globalAlpha = 0.92;
        bgCtx.stroke();

        bgCtx.beginPath();
        bgCtx.arc(px, py, 6.5, 0, Math.PI * 2);
        bgCtx.fillStyle = '#fff';
        bgCtx.shadowColor = color;
        bgCtx.shadowBlur = 18;
        bgCtx.globalAlpha = 1;
        bgCtx.fill();
      }
    }

    if (label) {
      bgCtx.shadowBlur = 0;
      bgCtx.font = '800 22px Pretendard, sans-serif';
      bgCtx.textAlign = 'center';
      bgCtx.fillStyle = color;
      bgCtx.globalAlpha = 0.96;
      bgCtx.fillText(label, (x1 + x2) / 2, y1 + labelDy);
    }
    bgCtx.restore();
  }

  function drawBg(clk) {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, 1920, 696);

    if (step === 0) {
      // 내 컴퓨터 내부 순환 (입력 카드 우측 x=570 ↔ 모델 슬롯 좌측 x=622)
      drawStream(566, 296, 624, 296, '#76e6ff', clk, '', 0, 0.95);
      drawStream(624, 372, 566, 372, '#64efbf', clk + 0.4, '', 0, 0.95);

      // 오른쪽 바깥 인터넷 선은 끊어짐 (X 표시)
      bgCtx.save();
      bgCtx.setLineDash([10, 10]);
      bgCtx.beginPath();
      bgCtx.moveTo(1248, 340);
      bgCtx.lineTo(1318, 340);
      bgCtx.strokeStyle = 'rgba(100,239,191,.32)';
      bgCtx.lineWidth = 3;
      bgCtx.stroke();
      bgCtx.restore();
    } else if (step === 1) {
      // 내 컴퓨터(우측 x=568) ↔ 중앙 API 게이트 위/아래 ↔ 회사 서버실(좌측 x=986)
      drawStream(574, 232, 980, 232, '#c7abff', clk, '인터넷으로 질문 전송 (API) →', -18, 0.56);
      drawStream(980, 444, 574, 444, '#76e6ff', clk + 0.4, '← 서버가 만든 답변 수신', 34, 0.56);
    } else if (step === 2) {
      // 상단 좌/우 미니 다이어그램 동시 가동 빛줄기
      drawStream(370, 206, 650, 206, '#64efbf', clk, '', 0, 0.85);
      drawStream(1254, 206, 1510, 206, '#c7abff', clk + 0.25, '', 0, 0.72);
    }
  }

  function applyStep(n) {
    step = Math.max(0, Math.min(2, n));
    slide.classList.remove('st-0', 'st-1', 'st-2');
    slide.classList.add('st-' + step);
    frags.forEach((f, i) => f.classList.toggle('on', i < step));
    stepBtns.forEach((b, i) => b.classList.toggle('on', i === step));
    h2.textContent = COPY[step][0];
    claim.innerHTML = COPY[step][1];
    hint.textContent = COPY[step][2];
  }

  function frame(now) {
    const clk = now / 1000;
    const pulse = reduced.matches ? 0 : Math.sin(clk * 2.4) * 4;
    if (step === 0) {
      const rv = Math.round(82 + pulse);
      const gv = Math.round(88 - pulse * 0.8);
      if (ramVal) { ramVal.textContent = rv + '%'; ramBar.style.width = rv + '%'; }
      if (gpuVal) { gpuVal.textContent = gv + '%'; gpuBar.style.width = gv + '%'; }
      drawOrb(localCtx, localOrbCv, smallPts, clk, false);
    } else if (step === 1) {
      drawOrb(cloudCtx, cloudOrbCv, bigPts, clk, true);
    }
    drawBg(clk);
    if (slide.classList.contains('active')) raf = requestAnimationFrame(frame);
  }

  stepBtns.forEach((b, i) => { b.onclick = e => { e.stopPropagation(); applyStep(i); }; });
  stage.onclick = () => applyStep((step + 1) % 3);
  slide.addEventListener('keydown', e => {
    if (e.target.closest('button') && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });

  function syncFromFrags() { applyStep(frags.filter(f => f.classList.contains('on')).length); }
  window.HOOKS ||= {};
  HOOKS['s-local-api'] = {
    enter() { syncFromFrags(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
    leave() { cancelAnimationFrame(raf); },
    frag() { syncFromFrags(); },
    unfrag() { syncFromFrags(); }
  };
})();
