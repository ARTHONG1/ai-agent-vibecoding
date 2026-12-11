// 10 스킬 설명: 데모 영상 모달
(() => {
  const $ = id => document.getElementById(id);
  const close = () => { $('skMv').innerHTML = ''; $('skModal').classList.remove('show'); };
  let wired = false;
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-sk'] = {
    enter() {
      if (wired) return; wired = true;
      const b = document.querySelector('#s-sk .sk-play');
      b.onclick = () => {
        $('skMv').innerHTML = `<iframe src="https://www.youtube.com/embed/${b.dataset.v}?rel=0&modestbranding=1&playsinline=1&autoplay=1&cc_load_policy=1&hl=ko&cc_lang_pref=ko" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>`;
        $('skCap').textContent = b.dataset.cap; $('skModal').classList.add('show');
      };
      $('skClose').onclick = close;
      $('skModal').onclick = e => { if (e.target.id === 'skModal') close(); };
      addEventListener('keydown', e => { if (e.key === 'Escape' && $('skModal').classList.contains('show')) close(); }, true);
    },
    leave() { close(); },
  };
})();
