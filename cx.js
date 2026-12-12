// 14 컨텍스트: 책상에 서류가 쌓이다 넘치는 장면 (입장 시 자동 재생)
(() => {
  const S = () => document.getElementById('s-cx');
  let timers = [], raf = 0, wired = false;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const play = () => {
    const s = S(), row = s.querySelector('.cx-row'), bot = s.querySelector('#cxBot'), pct = s.querySelector('#cxPct');
    stop(); row.classList.remove('run', 'full'); bot.classList.remove('sad', 'work');
    pct.textContent = '0%'; void row.offsetWidth;
    row.classList.add('run'); bot.classList.add('work');
    const t0 = performance.now() + 300, dur = 5600;
    const tick = now => {
      const k = Math.max(0, Math.min(1, (now - t0) / dur));
      pct.textContent = Math.round(k * 100) + '%';
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timers.push(setTimeout(() => { row.classList.add('full'); bot.classList.remove('work'); bot.classList.add('sad'); }, 6000));
  };
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-cx'] = {
    enter() {
      if (!wired) { wired = true; S().querySelector('.cx-re').onclick = play; }
      timers.push(setTimeout(play, 500));
    },
    leave() { stop(); },
  };
})();
