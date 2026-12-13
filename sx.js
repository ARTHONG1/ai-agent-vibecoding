// 27 한눈에: 프론트엔드 · 로컬스토리지 · 백엔드 · 데이터베이스가 함께 (▶ 한 번, 약 40초)
(() => {
  const $ = id => document.getElementById(id);
  const S = () => $('s-sx');
  let token = 0, base = null;
  const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => t === token ? res() : rej('x'), ms));
  const add = (...c) => S().classList.add(...c), rm = (...c) => S().classList.remove(...c);
  const KEEP = ['slide', 'active'];
  // #sxW 안 좌표(확대와 무관)
  const at = (el, fx = .5, fy = .5) => {
    const w = $('sxW'), wr = w.getBoundingClientRect(), r = el.getBoundingClientRect(), k = w.offsetWidth / wr.width;
    return [(r.left + r.width * fx - wr.left) * k, (r.top + r.height * fy - wr.top) * k];
  };
  const cap = html => { const c = $('sxCap'); c.style.opacity = 0; setTimeout(() => { c.innerHTML = html; c.style.opacity = 1; }, 250); };
  const chip = n => [...$('sxChips').children].forEach((b, i) => { b.classList.toggle('on', i === n); b.classList.toggle('dn', i < n); });
  const lab = sel => S().querySelector('.sx-lb.' + sel).classList.add('on');
  const vol = v => { $('sxVolB').style.transform = `scaleX(${v / 100})`; $('sxVolN').textContent = v; };

  function move(el, from, to, ms, t) {
    el.style.transition = 'none'; el.style.transform = `translate(${from[0]}px,${from[1]}px)`; void el.offsetWidth;
    el.style.opacity = 1; el.style.transition = `transform ${ms}ms cubic-bezier(.45,0,.2,1)`;
    el.style.transform = `translate(${to[0]}px,${to[1]}px)`;
    return wait(ms + 40, t);
  }
  async function cursor(to, t, ms = 800) {
    const c = $('sxCur'); c.style.opacity = 1; c.style.transform = `translate(${to[0]}px,${to[1]}px)`; await wait(ms, t);
  }
  async function packet(a, b, color, ms, t) {
    const p = $('sxPk'); p.style.borderColor = color;
    await move(p, [a[0] - 14, a[1] - 14], [b[0] - 14, b[1] - 14], ms, t); p.style.opacity = 0;
  }

  function reset() {
    token++;
    const s = S(); s.className = s.className.split(' ').filter(c => KEEP.includes(c)).join(' ');
    if (!base) base = { cm: $('sxCm').innerHTML, rows: $('sxRows').innerHTML, notes: $('sxNotes').innerHTML };
    $('sxCm').innerHTML = base.cm; $('sxRows').innerHTML = base.rows; $('sxNotes').innerHTML = base.notes;
    $('sxTxt').textContent = ''; vol(70);
    s.querySelectorAll('.sx-lb').forEach(l => l.classList.remove('on'));
    s.querySelectorAll('.sx-ck').forEach(c => c.classList.remove('run', 'ok'));
    ['sxPk', 'sxCur', 'sxNote'].forEach(id => { $(id).style.opacity = 0; $(id).style.transition = 'none'; });
    $('sxPh').classList.remove('fl');
    chip(-1); $('sxCap').innerHTML = '▶ 를 누르면 네 부분이 함께 움직입니다'; $('sxCap').style.opacity = 1;
    $('sxRun').textContent = '▶ 시작';
  }

  async function run() {
    reset(); const t = token; $('sxRun').textContent = '↻ 다시';
    try {
      // 1 화면
      chip(0); add('zA', 'fA'); cap('<b class="c">① 프론트엔드</b> · 뼈대 → 꾸밈 → 동작');
      await wait(700, t); add('h'); await wait(1100, t); add('c'); await wait(1100, t); add('j'); lab('c'); await wait(1500, t);
      // 2 음량 → 서랍
      chip(1); add('dOn'); lab('p'); cap('음량을 내리면 → <b class="p">이 기기의 서랍</b>에만');
      const bar = $('sxVolB').parentElement;
      const c0 = at(bar, .7, .5); $('sxCur').style.transition = 'none'; $('sxCur').style.transform = `translate(${c0[0] + 60}px,${c0[1] + 80}px)`;
      await wait(50, t); $('sxCur').style.transition = '';
      await cursor(c0, t); await cursor(at(bar, .3, .5), t, 900); vol(30);
      await wait(300, t);
      const nf = at(bar, .5, .5), nt = at($('sxNotes'), .35, .2);
      add('off');
      await move($('sxNote'), [nf[0] - 60, nf[1] - 20], [nt[0] - 60, nt[1] - 20], 900, t);
      $('sxNote').style.opacity = 0; $('sxCur').style.opacity = 0;
      $('sxNotes').innerHTML = '<p class="in">음량 : "30"</p>';
      await wait(1300, t);
      cap('새로고침해도 → 서랍에서 꺼내 <b class="p">30 그대로</b>');
      $('sxPh').classList.add('fl'); vol(100); await wait(500, t); $('sxPh').classList.remove('fl');
      await wait(400, t); $('sxNotes').firstElementChild.className = 'hit'; await wait(500, t); vol(30); await wait(1600, t);
      // 3 댓글 → 백엔드 → 장부
      chip(2); rm('zA', 'fA', 'off'); add('zB', 'fB'); cap('댓글 등록 → <b class="y">백엔드가 확인</b> → <b class="g">장부에 한 줄</b>');
      const msg = '설명 최고예요';
      for (let i = 1; i <= msg.length; i++) { $('sxTxt').textContent = msg.slice(0, i); await wait(110, t); }
      const go = $('sxGo'); const gp = at(go, .5, .6);
      $('sxCur').style.transition = 'none'; $('sxCur').style.transform = `translate(${gp[0] - 70}px,${gp[1] + 60}px)`; await wait(50, t); $('sxCur').style.transition = '';
      await cursor(gp, t, 700); go.classList.add('press'); await wait(160, t); go.classList.remove('press'); $('sxCur').style.opacity = 0;
      add('wOn', 'gOn'); lab('y');
      const w1 = S().querySelector('.sx-w1'), w2 = S().querySelector('.sx-w2');
      await packet(at(w1, 0, .5), at(w1, 1, .5), '#22d3ee', 1100, t);
      $('sxTxt').textContent = '';
      for (const ck of S().querySelectorAll('.sx-ck')) { ck.classList.add('run'); await wait(450, t); ck.classList.remove('run'); ck.classList.add('ok'); await wait(150, t); }
      $('sxGt').classList.add('pass'); setTimeout(() => $('sxGt').classList.remove('pass'), 700);
      add('lOn'); lab('g');
      await packet(at(w2, 0, .5), at(w2, 1, .5), '#fbbf24', 600, t);
      const tr = document.createElement('tr'); tr.className = 'nw'; tr.innerHTML = '<td>나</td><td>댓글</td><td>“설명 최고예요”</td>';
      $('sxRows').prepend(tr); $('sxRows').lastElementChild.remove(); await wait(1300, t);
      cap('답장이 오면 → 화면에 <b class="c">내 댓글</b>');
      await packet(at(w2, 1, .5), at(w1, 0, .5), '#34d399', 1300, t);
      const p = document.createElement('p'); p.className = 'mine new'; p.innerHTML = '<b>나</b>설명 최고예요'; $('sxCm').appendChild(p);
      await wait(1800, t);
      // 4 다른 기기
      chip(3); rm('zB', 'fB'); add('fC', 'far'); cap('다른 기기에서 열면?');
      await wait(1600, t); add('got'); cap('<b class="g">댓글은 어디서나 ✓</b> · <b class="p">음량은 그 기기에만 ✗</b>');
      await wait(3800, t);
      // 5 기록 삭제
      chip(4); rm('fC'); cap('방문 기록 삭제 → <b class="p">서랍은 비고</b>, <b class="g">장부는 그대로</b>');
      add('er'); await wait(700, t); const n = $('sxNotes').firstElementChild; if (n) n.className = 'out';
      await wait(700, t); $('sxNotes').innerHTML = base.notes; vol(100); add('lk'); await wait(2800, t);
      // 6 정리
      chip(5); add('end');
      cap('앞에서 보여 주고, <b class="p">서랍엔 나만</b>, <b class="y">뒤에서 확인해</b> <b class="g">장부에 모두</b>');
      await wait(400, t); chip(6);
    } catch (e) { if (e !== 'x') throw e; }
  }

  window.HOOKS = window.HOOKS || {};
  HOOKS['s-sx'] = {
    enter() { if (!S().dataset.w) { S().dataset.w = 1; $('sxRun').addEventListener('click', run); } reset(); },
    leave() { reset(); }
  };
})();
