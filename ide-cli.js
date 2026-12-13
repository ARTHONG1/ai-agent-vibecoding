// 16 IDE vs CLI: 캡처 클릭 시 전체 이미지 보기
(() => {
  const $ = id => document.getElementById(id);
  const close = () => $('icZoom').classList.remove('show');
  let wired = false;
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-ic'] = {
    enter() {
      if (wired) return; wired = true;
      document.querySelectorAll('#s-ic .ic-shot').forEach(sh => sh.onclick = () => {
        $('icZImg').src = sh.querySelector('img').src; $('icZoom').classList.add('show');
      });
      $('icZoom').onclick = close;
      addEventListener('keydown', e => {
        if (!$('icZoom').classList.contains('show')) return;
        if (e.key === 'Escape' || e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === ' ') { e.stopImmediatePropagation(); e.preventDefault(); close(); }
      }, true);
    },
    leave() { close(); },
  };
})();
