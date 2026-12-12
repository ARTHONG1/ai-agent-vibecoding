// 15 컨텍스트 시뮬레이션: 메멘토 (▶ 한 번, 약 31초)
(() => {
  const $ = id => document.getElementById(id);
  let T = [], frames = [], wired = false;
  const at = (ms, fn) => T.push(setTimeout(fn, ms));
  const W = 148, CAP = 5;
  const sub = html => { const s = $('meSub'); s.innerHTML = html ? `<span>${html}</span>` : ''; const sp = s.firstChild; if (sp) requestAnimationFrame(() => requestAnimationFrame(() => sp.classList.add('on'))); };
  const bub = t => { const b = $('meBub'); if (!t) return b.classList.remove('on'); b.textContent = t; b.classList.add('on'); };
  const ai = c => { $('meAi').setAttribute('class', 'me-ai ' + (c || '')); };
  const place = () => frames.forEach((f, i) => { const t = `translateX(${i * W}px)`; f.style.transform = t; f.style.setProperty('--t', t); });
  const burn = f => { f.classList.add('burn'); setTimeout(() => f.remove(), 750); };
  const add = (n, t, key) => {
    const f = document.createElement('div');
    f.className = 'me-fr' + (key ? ' key' : '');
    f.innerHTML = `<b>${n}</b><span>${t}</span>`;
    f.style.transform = `translateX(${CAP * W + 40}px)`;
    $('meFilm').appendChild(f);
    frames.push(f);
    if (frames.length > CAP) burn(frames.shift());
    requestAnimationFrame(() => requestAnimationFrame(() => { f.classList.add('on'); place(); }));
  };
  const pol = (k, t0) => {
    const p = document.querySelector('#s-mm .p' + k);
    at(t0, () => { $('meFlash').classList.remove('go'); void $('meFlash').offsetWidth; $('meFlash').classList.add('go'); $('meCam').classList.add('snap'); p.classList.add('on'); });
    at(t0 + 300, () => $('meCam').classList.remove('snap'));
    at(t0 + 700, () => p.classList.add('dev'));
    at(t0 + 1500, () => p.classList.add('wr'));
  };
  const reset = () => {
    T.forEach(clearTimeout); T = [];
    frames = []; $('meFilm').innerHTML = '';
    document.querySelectorAll('#s-mm .me-pol').forEach(p => p.className = p.className.split(' ').slice(0, 2).join(' '));
    $('meRed').setAttribute('class', 'me-red');
    document.querySelectorAll('#s-mm .ai-tat').forEach(t => t.classList.remove('ink'));
    ['meCam', 'meBlack', 'meEnd'].forEach(id => $(id).classList.remove('on'));
    $('meWall').classList.remove('scan');
    bub(''); sub(''); ai('');
  };
  const play = () => {
    reset();
    const tt = $('meTitle'); tt.classList.remove('hide', 'rolling'); void tt.offsetWidth; tt.classList.add('rolling');
    at(2900, () => tt.classList.add('hide'));
    // ① 기억이 흐른다
    at(3300, () => { ai('run'); sub('AI의 <b>짧은 기억</b> = 필름 5칸 (컨텍스트)'); });
    [['11', '스킬 로봇'], ['12', 'MCP 연결'], ['13', '수업 비서'], ['14', '책상 완성', 1], ['규칙', '공식 로고만', 1], ['출처', '출처 꼭 표기'], ['규칙', '이모지 금지', 1]]
      .forEach((a, i) => at(3600 + i * 1000, () => add(...a)));
    at(8700, () => sub('꽉 차면 → <b>가장 오래된 기억부터 사라진다</b>'));
    at(10600, () => { ai('lost'); bub('…내가 뭘 하고 있었지?'); });
    // ② 찰칵, 폴라로이드
    at(12600, () => { bub(''); ai('run'); $('meCam').classList.add('on'); sub('찰칵 — 사라지기 전에 <b>사진(기록 파일)</b>으로 남긴다'); });
    pol(1, 13200);
    pol(2, 15100);
    at(16400, () => $('meRed').setAttribute('class', 'me-red s1'));
    pol(3, 17000);
    at(18300, () => $('meRed').setAttribute('class', 'me-red s2'));
    // 문신 = 규칙
    at(19400, () => { $('meCam').classList.remove('on'); ai('arm'); sub('절대 잊으면 안 되는 것은 → <b>몸에 새긴다 (규칙 파일)</b>'); });
    at(19900, () => document.querySelector('#s-mm .ai-tat.t1').classList.add('ink'));
    at(20700, () => document.querySelector('#s-mm .ai-tat.t2').classList.add('ink'));
    // ③ 암전 → 재개
    at(22300, () => { $('meBlack').classList.add('on'); ai('off'); sub('— 새 대화 · 기억 초기화 —'); });
    at(22900, () => { frames.forEach(burn); frames = []; });
    at(24300, () => { $('meBlack').classList.remove('on'); bub('…여긴 어디지?'); sub(''); });
    at(25600, () => { bub(''); ai('arm'); sub('먼저 <b>문신(규칙)</b>을 읽고'); });
    at(27000, () => { ai('wall'); $('meWall').classList.add('scan'); sub('<b>벽의 사진(기록)</b>을 훑는다'); });
    at(28900, () => { $('meWall').classList.remove('scan'); ai('run'); bub('15장부터 이어서.'); sub(''); add('15', '이어서 작업', 1); });
    at(30400, () => $('meEnd').classList.add('on'));
  };
  const closeTr = () => { $('mmMv').innerHTML = ''; $('mmModal').classList.remove('show'); };
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-mm'] = {
    enter() {
      if (!wired) {
        wired = true; $('mePlay').onclick = play; $('meRe').onclick = play;
        const b = $('meTr'), open = () => {
          $('mmMv').innerHTML = `<iframe src="https://www.youtube.com/embed/${b.dataset.v}?rel=0&modestbranding=1&playsinline=1&autoplay=1&cc_load_policy=1&hl=ko&cc_lang_pref=ko" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>`;
          $('mmCap').textContent = b.dataset.cap; $('mmModal').classList.add('show');
        };
        b.onclick = open; $('meTr2').onclick = open;
        $('mmClose').onclick = closeTr;
        $('mmModal').onclick = e => { if (e.target.id === 'mmModal') closeTr(); };
        addEventListener('keydown', e => { if (e.key === 'Escape' && $('mmModal').classList.contains('show')) closeTr(); }, true);
      }
      reset(); $('meTitle').classList.remove('hide', 'rolling');
    },
    leave() { reset(); closeTr(); },
  };
})();
