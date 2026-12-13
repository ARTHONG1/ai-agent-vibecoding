// 22 프론트엔드: HTML(뼈대) · CSS(꾸밈) · JS(동작) 세 칸
(() => {
  const $ = id => document.getElementById(id);
  const S = () => $('s-fe');
  let token = 0, loopOn = false;
  const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => t === token ? res() : rej('x'), ms));

  const stagger = col => {
    col.querySelectorAll('.fe-code i').forEach((l, i) => l.style.transitionDelay = (0.15 + i * 0.25) + 's');
    col.classList.add('on');
  };
  const pos = (el, box) => {
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(), k = box.offsetWidth / b.width;
    return [(r.left - b.left + r.width / 2) * k, (r.top - b.top + r.height / 2) * k];
  };

  async function loop(t) {
    const live = $('feLive'), cur = $('feCur'), btn = $('feBtn'), list = $('feList');
    const msgs = ['오늘 도와줘서 고마워', '청소 같이 해 줘서 최고', '민준아, 발표 멋졌어'];
    let n = 0;
    try {
      await wait(1200, t);
      while (true) {
        const [bx, by] = pos(btn, live);
        cur.style.transition = 'none'; cur.style.transform = `translate(${bx - 120}px,${by - 70}px)`; cur.style.opacity = 1;
        await wait(60, t);
        cur.style.transition = ''; cur.style.transform = `translate(${bx - 4}px,${by - 4}px)`;
        await wait(800, t);
        btn.classList.add('press'); await wait(160, t); btn.classList.remove('press');
        const c = document.createElement('div'); c.className = 'fe-rc new';
        c.innerHTML = '<p></p>'; c.querySelector('p').textContent = msgs[n++ % msgs.length];
        list.appendChild(c);
        while (list.children.length > 2) list.firstElementChild.remove();
        await wait(500, t); cur.style.opacity = 0;
        await wait(1400, t);
      }
    } catch (e) { if (e !== 'x') throw e; }
  }

  function apply() {
    const s = S(), n = s.querySelectorAll('.fe-step.on').length;
    ['s1', 's2', 's3', 's4'].forEach((c, i) => s.classList.toggle(c, n > i));
    s.querySelectorAll('.fe-col').forEach(col => {
      const on = n >= +col.dataset.n;
      if (on && !col.classList.contains('on')) stagger(col);
      if (!on) col.classList.remove('on');
    });
    if (n >= 3 && !loopOn) { loopOn = true; loop(token); }
    if (n < 3 && loopOn) stop();
  }
  function stop() {
    token++; loopOn = false;
    const list = $('feList');
    list.innerHTML = '<div class="fe-rc"><p>민준아, 발표 멋졌어</p></div>';
    $('feCur').style.opacity = 0;
  }

  window.HOOKS = window.HOOKS || {};
  HOOKS['s-fe'] = {
    enter() { stop(); apply(); },
    frag() { apply(); },
    unfrag() { apply(); },
    leave() { stop(); },
  };
})();
