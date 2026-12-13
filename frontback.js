// 25 앞면과 뒷면: ▶ 한 번 → 앞면(프론트) → 뒤집기 → 서버(백엔드) → 다시 앞 → 반 전체 24대
(() => {
  const $ = id => document.getElementById(id);
  const S = () => $('s-fb');
  let token = 0, wired = false, baseCards = '', baseRows = '';
  const N = 24, HUB = [960, 540];
  const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => t === token ? res() : rej('x'), ms));
  const cls = (...c) => S().classList.add(...c);
  const ctr = el => {
    const st = $('stage').getBoundingClientRect(), r = el.getBoundingClientRect(), k = 1920 / st.width;
    return [(r.left + r.width / 2 - st.left) * k, (r.top + r.height / 2 - st.top) * k];
  };
  const MSG = '민준아, 발표 멋졌어';

  // 반 전체 휴대폰 24대 (타원 두 겹)
  function buildClass() {
    const box = $('fbPhones'), svg = $('fbLinks');
    box.innerHTML = ''; svg.innerHTML = '';
    for (let i = 0; i < N; i++) {
      const ring = i % 2, a = (i / N) * Math.PI * 2 - Math.PI / 2;
      const rx = ring ? 760 : 560, ry = ring ? 290 : 200;
      const x = HUB[0] + Math.cos(a) * rx, y = HUB[1] + Math.sin(a) * ry;
      const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      Object.entries({ x1: HUB[0], y1: HUB[1], x2: x, y2: y }).forEach(([k, v]) => ln.setAttribute(k, v));
      svg.appendChild(ln);
      const p = document.createElement('div'); p.className = 'fb-mini' + (i === 0 ? ' me' : '');
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.innerHTML = '<i class="n"></i><i></i><i></i><i></i>';
      p.dataset.d = Math.hypot((x - HUB[0]) / rx, (y - HUB[1]) / ry) + i * 0.001;
      box.appendChild(p);
    }
  }

  function reset() {
    token++;
    S().className = S().className.split(' ').filter(c => c === 'slide' || c === 'active').join(' ');
    $('fbCards').innerHTML = baseCards; $('fbRows').innerHTML = baseRows;
    $('fbTxt').textContent = '';
    S().querySelectorAll('.fb-st').forEach(s => s.classList.remove('run', 'ok'));
    $('fbPk').style.opacity = 0; $('fbCur').style.opacity = 0;
    S().querySelectorAll('.fb-mini').forEach(m => m.classList.remove('hit'));
    S().querySelectorAll('.fb-links line').forEach(l => l.classList.remove('hot'));
    $('fbRun').textContent = '▶ 시작';
  }

  async function cursorTo(el, t, from) {
    const c = $('fbCur'), [x, y] = ctr(el);
    if (from) { c.style.transition = 'none'; c.style.transform = `translate(${x + from[0]}px,${y + from[1]}px)`; void c.offsetWidth; c.style.transition = ''; }
    c.style.opacity = 1; c.style.transform = `translate(${x - 6}px,${y - 6}px)`;
    await wait(850, t);
  }
  async function packet(dir, color, t) {
    const p = $('fbPk');
    p.style.borderColor = color;
    p.style.transition = 'none'; p.style.transform = `translateX(${dir > 0 ? 0 : 420}px)`; void p.offsetWidth;
    p.style.opacity = 1; p.style.transition = 'transform .9s cubic-bezier(.45,0,.2,1)';
    p.style.transform = `translateX(${dir > 0 ? 420 : 0}px)`;
    await wait(950, t); p.style.opacity = 0;
  }
  async function step(n, t, fx) {
    const s = S().querySelector(`.fb-st[data-s="${n}"]`);
    s.classList.add('run'); await wait(700, t);
    if (fx) fx();
    s.classList.remove('run'); s.classList.add('ok'); await wait(450, t);
  }

  async function run() {
    reset(); const t = token;
    $('fbRun').textContent = '↺ 다시';
    try {
      // 1 앞면
      cls('tf'); await wait(600, t);
      await cursorTo($('fbTxt').parentNode, t, [160, 140]);
      for (const ch of MSG) { $('fbTxt').textContent += ch; await wait(65, t); }
      await cursorTo($('fbBtn'), t);
      $('fbBtn').classList.add('press'); await wait(180, t); $('fbBtn').classList.remove('press');
      await wait(300, t); $('fbCur').style.opacity = 0;
      // 2 뒤집기 → 서버
      S().classList.remove('tf'); cls('flip'); await wait(1900, t);
      cls('split'); await wait(1300, t);
      cls('wire'); await wait(700, t);
      cls('sv', 'tb'); await wait(900, t);
      // 3 뒷면에서 일어나는 일
      await packet(1, 'var(--fc)', t);
      await step(0, t);
      await step(1, t, () => {
        const tr = document.createElement('tr'); tr.className = 'new';
        tr.innerHTML = '<td>지호</td><td>민준</td><td>발표 멋졌어</td>';
        $('fbRows').appendChild(tr);
      });
      await step(2, t);
      await packet(-1, 'var(--fy)', t);
      // 4 다시 앞으로
      S().classList.remove('flip'); await wait(1500, t);
      const c = document.createElement('div'); c.className = 'fb-card new';
      c.innerHTML = '지호 → 민준<p></p>'; c.querySelector('p').textContent = MSG;
      $('fbCards').prepend(c); $('fbTxt').textContent = '';
      cls('tf'); await wait(2000, t);
      // 5 반 전체
      S().classList.remove('tf', 'tb'); cls('far'); await wait(1900, t);
      const minis = [...S().querySelectorAll('.fb-mini')], lines = [...S().querySelectorAll('.fb-links line')];
      minis[0].classList.add('hit'); lines[0].classList.add('hot'); await wait(700, t);
      const order = minis.map((m, i) => [i, +m.dataset.d]).slice(1).sort((a, b) => a[1] - b[1]);
      for (const [i] of order) { lines[i].classList.add('hot'); minis[i].classList.add('hit'); await wait(60, t); }
      await wait(600, t); cls('end');
    } catch (e) { if (e !== 'x') throw e; }
  }

  window.HOOKS = window.HOOKS || {};
  HOOKS['s-fb'] = {
    enter() {
      if (!wired) {
        wired = true; baseCards = $('fbCards').innerHTML; baseRows = $('fbRows').innerHTML;
        buildClass();
        $('fbRun').onclick = e => { e.stopPropagation(); run(); };
      }
      reset();
    },
    leave() { reset(); },
  };
})();
