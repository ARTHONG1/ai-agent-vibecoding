// 33 · 로컬 AI의 장점 — 실시간 호출 카운터(₩0 고정) + 오프라인 생존 파형 + 카드 클릭 포커스
(() => {
  const slide = document.querySelector('#s-local-pros');
  if (!slide) return;
  const $ = s => slide.querySelector(s);
  const $$ = s => [...slide.querySelectorAll(s)];

  const cards = $$('.lp-card');
  const callsEl = $('#lpCalls');
  const waveCv = $('#lpWaveCv');
  const wCtx = waveCv ? waveCv.getContext('2d') : null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let focused = -1;
  let raf = 0;

  function setFocus(idx) {
    focused = focused === idx ? -1 : idx;
    cards.forEach((c, i) => {
      c.classList.toggle('focus', focused === i);
      c.classList.toggle('dim', focused !== -1 && focused !== i);
    });
  }

  cards.forEach((c, i) => {
    c.onclick = () => setFocus(i);
    c.addEventListener('keydown', e => {
      if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); setFocus(i); }
    });
  });

  function drawWave(clk) {
    if (!wCtx) return;
    const w = waveCv.width, h = waveCv.height;
    wCtx.clearRect(0, 0, w, h);

    // 기준선
    wCtx.beginPath();
    wCtx.moveTo(28, h / 2);
    wCtx.lineTo(w - 28, h / 2);
    wCtx.strokeStyle = 'rgba(100,239,191,.18)';
    wCtx.lineWidth = 2;
    wCtx.stroke();

    // 살아 뛰는 민트 신호 파형 2겹
    const drawCurve = (amp, freq, speed, color, width, alpha) => {
      wCtx.save();
      wCtx.beginPath();
      for (let x = 28; x <= w - 28; x += 4) {
        const u = (x - 28) / (w - 56);
        const env = Math.sin(u * Math.PI); // 양끝 부드럽게 감쇠
        const t = reduced.matches ? 0 : clk * speed;
        const y = h / 2 + Math.sin(u * freq - t) * amp * env + Math.sin(u * freq * 2.1 + t * 1.4) * (amp * 0.32) * env;
        x === 28 ? wCtx.moveTo(x, y) : wCtx.lineTo(x, y);
      }
      wCtx.strokeStyle = color;
      wCtx.lineWidth = width;
      wCtx.globalAlpha = alpha;
      wCtx.shadowColor = color;
      wCtx.shadowBlur = 14;
      wCtx.stroke();
      wCtx.restore();
    };

    drawCurve(38, 12, 3.8, '#64efbf', 4, 0.95);
    drawCurve(24, 18, 5.2, '#76e6ff', 2.2, 0.6);

    // 중앙 이동 빛 점
    if (!reduced.matches) {
      const u = (clk * 0.45) % 1;
      const px = 28 + (w - 56) * u;
      const env = Math.sin(u * Math.PI);
      const py = h / 2 + Math.sin(u * 12 - clk * 3.8) * 38 * env + Math.sin(u * 25.2 + clk * 5.32) * 12 * env;
      wCtx.beginPath();
      wCtx.arc(px, py, 6, 0, Math.PI * 2);
      wCtx.fillStyle = '#fff';
      wCtx.shadowColor = '#64efbf';
      wCtx.shadowBlur = 18;
      wCtx.fill();
    }
  }

  function frame(now) {
    const clk = now / 1000;
    // 호출 횟수가 계속 올라가도 요금은 ₩0 고정 시뮬레이션
    const count = reduced.matches ? 1000 : (120 + Math.floor((clk * 42) % 1880));
    const txt = count.toLocaleString('ko-KR') + ' 회';
    if (callsEl && callsEl.textContent !== txt) callsEl.textContent = txt;

    drawWave(clk);
    if (slide.classList.contains('active')) raf = requestAnimationFrame(frame);
  }

  window.HOOKS ||= {};
  HOOKS['s-local-pros'] = {
    enter() {
      focused = -1;
      cards.forEach(c => c.classList.remove('focus', 'dim'));
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
    leave() {
      cancelAnimationFrame(raf);
    }
  };
})();

