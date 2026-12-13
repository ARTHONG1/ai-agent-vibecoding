// 17 바이브코딩 시뮬레이션: 같은 한 마디 → IDE(보면서 다듬기) vs CLI(맡겨두기)
(() => {
  const NAMES = ['민준', '서연', '도윤', '하은', '지호', '수아', '예준', '지우'];
  const COLS = ['#8b5cf6', '#22d3ee', '#f472b6', '#34d399', '#fbbf24', '#60a5fa', '#fb7185', '#a3e635'];
  const PROMPT = '우리 반 랜덤 발표자 뽑기 룰렛 만들어줘';
  const S = () => document.getElementById('s-vb');
  const $ = sel => S().querySelector(sel);
  let timers = [], raf = 0, wired = false, actx = null, busy = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); busy = false; };

  // ---- 룰렛 SVG ----
  const pt = (r, deg) => { const a = deg * Math.PI / 180; return [(r * Math.sin(a)).toFixed(2), (-r * Math.cos(a)).toFixed(2)]; };
  const wheelSVG = () => {
    let s = '<svg viewBox="-100 -100 200 200"><circle class="vb-ring" r="94"/>';
    NAMES.forEach((n, i) => {
      const [x0, y0] = pt(92, i * 45 - 22.5), [x1, y1] = pt(92, i * 45 + 22.5);
      s += `<path class="vb-sl" style="--col:${COLS[i]};transition-delay:${i * 60}ms" d="M0 0L${x0} ${y0}A92 92 0 0 1 ${x1} ${y1}Z"/>`;
      s += `<text class="vb-nm" style="transition-delay:${i * 60}ms" transform="rotate(${i * 45}) translate(0 -58)" text-anchor="middle" dominant-baseline="middle">${n}</text>`;
    });
    return s + '<circle class="vb-hub" r="13"/></svg>';
  };
  const mount = el => { el.innerHTML = `<div class="vb-pin"></div><div class="vb-rot">${wheelSVG()}</div>`; el._r = 0; };
  const setRot = (el, r) => { el._r = r; el.querySelector('.vb-rot').style.transform = `rotate(${r}deg)`; };

  // ---- 효과음 (짧은 틱) ----
  const tick = () => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'square'; o.frequency.value = 1400;
      g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.05);
    } catch (e) { /* 소리 없이 진행 */ }
  };

  // 돌리기: rAF로 감속 회전, 칸 경계마다 틱
  const spin = (el, sound, done) => {
    const w = Math.floor(Math.random() * 8), jit = (Math.random() - .5) * 24;
    const from = el._r, base = from - (from % 360);
    const to = base + 360 * 5 + ((360 - w * 45) % 360) + jit;
    const t0 = performance.now(), dur = 3600;
    let last = Math.floor((from + 22.5) / 45);
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4), r = from + (to - from) * e;
      setRot(el, r);
      const b = Math.floor((r + 22.5) / 45);
      if (sound && b !== last) tick();
      last = b;
      if (k < 1) el._raf = requestAnimationFrame(step);
      else { el._raf = 0; done && done(w); }
    };
    cancelAnimationFrame(el._raf); el._raf = requestAnimationFrame(step);
    return w;
  };

  // ---- 초기화 ----
  const reset = () => {
    stop();
    const s = S();
    s.classList.remove('go', 'b1', 'b2', 'fix', 'done', 'end');
    $('#vbTyped').textContent = '';
    ['#vbWheelI', '#vbWheelC'].forEach(id => { const el = $(id); cancelAnimationFrame(el._raf); mount(el); el.className = 'vb-wheel'; });
    s.querySelectorAll('.vb-code > div, .vb-tree li, .vb-log > div').forEach(d => d.classList.remove('on'));
    $('#vbSpinner').textContent = '';
    $('#vbWinI').textContent = ''; $('#vbWinC').textContent = '';
    $('#vbCur').className = 'vb-cur';
    $('.vb-res').classList.remove('open');
    $('#vbGo').textContent = '▶ 시작';
  };

  const show = (sel, i) => S().querySelectorAll(sel)[i].classList.add('on');

  const play = () => {
    reset(); busy = true;
    const s = S(), wI = $('#vbWheelI'), wC = $('#vbWheelC');
    s.classList.add('go');
    // 1. 한 마디 타이핑
    [...PROMPT].forEach((ch, i) => at(150 + i * 55, () => { $('#vbTyped').textContent += ch; }));
    const T = 150 + PROMPT.length * 55 + 250;
    at(T, () => s.classList.add('b1'));            // 빛줄기 → 양쪽
    at(T + 700, () => s.classList.add('b2'));      // 양쪽 창 활성
    // 2. 만드는 과정
    const B = T + 900;
    // IDE: 파일·코드·미리보기
    const ide = [
      [0, () => { show('.vb-tree li', 0); show('.vb-code > div', 0); wI.classList.add('st0'); }],
      [900, () => { show('.vb-tree li', 1); show('.vb-code > div', 1); show('.vb-code > div', 2); }],
      [1900, () => { show('.vb-tree li', 2); show('.vb-code > div', 3); wI.classList.add('st1'); }],
      [3100, () => { show('.vb-code > div', 4); wI.classList.add('st2'); }],
      [4300, () => { show('.vb-code > div', 5); wI.classList.add('st3'); }],
      [5500, () => { show('.vb-code > div', 6); wI.classList.add('st4'); }],
    ];
    ide.forEach(([d, f]) => at(B + d, f));
    // CLI: 글자만
    const cli = [0, 700, 1700, 2700, 3900, 5100, 6300];
    cli.forEach((d, i) => at(B + d, () => show('.vb-log > div', i)));
    const SP = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
    for (let i = 0; i < 45; i++) at(B + i * 160, () => { $('#vbSpinner').textContent = SP[i % 10] + ' 작업 중… ' + Math.floor(i * 0.16) + 's'; });
    // 3. 사람의 개입 (IDE만)
    const H = B + 6600;
    at(H, () => { s.classList.add('fix'); $('#vbCur').classList.add('in'); });
    at(H + 1000, () => $('#vbCur').classList.add('click'));
    at(H + 1200, () => $('#vbCur').classList.add('say'));
    at(H + 2400, () => { show('.vb-code > div', 7); show('.vb-code > div', 8); wI.classList.add('big', 'snd'); });
    at(H + 1500, () => { show('.vb-log > div', 7); $('#vbSpinner').textContent = ''; });
    at(H + 2100, () => show('.vb-log > div', 8));
    // 4. 결과
    const R = H + 3400;
    at(R, () => { $('#vbCur').className = 'vb-cur'; s.classList.add('done'); });
    at(R + 900, () => {
      spin(wI, true, w => { $('#vbWinI').innerHTML = `오늘의 발표자 <b>${NAMES[w]}</b>`; });
    });
    at(R + 4900, () => { s.classList.add('end'); busy = false; $('#vbGo').textContent = '↻ 다시'; });
  };

  window.HOOKS = window.HOOKS || {};
  HOOKS['s-vb'] = {
    enter() {
      if (!wired) {
        wired = true;
        $('#vbGo').onclick = play;
        // CLI: 터미널의 localhost 링크를 눌러야 결과 창이 열린다
        $('#vbLink').onclick = () => {
          if (!S().querySelector('.vb-log .lnk').classList.contains('on')) return;
          const r = $('.vb-res'), w = $('#vbWheelC');
          r.classList.add('open'); w.classList.add('st0', 'st1', 'st2', 'st3', 'st4');
          $('#vbWinC').textContent = '';
          timers.push(setTimeout(() => { if (!w._raf) spin(w, false, k => { $('#vbWinC').innerHTML = `오늘의 발표자 <b>${NAMES[k]}</b>`; }); }, 600));
        };
        $('#vbClose').onclick = () => $('.vb-res').classList.remove('open');
        // 완성된 룰렛은 직접 클릭해서 돌려볼 수 있다
        [['#vbWheelI', '#vbWinI', true], ['#vbWheelC', '#vbWinC', false]].forEach(([w, out, snd]) => {
          $(w).onclick = () => {
            const el = $(w);
            if (busy || !el.classList.contains('st4') || el._raf) return;
            $(out).textContent = '';
            spin(el, snd && el.classList.contains('snd'), k => { $(out).innerHTML = `오늘의 발표자 <b>${NAMES[k]}</b>`; });
          };
        });
      }
      reset();
    },
    leave() { reset(); },
  };
})();
