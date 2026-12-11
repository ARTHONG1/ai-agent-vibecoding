// 발표 엔진: 스케일링, 키보드/터치 이동, 단계 등장(.f), 노트(N), 전체보기(O), 전체화면(F)
(() => {
  const stage = document.getElementById('stage');
  const slides = [...stage.querySelectorAll('.slide')];
  const bar = document.getElementById('bar'), num = document.getElementById('num');
  const notes = document.getElementById('notes'), ov = document.getElementById('ov');
  window.HOOKS = window.HOOKS || {};
  let cur = 0;

  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  }
  addEventListener('resize', fit); fit();

  const frags = i => [...slides[i].querySelectorAll('.f')];
  function hook(i, type) { const h = HOOKS[slides[i].id]; if (h && h[type]) h[type](slides[i]); }

  function go(i, fromBack = false) {
    if (i < 0 || i >= slides.length) return;
    if (i !== cur) hook(cur, 'leave');
    slides.forEach((s, k) => { s.classList.toggle('active', k === i); s.classList.toggle('prev', k < i); });
    frags(i).forEach(f => f.classList.toggle('on', fromBack));
    const changed = i !== cur; cur = i;
    bar.style.width = ((i + 1) / slides.length * 100) + '%';
    num.textContent = `${i + 1} / ${slides.length}`;
    const n = slides[i].querySelector('aside.notes');
    notes.innerHTML = n ? n.innerHTML : '(노트 없음)';
    history.replaceState(null, '', '#' + (i + 1));
    if (changed || !hook.started) hook(i, 'enter'); hook.started = true;
  }
  function next() {
    const f = frags(cur).find(x => !x.classList.contains('on'));
    if (f) { f.classList.add('on'); const h = HOOKS[slides[cur].id]; h && h.frag && h.frag(f); }
    else go(cur + 1);
  }
  function prev() {
    const on = frags(cur).filter(x => x.classList.contains('on'));
    if (on.length) { const f = on.at(-1); f.classList.remove('on'); const h = HOOKS[slides[cur].id]; h && h.unfrag && h.unfrag(f); } else go(cur - 1, true);
  }

  addEventListener('keydown', e => {
    const t = e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(0); else if (e.key === 'End') go(slides.length - 1);
    else if (e.key === 'n' || e.key === 'N') notes.classList.toggle('show');
    else if (e.key === 'f' || e.key === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    else if (e.key === 'o' || e.key === 'O' || e.key === 'Escape') document.body.classList.toggle('overview', e.key !== 'Escape' ? undefined : false);
  });
  let tx = null;
  addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  addEventListener('touchend', e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 60) d < 0 ? next() : prev(); tx = null; });

  slides.forEach((s, i) => {
    const d = document.createElement('div');
    d.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span>${s.dataset.title || ''}`;
    d.onclick = () => { document.body.classList.remove('overview'); go(i); };
    ov.appendChild(d);
  });

  addEventListener('load', () => go(Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1)) || 1) - 1))));
  window.deck = { go, next, prev };
})();
