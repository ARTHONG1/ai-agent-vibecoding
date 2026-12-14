// 35 · 로컬 AI 3D X-ray 실험실 — PC 사양 × 모델 크기 × Wi-Fi ON/OFF 물리 시뮬레이션
(() => {
  const slide = document.querySelector('#s-local-xray');
  if (!slide) return;
  const $ = s => slide.querySelector(s);
  const $$ = s => [...slide.querySelectorAll(s)];

  const HW = [
    { id: 'pc8', name: '학교 보급 노트북', ram: 8, desc: '8 GB · 내장 그래픽', baseSpeed: 12 },
    { id: 'pc16', name: '교사 노트북 · 맥북', ram: 16, desc: '16 GB 통합 메모리', baseSpeed: 42 },
    { id: 'pc32', name: '고사양 PC · 맥', ram: 32, desc: '32 GB · 전용 GPU', baseSpeed: 64 },
    { id: 'pc256', name: '워크스테이션', ram: 256, desc: '256 GB Mac Studio', baseSpeed: 88 }
  ];
  const MODELS = [
    { id: 'g4e', name: 'Gemma 4 E4B', gb: 5.4, cmd: 'ollama run gemma4:e4b', quality: '경량 · 빠름' },
    { id: 'g4m', name: 'Gemma 4 12B', gb: 7.1, cmd: 'ollama run gemma4:12b', quality: '표준 · 균형' },
    { id: 'q4', name: 'Qwen4 35B', gb: 23.7, cmd: 'ollama run qwen4:35b', quality: '고성능 · 멀티모달' },
    { id: 'ds4', name: 'DeepSeek-V4 Flash', gb: 155, cmd: 'ollama run deepseek-v4', quality: '초대형 · 155 GB' }
  ];
  const TASKS = {
    whale: {
      title: '🐳 고래 과학 퀴즈',
      reply: '[생성 완료] Q1. 고래가 물고기와 다른 가장 큰 특징은?\n① 아가미로 숨을 쉰다  ② 폐로 숨을 쉰다 (정답)\n해설: 고래는 포유류라서 수면 위로 올라와 숨을 쉽니다.'
    },
    memo: {
      title: '🔒 학생 생기부 메모',
      reply: '[로컬 정제 완료 · 외부 전송 0 B]\n“모둠 탐구 활동에서 해양 동물의 특징을 스스로 조사하고, 친구들의 의견을 경청하며 발표 자료를 체계적으로 정리함.”'
    }
  };

  let hwIdx = 1, modIdx = 0, taskKey = 'memo', wifiOff = true;
  let phase = 'idle'; // idle | loading | running | done | oom
  let loadProg = 0, outChars = 0, lastCharTs = 0, fanAngle = 0, raf = 0;

  const cv = $('#lxCv'), ctx = cv.getContext('2d');
  const chassis = $('#lxChassis');
  const hwBtns = $$('#lxHwBtns .lx-opt');
  const modBtns = $$('#lxModBtns .lx-opt');
  const taskBtns = $$('#lxTaskBtns .lx-opt');
  const wifiBtn = $('#lxWifiBtn');
  const runBtn = $('#lxRunBtn');

  function evaluate() {
    const hw = HW[hwIdx], m = MODELS[modIdx];
    const osGb = 3.5;
    const needGb = +(osGb + m.gb).toFixed(1);
    const ratio = needGb / hw.ram;
    if (ratio > 1.55) {
      return { status: 'oom', hw, m, osGb, needGb, ratio, tokSec: 0, temp: 72 };
    }
    if (ratio > 0.92) {
      const sp = Math.max(1.8, +(hw.baseSpeed * 0.14).toFixed(1));
      return { status: 'swap', hw, m, osGb, needGb, ratio, tokSec: sp, temp: 88 };
    }
    const factor = Math.max(0.45, 1.15 - (m.gb / 40));
    const sp = Math.max(14, +(hw.baseSpeed * factor).toFixed(1));
    return { status: 'ok', hw, m, osGb, needGb, ratio, tokSec: sp, temp: 58 };
  }

  function startSim() {
    const ev = evaluate();
    phase = 'loading';
    loadProg = 0;
    outChars = 0;
    lastCharTs = performance.now();
    updateStaticUI(ev);
  }

  function updateStaticUI(ev) {
    $('#lxSpecTag').textContent = `${ev.hw.name} (${ev.hw.ram} GB) · ${ev.m.name} (${ev.m.gb} GB)`;
    $('#lxNetTag').textContent = wifiOff ? '🔒 OFFLINE · 외부 전송 0 B' : '🌐 Wi-Fi ON · 그래도 외부 전송 0 B';
    $('#lxCmd').textContent = `$ ${ev.m.cmd}`;
    $('#lxCostVal').textContent = '₩ 0';
    $('#lxSendVal').textContent = '0 B';
    chassis.classList.remove('state-swap', 'state-oom');
    if (phase === 'oom') {
      chassis.classList.add('state-oom');
      $('#lxOomDesc').textContent = `모델(${ev.m.gb} GB) + OS 필요: ${ev.needGb} GB  /  내 컴퓨터: ${ev.hw.ram} GB`;
    } else if ((phase === 'running' || phase === 'done') && ev.status === 'swap') {
      chassis.classList.add('state-swap');
    }
    const vEl = $('#lxVerdict');
    vEl.className = 'lx-term-verdict' + (ev.status === 'oom' ? ' oom' : ev.status === 'swap' ? ' swap' : '');
    if (ev.status === 'oom') {
      vEl.textContent = `✕ 메모리 초과! ${ev.hw.ram} GB PC에는 ${ev.m.gb} GB 모델을 올릴 수 없어 API가 필요합니다.`;
    } else if (ev.status === 'swap') {
      vEl.textContent = `⚠ RAM 부족으로 SSD 스왑 발생! 속도가 ${ev.tokSec} tok/s로 급감하고 발열이 높아집니다.`;
    } else {
      vEl.textContent = `✓ 쾌적 실행 (${ev.tokSec} tok/s) · 인터넷·요금·유출 없이 내 PC 안에서 완결!`;
    }
  }

  // 아이소메트릭 박스 헬퍼
  function isoBox(x, y, w, d, h, topC, leftC, rightC, strokeC) {
    ctx.save();
    // 윗면
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x + w, y - h - w * 0.45);
    ctx.lineTo(x + w + d, y - h - w * 0.45 + d * 0.45);
    ctx.lineTo(x + d, y - h + d * 0.45);
    ctx.closePath();
    ctx.fillStyle = topC; ctx.fill();
    if (strokeC) { ctx.strokeStyle = strokeC; ctx.lineWidth = 1.6; ctx.stroke(); }

    // 왼쪽면
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x + d, y - h + d * 0.45);
    ctx.lineTo(x + d, y + d * 0.45);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = leftC; ctx.fill();
    if (strokeC) { ctx.strokeStyle = strokeC; ctx.stroke(); }

    // 오른쪽면
    ctx.beginPath();
    ctx.moveTo(x + d, y - h + d * 0.45);
    ctx.lineTo(x + w + d, y - h - w * 0.45 + d * 0.45);
    ctx.lineTo(x + w + d, y - w * 0.45 + d * 0.45);
    ctx.lineTo(x + d, y + d * 0.45);
    ctx.closePath();
    ctx.fillStyle = rightC; ctx.fill();
    if (strokeC) { ctx.strokeStyle = strokeC; ctx.stroke(); }
    ctx.restore();
  }

  function drawPacketLine(pts, color, clk, speed, count) {
    ctx.save();
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 4;
    ctx.stroke();

    for (let k = 0; k < count; k++) {
      const u = ((clk * speed + k / count) % 1 + 1) % 1;
      const seg = u * (pts.length - 1);
      const idx = Math.min(pts.length - 2, Math.floor(seg));
      const f = seg - idx;
      const px = pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * f;
      const py = pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * f;
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.globalAlpha = 1;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawScene(clk, ev) {
    ctx.clearRect(0, 0, 1100, 730);

    // 아이소메트릭 메인보드 베이스
    ctx.save();
    ctx.strokeStyle = 'rgba(100,239,191,.1)';
    ctx.lineWidth = 1;
    for (let i = -8; i <= 14; i++) {
      ctx.beginPath(); ctx.moveTo(60 + i * 70, 560); ctx.lineTo(540 + i * 70, 140); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(60 + i * 70, 180); ctx.lineTo(540 + i * 70, 600); ctx.stroke();
    }
    ctx.restore();

    // 외부 인터넷 회선 (우상단)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(860, 145); ctx.lineTo(1060, 145);
    ctx.setLineDash([9, 9]);
    ctx.strokeStyle = wifiOff ? 'rgba(255,123,156,.5)' : 'rgba(118,230,255,.45)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '800 16px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = wifiOff ? '#ff94cb' : '#76e6ff';
    ctx.fillText(wifiOff ? '✕ OFFLINE (차단)' : 'INTERNET (미사용)', 960, 130);
    ctx.restore();

    // ① SSD 저장소 (좌하단)
    isoBox(96, 516, 130, 110, 34, '#1b3556', '#10223b', '#152c4a', '#76e6ff');
    const diskH = Math.min(68, 16 + ev.m.gb * 0.42);
    isoBox(118, 480, 88, 74, diskH, '#64efbf', '#1d755c', '#2b9c7a', '#b6ffe6');
    ctx.font = '800 20px Pretendard, sans-serif';
    ctx.fillStyle = '#dff6ff'; ctx.textAlign = 'center';
    ctx.fillText('① SSD 저장소', 214, 594);
    ctx.font = '700 16px JetBrains Mono, monospace';
    ctx.fillStyle = '#64efbf';
    ctx.fillText(`${ev.m.name} (${ev.m.gb} GB)`, 214, 618);

    // ② 3D 메모리 뱅크 (중앙 — 6개 기둥이 물리적 GB 비율대로 솟아오름!)
    isoBox(374, 496, 220, 150, 26, '#162844', '#0d1930', '#12213d', '#64efbf55');
    const maxCapH = 190;
    const osRatio = Math.min(1, ev.osGb / ev.hw.ram);
    const modRatio = phase === 'idle' ? 0 : (ev.m.gb / ev.hw.ram) * loadProg;
    const totalRatio = osRatio + modRatio;
    const isOver = totalRatio > 1.0;

    // 6개 3D 메모리 슬롯 기둥
    for (let k = 0; k < 6; k++) {
      const bx = 426 + k * 28;
      const by = 456 - k * 12;
      // 최대 용량 가이드 기둥 (반투명)
      isoBox(bx, by, 18, 86, maxCapH, 'rgba(118,230,255,.08)', 'rgba(118,230,255,.04)', 'rgba(118,230,255,.06)', 'rgba(118,230,255,.22)');

      // OS 점유 기둥
      const hOs = Math.max(10, Math.min(maxCapH, maxCapH * osRatio));
      isoBox(bx, by, 18, 86, hOs, '#64748b', '#334155', '#475569', '#94a3b8');

      // 모델 가중치 기둥
      if (modRatio > 0.01) {
        const wave = phase === 'running' ? Math.sin(clk * 6 + k) * 4 : 0;
        const hMod = Math.min(maxCapH * 1.25 - hOs, maxCapH * modRatio + wave);
        const topC = ev.status === 'oom' && isOver ? '#ff6b8b' : ev.status === 'swap' && isOver ? '#ffd076' : '#64efbf';
        const leftC = ev.status === 'oom' && isOver ? '#9b1c3c' : ev.status === 'swap' && isOver ? '#9b641c' : '#1b7a5e';
        const rightC = ev.status === 'oom' && isOver ? '#c92a54' : ev.status === 'swap' && isOver ? '#c78328' : '#28a782';
        isoBox(bx, by - hOs, 18, 86, Math.max(4, hMod), topC, leftC, rightC, '#ffffff66');
      }
    }
    ctx.font = '800 21px Pretendard, sans-serif';
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText(`② 메모리 / VRAM (${ev.hw.ram} GB)`, 554, 594);
    ctx.font = '750 16px JetBrains Mono, monospace';
    ctx.fillStyle = isOver ? '#ff7b9c' : '#9eead2';
    const usedNow = +(ev.osGb + ev.m.gb * loadProg).toFixed(1);
    ctx.fillText(`적재: ${usedNow} / ${ev.hw.ram} GB (${Math.round((usedNow / ev.hw.ram) * 100)}%)`, 554, 618);

    // ③ GPU 연산 코어 격자 + 3D 쿨링팬 (우측)
    isoBox(754, 466, 175, 130, 32, '#1d274b', '#111730', '#171f3d', '#c7abff');
    // 4×4 텐서 코어 타일 점화
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const tx = 796 + c * 26 + r * 20;
        const ty = 432 - c * 11 + r * 9;
        const lit = phase === 'running' && Math.sin(clk * (ev.status === 'swap' ? 5 : 18) + r * 3 + c * 5) > 0.15;
        const col = lit ? (ev.status === 'swap' ? '#ffd076' : '#64efbf') : '#29355c';
        isoBox(tx, ty, 14, 14, lit ? 14 : 6, col, '#18223d', '#1e2c4e', lit ? '#fff' : '#4a5a88');
      }
    }
    // 실시간 회전 쿨링팬 (우상단 칩 위)
    const fanSpeed = phase === 'running' ? (ev.status === 'swap' ? 14 : 7) : phase === 'loading' ? 4 : 1.2;
    fanAngle += 0.016 * fanSpeed;
    const fx = 910, fy = 266;
    ctx.save();
    ctx.translate(fx, fy);
    // 열기 오라
    if (phase === 'running' && ev.status === 'swap') {
      const hg = ctx.createRadialGradient(0, 0, 12, 0, 0, 74);
      hg.addColorStop(0, 'rgba(255,107,139,.42)');
      hg.addColorStop(1, 'rgba(255,107,139,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fillStyle = '#0c1528'; ctx.fill();
    ctx.strokeStyle = ev.status === 'swap' && phase === 'running' ? '#ff7b9c' : '#76e6ff';
    ctx.lineWidth = 3; ctx.stroke();

    ctx.rotate(fanAngle);
    for (let b = 0; b < 6; b++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(18, -16, 38, -6); ctx.quadraticCurveTo(22, 8, 0, 0);
      ctx.fillStyle = ev.status === 'swap' && phase === 'running' ? '#ff94cb' : '#64efbf';
      ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.restore();

    ctx.font = '800 20px Pretendard, sans-serif';
    ctx.fillStyle = '#efe6ff'; ctx.textAlign = 'center';
    ctx.fillText('③ GPU 연산 + 쿨링팬', 906, 560);

    // 버스 데이터 펄스 애니메이션
    if (phase === 'loading') {
      drawPacketLine([[254, 486], [330, 486], [420, 444]], '#64efbf', clk, 1.35, 5);
    } else if (phase === 'running') {
      drawPacketLine([[620, 434], [700, 434], [790, 420]], ev.status === 'swap' ? '#ffd076' : '#76e6ff', clk, ev.status === 'swap' ? 0.5 : 1.5, 4);
      if (ev.status === 'swap') {
        // 스왑 왕복 경보 패킷 (메모리 ↔ SSD)
        drawPacketLine([[420, 466], [310, 504], [244, 504]], '#ff7b9c', clk, 0.9, 4);
      }
    }
  }

  function frame(now) {
    const clk = now / 1000;
    const ev = evaluate();

    if (phase === 'loading') {
      loadProg = Math.min(1, loadProg + 0.024);
      $('#lxTermOut').textContent = `모델 가중치 로딩 중… ${(ev.m.gb * loadProg).toFixed(1)} / ${ev.m.gb} GB`;
      $('#lxSpeedVal').textContent = '로딩 중';
      $('#lxTempVal').textContent = '52°C';
      if (loadProg >= 1) {
        if (ev.status === 'oom') {
          phase = 'oom';
          $('#lxTermOut').textContent = `Error: Out of Memory!\n${ev.m.name}(${ev.m.gb} GB)를 ${ev.hw.ram} GB 메모리에 적재할 수 없습니다.`;
          $('#lxSpeedVal').textContent = '0 tok/s';
          $('#lxSpeedVal').className = 'r';
          $('#lxTempVal').textContent = '72°C';
          updateStaticUI(ev);
        } else {
          phase = 'running';
          lastCharTs = now;
          updateStaticUI(ev);
        }
      }
    } else if (phase === 'running') {
      const targetText = TASKS[taskKey].reply;
      const msPerChar = 1000 / (ev.tokSec * 1.45);
      if (now - lastCharTs >= msPerChar) {
        const add = Math.max(1, Math.floor((now - lastCharTs) / msPerChar));
        outChars = Math.min(targetText.length, outChars + add);
        lastCharTs = now;
      }
      $('#lxTermOut').textContent = targetText.slice(0, outChars) + (outChars < targetText.length ? '▌' : '');
      $('#lxSpeedVal').textContent = `${ev.tokSec} tok/s`;
      $('#lxSpeedVal').className = ev.status === 'swap' ? 'y' : 'g';
      $('#lxTempVal').textContent = `${Math.round(ev.temp + Math.sin(clk * 3) * 2)}°C`;
      $('#lxTempVal').className = ev.status === 'swap' ? 'r' : 'c';
      if (outChars >= targetText.length) phase = 'done';
    } else if (phase === 'idle') {
      $('#lxSpeedVal').textContent = '대기';
      $('#lxSpeedVal').className = 'c';
      $('#lxTempVal').textContent = '44°C';
      $('#lxTempVal').className = 'c';
    }

    drawScene(clk, ev);
    if (slide.classList.contains('active')) raf = requestAnimationFrame(frame);
  }

  // 조작 바인딩
  hwBtns.forEach((b, i) => {
    b.onclick = () => {
      hwIdx = i; hwBtns.forEach((x, k) => x.classList.toggle('on', k === i));
      startSim();
    };
  });
  modBtns.forEach((b, i) => {
    b.onclick = () => {
      modIdx = i; modBtns.forEach((x, k) => x.classList.toggle('on', k === i));
      startSim();
    };
  });
  taskBtns.forEach(b => {
    b.onclick = () => {
      taskKey = b.dataset.task;
      taskBtns.forEach(x => x.classList.toggle('on', x === b));
      startSim();
    };
  });
  wifiBtn.onclick = () => {
    wifiOff = !wifiOff;
    wifiBtn.classList.toggle('off', wifiOff);
    wifiBtn.textContent = wifiOff ? '✈️ Wi-Fi OFF (완전 오프라인)' : '📡 Wi-Fi ON (인터넷 연결됨)';
    updateStaticUI(evaluate());
  };
  runBtn.onclick = () => startSim();
  slide.addEventListener('keydown', e => {
    if (e.target.closest('button') && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
  });

  window.HOOKS ||= {};
  HOOKS['s-local-xray'] = {
    enter() {
      startSim();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
    leave() { cancelAnimationFrame(raf); }
  };
})();
