// 13 MCP 시뮬레이션: 플러그인 설치 → AI 비서가 유튜브·캔바·클래스룸을 직접 사용 (자동 진행)
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const $ = id => document.getElementById(id);
  const QA = s => [...document.querySelectorAll('#s-ag ' + s)];
  let token = 0;
  const sleep = (ms, t) => new Promise((res, rej) => setTimeout(() => t === token ? res() : rej('x'), ms));
  const say = s => { $('agSay').textContent = s; };
  const face = (...c) => { $('agBot').setAttribute('class', 'ag-robot ' + c.join(' ')); };
  const WIN = { yt: 'agYt', cv: 'agCv', cr: 'agCr' };
  let wires = {};

  // 무대 좌표(1920 기준)
  function pos(el, side) {
    const st = $('agStage'), R = st.getBoundingClientRect(), k = R.width / st.offsetWidth, b = el.getBoundingClientRect();
    const x = side === 'l' ? b.left : side === 'r' ? b.right : (b.left + b.right) / 2;
    return [(x - R.left) / k, ((b.top + b.bottom) / 2 - R.top) / k];
  }
  function wirePath(k) {
    const [x1, y1] = pos($('agPort'), 'c'), [x2, y2] = pos($(WIN[k]), 'l');
    const mx = x1 + (x2 - x1) * .55;
    return `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  }
  function plug(k, t) {
    const svg = $('agWires');
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', wirePath(k)); p.setAttribute('class', 'ag-wire'); svg.appendChild(p);
    const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    wires[k] = p;
    return new Promise((res, rej) => {
      const an = p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 700, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
      an.onfinish = () => { if (t !== token) return rej('x'); $(WIN[k]).classList.add('on'); $(WIN[k]).querySelector('.ag-st').textContent = 'MCP 연결됨'; res(); };
    });
  }
  // 케이블 위로 빛 패킷 (dir 1: 로봇→앱, -1: 앱→로봇)
  function pulse(k, t, dir = 1, dur = 650) {
    const p = wires[k]; if (!p) return Promise.resolve();
    const L = p.getTotalLength(), c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', 9); c.setAttribute('class', 'ag-pk'); $('agWires').appendChild(c);
    return new Promise((res, rej) => {
      const t0 = performance.now();
      const f = now => {
        if (t !== token) { c.remove(); return rej('x'); }
        const u = Math.min(1, (now - t0) / dur), q = p.getPointAtLength(L * (dir > 0 ? u : 1 - u));
        c.setAttribute('cx', q.x); c.setAttribute('cy', q.y);
        if (u < 1) requestAnimationFrame(f); else { c.remove(); res(); }
      };
      requestAnimationFrame(f);
    });
  }
  async function typeQ(el, s, t) { el.textContent = ''; for (const ch of s) { el.textContent += ch; await sleep(70, t); } }
  const note = (id, s) => { const n = $(id); n.textContent = s; n.classList.add('show'); };
  const act = k => { QA('.ag-win').forEach(w => w.classList.remove('act')); k && $(WIN[k]).classList.add('act'); };
  const log = (i, st) => { const li = QA('.ag-log li')[i]; li.classList.remove('now', 'done'); li.classList.add(st); };

  async function run() {
    reset(); const t = token; $('agRun').disabled = true;
    try {
      // ① 부탁 → 연결이 없어 막힘
      $('agReq').classList.add('show'); face('happy'); say('수업 준비, 해 볼게요!'); await sleep(1300, t);
      face('work'); say('유튜브… 캔바… 열어 볼까?'); await sleep(900, t);
      for (const k of ['yt', 'cv', 'cr']) { $(WIN[k]).classList.add('x'); await sleep(260, t); }
      face('sad'); say('연결이 없어서 아무것도 못 열어요…'); await sleep(1700, t);
      QA('.ag-win').forEach(w => w.classList.remove('x'));
      // ② 플러그인 설치
      $('agPlug').classList.add('show'); face(); say('"수업 준비 플러그인" 설치!'); await sleep(700, t);
      for (const s of QA('.ag-pls span')) { s.classList.add('on'); await sleep(380, t); }
      face('lit');
      for (const k of ['yt', 'cv', 'cr']) await plug(k, t);
      $('agPlug').classList.add('done'); $('agLog').classList.add('show');
      face('happy', 'lit'); say('딸깍! 세 도구에 연결됐어요'); await sleep(1300, t);

      // ③-1 유튜브: 검색 → 검토 → 선택
      log(0, 'now'); act('yt'); face('work', 'lit'); say('유튜브에서 영상 찾는 중');
      await pulse('yt', t); await typeQ($('ytQ'), '물의 순환 초등', t);
      QA('#agYt .yt-list')[0].classList.add('show'); await pulse('yt', t, -1); await sleep(500, t);
      const it = QA('.yt-it');
      say('스킬 지침: 초등 수준 · 10분 이내 · 자막');
      it[0].classList.add('rej'); await sleep(450, t); it[2].classList.add('rej'); await sleep(450, t);
      it[1].classList.add('sel'); note('ytNote', '4분 12초 · 초등 · 자막 ✓'); await sleep(1100, t);
      log(0, 'done');

      // ③-2 캔바: 활동지 디자인
      log(1, 'now'); act('cv'); say('캔바로 활동지 만드는 중');
      await pulse('cv', t);
      const pg = $('cvPage'); pg.classList.add('show');
      for (const s of ['s1', 's2', 's3', 's4']) { await sleep(520, t); pg.classList.add(s); if (s === 's2') pulse('cv', t).catch(() => {}); }
      await sleep(400, t); note('cvNote', '빈칸 3개 · 질문 2개'); await pulse('cv', t, -1); await sleep(700, t);
      log(1, 'done');

      // ③-3 클래스룸: 게시 직전 승인
      log(2, 'now'); act('cr'); say('클래스룸에 올릴 준비 중');
      await pulse('cr', t); const post = $('crPost'); post.classList.add('show'); await sleep(500, t);
      post.classList.add('s2'); await sleep(900, t);
      face('lit'); say('학생에게 나가는 일은 먼저 물어봐요');
      $('agAsk').classList.add('show'); await sleep(1500, t);
      $('agYes').classList.add('press'); await sleep(180, t); $('agYes').classList.remove('press'); await sleep(200, t);
      $('agAsk').classList.remove('show');
      await pulse('cr', t, 1, 550); $('crOk').classList.add('show'); log(2, 'done'); act();

      // ④ 완료
      face('happy', 'lit'); say('수업 준비 끝! 내일 08:30에 올라가요'); await sleep(900, t);
      $('agEnd').classList.add('show');
    } catch (e) { return; }
    if (t === token) $('agRun').disabled = false;
  }

  function reset() {
    token++;
    $('agWires').innerHTML = ''; wires = {};
    ['agReq', 'agPlug', 'agLog', 'agAsk', 'crOk', 'agEnd', 'crPost', 'cvPage', 'ytNote', 'cvNote'].forEach(id => $(id).classList.remove('show'));
    $('agPlug').classList.remove('done'); $('crPost').classList.remove('s2');
    $('cvPage').classList.remove('s1', 's2', 's3', 's4');
    QA('.ag-pls span').forEach(s => s.classList.remove('on'));
    QA('.ag-log li').forEach(l => l.classList.remove('now', 'done'));
    QA('.ag-win').forEach(w => { w.classList.remove('on', 'act', 'x'); w.querySelector('.ag-st').textContent = '연결 안 됨'; });
    QA('.yt-list').forEach(l => l.classList.remove('show')); QA('.yt-it').forEach(i => i.classList.remove('rej', 'sel'));
    $('ytQ').textContent = '';
    face(); say('부탁을 기다리는 중'); $('agRun').disabled = false;
  }

  let wired = false;
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-ag'] = {
    enter() { if (!wired) { wired = true; $('agRun').onclick = run; $('agReset').onclick = reset; } reset(); },
    leave() { reset(); },
  };
})();
