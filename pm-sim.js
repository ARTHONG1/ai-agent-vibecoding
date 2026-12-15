// 09 피클·뮤즈: 일은 클라우드에서, 열쇠는 내 폰에 (SVG 단계 시뮬레이션)
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const C = { c: '#22d3ee', y: '#fbbf24', g: '#34d399', r: '#f87171' };
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
  const tx = (p, x, y, cls, s, anc = 'middle') => { const e = el('text', { x, y, class: cls, 'text-anchor': anc }, p); e.textContent = s; return e; };

  const ICON = {
    brain: g => { el('circle', { r: 15 }, g); el('rect', { x: -6, y: -6, width: 12, height: 12, rx: 2 }, g); el('path', { d: 'M-15 0h-6M15 0h6M0-15v-6M0 15v6' }, g); },
    hand: g => { el('circle', { r: 7 }, g); el('path', { d: 'M0-17v5M0 12v5M-17 0h5M12 0h5M-12-12l3.5 3.5M8.5 8.5l3.5 3.5M12-12l-3.5 3.5M-8.5 8.5l-3.5 3.5' }, g); },
    shield: g => { el('path', { d: 'M0-18l15 6v9c0 9-7 15-15 19-8-4-15-10-15-19v-9z' }, g); el('path', { d: 'M-6 0l4 4 8-8' }, g); },
    browser: g => { el('rect', { x: -19, y: -14, width: 38, height: 28, rx: 3 }, g); el('path', { d: 'M-19-6h38' }, g); el('circle', { cx: -14, cy: -10, r: 1.2 }, g); el('circle', { cx: -10, cy: -10, r: 1.2 }, g); },
    lock: g => { el('rect', { x: -14, y: -4, width: 28, height: 22, rx: 4 }, g); el('path', { d: 'M-8-4v-6a8 8 0 0 1 16 0v6', class: 'pm-shk' }, g); el('circle', { cx: 0, cy: 7, r: 2.5 }, g); },
    train: g => { el('rect', { x: -15, y: -16, width: 30, height: 26, rx: 7 }, g); el('path', { d: 'M-15-3h30M-9 16l-4 5M9 16l4 5' }, g); el('circle', { cx: -7, cy: 4, r: 2 }, g); el('circle', { cx: 7, cy: 4, r: 2 }, g); },
  };
  const MODE = {
    pickle: { harness: ['하네스 (손)', '생각→행동→관찰'], vm: ['AI의 브라우저', '클라우드 컴퓨터'], vault: ['폰 금고', '비밀번호 · 카드 암호화'], vic: 'lock', hic: 'hand',
      key: '금고 → 사이트로 직접', blind: 'AI: 값은 볼 수 없음', s3: '③ 로그인: 열쇠는 폰 금고에서 사이트로 직접 (AI는 못 봄)' },
    muse: { harness: ['Sentinel 문지기', '허용 · 차단 · 묻기'], vm: ['Muse Secure VM', '전용 클라우드 컴퓨터'], vault: ['내 권한 설정', '읽기 · 쓰기 따로 허용'], vic: 'lock', hic: 'shield',
      key: '문지기가 나에게 묻기', blind: 'Sentinel: 허용된 일만', s3: '③ 로그인: 문지기 Sentinel이 나에게 묻고, 허용한 만큼만' },
  };
  const STEP = ['▶ 1단계', '▶ 2단계', '▶ 3단계', '▶ 4단계', '▶ 5단계', '폰 끄기', '완료'];

  let mode = 'pickle', step = 0, token = 0, P = null, busy = false, approve = null;
  const $ = id => document.getElementById(id);

  function build() {
    const svg = $('pmSvg'); svg.innerHTML = '';
    const M = MODE[mode];
    el('rect', { x: 10, y: 10, width: 1220, height: 318, rx: 26, class: 'pm-zone cloud' }, svg);
    el('rect', { x: 10, y: 372, width: 1220, height: 278, rx: 26, class: 'pm-zone me' }, svg);
    tx(svg, 34, 42, 'pm-zt', '클라우드 · 회사 서버', 'start');
    tx(svg, 34, 404, 'pm-zt', '내 폰', 'start');
    el('path', { d: 'M10 345H1230', class: 'pm-net' }, svg);
    tx(svg, 1230, 337, 'pm-nt', '인터넷', 'end');
    const loop = el('rect', { x: 340, y: 72, width: 560, height: 238, rx: 22, class: 'pm-loop' }, svg);
    tx(svg, 620, 298, 'pm-lt', '생각 → 행동 → 관찰 고리');
    const N = { brain: [180, 175], harness: [470, 175], vm: [770, 175], site: [1065, 175], phone: [620, 392], vault: [940, 510] };
    const E = { ph: ['phone', 'harness'], bh: ['brain', 'harness'], hv: ['harness', 'vm'], vs: ['vm', 'site'], ks: ['vault', 'site'], kh: ['vault', 'harness'] };
    const edges = {};
    for (const k in E) {
      const [a, b] = E[k]; if (mode === 'pickle' ? k === 'kh' : k === 'ks') continue;
      edges[k] = el('line', { x1: N[a][0], y1: N[a][1], x2: N[b][0], y2: N[b][1], class: 'pm-edge' + (k[0] === 'k' ? ' kk' : '') }, svg);
    }
    const nodes = {};
    const box = (k, ic, t, s, col, w = 190) => {
      const [x, y] = N[k]; const g = el('g', { transform: `translate(${x},${y})`, class: 'pm-node' }, svg);
      el('rect', { x: -w / 2, y: -56, width: w, height: 112, rx: 20, class: 'pm-bx' }, g);
      const ig = el('g', { transform: 'translate(0,-16)', class: 'pm-ic', stroke: col }, g); ICON[ic](ig);
      const a = tx(g, 0, 28, 'pm-nl', t), b = tx(g, 0, 47, 'pm-ns', s);
      nodes[k] = { g, x, y, a, b }; return g;
    };
    box('brain', 'brain', 'AI 두뇌', 'LLM', '#e9e5ff');
    box('harness', M.hic, M.harness[0], M.harness[1], mode === 'muse' ? C.g : C.c);
    box('vm', 'browser', M.vm[0], M.vm[1], C.c);
    // 사이트
    const sg = el('g', { transform: 'translate(1065,175)', class: 'pm-node' }, svg);
    el('rect', { x: -140, y: -112, width: 280, height: 224, rx: 20, class: 'pm-bx' }, sg);
    const si = el('g', { transform: 'translate(-98,-74)', class: 'pm-ic', stroke: C.c }, sg); ICON.train(si);
    tx(sg, -66, -68, 'pm-nl', 'KTX 예매 사이트', 'start');
    tx(sg, -112, -22, 'pm-ft', '아이디', 'start'); el('rect', { x: -112, y: -14, width: 224, height: 34, rx: 8, class: 'pm-fld' }, sg);
    tx(sg, -112, 42, 'pm-ft', '비밀번호', 'start'); const fld = el('rect', { x: -112, y: 50, width: 224, height: 34, rx: 8, class: 'pm-fld' }, sg);
    const fid = tx(sg, -100, 10, 'pm-dots', '', 'start'), fpw = tx(sg, -100, 74, 'pm-dots', '', 'start');
    const sst = tx(sg, 0, 104, 'pm-ns', '');
    nodes.site = { g: sg, x: 1065, y: 175 };
    const focus = el('rect', { x: 915, y: 52, width: 300, height: 246, rx: 26, class: 'pm-focus' }, svg);
    const blind = tx(svg, 470, 262, 'pm-blind', ''); blind.setAttribute('opacity', 0);
    // 금고 / 권한
    const vg = box('vault', M.vic, M.vault[0], M.vault[1], C.y, 210); vg.classList.add('pm-vault');
    // 폰
    const pg = el('g', { class: 'pm-ph' }, svg);
    el('rect', { x: 510, y: 392, width: 220, height: 248, rx: 34, class: 'pm-phone' }, pg);
    el('rect', { x: 522, y: 404, width: 196, height: 224, rx: 24, class: 'pm-scr' }, pg);
    const pc = el('g', { class: 'pm-pc' }, pg);
    el('image', { href: `assets/logos/${mode}-icon.png`, x: 534, y: 412, width: 28, height: 28 }, pc);
    tx(pc, 570, 432, 'pm-nl', mode === 'pickle' ? 'Pickle' : 'Muse', 'start').setAttribute('style', 'font-size:17px');
    const chat = el('g', {}, pc);
    nodes.phone = { g: pg, x: 620, y: 392 };
    const off = tx(svg, 620, 540, 'pm-ns', ''); 
    tx(svg, 300, 520, 'pm-ns', '폰 앱 = 창문 · 부탁하고 승인만').setAttribute('style', 'font-size:18px');
    // 패킷
    const pk = el('g', { opacity: 0 }, svg);
    el('circle', { r: 10, fill: C.c }, pk); el('circle', { r: 18, fill: C.c, opacity: .18 }, pk);
    const pr = el('rect', { x: 16, y: -17, height: 34, rx: 10, class: 'pm-pkb' }, pk);
    const pt = tx(pk, 28, 6, 'pm-pkt', '', 'start');
    P = { svg, nodes, edges, loop, pk, pr, pt, fld, fid, fpw, sst, focus, blind, vg, pg, chat, off, bubbles: [] };
  }

  function bubble(txt, me) {
    const B = P.bubbles; B.push([txt, me]); while (B.length > 4) B.shift();
    P.chat.innerHTML = '';
    B.forEach(([t, m], i) => {
      const w = Math.min(180, t.length * 14 + 22), y = 450 + i * 42, x = m ? 712 - w : 528;
      el('rect', { x, y, width: w, height: 32, rx: 12, class: m ? 'pm-bme' : 'pm-bai' }, P.chat);
      tx(P.chat, x + 11, y + 21, 'pm-bub', t, 'start').setAttribute('fill', m ? C.y : '#eef2ff');
    });
  }

  const sleep = (ms, t) => new Promise((res, rej) => setTimeout(() => t === token ? res() : rej('x'), ms));
  function fly(a, b, label, t, color = C.c, dur = 950, edge) {
    const A = P.nodes[a], B = P.nodes[b], ed = edge && P.edges[edge];
    ed && ed.classList.add(color === C.y ? 'key' : 'on');
    P.pt.textContent = label;
    P.pk.querySelectorAll('circle').forEach(c => c.setAttribute('fill', color));
    let lw = 0; try { lw = P.pt.getComputedTextLength() + 24; } catch (e) {}
    P.pr.setAttribute('width', lw); P.pk.setAttribute('opacity', 1);
    return new Promise((res, rej) => {
      const t0 = performance.now();
      const st = now => {
        if (t !== token) return rej('x');
        const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const px = A.x + (B.x - A.x) * e, fl = px + 16 + lw > 1225;
        P.pr.setAttribute('x', fl ? -16 - lw : 16); P.pt.setAttribute('x', fl ? -4 - lw : 28);
        P.pk.setAttribute('transform', `translate(${px},${A.y + (B.y - A.y) * e})`);
        if (k < 1) requestAnimationFrame(st);
        else { ed && ed.classList.remove('on', 'key'); P.pk.setAttribute('opacity', 0); B.g.classList.add('hit'); setTimeout(() => B.g.classList.remove('hit'), 450); res(); }
      };
      requestAnimationFrame(st);
    });
  }

  const now = s => { $('pmNow').textContent = s; };
  async function doStep(n, t) {
    const M = MODE[mode];
    if (n === 1) {
      now('① 부탁은 폰에서 클라우드로');
      bubble('KTX 예매해 줘', true); await sleep(500, t);
      await fly('phone', 'harness', '부탁: KTX 예매', t, C.y, 1000, 'ph');
      bubble('클라우드에서 작업 중…', false);
    } else if (n === 2) {
      now('② 클라우드의 AI가 직접 사이트를 연다');
      P.loop.classList.add('on');
      await fly('harness', 'brain', '생각해 줘', t, C.c, 750, 'bh'); await fly('brain', 'harness', '행동: 사이트 열기', t, C.c, 750, 'bh');
      await fly('harness', 'vm', '실행', t, C.c, 650, 'hv'); await fly('vm', 'site', '접속', t, C.c, 650, 'vs');
      P.sst.textContent = '로그인이 필요합니다'; P.sst.setAttribute('fill', C.r);
      await fly('site', 'vm', '관찰: 로그인 화면', t, C.c, 650, 'vs'); await fly('vm', 'harness', '결과', t, C.c, 600, 'hv');
      P.loop.classList.remove('on');
    } else if (n === 3) {
      now(M.s3); P.focus.classList.add('on'); P.vg.classList.add('open');
      if (mode === 'pickle') {
        bubble('로그인할게요 · 금고 사용', false); await sleep(600, t);
        await fly('vault', 'site', '열쇠 ●●●●', t, C.y, 1300, 'ks');
      } else {
        bubble('로그인 허용할까요?', false); await sleep(600, t);
        await fly('harness', 'vault', '허용할까요?', t, C.g, 1000, 'kh'); await fly('vault', 'harness', '허용', t, C.y, 900, 'kh');
        await fly('vm', 'site', '로그인', t, C.c, 700, 'vs');
      }
      P.fid.textContent = 'hong****'; P.fpw.textContent = '●●●●●●●●'; P.fld.classList.add('fill');
      P.sst.textContent = '로그인 완료'; P.sst.setAttribute('fill', C.g);
      P.blind.textContent = M.blind; P.blind.setAttribute('opacity', 1);
    } else if (n === 4) {
      P.focus.classList.remove('on'); P.blind.setAttribute('opacity', 0);
      now('④ 열차 선택 → 결제 직전, 내 폰에 승인 요청'); P.loop.classList.add('on');
      await fly('harness', 'vm', '토 09:00 열차 선택', t, C.c, 700, 'hv'); await fly('vm', 'site', '좌석 선택', t, C.c, 600, 'vs');
      P.loop.classList.remove('on');
      await fly('harness', 'phone', '결제할까요?', t, C.y, 950, 'ph');
      bubble('59,800원 결제할까요?', false);
      $('pmGate').classList.add('show');
      await new Promise((res, rej) => { approve = res; P.rej = rej; });
      $('pmGate').classList.remove('show'); bubble('승인', true);
      await fly('phone', 'harness', '승인', t, C.g, 900, 'ph');
      await fly('vm', 'site', '결제', t, C.c, 650, 'vs');
    } else if (n === 5) {
      now('⑤ 예매 완료 알림');
      P.sst.textContent = '예매 완료 · 5호차 7A'; P.sst.setAttribute('fill', C.g);
      await fly('harness', 'phone', '예매 완료', t, C.g, 950, 'ph');
      bubble('예매 완료 · 5호차 7A', false);
    } else if (n === 6) {
      now('⑥ 폰을 꺼도 클라우드는 계속 일한다 (취소표 기다리기)');
      P.pg.classList.add('pm-off'); P.off.textContent = '';
      P.loop.classList.add('on');
      for (let i = 0; i < 2; i++) { await fly('vm', 'site', '취소표 확인', t, C.c, 700, 'vs'); await fly('site', 'vm', '관찰', t, C.c, 600, 'vs'); }
      $('pmEnd').classList.add('show');
    }
  }
  async function next() {
    if (busy || step >= 6) return;
    busy = true; $('pmNext').disabled = true; step++;
    const t = token;
    try { await doStep(step, t); } catch (e) { return; }
    if (t !== token) return;
    busy = false; $('pmNext').disabled = step >= 6; $('pmNext').textContent = STEP[step];
  }
  function reset() {
    token++; if (P && P.rej) P.rej('x'); approve = null;
    step = 0; busy = false;
    $('pmGate').classList.remove('show'); $('pmEnd').classList.remove('show');
    $('pmNext').disabled = false; $('pmNext').textContent = STEP[0];
    now('▶를 누르면 한 단계씩 진행');
    build();
    document.querySelectorAll('#s-pm .pm-tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    document.querySelectorAll('#s-pm .pm-card').forEach(c => c.classList.toggle('on', c.dataset.app === mode));
  }
  function openV(b) {
    $('pmMv').innerHTML = `<iframe src="https://www.youtube.com/embed/${b.dataset.v}?rel=0&modestbranding=1&playsinline=1&autoplay=1&cc_load_policy=1&hl=ko&cc_lang_pref=ko" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>`;
    $('pmCap').textContent = b.dataset.cap; $('pmModal').classList.add('show');
  }
  function closeV() { $('pmMv').innerHTML = ''; $('pmModal').classList.remove('show'); }
  function openQr() { $('pmQrModal').classList.add('show'); }
  function closeQr() { $('pmQrModal').classList.remove('show'); }
  function openMuseQr() { $('pmMuseQrModal').classList.add('show'); }
  function closeMuseQr() { $('pmMuseQrModal').classList.remove('show'); }

  let wired = false;
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-pm'] = {
    enter() {
      if (!wired) {
        wired = true;
        $('pmNext').onclick = next; $('pmReset').onclick = reset;
        $('pmOk').onclick = () => approve && approve();
        document.querySelectorAll('#s-pm .pm-tabs button').forEach(b => b.onclick = () => { mode = b.dataset.m; reset(); });
        document.querySelectorAll('#s-pm .pm-demo').forEach(b => b.onclick = () => openV(b));
        $('pmClose').onclick = closeV;
        $('pmModal').onclick = e => { if (e.target.id === 'pmModal') closeV(); };
        if ($('pmQrOpen')) $('pmQrOpen').onclick = e => { e.stopPropagation(); openQr(); };
        if ($('pmQrClose')) $('pmQrClose').onclick = closeQr;
        if ($('pmQrModal')) $('pmQrModal').onclick = e => { if (e.target.id === 'pmQrModal') closeQr(); };
        if ($('pmQrCopy')) $('pmQrCopy').onclick = async () => {
          try { await navigator.clipboard.writeText('https://pickle.com/i/97CZBMSTCZKC'); } catch {}
          $('pmQrCopy').textContent = '✓ 복사됨';
          setTimeout(() => { if ($('pmQrCopy')) $('pmQrCopy').textContent = '링크 복사'; }, 1800);
        };
        if ($('pmMuseQrOpen')) $('pmMuseQrOpen').onclick = e => { e.stopPropagation(); openMuseQr(); };
        if ($('pmMuseQrClose')) $('pmMuseQrClose').onclick = closeMuseQr;
        if ($('pmMuseQrModal')) $('pmMuseQrModal').onclick = e => { if (e.target.id === 'pmMuseQrModal') closeMuseQr(); };
        if ($('pmMuseCodeCopy')) $('pmMuseCodeCopy').onclick = async () => {
          try { await navigator.clipboard.writeText('UR0YDG'); } catch {}
          $('pmMuseCodeCopy').textContent = '✓ 복사됨';
          setTimeout(() => { if ($('pmMuseCodeCopy')) $('pmMuseCodeCopy').textContent = '코드 복사'; }, 1800);
        };
        if ($('pmMuseQrCopy')) $('pmMuseQrCopy').onclick = async () => {
          try { await navigator.clipboard.writeText('https://muse.ai/join'); } catch {}
          $('pmMuseQrCopy').textContent = '✓ 복사됨';
          setTimeout(() => { if ($('pmMuseQrCopy')) $('pmMuseQrCopy').textContent = '링크 복사'; }, 1800);
        };
        addEventListener('keydown', e => {
          if (e.key === 'Escape' && $('pmModal').classList.contains('show')) { e.stopPropagation(); closeV(); }
          else if (e.key === 'Escape' && $('pmQrModal')?.classList.contains('show')) { e.stopPropagation(); closeQr(); }
          else if (e.key === 'Escape' && $('pmMuseQrModal')?.classList.contains('show')) { e.stopPropagation(); closeMuseQr(); }
        }, true);
      }
      reset();
    },
    leave() { closeV(); closeQr(); closeMuseQr(); reset(); },
  };
})();
