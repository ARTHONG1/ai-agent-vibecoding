// 20 실제 사례: ACE 플랜 — 실제 화면 → 세 세계 → 하루 타임라인 → QR 청중 참여 → 원작과 프롬프트
(() => {
  const S = () => document.getElementById('s-ace');
  const URL = 'https://arthong1.github.io/rabbit-heaven/';
  let wired = false;

  const apply = () => {
    const s = S(), n = s.querySelectorAll('.ac-step.on').length;
    ['s1', 's2', 's3', 's4'].forEach((c, i) => s.classList.toggle(c, n > i));
  };
  const zoomEl = () => document.getElementById('acZoom');
  const close = () => zoomEl().classList.remove('show');

  window.HOOKS = window.HOOKS || {};
  HOOKS['s-ace'] = {
    enter() {
      if (!wired) {
        wired = true;
        const s = S();
        s.querySelectorAll('.ac-w').forEach(w => w.onclick = () => {
          const z = zoomEl(); z.querySelector('img').src = w.querySelector('img').src; z.classList.add('show');
        });
        zoomEl().onclick = close;
        s.querySelector('#acOpen').onclick = e => { e.stopPropagation(); window.open(URL, '_blank', 'noopener'); };
        addEventListener('keydown', e => {
          if (!zoomEl().classList.contains('show')) return;
          if (['Escape', 'ArrowRight', 'ArrowLeft', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.stopImmediatePropagation(); e.preventDefault(); close(); }
        }, true);
      }
      apply();
    },
    frag() { apply(); },
    unfrag() { apply(); },
    leave() { close(); },
  };
})();
