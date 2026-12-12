// 11 스킬 시뮬레이션: AI가 SKILL.md를 보고 한 줄씩 따라 한다 (자동 진행)
(() => {
  const $ = id => document.getElementById(id);
  const Q = (s, r = document) => r.querySelector('#s-ks ' + s);
  const QA = s => [...document.querySelectorAll('#s-ks ' + s)];
  let token = 0;
  const sleep = (ms, t) => new Promise((res, rej) => setTimeout(() => t === token ? res() : rej('x'), ms));
  const say = t => { $('ksSay').textContent = t; };
  const bot = (...c) => { $('ksBot').className = 'ks-bot ' + c.join(' '); };

  // 지침 줄 → 결과 종이로 날아가는 쪽지
  function fly(fromEl, toEl, text, t) {
    const sec = $('s-ks'), R = sec.getBoundingClientRect(), k = R.width / 1920;
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const n = document.createElement('div'); n.className = 'ks-fly'; n.textContent = text; sec.appendChild(n);
    const x1 = (a.left - R.left) / k, y1 = (a.top - R.top) / k, x2 = (b.left - R.left) / k + 20, y2 = (b.top - R.top) / k;
    n.style.left = x1 + 'px'; n.style.top = y1 + 'px';
    const an = n.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${(x2 - x1) / 2}px,${(y2 - y1) / 2 - 140}px) scale(1.1)`, opacity: 1, offset: .5 },
      { transform: `translate(${x2 - x1}px,${y2 - y1}px) scale(.6)`, opacity: 0 },
    ], { duration: 1100, easing: 'cubic-bezier(.4,0,.3,1)' });
    return new Promise((res, rej) => { an.onfinish = () => { n.remove(); t === token ? res() : rej('x'); }; });
  }

  async function run() {
    reset(); const t = token; $('ksRun').disabled = true;
    try {
      // 1. 부탁 도착
      $('ksReq').classList.add('show'); say('부탁이 왔다!'); bot('happy'); await sleep(1400, t);
      // 2. 책장에서 찾기
      bot('think'); say('어떤 스킬을 보면 되지?');
      const books = QA('.ks-book');
      for (const b of books) { b.classList.add('scan'); await sleep(520, t); if (b.classList.contains('pick')) break; b.classList.remove('scan'); }
      say('"가정통신문"을 쓸 때 → 이거다!'); bot('happy'); await sleep(900, t);
      const pick = Q('.ks-book.pick'); pick.classList.remove('scan'); pick.classList.add('out'); await sleep(700, t);
      // 3. 펼치기
      $('ksDoc').classList.add('open'); bot('read'); say('지침서를 펼쳐 읽는 중…'); await sleep(1500, t);
      // 4. 한 줄씩 따라 하기
      const lines = QA('.ks-ln li'), paper = $('ksPaper');
      const steps = [
        ['학교 양식', '.pp-head', '1. 학교 양식으로 시작!'],
        ['날짜·장소 표', '.pp-tbl', '2. 날짜·장소는 표로!'],
        ['맞춤법 검사', null, '3. 맞춤법 검사!'],
        ['담임 연락처', '.pp-foot', '4. 담임 연락처 넣기!'],
      ];
      paper.classList.add('started');
      for (let i = 0; i < 4; i++) {
        const li = lines[i], [lab, sel, msg] = steps[i];
        li.classList.add('now'); bot('read'); say('읽기: ' + li.textContent); await sleep(1000, t);
        bot('work'); say(msg);
        if (i === 0) Q('.pp-body').classList.add('on');
        await fly(li, sel ? Q(sel) : Q('.pp-body'), lab, t);
        if (sel) Q(sel).classList.add('on');
        else for (const ty of QA('.typo')) { await sleep(350, t); ty.textContent = ty.dataset.ok; ty.classList.add('fix'); }
        await sleep(500, t);
        li.classList.remove('now'); li.classList.add('done');
      }
      // 5. 완성
      bot('happy'); say('지침서대로 완성!'); Q('.pp-stamp').classList.add('on'); await sleep(900, t);
      $('ksEnd').classList.add('show');
    } catch (e) { return; }
    if (t === token) $('ksRun').disabled = false;
  }

  function reset() {
    token++;
    document.querySelectorAll('#s-ks .ks-fly').forEach(n => n.remove());
    $('ksReq').classList.remove('show'); $('ksDoc').classList.remove('open'); $('ksPaper').classList.remove('started');
    QA('.ks-book').forEach(b => b.classList.remove('scan', 'out'));
    QA('.ks-ln li').forEach(l => l.classList.remove('now', 'done'));
    QA('.pp').forEach(p => p.classList.remove('on'));
    QA('.typo').forEach(ty => { ty.classList.remove('fix'); ty.textContent = ty.dataset.bad || (ty.dataset.bad = ty.textContent); });
    Q('.pp-stamp').classList.remove('on'); $('ksEnd').classList.remove('show');
    bot(); say('부탁을 기다리는 중'); $('ksRun').disabled = false;
  }

  let wired = false;
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-ks'] = {
    enter() { if (!wired) { wired = true; $('ksRun').onclick = run; $('ksReset').onclick = reset; } reset(); },
    leave() { reset(); },
  };
})();
