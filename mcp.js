// 12 MCP: 데모 영상 모달
(() => {
  const $ = id => document.getElementById(id);
  const close = () => { $('mcMv').innerHTML = ''; $('mcModal').classList.remove('show'); };
  let wired = false;
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-mc'] = {
    enter() {
      if (wired) return; wired = true;
      const b = document.querySelector('#s-mc .mc-play');
      b.onclick = () => {
        $('mcMv').innerHTML = `<iframe src="https://www.youtube.com/embed/${b.dataset.v}?rel=0&modestbranding=1&playsinline=1&autoplay=1&cc_load_policy=1&hl=ko&cc_lang_pref=ko" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>`;
        $('mcCap').textContent = b.dataset.cap; $('mcModal').classList.add('show');
      };
      $('mcClose').onclick = close;
      $('mcModal').onclick = e => { if (e.target.id === 'mcModal') close(); };
      addEventListener('keydown', e => { if (e.key === 'Escape' && $('mcModal').classList.contains('show')) close(); }, true);
    },
    leave() { close(); },
  };
})();
