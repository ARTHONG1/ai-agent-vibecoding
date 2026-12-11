// 04 AI 에이전트란? — Claude Computer Use 공식 영상(YouTube 임베드) + 에이전트 루프 강조
(() => {
  const $ = id => document.getElementById(id);
  const frame = $('cuFrame'), loop = [...document.querySelectorAll('#cuLoop li')];
  let vid = 'vH2f7cjXjKI', timer = 0, k = 0;
  const src = v => `https://www.youtube.com/embed/${v}?rel=0&modestbranding=1&playsinline=1&cc_load_policy=1&hl=ko&cc_lang_pref=ko`;
  const load = () => { if (frame.dataset.v !== vid) { frame.src = src(vid); frame.dataset.v = vid; } };
  const unload = () => { frame.removeAttribute('src'); frame.dataset.v = ''; }; // 슬라이드를 떠나면 재생 중지
  const tick = () => { loop.forEach((li, i) => li.classList.toggle('on', i === k)); k = (k + 1) % loop.length; };

  $('cuTabs').onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    document.querySelectorAll('#cuTabs .chip').forEach(c => c.classList.toggle('on', c === b));
    vid = b.dataset.v; load();
  };
  // 영상 클릭 후에도 ←→ 로 넘길 수 있도록 포커스를 덱으로 되돌림
  addEventListener('blur', () => setTimeout(() => { if (document.activeElement === frame) { frame.blur(); window.focus(); } }, 0));

  window.HOOKS = window.HOOKS || {};
  HOOKS['s-what'] = {
    enter() { load(); k = 0; tick(); clearInterval(timer); timer = setInterval(tick, 1700); },
    leave() { unload(); clearInterval(timer); loop.forEach(li => li.classList.remove('on')); }
  };
})();
