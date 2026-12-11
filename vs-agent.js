// 03 같은 부탁, 다른 결과 — 챗봇 vs AI 에이전트 인터랙티브 시뮬레이션 (개념 모델)
(() => {
  const $ = id => document.getElementById(id);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const NS = 'http://www.w3.org/2000/svg';
  const TOOLS = [
    ['search', '🔎', '검색'], ['cal', '📅', '일정'], ['doc', '📝', '문서'],
    ['file', '📁', '파일'], ['run', '▶️', '실행·확인'], ['msg', '✉️', '보내기']
  ];
  const CX = 260, CY = 235, R = 178;

  // 시나리오: bot = 챗봇 답변, todo = 선생님이 직접 할 일, steps = 에이전트 행동
  const S = {
    trip: {
      req: '"다음 주 현장체험학습 안내장 만들어 줘"',
      bot: '현장체험학습 안내장 예시입니다.\n\n학부모님께, 다음 주 ○월 ○일 ○○으로 체험학습을 갑니다. 준비물: ○○, ○○ …\n\n※ 날짜·장소·준비물은 직접 채워 주세요.',
      todo: ['학사일정에서 날짜 확인', '장소·준비물 직접 검색', '○○ 빈칸 채우기', '한글 양식에 붙여넣기', '파일 저장·정리', '학부모 알림 발송'],
      steps: [
        ['think', null, '목표 이해 → 할 일 5단계로 나눔'],
        ['tool', 'cal', '학사일정 확인 → 11/18(수) 4학년'],
        ['tool', 'search', '장소·관람 시간·준비물 조사'],
        ['tool', 'doc', '학교 양식으로 안내장 작성'],
        ['bad', 'run', '검토: 귀가 시간이 일정표와 다름 ✗'],
        ['fix', 'doc', '스스로 수정 → 귀가 14:30'],
        ['ok', 'run', '다시 검토 통과 ✓'],
        ['tool', 'file', '저장: 체험학습안내장.hwpx', '📄 체험학습안내장.hwpx'],
        ['hold', 'msg', '학부모 발송은 선생님 승인 대기']
      ]
    },
    quiz: {
      req: '"우리 반 받아쓰기 퀴즈 앱 만들어 줘"',
      bot: '받아쓰기 퀴즈 앱 코드 예시입니다.\n\n<html> <script> const words = [...] …\n\n※ 코드를 복사해 실행 환경에서 돌려 보세요.',
      todo: ['코드 복사해 실행 환경 찾기', '단어 목록 직접 입력', '오류 나면 메시지 복사해 다시 질문', '휴대폰 화면 맞추기', '주소 만들어 배포', '학생에게 링크 공유'],
      steps: [
        ['think', null, '목표 이해 → 화면·채점·음성 설계'],
        ['tool', 'file', '이번 주 받아쓰기 급수표 읽기'],
        ['tool', 'doc', '앱 코드 작성 (듣기·입력·채점)'],
        ['bad', 'run', '실행 테스트: 띄어쓰기 채점 오류 ✗'],
        ['fix', 'doc', '오류 원인 찾아 코드 수정'],
        ['ok', 'run', '다시 실행 → 10문항 모두 통과 ✓'],
        ['tool', 'search', '태블릿 화면 크기 확인·조정'],
        ['tool', 'file', '배포: 받아쓰기.app 링크 생성', '🔗 받아쓰기 앱 링크'],
        ['hold', 'msg', '학생 공유는 선생님 승인 대기']
      ]
    },
    week: {
      req: '"다음 주 주간학습안내 만들어 줘"',
      bot: '주간학습안내 양식입니다.\n\n| 요일 | 1교시 | 2교시 | … |\n| 월 | 국어 | ○○ | … |\n\n※ 시간표와 진도는 직접 입력해 주세요.',
      todo: ['시간표 파일 열어 옮겨 적기', '교과별 진도표 확인', '행사·준비물 확인', '표 서식 정리', 'PDF로 저장', '알림장 앱에 올리기'],
      steps: [
        ['think', null, '목표 이해 → 시간표+진도+행사 결합'],
        ['tool', 'file', '우리 반 시간표·진도표 읽기'],
        ['tool', 'cal', '다음 주 학교 행사 확인 → 수 체육대회'],
        ['tool', 'doc', '주간학습안내 표 작성'],
        ['bad', 'run', '검토: 체육대회 날 교과 수업 겹침 ✗'],
        ['fix', 'doc', '스스로 수정 → 수요일 시간표 조정'],
        ['ok', 'run', '다시 검토 통과 ✓'],
        ['tool', 'file', '저장: 주간학습안내.pdf', '📄 주간학습안내.pdf'],
        ['hold', 'msg', '알림장 게시는 선생님 승인 대기']
      ]
    }
  };
  const TAG = { think: ['생각', 'think'], tool: ['도구', ''], bad: ['검증', 'bad'], fix: ['수정', 'fix'], ok: ['검증', 'ok'], hold: ['승인', 'fix'] };

  // SVG 구성
  const svg = $('agSvg'), el = (t, a, p = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  svg.innerHTML = '<defs><radialGradient id="hubG"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".55"/><stop offset="1" stop-color="#0e1430"/></radialGradient></defs>';
  el('circle', { class: 'ring', cx: CX, cy: CY, r: 92 });
  const T = {};
  TOOLS.forEach(([k, ic, lb], i) => {
    const a = -Math.PI / 2 + i * Math.PI * 2 / TOOLS.length, x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R;
    const edge = el('line', { class: 'edge', x1: CX, y1: CY, x2: x, y2: y });
    const g = el('g', { class: 'tool' });
    el('circle', { cx: x, cy: y, r: 44 }, g);
    el('text', { x, y: y - 4, 'font-size': 30 }, g).textContent = ic;
    el('text', { class: 'lb', x, y: y + 62 }, g).textContent = lb;
    T[k] = { x, y, g, edge };
  });
  const hub = el('g', { class: 'hub' });
  el('circle', { cx: CX, cy: CY, r: 62 }, hub);
  el('text', { x: CX, y: CY - 8, 'font-size': 40 }, hub).textContent = '🧠';
  el('text', { x: CX, y: CY + 32, 'font-size': 16, fill: '#8b93b8' }, hub).textContent = '계획·판단';
  const dot = el('circle', { class: 'dot', r: 9, cx: CX, cy: CY, opacity: 0 });

  let run = 0, raf = 0;
  const alive = t => t === run;
  function fly(to, ms, t) {
    return new Promise(res => {
      const t0 = performance.now(); dot.setAttribute('opacity', 1);
      const go = now => {
        if (!alive(t)) return res();
        const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const p = e < .5 ? e * 2 : 2 - e * 2; // 허브 → 도구 → 허브 왕복
        dot.setAttribute('cx', CX + (to.x - CX) * p); dot.setAttribute('cy', CY + (to.y - CY) * p);
        if (k < 1) raf = requestAnimationFrame(go); else { dot.setAttribute('opacity', 0); res(); }
      };
      raf = requestAnimationFrame(go);
    });
  }

  let key = 'trip', approveRes = null;
  const st = (id, txt, cls) => { const e = $(id); e.textContent = txt; e.className = 'vs3-st ' + (cls || ''); };
  const meter = (bot, ag) => {
    $('nBot').textContent = bot ?? '–'; $('nAg').textContent = ag ?? '–';
    $('mBot').style.width = (bot || 0) / 6 * 100 + '%'; $('mAg').style.width = (ag || 0) / 6 * 100 + '%';
  };
  function reset() {
    run++; cancelAnimationFrame(raf); approveRes = null;
    $('vsReq').textContent = S[key].req; $('vsRun').disabled = false;
    ['botChat', 'botTodo', 'agLog', 'agOut'].forEach(i => $(i).innerHTML = '');
    st('botSt', '대기'); st('agSt', '대기'); meter(null, null);
    hub.classList.remove('think'); dot.setAttribute('opacity', 0);
    Object.values(T).forEach(o => { o.g.setAttribute('class', 'tool'); o.edge.setAttribute('class', 'edge'); });
  }

  async function botSide(t) {
    const sc = S[key], chat = $('botChat');
    chat.insertAdjacentHTML('beforeend', `<div class="vs3-msg me">${sc.req.replace(/"/g, '')}</div>`);
    st('botSt', '답변 중', 'run'); await wait(700); if (!alive(t)) return;
    const m = document.createElement('div'); m.className = 'vs3-msg ai'; chat.appendChild(m);
    const txt = sc.bot;
    for (let i = 0; i <= txt.length; i += 3) { if (!alive(t)) return; m.innerHTML = txt.slice(0, i).replace(/</g, '&lt;') + '<span class="cur"></span>'; await wait(28); }
    m.textContent = txt; st('botSt', '대화 끝', 'done');
    await wait(500);
    const todo = $('botTodo'); todo.innerHTML = '<div class="hd">⚠ 이제 선생님이 할 일</div>';
    for (let i = 0; i < sc.todo.length; i++) {
      if (!alive(t)) return;
      todo.insertAdjacentHTML('beforeend', `<div class="t">☐ ${sc.todo[i]}</div>`);
      $('nBot').textContent = i + 1; $('mBot').style.width = (i + 1) / 6 * 100 + '%';
      await wait(420);
    }
  }

  async function agentSide(t) {
    const sc = S[key], log = $('agLog');
    st('agSt', '일하는 중', 'run');
    const add = (type, msg) => { const [lb, c] = TAG[type]; log.insertAdjacentHTML('beforeend', `<div><span class="tg ${c}">${lb}</span><span>${msg}</span></div>`); while (log.children.length > 9) log.firstChild.remove(); };
    for (const [type, tool, msg, file] of sc.steps) {
      if (!alive(t)) return;
      if (!tool) { hub.classList.add('think'); add(type, msg); await wait(1000); hub.classList.remove('think'); continue; }
      const o = T[tool];
      o.g.setAttribute('class', 'tool on'); o.edge.setAttribute('class', 'edge on');
      if (type === 'hold') {
        o.g.setAttribute('class', 'tool hold'); add(type, msg); st('agSt', '승인 대기', 'wait');
        $('nAg').textContent = 1; $('mAg').style.width = 1 / 6 * 100 + '%';
        const b = document.createElement('button'); b.textContent = '✅ 승인하고 보내기'; $('agOut').appendChild(b);
        await new Promise(r => { approveRes = r; b.onclick = () => r(); });
        if (!alive(t)) return;
        b.remove(); await fly(o, 700, t); if (!alive(t)) return;
        o.g.setAttribute('class', 'tool ok'); add('ok', '전달 완료 · 결과 보고'); st('agSt', '완료', 'done');
        $('agOut').insertAdjacentHTML('beforeend', '<span class="file">✉️ 전달 완료</span>');
        return;
      }
      await fly(o, 850, t); if (!alive(t)) return;
      add(type, msg);
      o.g.setAttribute('class', 'tool ' + (type === 'bad' ? 'bad' : 'ok')); o.edge.setAttribute('class', 'edge');
      if (file) $('agOut').insertAdjacentHTML('beforeend', `<span class="file">${file}</span>`);
      await wait(type === 'bad' ? 900 : 350);
    }
  }

  async function start() {
    reset(); const t = run; $('vsRun').disabled = true;
    await Promise.all([botSide(t), agentSide(t)]);
    if (alive(t)) $('vsRun').disabled = false;
  }

  $('vsRun').onclick = start;
  $('vsChips').onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    document.querySelectorAll('#vsChips .chip').forEach(c => c.classList.toggle('on', c === b));
    key = b.dataset.k; reset();
  };
  reset();
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-vs'] = { enter: reset, leave: reset };
  window.__vs = { start, approve: () => approveRes && approveRes(), S };
})();
