// 36 · API 키 보안 & 요금 폭탄 방지 시뮬레이션
(() => {
  const slide = document.querySelector('#s-api-key');
  if (!slide) return;
  const $ = s => slide.querySelector(s);

  const btnBad = $('#akBtnBad'), btnGood = $('#akBtnGood');
  const cv = $('#akFlowCv'), ctx = cv.getContext('2d');
  let safe = false, cost = 0, calls = 0, raf = 0;

  function setMode(isSafe) {
    safe = isSafe;
    slide.classList.toggle('safe-mode', safe);
    btnBad.classList.toggle('on', !safe);
    btnGood.classList.toggle('on', safe);

    if (!safe) {
      cost = 0; calls = 0;
      $('#akCodeTitle').textContent = 'index.html (위험 · 브라우저에 키 노출)';
      $('#akBadge').textContent = '🚨 F12로 누구나 탈취 가능';
      $('#akCode').innerHTML =
`// ❌ 프론트엔드 화면 코드에 직접 입력
const apiKey = <span class="k-bad">"AIzaSyB9x...내비밀키노출"</span>;

fetch("https://api.ai.com/v1/chat", {
  headers: { Authorization: apiKey }
}); // → F12 소스 보기로 1초 만에 탈취!`;
      $('#akBillLabel').textContent = '봇 탈취로 실시간 폭주 중인 API 청구액 (모의)';
      $('#akLog').innerHTML = `
        <div>[03:11:42] 🚨 185.220.x.9 — 탈취 키로 gpt-6.3-astra 호출 (+₩4,850)</div>
        <div>[03:11:43] 🚨 45.142.x.18 — 대량 자동화 봇 요청 폭주 (+₩9,700)</div>
        <div>[03:11:44] 🚨 91.108.x.77 — 동시 요청 160건/초 과금 진행 중…</div>
        <div class="dim">[알림 메일 발송됨] 예산 ₩50,000 초과 — 자동 차단 미설정!</div>`;
      $('#akClaim').innerHTML = '화면 코드에 넣은 API 키는 <strong class="r">1초 만에 탈취</strong>되어 <strong class="y">요금 폭탄</strong>으로 이어집니다.';
    } else {
      cost = 3200; calls = 180;
      $('#akCodeTitle').textContent = 'server.js (안전 · 백엔드 금고 + 월 차단 한도)';
      $('#akBadge').textContent = '🛡️ 서버 환경변수 + 월 한도 차단';
      $('#akCode').innerHTML =
`// ✓ 비밀키는 백엔드 서버 .env 금고에만 보관
const apiKey = <span class="k-good">process.env.AI_API_KEY</span>;

// ✓ 사용자별 호출 제한 + 월 ₩10,000 차단(Hard Cap)
if (userCalls > 20 || monthCost >= 10000)
  return res.status(429).send("한도 도달 · 자동 차단");`;
      $('#akBillLabel').textContent = '월 차단 한도(₩10,000) 설정 시 안전 청구액 (모의)';
      $('#akBillVal').textContent = '₩ 3,200';
      $('#akBillMeta').innerHTML = '허용 호출: 180 회<br>무단 요청: 1,420 건 차단 ✓';
      $('#akLog').innerHTML = `
        <div>[14:02:11] ✓ 교사 인증 확인 → 백엔드 금고 키로 안전 호출 (+₩18)</div>
        <div>[14:02:12] 🛡️ 외부 봇 무단 요청 감지 → 401/429 즉시 차단</div>
        <div>[14:02:15] ✓ 일일 호출 제한(20회/인) · 월 차단 한도(₩10,000) 정상 작동</div>
        <div class="dim">[보안 상태] 프론트엔드 노출 키 0건 · 예상 초과 과금 ₩0</div>`;
      $('#akClaim').innerHTML = 'API 키는 <strong class="g">백엔드 환경변수</strong>에만 두고, 알림이 아니라 <strong class="c">‘월 차단 한도(Hard Cap)’</strong>를 겁니다.';
    }
  }

  function drawFlow(clk) {
    const w = cv.width, h = cv.height;
    ctx.clearRect(0, 0, w, h);

    // 노드 3개: 왼쪽(내 웹앱/브라우저) - 중앙(방화벽/봇) - 오른쪽(AI API 서버)
    const box = (x, y, bw, bh, title, sub, col) => {
      ctx.save();
      ctx.fillStyle = '#0e172c';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(x, y, bw, bh, 16); ctx.fill(); ctx.stroke();
      ctx.font = '800 20px Pretendard, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.fillText(title, x + bw / 2, y + 44);
      ctx.font = '700 15px JetBrains Mono, monospace'; ctx.fillStyle = col;
      ctx.fillText(sub, x + bw / 2, y + 72);
      ctx.restore();
    };

    if (!safe) {
      box(26, 78, 196, 102, '공개 웹페이지', '키 노출 상태', '#ff7b9c');
      box(282, 78, 196, 102, '외부 봇 · 탈취범', '초당 수백 회 호출', '#ff6b8b');
      box(538, 78, 196, 102, 'AI API 서버', '내 카드로 과금!', '#ffd076');
      for (let i = 0; i < 10; i++) {
        const u = ((clk * 1.45 + i * 0.1) % 1);
        const px = 478 + u * 60;
        const py = 128 + Math.sin(i * 2.1 + clk * 8) * 26;
        ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ff6b8b'; ctx.shadowColor = '#ff6b8b'; ctx.shadowBlur = 14; ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ff7b9c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(222, 128); ctx.lineTo(282, 128); ctx.stroke();
    } else {
      box(26, 78, 196, 102, '내 앱 화면', '키 없음 (안전)', '#76e6ff');
      box(282, 78, 196, 102, '내 백엔드 금고', '.env + 한도 차단', '#64efbf');
      box(538, 78, 196, 102, 'AI API 서버', '정상 요청만 승인', '#c7abff');
      // 정상 초록 패킷
      for (let i = 0; i < 3; i++) {
        const u = ((clk * 0.65 + i / 3) % 1);
        ctx.beginPath(); ctx.arc(222 + u * 60, 114, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#64efbf'; ctx.shadowColor = '#64efbf'; ctx.shadowBlur = 12; ctx.fill();
        ctx.beginPath(); ctx.arc(478 + u * 60, 128, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#c7abff'; ctx.shadowColor = '#c7abff'; ctx.shadowBlur = 12; ctx.fill();
      }
      // 봇 공격 차단 벽
      ctx.shadowBlur = 0;
      ctx.font = '800 16px Pretendard, sans-serif'; ctx.fillStyle = '#64efbf'; ctx.textAlign = 'center';
      ctx.fillText('🛡️ 봇 무단 호출 차단 ✓', 380, 218);
    }
  }

  function frame(now) {
    const clk = now / 1000;
    if (!safe) {
      cost = Math.min(2480000, cost + 4850);
      calls = Math.min(98400, calls + 162);
      $('#akBillVal').textContent = '₩ ' + Math.round(cost).toLocaleString('ko-KR');
      $('#akBillMeta').innerHTML = `봇 누적 호출: ${calls.toLocaleString('ko-KR')} 회<br>예산 차단: 미설정 ✕`;
    }
    drawFlow(clk);
    if (slide.classList.contains('active')) raf = requestAnimationFrame(frame);
  }

  btnBad.onclick = () => setMode(false);
  btnGood.onclick = () => setMode(true);
  slide.addEventListener('keydown', e => {
    if (e.target.closest('button') && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });

  setMode(false);
  window.HOOKS ||= {};
  HOOKS['s-api-key'] = {
    enter() { setMode(false); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
    leave() { cancelAnimationFrame(raf); }
  };
})();

// 37 · 학생 개인정보 외부 전송 검사 시뮬레이션
(() => {
  const slide = document.querySelector('#s-privacy');
  if (!slide) return;
  const $ = s => slide.querySelector(s);
  const $$ = s => [...slide.querySelectorAll(s)];

  const CASES = {
    real: {
      state: 'stop', icon: '🛑', verdict: '전송 정지!',
      msg: '학생 실명·성적·가정환경 감지!\n외부 API 서버 전송을 차단했습니다.',
      server: '전송 차단됨 (수신 데이터 0 B)\n\n교사가 열람할 수 있는 정보라도 외부 AI 서버로 보내면 안 됩니다.',
      doc: `<strong>[수행평가 및 상담 기록 · 가상 예시]</strong><br><br>
        학생: <mark>5학년 2반 김○○ (14번)</mark><br>
        점수: <mark>과학 서술형 62점</mark><br>
        메모: <mark>최근 가정 내 갈등으로 수업 집중이 어려움</mark>. 맞춤 피드백 작성 요청.`,
      claim: '내가 볼 수 있는 정보라고 해서 <strong class="r">외부 AI에게 보여 줘도 되는 것</strong>은 아닙니다.'
    },
    masked: {
      state: 'warn', icon: '⚠️', verdict: '재식별 주의!',
      msg: '이름만 지웠지만 학반·번호·특이사항으로\n특정 학생을 알아볼 수 있습니다.',
      server: '위험 경고: 부분 비식별 상태\n\n학급 내 소수 특성(대회 수상·질병·특이 상황)만으로도 개인 식별이 가능합니다.',
      doc: `<strong>[이름만 지운 관찰 메모 · 가상 예시]</strong><br><br>
        학생: <mark class="warn">5학년 2반 14번 (이름 삭제)</mark><br>
        특징: <mark class="warn">지난달 전국 과학탐구대회 금상 수상자</mark><br>
        메모: 발표 태도가 우수함. 생기부 문장 다듬기 요청.`,
      claim: '<strong class="y">이름만 지워도</strong> 학반·특이사항 등 주변 정보로 <strong class="y">학생을 특정(재식별)</strong>할 수 있습니다.'
    },
    safe: {
      state: 'ok', icon: '✅', verdict: '안전 통과',
      msg: '개인정보 없음 · 공개/가상 자료 확인!\n외부 AI API로 안전하게 전송됩니다.',
      server: '안전 수신 완료 ✓\n\n공개 사진과 일반 학습 조건만 전달되어 과학 퀴즈 3문항을 생성합니다.',
      doc: `<strong>[수업용 공개 · 가상 자료]</strong><br><br>
        자료: <mark class="ok">공개 라이선스 고래 사진</mark><br>
        대상: <mark class="ok">초등 5학년 · 보통 난이도</mark><br>
        요청: <mark class="ok">객관식 과학 퀴즈 3문항과 해설 생성</mark> (개인정보 0건)`,
      claim: '개발·테스트는 <strong class="g">가상·공개 자료만 사용</strong>하고, 민감 자료는 <strong class="c">로컬 AI</strong>나 교사 직접 처리를 택합니다.'
    }
  };

  let curKey = 'real', raf = 0;
  const tabs = $$('.pv-tab');
  const cv = $('#pvCv'), ctx = cv.getContext('2d');

  function selectCase(key) {
    curKey = key;
    const c = CASES[key];
    tabs.forEach(t => t.classList.toggle('on', t.dataset.case === key));
    $('#pvDoc').innerHTML = c.doc;
    $('#pvShield').className = 'pv-shield ' + c.state;
    $('#pvIcon').textContent = c.icon;
    $('#pvVerdict').textContent = c.verdict;
    $('#pvGateMsg').textContent = c.msg;
    $('#pvServerOut').textContent = c.server;
    $('#pvClaim').innerHTML = c.claim;
    $('#pvCleanBtn').style.display = key === 'safe' ? 'none' : 'inline-block';
  }

  function drawPipe(clk) {
    const w = cv.width, h = cv.height;
    ctx.clearRect(0, 0, w, h);
    const y = h * 0.48;
    const col = curKey === 'safe' ? '#64efbf' : curKey === 'warn' ? '#ffd076' : '#ff7b9c';

    // 왼쪽 박스(x=548) → 중앙 게이트(x=855) → 오른쪽 서버(x=1255)
    ctx.save();
    ctx.strokeStyle = col; ctx.globalAlpha = 0.35; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(548, y); ctx.lineTo(curKey === 'real' ? 830 : 1255, y); ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const u = ((clk * 0.65 + i * 0.25) % 1);
      const endX = curKey === 'real' ? 810 : 1240;
      const px = 556 + u * (endX - 556);
      ctx.beginPath(); ctx.arc(px, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.globalAlpha = 1; ctx.fill();
    }
    ctx.restore();
  }

  function frame(now) {
    drawPipe(now / 1000);
    if (slide.classList.contains('active')) raf = requestAnimationFrame(frame);
  }

  tabs.forEach(t => { t.onclick = () => selectCase(t.dataset.case); });
  $('#pvCleanBtn').onclick = () => selectCase('safe');
  slide.addEventListener('keydown', e => {
    if (e.target.closest('button') && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });

  selectCase('real');
  window.HOOKS ||= {};
  HOOKS['s-privacy'] = {
    enter() { selectCase('real'); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
    leave() { cancelAnimationFrame(raf); }
  };
})();

// 38 · AI 에이전트와 업무포털(나이스) 권한 시야 X-ray 시뮬레이션
(() => {
  const slide = document.querySelector('#s-agent-portal');
  if (!slide) return;
  const $ = s => slide.querySelector(s);

  const btn = $('#ptXrayBtn');
  let xray = false;

  function setXray(on) {
    xray = on;
    slide.classList.toggle('xray-on', xray);
    btn.textContent = xray ? '↺ 일반 업무 화면으로 되돌리기' : '👁 에이전트가 볼 수 있는 시야 확인하기';
    $('#ptClaim').innerHTML = xray
      ? 'AI API는 <strong class="c">무엇을 보내는지</strong> 확인하고, AI 에이전트는 <strong class="r">무엇을 허용하는지</strong> 확인해야 합니다.'
      : '“공문 3줄만 요약해 줘”라고 말했지만, <strong class="y">로그인된 업무 화면에 에이전트를 연결하면</strong> 어떻게 될까요?';
  }

  btn.onclick = () => setXray(!xray);
  slide.addEventListener('keydown', e => {
    if (e.target.closest('button') && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });

  setXray(false);
  window.HOOKS ||= {};
  HOOKS['s-agent-portal'] = {
    enter() { setXray(false); },
    leave() {}
  };
})();