// 34 · 로컬 AI의 단점 — RAM 95% 발열 + 수 GB 설치 진행 + 소형 vs 초대형 모델 Canvas 대비
(() => {
  const slide = document.querySelector('#s-local-cons');
  if (!slide) return;
  const $ = s => slide.querySelector(s);
  const $$ = s => [...slide.querySelectorAll(s)];

  const cards = $$('.lp-card');
  const ramPct = $('#lcRamPct');
  const ramBar = $('#lcRamBar');
  const tempEl = $('#lcTemp');
  const dlPct = $('#lcDlPct');
  const dlBar = $('#lcDlBar');
  const scaleCv = $('#lcScaleCv');
  const sCtx = scaleCv ? scaleCv.getContext('2d') : null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let focused = -1;
  let raf = 0;

  function setFocus(idx) {
    focused = focused === idx ? -1 : idx;
    cards.forEach((c, i) => {
      c.classList.toggle('focus', focused === i);
      c.classList.toggle('dim', focused !== -1 && focused !== i);
    });
  }
  cards.forEach((c, i) => {
    c.onclick = () => setFocus(i);
    c.addEventListener('keydown', e => {
      if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); setFocus(i); }
    });
  });

  // 소형(120입자) vs 초대형(420입자) 3D 점군 대비
  const mkPts = n => Array.from({ length: n }, (_, i) => {
    const y = 1 - (i + 0.5) / (n / 2);
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = i * 2.39996;
    return [r * Math.cos(th), y, r * Math.sin(th)];
  });
  const smPts = mkPts(120), bgPts = mkPts(420);

  function drawMiniSphere(cx, cy, rad, pts, clk, col1, col2) {
    const a = reduced.matches ? 0.5 : clk * 0.65;
    const ca = Math.cos(a), sa = Math.sin(a);
    sCtx.save();
    sCtx.translate(cx, cy);
    for (const [x, y, z] of pts) {
      const rx = x * ca - z * sa, rz = x * sa + z * ca;
      sCtx.globalAlpha = 0.25 + (rz + 1) * 0.36;
      sCtx.fillStyle = rz > 0.5 ? '#fff' : (rx + y > 0.3 ? col2 : col1);
      sCtx.beginPath();
      sCtx.arc(rx * rad, y * rad, 1.3 + (rz + 1) * 0.8, 0, Math.PI * 2);
      sCtx.fill();
    }
    const g = sCtx.createRadialGradient(0, 0, 2, 0, 0, rad * 0.85);
    g.addColorStop(0, col1 + '55');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.globalAlpha = 1;
    sCtx.fillStyle = g;
    sCtx.beginPath();
    sCtx.arc(0, 0, rad * 0.85, 0, Math.PI * 2);
    sCtx.fill();
    sCtx.restore();
  }

  function drawCompare(clk) {
    if (!sCtx) return;
    const w = scaleCv.width, h = scaleCv.height;
    sCtx.clearRect(0, 0, w, h);

    // 왼쪽: 소형 로컬 코어 (4~12 GB)
    drawMiniSphere(118, 96, 30, smPts, clk, '#64efbf', '#a7ffdf');
    // 오른쪽: 초대형 클라우드 코어 (수백 GB+)
    drawMiniSphere(326, 96, 72, bgPts, clk * 0.85, '#c7abff', '#76e6ff');

    // 중앙 VS + 크기 라벨
    sCtx.font = '800 18px JetBrains Mono, monospace';
    sCtx.textAlign = 'center';
    sCtx.fillStyle = '#9bb2d4';
    sCtx.fillText('VS', 204, 102);

    sCtx.font = '800 17px Pretendard, sans-serif';
    sCtx.fillStyle = '#8ef5d0';
    sCtx.fillText('로컬 · 4~12 GB', 118, 190);
    sCtx.fillStyle = '#d8c4ff';
    sCtx.fillText('클라우드 API · 수백 GB+', 326, 190);
  }

  function frame(now) {
    const clk = now / 1000;
    const wave = reduced.matches ? 0 : Math.sin(clk * 2.8);
    const rv = Math.round(95 + wave * 3);
    const tv = Math.round(85 + wave * 3);
    if (ramPct) { ramPct.textContent = rv + '%'; ramBar.style.width = rv + '%'; }
    if (tempEl) tempEl.textContent = tv + '°C';

    const dp = reduced.matches ? 68 : Math.round(((clk * 14) % 88) + 8);
    if (dlPct) { dlPct.textContent = `${(7.1 * dp / 100).toFixed(1)} / 7.1 GB`; dlBar.style.width = dp + '%'; }

    drawCompare(clk);
    if (slide.classList.contains('active')) raf = requestAnimationFrame(frame);
  }

  window.HOOKS ||= {};
  HOOKS['s-local-cons'] = {
    enter() {
      focused = -1;
      cards.forEach(c => c.classList.remove('focus', 'dim'));
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
    leave() {
      cancelAnimationFrame(raf);
    }
  };
})();
