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
