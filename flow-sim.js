// 07 작동 방식: 웹앱 vs 데스크탑 (SVG 흐름 시뮬레이션)
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const C = { web: '#22d3ee', desk: '#a78bfa', me: '#fbbf24', ok: '#34d399' };
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };

  const ICON = {
    brain: g => { el('circle', { cx: 0, cy: 0, r: 15 }, g); el('rect', { x: -6, y: -6, width: 12, height: 12, rx: 2 }, g); el('path', { d: 'M-15 0h-6M15 0h6M0-15v-6M0 15v6' }, g); },
    hand: g => { el('circle', { cx: 0, cy: 0, r: 7 }, g); el('path', { d: 'M0-17v5M0 12v5M-17 0h5M12 0h5M-12-12l3.5 3.5M8.5 8.5l3.5 3.5M12-12l-3.5 3.5M-8.5 8.5l-3.5 3.5' }, g); },
    vm: g => { el('rect', { x: -18, y: -14, width: 36, height: 24, rx: 3 }, g); el('path', { d: 'M-8 16h16M0 10v6M-11-6h10M-11 0h16' }, g); },
    browser: g => { el('rect', { x: -19, y: -14, width: 38, height: 28, rx: 3 }, g); el('path', { d: 'M-19-6h38' }, g); el('circle', { cx: -14, cy: -10, r: 1.2 }, g); el('circle', { cx: -10, cy: -10, r: 1.2 }, g); },
    folder: g => { el('path', { d: 'M-19-12h12l4 5h22v19h-38z' }, g); },
    hwp: g => { el('path', { d: 'M-13-17h18l8 8v26h-26z M5-17v8h8' }, g); const t = el('text', { x: 0, y: 10, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, stroke: 'none' }, g); t.textContent = '한'; },
    app: g => { el('rect', { x: -19, y: -14, width: 38, height: 28, rx: 5 }, g); el('path', { d: 'M-12-4h16M-12 3h10' }, g); el('circle', { cx: 10, cy: 5, r: 4 }, g); },
  };

  function build(svg, kind) {
    svg.innerHTML = '';
    const col = C[kind];
    const defs = el('defs', {}, svg);
    const lg = el('linearGradient', { id: 'flg' + kind, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': 'rgba(255,255,255,.10)' }, lg); el('stop', { offset: 1, 'stop-color': 'rgba(255,255,255,.03)' }, lg);
    // 구역
    el('rect', { x: 10, y: 10, width: 780, height: 255, rx: 26, class: 'fl-zone cloud' }, svg);
    el('rect', { x: 10, y: 350, width: 780, height: 260, rx: 26, class: 'fl-zone local' }, svg);
    const zt = (x, y, t) => { const e = el('text', { x, y, class: 'fl-zt' }, svg); e.textContent = t; };
    zt(34, 44, '클라우드 · 회사 서버'); zt(34, 384, '내 컴퓨터');
    el('path', { d: 'M10 308H790', class: 'fl-net' }, svg);
    const nt = el('text', { x: 790, y: 300, class: 'fl-nt', 'text-anchor': 'end' }, svg); nt.textContent = '인터넷';

    const N = kind === 'web' ? {
      brain: [150, 150, 'brain', 'AI 두뇌', 'LLM'],
      harness: [400, 150, 'hand', '하네스 (손)', '클라우드에서 실행'],
      vm: [650, 150, 'vm', 'AI의 가상 컴퓨터', '한글 없음 · 내 파일 없음'],
      browser: [250, 490, 'browser', '브라우저 창', '부탁 · 결과 보기'],
      folder: [560, 490, 'folder', '안내문 폴더', '내 파일 5개'],
    } : {
      brain: [400, 150, 'brain', 'AI 두뇌', 'LLM'],
      harness: [400, 470, 'app', '데스크탑 앱 = 하네스', '내 컴퓨터에서 실행'],
      folder: [140, 480, 'folder', '안내문 폴더', '내 파일 5개'],
      hwp: [660, 480, 'hwp', '한글 프로그램', '설치된 그대로'],
    };
    const E = kind === 'web'
      ? [['browser', 'harness'], ['brain', 'harness'], ['harness', 'vm'], ['folder', 'browser']]
      : [['brain', 'harness'], ['harness', 'folder'], ['harness', 'hwp']];
    // 고리 영역
    const loop = kind === 'web'
      ? el('rect', { x: 40, y: 72, width: 720, height: 170, rx: 22, class: 'fl-loop' }, svg)
      : el('path', { d: 'M300 72H500Q560 72 560 132V540Q560 580 520 580H280Q240 580 240 540V132Q240 72 300 72Z', class: 'fl-loop' }, svg);
    const lt = el('text', { x: kind === 'web' ? 400 : 400, y: kind === 'web' ? 236 : 300, class: 'fl-lt', 'text-anchor': 'middle' }, svg);
    lt.textContent = '생각 → 행동 → 관찰 고리';
    if (kind === 'desk') { lt.setAttribute('x', 400); lt.setAttribute('y', 568); }
    const edges = {};
    E.forEach(([a, b]) => { const [x1, y1] = N[a], [x2, y2] = N[b]; edges[a + b] = edges[b + a] = el('line', { x1, y1, x2, y2, class: 'fl-edge' }, svg); });
    const nodes = {};
    for (const k in N) {
      const [x, y, ic, t, s] = N[k];
      const g = el('g', { transform: `translate(${x},${y})`, class: 'fl-node' }, svg);
      el('rect', { x: -95, y: -56, width: 190, height: 112, rx: 20, fill: `url(#flg${kind})`, class: 'fl-box' }, g);
      const ig = el('g', { transform: 'translate(0,-16)', class: 'fl-ic', stroke: k === 'brain' ? '#e9e5ff' : col }, g);
      ICON[ic](ig);
      ig.querySelectorAll('text').forEach(e => e.setAttribute('fill', col));
      const a = el('text', { x: 0, y: 28, class: 'fl-nl', 'text-anchor': 'middle' }, g); a.textContent = t;
      const b = el('text', { x: 0, y: 47, class: 'fl-ns', 'text-anchor': 'middle' }, g); b.textContent = s;
      nodes[k] = { g, x, y };
    }
    // 선생님 표시
    const me = el('g', { class: 'fl-me', opacity: 0 }, svg);
    el('rect', { x: -44, y: -17, width: 88, height: 34, rx: 17 }, me);
    const mt = el('text', { x: 0, y: 6, 'text-anchor': 'middle' }, me); mt.textContent = '선생님';
    const pk = el('g', { class: 'fl-pk', opacity: 0 }, svg);
    el('circle', { r: 10, fill: col }, pk);
    el('circle', { r: 18, fill: col, opacity: .18 }, pk);
    const pr = el('rect', { x: 16, y: -17, height: 34, rx: 10, class: 'fl-pkb' }, pk);
    const ptx = el('text', { x: 28, y: 6, class: 'fl-pkt' }, pk);
    return { svg, N, nodes, edges, loop, me, mt, pk, pr, ptx, col };
  }

  let token = 0;
  const S = {};
  const sleep = (ms, t) => new Promise((res, rej) => setTimeout(() => t === token ? res() : rej('x'), ms));

  function fly(P, a, b, label, t, color, dur = 1000) {
    const A = P.nodes[a], B = P.nodes[b];
    const ed = P.edges[a + b]; ed && ed.classList.add('on');
    P.ptx.textContent = label;
    P.pk.querySelectorAll('circle').forEach(c => c.setAttribute('fill', color || P.col));
    try { P.pr.setAttribute('width', P.ptx.getComputedTextLength() + 24); } catch (e) {}
    P.pk.setAttribute('opacity', 1);
    B.g.classList.remove('hit');
    return new Promise((res, rej) => {
      const t0 = performance.now();
      const step = now => {
        if (t !== token) return rej('x');
        let k = Math.min(1, (now - t0) / dur); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const px = A.x + (B.x - A.x) * e, lw = +P.pr.getAttribute('width') || 0, fl = px + 16 + lw > 790;
        P.pr.setAttribute('x', fl ? -16 - lw : 16); P.ptx.setAttribute('x', fl ? -4 - lw : 28);
        P.pk.setAttribute('transform', `translate(${px},${A.y + (B.y - A.y) * e})`);
        if (k < 1) requestAnimationFrame(step);
        else { ed && ed.classList.remove('on'); P.pk.setAttribute('opacity', 0); B.g.classList.add('hit'); setTimeout(() => B.g.classList.remove('hit'), 500); res(); }
      };
      requestAnimationFrame(step);
    });
  }
  function status(side, txt) { S[side].now.textContent = txt; }
  function teacher(side, node, txt) {
    const P = S[side].P, n = P.nodes[node];
    S[side].n++; S[side].cnt.textContent = S[side].n;
    S[side].cnt.parentElement.classList.remove('bump'); void S[side].cnt.offsetWidth; S[side].cnt.parentElement.classList.add('bump');
    P.mt.textContent = '선생님: ' + txt;
    const w = txt.length * 19 + 90;
    P.me.querySelector('rect').setAttribute('width', w); P.me.querySelector('rect').setAttribute('x', -w / 2);
    P.me.setAttribute('transform', `translate(${n.x},${n.y + (side === 'desk' && node === 'harness' ? -82 : 80)})`);
    P.me.setAttribute('opacity', 1);
  }
  const hideMe = side => S[side].P.me.setAttribute('opacity', 0);
  const loopOn = (side, on) => S[side].P.loop.classList.toggle('on', on);

  async function runWeb(t) {
    const P = S.web.P, f = (a, b, l, c, d) => fly(P, a, b, l, t, c, d);
    status('web', '① 브라우저에서 부탁'); teacher('web', 'browser', '부탁 입력'); await sleep(700, t);
    await f('browser', 'harness', '부탁'); hideMe('web');
    status('web', '② 클라우드에서 생각'); loopOn('web', true);
    await f('harness', 'brain', '생각해 줘'); await f('brain', 'harness', '파일이 필요해');
    status('web', '③ 내 파일은 클라우드에 없음 → 올려야 함'); loopOn('web', false);
    await f('harness', 'browser', '파일을 올려 주세요', C.me);
    teacher('web', 'folder', '파일 업로드'); await f('folder', 'browser', '파일 5개', C.me, 900);
    await f('browser', 'harness', '업로드'); await f('harness', 'vm', '파일 복사'); hideMe('web');
    status('web', '④ AI의 가상 컴퓨터에서 작업'); loopOn('web', true);
    for (let i = 0; i < 2; i++) {
      await f('brain', 'harness', '행동: 날짜 수정', null, 750); await f('harness', 'vm', '실행', null, 650);
      await f('vm', 'harness', '관찰: 결과 화면', null, 650); await f('harness', 'brain', '확인해 줘', null, 750);
    }
    loopOn('web', false);
    status('web', '⑤ 결과는 내려받아서 직접 저장');
    await f('vm', 'harness', '완성 파일'); await f('harness', 'browser', '다운로드 링크');
    teacher('web', 'browser', '다운로드'); await sleep(900, t);
    teacher('web', 'folder', '폴더에 저장'); await f('browser', 'folder', '파일 5개', C.me, 900);
    status('web', '완료 · 일은 클라우드에서, 옮기는 건 내가'); await sleep(1200, t); hideMe('web');
  }
  async function runDesk(t) {
    const P = S.desk.P, f = (a, b, l, c, d) => fly(P, a, b, l, t, c, d);
    status('desk', '① 앱에서 부탁'); teacher('desk', 'harness', '부탁 입력'); await sleep(700, t); hideMe('desk');
    status('desk', '② 생각은 클라우드에서'); loopOn('desk', true);
    await f('harness', 'brain', '생각해 줘'); await f('brain', 'harness', '행동: 폴더 열기');
    status('desk', '③ 내 폴더를 열기 전 승인'); loopOn('desk', false);
    const gate = document.getElementById('flGate'); gate.classList.add('show');
    await new Promise((res, rej) => { S.approve = () => { S.approve = null; res(); }; S.reject = rej; });
    if (t !== token) throw 'x';
    gate.classList.remove('show'); teacher('desk', 'harness', '승인'); await sleep(500, t);
    status('desk', '④ 손이 내 컴퓨터에서 직접 작업'); loopOn('desk', true);
    await f('harness', 'folder', '열기', C.ok, 750); await f('folder', 'harness', '파일 5개', C.ok, 750); hideMe('desk');
    for (let i = 0; i < 2; i++) {
      await f('harness', 'brain', '관찰: 지금 화면', null, 750); await f('brain', 'harness', '행동: 날짜 수정', null, 750);
      await f('harness', 'hwp', '한글로 수정', null, 650); await f('hwp', 'harness', '결과', null, 650);
    }
    loopOn('desk', false);
    status('desk', '⑤ 내 폴더에 바로 저장');
    await f('hwp', 'harness', '저장', C.ok, 650); await f('harness', 'folder', '파일 5개', C.ok, 800);
    status('desk', '완료 · 선생님은 승인만');
  }

  function reset() {
    token++;
    if (S.reject) { S.reject('x'); S.reject = null; } S.approve = null;
    const sec = document.getElementById('s-fl');
    sec.querySelector('#flEnd').classList.remove('show');
    document.getElementById('flGate').classList.remove('show');
    for (const side of ['web', 'desk']) {
      const pan = document.getElementById(side === 'web' ? 'flWeb' : 'flDesk');
      S[side] = { P: build(pan.querySelector('svg'), side), now: pan.querySelector('.fl-now'), cnt: pan.querySelector('.fl-cnt b'), n: 0 };
      S[side].cnt.textContent = 0; S[side].now.textContent = '대기 중';
    }
    document.getElementById('flRun').disabled = false;
  }
  async function run() {
    reset(); const t = token;
    document.getElementById('flRun').disabled = true;
    try {
      await Promise.all([runWeb(t), runDesk(t)]);
      document.getElementById('flEnd').classList.add('show');
    } catch (e) {}
    if (t === token) document.getElementById('flRun').disabled = false;
  }

  let wired = false;
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-fl'] = {
    enter() {
      if (!wired) {
        wired = true;
        document.getElementById('flRun').onclick = run;
        document.getElementById('flReset').onclick = reset;
        document.getElementById('flOk').onclick = () => S.approve && S.approve();
      }
      reset();
    },
    leave() { reset(); },
  };
})();
