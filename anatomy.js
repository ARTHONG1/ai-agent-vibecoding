// 21 앱 해부도: 우리 반 AI 칭찬 게시판 — 전체 구동 한 번 → ①~⑤ 눌러 부분 보기
(() => {
  const $ = id => document.getElementById(id);
  const S = () => $('s-an');
  let wired = false, token = 0, ran = false, focusK = 0;
  const LS_KEY = 'ace-deck-an-color';

  const INFO = {
    1: ['① 프론트엔드', '눈에 보이고 손으로 누르는 부분', '<button>붙이기</button>'],
    2: ['② 로컬스토리지', '내 브라우저에만 저장 · 친구 화면은 그대로', "localStorage.setItem('색', '분홍')"],
    3: ['③ 백엔드', '안 보이는 서버에서 확인하고 처리하는 코드', 'if (!로그인) 거절   if (개인정보) 차단'],
    4: ['④ 데이터베이스', '모두의 기록이 모이는 서버의 장부', "INSERT 칭찬 VALUES ('지호', '민준', …)"],
    5: ['⑤ API', '남의 기능(AI)을 빌려 쓰는 창구 · 키는 서버에만', 'fetch(Gemini, { key: ●●●● })'],
  };
  const MSG = '민준아, 발표 멋졌어';
  const AI = '민준아, 또박또박 발표하는 모습이 정말 멋졌어!';

  // ---------- 도우미 ----------
  const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => t === token ? res() : rej('x'), ms));
  const k = () => 1920 / $('stage').getBoundingClientRect().width;
  const ctr = el => {
    const r = el.getBoundingClientRect(), s = $('stage').getBoundingClientRect(), q = k();
    return [(r.left + r.width / 2 - s.left) * q, (r.top + r.height / 2 - s.top) * q];
  };
  const place = (el, [x, y], ms) => {
    el.style.transition = ms ? `transform ${ms}ms cubic-bezier(.45,0,.2,1), opacity .3s` : 'opacity .3s';
    el.style.transform = `translate(${x}px,${y}px)`;
  };
  async function fly(el, pts, ms, t) {
    for (const p of pts) { place(el, p, ms); await wait(ms + 40, t); }
  }
  const tag = n => S().querySelector(`.an-tag.k${n}`).classList.add('show');
  const line = n => S().querySelector(`.an-cl[data-l="${n}"]`);
  const setLine = (n, cls, txt) => {
    const l = line(n); l.classList.remove('run', 'ok', 'no');
    if (cls) l.classList.add(cls);
    l.querySelector('span').textContent = txt || '';
  };
  const info = (b, p, c) => {
    const i = $('anInfo');
    i.querySelector('b').textContent = b; i.querySelector('p').textContent = p; i.querySelector('code').textContent = c;
    i.classList.add('show');
  };
  async function type(el, text, ms, t) {
    el.textContent = '';
    for (const ch of text) { el.textContent += ch; await wait(ms, t); }
  }
  const card = (from, to, text, ai) => {
    const d = document.createElement('div');
    d.className = 'an-card new';
    d.innerHTML = `${from} → ${to}<p></p>` + (ai ? '<span class="ai"></span>' : '');
    d.querySelector('p').textContent = text;
    if (ai) d.querySelector('.ai').textContent = 'AI 다듬기 · ' + ai;
    return d;
  };
  const now = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

  function setColor(c) {
    const m = $('anMine');
    m.classList.remove('c1', 'c2'); if (c) m.classList.add('c' + c);
    S().querySelectorAll('.an-colors b').forEach(b => b.classList.toggle('on', +b.dataset.c === c));
    $('anLs').textContent = c ? `{ 색: "${['흰', '분홍', '어두운'][c]}" }` : '{ }';
    const ls = S().querySelector('.an-ls');
    ls.classList.remove('flash'); void ls.offsetWidth; ls.classList.add('flash');
    try { c ? localStorage.setItem(LS_KEY, String(c)) : localStorage.removeItem(LS_KEY); } catch (e) { }
  }

  // ---------- 상태 ----------
  let base = null;
  function reset() {
    token++;
    const s = S();
    s.classList.remove('focus'); focusK = 0;
    s.querySelectorAll('.lit,.sel,.show,.hot,.think,.press').forEach(e => e.classList.remove('lit', 'sel', 'show', 'hot', 'think', 'press'));
    s.querySelector('#anMine .an-cards').innerHTML = base.mine;
    $('anFc').innerHTML = base.friend; $('anRows').innerHTML = base.rows;
    for (let i = 0; i < 5; i++) setLine(i);
    $('anTxt').textContent = ''; $('anGout').textContent = '';
    setColor(0); S().querySelector('.an-ls').classList.remove('flash');
    [$('anDot'), $('anCur')].forEach(e => { e.style.opacity = 0; place(e, [960, 540], 0); });
    $('anDot').style.background = '';
  }
  function endState() {
    // 전체 구동이 끝난 모습을 즉시 만든다
    reset();
    setColor(1);
    S().querySelector('.an-ls').classList.remove('flash');
    ['통과', '통과', '{지호, 민준}', '다듬기 완료', '저장 완료'].forEach((t, i) => setLine(i, 'ok', t));
    $('anGout').textContent = AI;
    addPost(false);
    S().querySelectorAll('.an-tag').forEach(e => e.classList.add('show'));
    ran = true;
  }
  function addPost(anim) {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td>지호</td><td>민준</td><td>또박또박 발표…</td><td></td>';
    tr.lastChild.textContent = now();
    if (anim) tr.className = 'new';
    $('anRows').appendChild(tr);
    const a = card('지호', '민준', MSG, AI), b = card('지호', '민준', MSG, AI);
    if (!anim) { a.classList.remove('new'); b.classList.remove('new'); }
    S().querySelector('#anMine .an-cards').prepend(a);
    $('anFc').prepend(b);
  }

  // ---------- 경로 ----------
  const P = {
    toServer: () => [ctr($('anPost')), [570, 400], [930, 400], ctr(line(0))],
    toGm: () => [ctr(line(3)), [1360, 450], [1500, 450], ctr(S().querySelector('#anGm img'))],
    back: () => [[1500, 450], [1360, 450], ctr(line(3))],
    toDb: () => [ctr(line(4)), ctr(S().querySelector('.an-db tbody'))],
    toFriend: () => [[930, 745], [850, 745], ctr($('anFc'))],
  };
  const show = (el, on) => { el.style.opacity = on ? 1 : 0; };

  // ---------- 장면 조각 ----------
  async function sceneType(t, text) {
    const cur = $('anCur');
    place(cur, [ctr($('anTxt').parentNode)[0] + 60, ctr($('anTxt').parentNode)[1] + 70], 0); show(cur, 1);
    await fly(cur, [ctr($('anTxt').parentNode)], 600, t);
    await type($('anTxt'), text, 70, t);
  }
  async function sceneColor(t, c) {
    const cur = $('anCur'), dot = S().querySelector(`.an-colors b[data-c="${c}"]`);
    show(cur, 1); await fly(cur, [ctr(dot)], 650, t);
    setColor(c); await wait(500, t);
  }
  async function scenePress(t) {
    const cur = $('anCur'), btn = $('anPost');
    show(cur, 1); await fly(cur, [ctr(btn)], 600, t);
    btn.classList.add('press'); await wait(220, t); btn.classList.remove('press');
    show(cur, 0);
  }
  async function sceneSend(t) {
    const d = $('anDot'); d.style.background = '';
    place(d, ctr($('anPost')), 0); show(d, 1);
    $('anL1').classList.add('hot');
    await fly(d, P.toServer().slice(1), 520, t);
  }
  async function sceneCheck(t) {
    const d = $('anDot');
    const res = ['통과', '통과', '{지호, 민준, ' + now() + '}'];
    for (let i = 0; i < 3; i++) {
      place(d, ctr(line(i)), 300); setLine(i, 'run'); await wait(650, t);
      setLine(i, 'ok', res[i]); await wait(200, t);
    }
  }
  async function sceneAI(t) {
    const d = $('anDot'), gm = $('anGm');
    place(d, ctr(line(3)), 300); setLine(3, 'run'); await wait(500, t);
    $('anL2').classList.add('hot');
    await fly(d, P.toGm().slice(1), 450, t);
    show(d, 0); gm.classList.add('think'); await wait(1100, t);
    gm.classList.remove('think');
    await type($('anGout'), AI, 45, t);
    d.style.background = 'var(--k5)'; show(d, 1);
    await fly(d, P.back(), 450, t);
    setLine(3, 'ok', '다듬기 완료'); await wait(250, t);
  }
  async function sceneDB(t, anim = true) {
    const d = $('anDot');
    d.style.background = 'var(--k4)';
    place(d, ctr(line(4)), 300); setLine(4, 'run'); await wait(500, t);
    place(d, ctr(S().querySelector('.an-db tbody')), 450); await wait(500, t);
    const tr = document.createElement('tr');
    tr.className = 'new';
    tr.innerHTML = '<td>지호</td><td>민준</td><td>또박또박 발표…</td><td></td>';
    tr.lastChild.textContent = now();
    if (anim) $('anRows').appendChild(tr);
    setLine(4, 'ok', '저장 완료'); await wait(500, t);
  }
  async function sceneShow(t) {
    const d = $('anDot');
    $('anL3').classList.add('hot');
    await fly(d, P.toFriend(), 450, t);
    show(d, 0);
    S().querySelector('#anMine .an-cards').prepend(card('지호', '민준', MSG, AI));
    $('anFc').prepend(card('지호', '민준', MSG, AI));
    const trim = (box, n) => { while (box.children.length > n) box.lastElementChild.remove(); };
    trim(S().querySelector('#anMine .an-cards'), 3); trim($('anFc'), 2);
    $('anTxt').textContent = '';
    await wait(300, t);
  }

  // ---------- 전체 구동 ----------
  async function run() {
    reset(); const t = token;
    try {
      tag(1); info('① 프론트엔드', '지호가 칭찬을 씁니다', '화면 = 보이는 부분'); await wait(500, t);
      await sceneType(t, MSG); await wait(300, t);
      tag(2); info('② 로컬스토리지', '화면 색을 분홍으로 · 내 기기에만 기억', '친구 화면은 그대로'); 
      await sceneColor(t, 1); await wait(900, t);
      info('③ 백엔드', '붙이기를 누르면 서버의 코드가 하나씩 실행', '로그인 → 검사 → 정리');
      await scenePress(t); await sceneSend(t); tag(3);
      await sceneCheck(t);
      tag(5); info('⑤ API', '서버가 Gemini에게 다듬기를 부탁', 'API 키는 서버에만');
      await sceneAI(t);
      tag(4); info('④ 데이터베이스', '장부에 한 줄 저장', '모두가 같은 장부를 봅니다');
      await sceneDB(t);
      await sceneShow(t);
      S().querySelectorAll('.an-ln').forEach(l => l.classList.remove('hot'));
      info('보이는 건 ①, 나머지는 모두 안쪽', '화면은 ① · 서랍은 ② · 판단·처리는 ③ · 기록은 ④ · 빌려 쓰기는 ⑤', '아래 ①~⑤를 눌러 하나씩 살펴보세요');
      ran = true;
    } catch (e) { if (e !== 'x') throw e; }
  }

  // ---------- 부분 보기 ----------
  const LIT = {
    1: ['#anMine', '.an-tag.k1'],
    2: ['#anMine', '.an-ls', '#anFriend', '.an-tag.k2'],
    3: ['#anMine', '#anSv', '.an-code', '.an-tag.k3'],
    4: ['#anSv', '.an-db', '#anFriend', '.an-tag.k4'],
    5: ['#anSv', '.an-code', '#anGm', '.an-tag.k5'],
  };
  async function mini(n, t) {
    if (n === 1) {
      await sceneType(t, '오늘 도와줘서 고마워'); await wait(300, t);
      await scenePress(t); $('anTxt').textContent = '';
    } else if (n === 2) {
      await sceneColor(t, 2); await wait(900, t);
      await sceneColor(t, 1); show($('anCur'), 0);
    } else if (n === 3) {
      for (let i = 0; i < 5; i++) setLine(i);
      await sceneType(t, '내 번호 010-0000-0000'); await wait(200, t);
      await scenePress(t); await sceneSend(t);
      const d = $('anDot');
      setLine(0, 'run'); await wait(600, t); setLine(0, 'ok', '통과');
      place(d, ctr(line(1)), 300); setLine(1, 'run'); await wait(800, t);
      setLine(1, 'no', '개인정보 차단');
      d.style.background = 'var(--r)';
      await fly(d, [[930, 400], [570, 400], ctr($('anTxt').parentNode)], 420, t);
      show(d, 0); $('anL1').classList.remove('hot');
      $('anTxt').textContent = '저장되지 않았어요';
    } else if (n === 4) {
      const d = $('anDot'); place(d, ctr(line(4)), 0); show(d, 1);
      await sceneDB(t); await sceneShow(t);
    } else if (n === 5) {
      $('anGout').textContent = '';
      const d = $('anDot'); d.style.background = ''; place(d, ctr(line(3)), 0); show(d, 1);
      await sceneAI(t); show(d, 0);
    }
    S().querySelectorAll('.an-ln').forEach(l => l.classList.remove('hot'));
  }
  async function focus(n) {
    if (focusK === n) { endState(); info('보이는 건 ①, 나머지는 모두 안쪽', '화면은 ① · 서랍은 ② · 판단·처리는 ③ · 기록은 ④ · 빌려 쓰기는 ⑤', '아래 ①~⑤를 눌러 하나씩 살펴보세요'); return; }
    endState(); const t = token;
    const s = S(); focusK = n;
    s.classList.add('focus');
    LIT[n].forEach(q => s.querySelectorAll(q).forEach(e => e.classList.add('lit')));
    s.querySelector(`.an-ks button[data-k="${n}"]`).classList.add('sel');
    info(...INFO[n]);
    try { await mini(n, t); } catch (e) { if (e !== 'x') throw e; }
  }

  window.HOOKS = window.HOOKS || {};
  HOOKS['s-an'] = {
    enter() {
      const s = S();
      if (!wired) {
        wired = true;
        base = { mine: s.querySelector('#anMine .an-cards').innerHTML, friend: $('anFc').innerHTML, rows: $('anRows').innerHTML };
        $('anRun').onclick = e => { e.stopPropagation(); run(); };
        s.querySelectorAll('.an-ks button, .an-tag').forEach(b => b.onclick = e => {
          e.stopPropagation(); focus(+b.dataset.k);
        });
        s.querySelectorAll('.an-colors b').forEach(b => b.onclick = e => {
          e.stopPropagation(); if (!s.classList.contains('focus')) setColor(+b.dataset.c);
        });
      }
      reset(); ran = false;
    },
    leave() { reset(); try { localStorage.removeItem(LS_KEY); } catch (e) { } },
  };
})();
