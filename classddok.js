// 19 실제 사례: AI찬우쌤의 클래스똑딱 앱 벽 → 분류 → 똑딱작업실 → classddok.com
(() => {
  // classddok.com/apps 에서 제작자 'AI찬우쌤'인 앱 (분류는 사이트 태그 기준)
  const APPS = [
    ['Wordclass', 'wordclass', 0], ['실시간 AI 토론 게시판', 'debate', 0], ['우리반 AI 받아쓰기', 'dictation', 0],
    ['ACE QUIZ', 'acequiz', 0], ['Do를 아십니까?', 'do', 0], ['글꽃나무숲', 'geulkkot', 0],
    ['ACE EduCheck', 'educheck', 0], ['ACE Data Finder', 'datafinder', 0], ['오늘의 달 관찰', 'moon', 0],
    ['ACE AI 품의서 생성기', 'pumui', 1], ['ACE 평어&행발', 'pyeongeo', 1], ['ACE OMR 채점', 'omr', 1],
    ['인천AI 교육비서 설명서', 'incheon', 1], ['학맞통 가디언', '', 1], ['K-에듀파인 기안 MCP', 'edufine', 1],
    ['AI한컷', 'hancut', 2], ['흔들흔들 쉐이킹 런', 'run', 2], ['VS Code AI 개발환경', 'vscode', 2],
  ];
  const W = 260, H = 146, GAP = 20;
  const S = () => document.getElementById('s-cd');
  let built = false, wired = false, raf = 0, shuffled = null;

  const build = () => {
    const wall = S().querySelector('.cd-wall');
    // 첫 장면은 섞어서 깔고, 분류 단계에서 제자리로 모인다
    shuffled = APPS.map((a, i) => i).sort((a, b) => ((a * 7 + 3) % 18) - ((b * 7 + 3) % 18));
    wall.innerHTML = APPS.map(([n, img, g], i) =>
      `<div class="cd-t g${g}" data-i="${i}">${img ? `<img src="assets/shots/cd/${img}.jpg" alt="" loading="eager">` : '<div class="cd-ph">학맞통<br>가디언</div>'}<span>${n}</span></div>`).join('');
    built = true;
  };

  const wallPos = () => {
    const pos = [];
    shuffled.forEach((appIdx, k) => {
      const c = k % 6, r = Math.floor(k / 6);
      pos[appIdx] = [130 + c * (W + GAP), 300 + r * (H + GAP), 1];
    });
    return pos;
  };
  const groupPos = () => {
    const s = .62, w = W * s, h = H * s, g = 12, gx = [130, 715, 1300], cnt = [0, 0, 0];
    return APPS.map(([, , grp]) => {
      const k = cnt[grp]++, c = k % 3, r = Math.floor(k / 3);
      return [gx[grp] + c * (w + g), 372 + r * (h + g), s];
    });
  };

  const place = pos => S().querySelectorAll('.cd-t').forEach((t, i) => {
    const [x, y, s] = pos[i];
    t.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    t.style.transitionDelay = (i * 25) + 'ms';
  });

  const count = () => {
    cancelAnimationFrame(raf);
    const el = S().querySelector('#cdNum'), t0 = performance.now(), d = 1400;
    const step = now => {
      const k = Math.min(1, (now - t0) / d);
      el.textContent = Math.round(APPS.length * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  const apply = () => {
    const s = S(), n = s.querySelectorAll('.cd-step.on').length;
    ['s1', 's2', 's3', 's4'].forEach((c, i) => s.classList.toggle(c, n > i));
    place(n >= 1 ? groupPos() : wallPos());
  };

  const zoom = src => { const z = document.getElementById('cdZoom'); z.querySelector('img').src = src; z.classList.add('show'); };
  const closeAll = () => {
    document.getElementById('cdZoom').classList.remove('show');
    const m = document.getElementById('cdModal'); m.classList.remove('show');
    const v = m.querySelector('video'); v.pause();
  };

  window.HOOKS = window.HOOKS || {};
  HOOKS['s-cd'] = {
    enter() {
      if (!built) build();
      if (!wired) {
        wired = true;
        const s = S();
        s.querySelectorAll('.cd-shot').forEach(sh => sh.onclick = () => zoom(sh.querySelector(s.classList.contains('s3') ? 'img.b' : 'img.a').src));
        document.getElementById('cdZoom').onclick = closeAll;
        s.querySelector('#cdPlay').onclick = e => {
          e.stopPropagation();
          const m = document.getElementById('cdModal'), v = m.querySelector('video');
          m.classList.add('show'); v.currentTime = 0; v.play().catch(() => {});
        };
        document.getElementById('cdModal').onclick = e => { if (e.target.id === 'cdModal') closeAll(); };
        addEventListener('keydown', e => {
          const open = document.getElementById('cdZoom').classList.contains('show') || document.getElementById('cdModal').classList.contains('show');
          if (!open) return;
          if (['Escape', 'ArrowRight', 'ArrowLeft', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.stopImmediatePropagation(); e.preventDefault(); closeAll(); }
        }, true);
      }
      apply();
      if (!S().classList.contains('s1')) count(); else S().querySelector('#cdNum').textContent = APPS.length;
    },
    frag() { apply(); },
    unfrag() { apply(); },
    leave() { cancelAnimationFrame(raf); closeAll(); },
  };
})();
