// 23 프론트엔드 시뮬레이션: ▶ 한 번 → HTML → CSS → JS → 세 겹 분해 → 말로 고치기
(() => {
  const $ = id => document.getElementById(id);
  const S = () => $('s-fs');
  let token = 0, wired = false;
  const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => t === token ? res() : rej('x'), ms));
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // 문법 색칠(간단)
  const hl = (src, f) => {
    let h = esc(src);
    if (f === 'html') h = h.replace(/(\w+)=("[^"]*")/g, '<span class="a">$1</span>=<span class="s">$2</span>').replace(/(&lt;\/?)(\w+)/g, '<span class="t">$1$2</span>');
    if (f === 'css') h = h.replace(/^(\S[^{]*)\{/, '<span class="t">$1</span>{').replace(/([\w-]+):\s([^;]+);/g, '<span class="a">$1</span>: <span class="s">$2</span>;');
    if (f === 'js') h = h.replace(/\b(const|function|onclick)\b/g, '<span class="k">$1</span>').replace(/(\/\/.*)$/, '<span class="m">$1</span>');
    return h;
  };

  // 장면별 코드: [줄, 실행할 동작]
  const HTML = [
    ['<h1>우리 반 칭찬 게시판</h1>', a => a.e(0)],
    ['<div class="card">서연 → 하준 …</div>', a => a.e(1)],
    ['<div class="card">도윤 → 예린 …</div>', a => a.e(2)],
    ['<input placeholder="칭찬 쓰기">', a => a.e(3)],
    ['<button>붙이기</button>', a => a.e(4)],
  ];
  const CSS = [
    ['body { background: #fff4f8; }', a => a.r(1)],
    ['.card { border-radius: 18px; }', a => a.r(2)],
    ['.card { box-shadow: 0 10px 24px; }', a => a.r(3)],
    ['button { background: hotpink; }', a => a.r(4)],
    ['.cards { display: grid; 2열 }', a => a.r(5)],
  ];
  const JS = [
    ['button.onclick = () => {', null],
    ['  const 카드 = 새_카드(입력창.value);', null],
    ['  게시판.append(카드);', null],
    ['}', null],
  ];

  // ---------- 도우미 ----------
  const app = () => $('fsApp');
  const ACT = {
    e: n => S().querySelector(`.fs-e[data-e="${n}"]`).classList.add('show'),
    r: n => app().classList.add('r' + n),
  };
  const tab = f => S().querySelectorAll('.fs-tabs b').forEach(b => b.classList.toggle('on', b.dataset.f === f));
  const step = n => S().querySelectorAll('.fs-steps b').forEach((b, i) => { b.classList.toggle('on', i === n); b.classList.toggle('done', i < n); });
  const cap = txt => { const c = $('fsCap'); c.classList.remove('on'); if (txt) { c.textContent = txt; void c.offsetWidth; c.classList.add('on'); } };
  const clearCode = () => { $('fsCode').innerHTML = ''; };
  async function typeLine(f, src, t, cls = '', speed = 26) {
    const code = $('fsCode');
    code.querySelectorAll('i.cur').forEach(i => i.classList.remove('cur'));
    const i = document.createElement('i'); i.className = 'cur ' + cls; code.appendChild(i);
    for (let k = 1; k <= src.length; k += 2) { i.innerHTML = hl(src.slice(0, k), f); await wait(speed, t); }
    i.innerHTML = hl(src, f);
    return i;
  }
  const showLines = (f, lines) => { clearCode(); lines.forEach(l => { const i = document.createElement('i'); i.innerHTML = hl(l, f); $('fsCode').appendChild(i); }); };

  // 무대 좌표(1920 기준)
  const ctr = el => {
    const st = $('stage').getBoundingClientRect(), r = el.getBoundingClientRect(), k = 1920 / st.width;
    return [(r.left + r.width / 2 - st.left) * k, (r.top + r.height / 2 - st.top) * k];
  };
  const cur = () => $('fsCur');
  async function clickBtn(t, el = $('fsBtn')) {
    const c = cur(), [x, y] = ctr(el);
    if (c.style.opacity !== '1') { c.style.transition = 'none'; c.style.transform = `translate(${x + 120}px,${y + 120}px)`; void c.offsetWidth; c.style.transition = ''; c.style.opacity = 1; }
    c.style.transform = `translate(${x - 4}px,${y - 6}px)`; await wait(850, t);
    el.classList.add('press'); await wait(160, t); el.classList.remove('press');
  }
  function addCard(text) {
    const d = document.createElement('div'); d.className = 'fs-card new';
    d.innerHTML = '<span></span><span class="fs-ht">♥ <b>0</b></span>';
    d.firstChild.textContent = text;
    const cards = $('fsCards'); cards.appendChild(d);
    while (cards.children.length > 4) cards.children[2].remove();
  }
  async function typeInput(text, t) {
    const inp = $('fsIn'); inp.value = '';
    for (const ch of text) { inp.value += ch; await wait(55, t); }
  }

  // ---------- 세 겹 레이어 만들기 ----------
  function buildLayers() {
    const lh = $('fsLh'), lj = $('fsLj'), base = S().querySelector('.fs-ly.lc').getBoundingClientRect();
    const k = $('fsBr').offsetWidth / $('fsBr').getBoundingClientRect().width;
    lh.querySelectorAll('.fs-wf').forEach(e => e.remove()); lj.querySelectorAll('.fs-tap').forEach(e => e.remove());
    const box = (el, tag) => {
      const r = el.getBoundingClientRect(), d = document.createElement('div'); d.className = 'fs-wf';
      Object.assign(d.style, { left: (r.left - base.left) * k + 'px', top: (r.top - base.top) * k + 'px', width: r.width * k + 'px', height: r.height * k + 'px' });
      d.innerHTML = `<span>${tag}</span>`; lh.appendChild(d);
    };
    const a = app();
    box(a.querySelector('h1'), '<h1>');
    a.querySelectorAll('.fs-card').forEach(c => box(c, '<div>'));
    box($('fsIn'), '<input>'); box($('fsBtn'), '<button>');
    const r = $('fsBtn').getBoundingClientRect(), t = document.createElement('div'); t.className = 'fs-tap';
    Object.assign(t.style, { left: (r.left - base.left + r.width / 2) * k + 'px', top: (r.top - base.top + r.height / 2) * k + 'px' });
    t.innerHTML = '<span>onclick → 카드 추가</span>'; lj.appendChild(t);
  }

  // ---------- 장면 ----------
  async function sceneHTML(t) {
    step(0); tab('html'); clearCode(); cap('HTML: 무엇이 있는지');
    await typeLine('html', '<!-- 뼈대: 무엇이 있나 -->', t);
    for (const [src, fn] of HTML) { await typeLine('html', src, t); fn(ACT); await wait(450, t); }
    await wait(700, t);
  }
  async function sceneCSS(t) {
    step(1); tab('css'); clearCode(); cap('CSS: 어떻게 보일지');
    await typeLine('css', '/* 꾸밈: 같은 뼈대, 다른 모습 */', t);
    for (const [src, fn] of CSS) { await typeLine('css', src, t); fn(ACT); await wait(1000, t); }
    await wait(500, t);
  }
  async function sceneJS(t) {
    step(2); tab('js'); clearCode(); cap('JS 전: 눌러도 그대로');
    await typeLine('js', '// 아직 아무 코드도 없음', t);
    await typeInput('민준아, 발표 멋졌어', t);
    await clickBtn(t); $('fsNo').classList.add('on'); await wait(1300, t); $('fsNo').classList.remove('on');
    cur().style.opacity = 0;
    clearCode(); cap('JS: 누르면 무엇을 할지');
    for (const [src] of JS) await typeLine('js', src, t);
    await wait(500, t);
    await clickBtn(t); addCard('지호 → 민준 : 발표 멋졌어'); $('fsIn').value = '';
    cap('JS 후: 누르면 카드가 붙는다');
    await wait(1600, t); cur().style.opacity = 0;
  }
  async function sceneSplit(t) {
    step(3); cap('');
    buildLayers(); await wait(100, t);
    $('fsStack').classList.add('x3');
    await wait(1600, t); cap('한 화면 = 세 겹');
    for (const o of ['only-h', 'only-c', 'only-j']) {
      $('fsStack').classList.add(o);
      tab({ 'only-h': 'html', 'only-c': 'css', 'only-j': 'js' }[o]);
      showLines({ 'only-h': 'html', 'only-c': 'css', 'only-j': 'js' }[o], o === 'only-h' ? HTML.map(x => x[0]) : o === 'only-c' ? CSS.map(x => x[0]) : JS.map(x => x[0]));
      await wait(1500, t); $('fsStack').classList.remove(o);
    }
    await wait(500, t);
    $('fsStack').classList.remove('x3'); await wait(1500, t);
  }

  // 말로 고치기: [요청, AI 답, [[파일, 바뀐 줄]...], 화면 변화]
  const REQ = [
    ['버튼 더 크게 해 줘', 'style.css', [['css', 'button { font-size: 34px; padding: 20px 60px; }']], async () => app().classList.add('big')],
    ['칭찬에 하트 누르기 추가해 줘', 'index.html + app.js', [['html', '<span class="heart">♥ 0</span>'], ['js', 'heart.onclick = () => 숫자 += 1']], async t => {
      app().classList.add('heart'); await wait(700, t);
      const h = app().querySelector('.fs-card .fs-ht');
      for (let n = 1; n <= 3; n++) { await clickBtn(t, h); h.querySelector('b').textContent = n; h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); await wait(150, t); }
      cur().style.opacity = 0;
    }],
    ['어두운 화면으로 바꿔 줘', 'style.css', [['css', 'body { background: #141a33; color: white; }']], async () => app().classList.add('dark')],
  ];
  async function sceneVibe(t) {
    step(4); cap('말로 고치기'); $('fsChat').classList.add('on');
    const me = S().querySelector('.fs-me'), ai = S().querySelector('.fs-ai');
    for (const [say, files, edits, fx] of REQ) {
      me.classList.remove('on'); ai.classList.remove('on'); await wait(300, t);
      me.textContent = say; me.classList.add('on'); await wait(900, t);
      ai.innerHTML = 'AI가 고친 파일 → <b></b>'; ai.querySelector('b').textContent = files; ai.classList.add('on');
      for (const [f, src] of edits) {
        tab(f); showLines(f, f === 'html' ? HTML.map(x => x[0]) : f === 'css' ? CSS.map(x => x[0]) : JS.map(x => x[0]));
        await typeLine(f, src, t, 'add', 20); await wait(500, t);
      }
      await fx(t); await wait(1500, t);
    }
    cap('말은 내가, 어느 파일을 고칠지는 AI가');
  }

  // ---------- 초기화 · 실행 ----------
  let base = null;
  function reset() {
    token++;
    const a = app();
    a.className = 'fs-app';
    a.querySelectorAll('.fs-e').forEach(e => e.classList.remove('show'));
    $('fsCards').innerHTML = base;
    $('fsIn').value = ''; $('fsNo').classList.remove('on');
    $('fsStack').className = 'fs-stack';
    $('fsChat').classList.remove('on');
    S().querySelectorAll('.fs-me,.fs-ai').forEach(e => { e.classList.remove('on'); e.textContent = ''; });
    clearCode(); tab(''); step(-1); cap('');
    const c = cur(); c.style.opacity = 0;
    $('fsRun').textContent = '▶ 시작';
  }
  async function run() {
    reset(); const t = token;
    $('fsRun').textContent = '↺ 다시';
    try {
      await sceneHTML(t);
      await sceneCSS(t);
      await sceneJS(t);
      await sceneSplit(t);
      await sceneVibe(t);
      step(5);
    } catch (e) { if (e !== 'x') throw e; }
  }

  window.HOOKS = window.HOOKS || {};
  HOOKS['s-fs'] = {
    enter() {
      if (!wired) {
        wired = true; base = $('fsCards').innerHTML;
        $('fsRun').onclick = e => { e.stopPropagation(); run(); };
      }
      reset();
    },
    leave() { reset(); },
  };
})();
