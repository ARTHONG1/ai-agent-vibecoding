// 표지 B안: 에이전트 군집 타이포그래피
// 대기(idle) → SPACE → 'AI Agent' 집결 → 폭발 → 최종 제목 집결(final). 마우스=흩뜨리기, 클릭=충격파.
(() => {
  const W = 1920, H = 1080, cv = document.getElementById('swarm'), ctx = cv.getContext('2d');
  cv.width = W; cv.height = H;
  const slide = document.getElementById('s-cover'), sub = slide.querySelector('.cv-sub');
  const PAL = 48, palette = [];
  // 보라 → 시안 → 핑크 그라데이션 팔레트
  const stops = [[139, 92, 246], [34, 211, 238], [244, 114, 182]];
  for (let i = 0; i < PAL; i++) { const t = i / (PAL - 1) * 2, k = Math.min(1, Math.floor(t)), f = t - k, a = stops[k], b = stops[k + 1];
    palette.push(`rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(',')})`); }
  const WHITE = PAL; palette.push('rgb(238,242,255)');
  const AIEP_C = PAL + 1; palette.push('rgb(56,189,248)');
  const GOLD_C = PAL + 2; palette.push('rgb(250,204,21)');
  const ORG_C = PAL + 3; palette.push('rgb(249,115,22)');
  const GRN_C = PAL + 4; palette.push('rgb(132,204,22)');

  let P = [], A = [], B = [], TS = {}, ready = false, tempStep = -1;
  const mouse = { x: -9999, y: -9999, down: 0 };
  let phase = 'idle', phaseT = 0, raf = null, last = 0, t = 0, shocks = [];

  function sampleCanvas(drawFn, step) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    drawFn(x, W, H);
    const d = x.getImageData(0, 0, W, H).data, pts = [];
    for (let y = 0; y < H; y += step) for (let xx = 0; xx < W; xx += step) {
      const idx = (y * W + xx) * 4;
      if (d[idx + 3] > 140) {
        const code = Math.max(1, Math.min(6, Math.round(d[idx] / 40)));
        const col = code === 2 ? WHITE : code === 3 ? AIEP_C : code === 4 ? GOLD_C : code === 5 ? ORG_C : code === 6 ? GRN_C
          : Math.max(0, Math.min(PAL - 1, Math.round((xx - 380) / 1160 * (PAL - 1))));
        pts.push({ x: xx, y, c: col });
      }
    }
    return pts.sort(() => Math.random() - .5);
  }

  function sample(lines, step) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    lines.forEach(l => { x.font = `900 ${l.size}px Pretendard, "Apple SD Gothic Neo", sans-serif`;
      if (x.letterSpacing !== undefined) x.letterSpacing = l.ls || '0px'; x.fillText(l.text, W / 2, l.y); });
    const d = x.getImageData(0, 0, W, H).data, pts = [];
    for (let y = 0; y < H; y += step) for (let xx = 0; xx < W; xx += step) if (d[(y * W + xx) * 4 + 3] > 140) {
      const line = lines.reduce((best, l) => Math.abs(l.y - y) < Math.abs(best.y - y) ? l : best);
      pts.push({ x: xx, y, c: line.white ? WHITE : Math.max(0, Math.min(PAL - 1, Math.round((xx - 380) / 1160 * (PAL - 1)))) });
    }
    return pts.sort(() => Math.random() - .5);
  }

  async function build() {
    try { await Promise.all([document.fonts.load('900 200px Pretendard'), document.fonts.ready]); } catch (e) {}
    A = sample([{ text: 'AI Agent', size: 340, y: 520, ls: '-12px' }], 6);
    B = sample([{ text: 'AI Agent와', size: 200, y: 400, white: true, ls: '-6px' }, { text: '바이브코딩', size: 270, y: 640, ls: '-10px' }], 6);
    if (window.__coverTemp?.enabled) {
      TS[1] = sampleCanvas(window.__coverTemp.stages[1], 6);
      TS[2] = sampleCanvas(window.__coverTemp.stages[2], 6);
      TS[3] = sampleCanvas(window.__coverTemp.stages[3], 6);
    }
    const N = Math.max(A.length, B.length, TS[1]?.length || 0, TS[2]?.length || 0, TS[3]?.length || 0) + 700;
    P = Array.from({ length: N }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, c: Math.random() * PAL | 0, tc: 0, tx: null, ty: null, delay: 0, s: Math.random() * .8 + .9 }));
    ready = true; document.getElementById('cvCount').textContent = '0';
  }

  function assign(T) {
    P.forEach((p, i) => { const q = T[i];
      if (q) { p.tx = q.x; p.ty = q.y; p.tc = q.c; p.delay = (q.x / W) * .7 + Math.random() * .25; }
      else { p.tx = null; p.tc = Math.random() * PAL | 0; } });
  }
  function setPhase(ph) {
    phase = ph; phaseT = 0;
    if (ph === 'temp1' || ph === 'temp2' || ph === 'temp3') {
      const k = +ph.slice(4);
      shocks.push({ x: W / 2, y: H / 2, r: 0 });
      assign(TS[k] || B);
      if (k === 2) countUp();
      return;
    }
    if (ph === 'idle') P.forEach(p => p.tx = null);
    if (ph === 'formA') assign(A);
    if (ph === 'burst') P.forEach(p => { const dx = p.x - W / 2, dy = p.y - H / 2, d = Math.hypot(dx, dy) + 1; p.vx += dx / d * (8 + Math.random() * 10); p.vy += dy / d * (8 + Math.random() * 10); p.tx = null; });
    if (ph === 'final') { assign(B); countUp(); }
    if (!window.__coverTemp?.enabled) document.getElementById('cvHint').classList.toggle('hide', ph !== 'idle');
  }
  function countUp() {
    const el = document.getElementById('cvCount'), to = (TS[2] || B).length, t0 = performance.now();
    (function s(n) { const k = Math.min(1, (n - t0) / 2200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString(); if (k < 1) requestAnimationFrame(s); })(t0);
  }

  function frame(now) {
    const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; t += dt; phaseT += dt;
    const temp = window.__coverTemp?.enabled ? window.__coverTemp : null;
    if (temp) {
      const s = temp.getStep();
      if (s !== tempStep) { tempStep = s; temp.syncUI(s); setPhase(s === 0 ? 'idle' : `temp${s}`); }
    } else {
      // 연출 진행: 단계 자동 전환 + 뒤로가기(조각 해제) 감지
      const want = sub.classList.contains('on');
      if (!want && phase !== 'idle') setPhase('idle');
      if (want && phase === 'idle') setPhase('formA');
      if (phase === 'formA' && phaseT > 3.1) setPhase('burst');
      if (phase === 'burst' && phaseT > .45) setPhase('final');
    }

    // 잔상(트레일)
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = phase === 'idle' ? 'rgba(7,11,24,.16)' : 'rgba(7,11,24,.32)'; ctx.fillRect(0, 0, W, H);

    shocks = shocks.filter(s => (s.r += 1400 * dt) < 1400);
    const mx = mouse.x, my = mouse.y, MR = 150;
    for (const p of P) {
      let ax = 0, ay = 0;
      if (p.tx !== null && phaseT > p.delay) {
        // 목표로 향하는 스프링 (에이전트 집결)
        const k = phase === 'final' && phaseT > 2.5 ? 60 : 32;
        ax = (p.tx - p.x) * k * .03; ay = (p.ty - p.y) * k * .03;
        p.vx *= .86; p.vy *= .86;
        // 숨쉬는 미세 진동
        ax += Math.sin(t * 2 + p.tx * .05) * .05; ay += Math.cos(t * 1.7 + p.ty * .05) * .05;
      } else {
        // 대기: 흐름장을 따라 떼 지어 유영 (머머레이션)
        const ang = Math.sin(p.x * .0021 + t * .35) * 2.2 + Math.cos(p.y * .0027 - t * .27) * 2.2 + Math.sin((p.x + p.y) * .0009 + t * .15) * 1.5;
        const sp = 2.4 * p.s;
        ax = (Math.cos(ang) * sp - p.vx) * .06; ay = (Math.sin(ang) * sp - p.vy) * .06;
        p.vx *= .995; p.vy *= .995;
      }
      // 마우스: 흩뜨리기
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < MR * MR) { const d = Math.sqrt(d2) + .1, f = (1 - d / MR) * (mouse.down ? 9 : 4.5); ax += dx / d * f; ay += dy / d * f; }
      for (const s of shocks) { const ex = p.x - s.x, ey = p.y - s.y, d = Math.hypot(ex, ey) + .1; if (Math.abs(d - s.r) < 60) { const f = 14 * (1 - s.r / 1400); ax += ex / d * f; ay += ey / d * f; } }
      p.vx += ax; p.vy += ay; p.x += p.vx; p.y += p.vy;
      if (p.tx === null) { if (p.x < -20) p.x += W + 40; if (p.x > W + 20) p.x -= W + 40; if (p.y < -20) p.y += H + 40; if (p.y > H + 20) p.y -= H + 40; }
      // 색 서서히 목표색으로
      if (p.c !== p.tc && Math.random() < .08) p.c = p.tc;
    }
    // 그리기 (색상별 일괄)
    ctx.globalCompositeOperation = 'lighter';
    const buckets = Array.from({ length: palette.length }, () => []);
    for (const p of P) buckets[p.c].push(p);
    buckets.forEach((arr, i) => { if (!arr.length) return; ctx.fillStyle = palette[i];
      ctx.globalAlpha = i === WHITE ? .95 : .85;
      for (const p of arr) { const sp = Math.min(3, Math.hypot(p.vx, p.vy) * .25); ctx.fillRect(p.x - 1.4, p.y - 1.4, 2.8 + sp, 2.8); } });
    ctx.globalAlpha = 1;
    // 최종 단계: 글자 주위 은은한 광채
    if (phase === 'final' && phaseT > 1.5) {
      const g = ctx.createRadialGradient(W / 2, 540, 50, W / 2, 540, 900); const a = Math.min(.06, (phaseT - 1.5) * .03);
      g.addColorStop(0, `rgba(139,92,246,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    raf = requestAnimationFrame(frame);
  }

  function toStage(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  slide.addEventListener('mousemove', e => { [mouse.x, mouse.y] = toStage(e); });
  slide.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
  slide.addEventListener('mousedown', e => { mouse.down = 1; const [x, y] = toStage(e); shocks.push({ x, y, r: 0 }); });
  addEventListener('mouseup', () => mouse.down = 0);

  const built = build();
  HOOKS['s-cover'] = {
    async enter() { await built; cancelAnimationFrame(raf); last = performance.now();
      ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, W, H);
      if (window.__coverTemp?.enabled) {
        tempStep = window.__coverTemp.getStep();
        window.__coverTemp.syncUI(tempStep);
        setPhase(tempStep === 0 ? 'idle' : `temp${tempStep}`);
      } else {
        if (sub.classList.contains('on')) setPhase('final'); else setPhase('idle');
      }
      raf = requestAnimationFrame(frame); },
    leave() { cancelAnimationFrame(raf); raf = null; }
  };
  window.__swarm = { get phase() { return phase; }, get n() { return P.length; }, get A() { return A.length; }, get B() { return B.length; } };
})();
