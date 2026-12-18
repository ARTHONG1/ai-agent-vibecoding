// 임시 연수 표지 컨트롤러 (1페이지 #s-cover 전용 · 순수 코드 100%)
// 원복 방법 1: URL 뒤에 ?cover=default 추가 (즉시 기존 표지)
// 원복 방법 2: index.html #s-cover의 data-temp-cover="yesong" 속성 제거 (영구 원복)
(() => {
  const slide = document.getElementById('s-cover');
  if (!slide) return;
  const params = new URLSearchParams(location.search);
  const enabled = slide.dataset.tempCover === 'yesong' && params.get('cover') !== 'default';
  if (!enabled) return;

  slide.classList.add('ys-temp-on');

  // 공식 인천예송초등학교 교표 (YS 영문 이니셜 · 개나리 노랑 + 느티나무 초록 · 100% 순수 수학 SVG 베지어)
  const YESONG_EMBLEM_SVG = `
    <svg viewBox="0 0 180 160" xmlns="http://www.w3.org/2000/svg" aria-label="인천예송초등학교 공식 교표">
      <defs>
        <linearGradient id="ysGold" x1="0%" y1="30%" x2="100%" y2="70%">
          <stop offset="0%" stop-color="#f6ea54"/>
          <stop offset="55%" stop-color="#f2c41e"/>
          <stop offset="100%" stop-color="#e89f12"/>
        </linearGradient>
        <linearGradient id="ysOrange" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stop-color="#f5931e"/>
          <stop offset="100%" stop-color="#e86f10"/>
        </linearGradient>
        <linearGradient id="ysLime" x1="20%" y1="10%" x2="90%" y2="85%">
          <stop offset="0%" stop-color="#9fd03b"/>
          <stop offset="100%" stop-color="#7eb92c"/>
        </linearGradient>
        <linearGradient id="ysForest" x1="15%" y1="20%" x2="85%" y2="90%">
          <stop offset="0%" stop-color="#6d9f30"/>
          <stop offset="100%" stop-color="#538525"/>
        </linearGradient>
      </defs>
      <path fill="url(#ysGold)" d="M 20.5 69.2 C 44 70.6, 67 72.5, 86.2 74.8 C 78.2 98.5, 76.6 122.0, 79.2 144.6 C 65.5 113.5, 45.0 87.8, 20.5 69.2 Z"/>
      <path fill="url(#ysLime)" d="M 104.8 37.8 C 127.0 45.6, 147.8 50.8, 167.2 52.5 C 145.5 72.0, 134.8 100.2, 133.0 133.4 L 79.2 145.0 C 76.4 114.5, 82.8 75.5, 104.8 37.8 Z"/>
      <path fill="url(#ysForest)" d="M 85.8 74.8 C 103.5 76.6, 121.0 99.5, 133.0 133.4 L 79.2 145.0 C 76.4 117.8, 79.0 94.5, 85.8 74.8 Z"/>
      <circle cx="60.2" cy="40.0" r="7.5" fill="url(#ysOrange)"/>
      <path fill="url(#ysOrange)" d="M 63.4 14.4 C 79.2 26.8, 85.2 48.2, 85.2 71.8 C 70.6 62.0, 52.2 57.6, 32.4 55.0 C 52.0 50.6, 71.8 54.4, 73.2 37.8 C 74.0 29.0, 69.8 21.4, 63.4 14.4 Z"/>
      <circle cx="112.5" cy="79.2" r="7.5" fill="#ffffff"/>
      <path fill="#ffffff" d="M 105.0 85.2 C 94.2 91.6, 84.8 100.8, 83.6 108.4 C 82.4 115.6, 90.0 118.2, 99.8 120.2 C 107.6 121.8, 110.2 125.2, 107.8 129.6 C 104.8 134.6, 99.0 137.4, 92.2 139.8 C 107.4 134.8, 118.8 125.6, 119.6 116.2 C 120.4 108.6, 113.0 105.0, 103.8 103.4 C 97.6 102.2, 94.8 99.2, 96.8 94.6 C 98.4 90.8, 101.6 87.8, 105.0 85.2 Z"/>
    </svg>`;

  // GPU 입자 샘플링용 순수 Canvas 공식 교표 렌더링 (R채널로 색 코드 2/4/5/6 인코딩)
  function drawYesongEmblemMask(ctx, cx, cy, size) {
    ctx.save();
    ctx.translate(cx - size * 0.5, cy - size * (160 / 180) * 0.5);
    const sc = size / 180;
    ctx.scale(sc, sc);

    // 색 코드 인코딩: R=40→1(grad), 80→2(white), 120→3(aiep), 160→4(gold), 200→5(orange), 240→6(green)
    // 1. 개나리 노랑 책 날개 (code 4 -> rgb(160, 220, 40))
    ctx.fillStyle = 'rgb(160, 220, 40)';
    ctx.beginPath();
    ctx.moveTo(20.5, 69.2);
    ctx.bezierCurveTo(44, 70.6, 67, 72.5, 86.2, 74.8);
    ctx.bezierCurveTo(78.2, 98.5, 76.6, 122.0, 79.2, 144.6);
    ctx.bezierCurveTo(65.5, 113.5, 45.0, 87.8, 20.5, 69.2);
    ctx.closePath();
    ctx.fill();

    // 2. 느티나무 초록 책 날개 (code 6 -> rgb(240, 200, 50))
    ctx.fillStyle = 'rgb(240, 200, 50)';
    ctx.beginPath();
    ctx.moveTo(104.8, 37.8);
    ctx.bezierCurveTo(127.0, 45.6, 147.8, 50.8, 167.2, 52.5);
    ctx.bezierCurveTo(145.5, 72.0, 134.8, 100.2, 133.0, 133.4);
    ctx.lineTo(79.2, 145.0);
    ctx.bezierCurveTo(76.4, 114.5, 82.8, 75.5, 104.8, 37.8);
    ctx.closePath();
    ctx.fill();

    // 3. 오렌지 도약 Y 어린이 (code 5 -> rgb(200, 130, 30))
    ctx.fillStyle = 'rgb(200, 130, 30)';
    ctx.beginPath();
    ctx.arc(60.2, 40.0, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(63.4, 14.4);
    ctx.bezierCurveTo(79.2, 26.8, 85.2, 48.2, 85.2, 71.8);
    ctx.bezierCurveTo(70.6, 62.0, 52.2, 57.6, 32.4, 55.0);
    ctx.bezierCurveTo(52.0, 50.6, 71.8, 54.4, 73.2, 37.8);
    ctx.bezierCurveTo(74.0, 29.0, 69.8, 21.4, 63.4, 14.4);
    ctx.closePath();
    ctx.fill();

    // 4. 순백 도약 S 어린이 (code 2 -> rgb(80, 240, 255))
    ctx.fillStyle = 'rgb(80, 240, 255)';
    ctx.beginPath();
    ctx.arc(112.5, 79.2, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(105.0, 85.2);
    ctx.bezierCurveTo(94.2, 91.6, 84.8, 100.8, 83.6, 108.4);
    ctx.bezierCurveTo(82.4, 115.6, 90.0, 118.2, 99.8, 120.2);
    ctx.bezierCurveTo(107.6, 121.8, 110.2, 125.2, 107.8, 129.6);
    ctx.bezierCurveTo(104.8, 134.6, 99.0, 137.4, 92.2, 139.8);
    ctx.bezierCurveTo(107.4, 134.8, 118.8, 125.6, 119.6, 116.2);
    ctx.bezierCurveTo(120.4, 108.6, 113.0, 105.0, 103.8, 103.4);
    ctx.bezierCurveTo(97.6, 102.2, 94.8, 99.2, 96.8, 94.6);
    ctx.bezierCurveTo(98.4, 90.8, 101.6, 87.8, 105.0, 85.2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // deck.js의 .f(프래그먼트)를 정확히 3단계로 맞추기 위해 2개의 추가 단계 앵커를 동적 삽입
  // 기존 .cv-sub.f = 1번째 SPACE, 추가 2개 = 2번째 · 3번째 SPACE (원본 HTML은 1줄도 깨지지 않음!)
  const existingSub = slide.querySelector('.cv-sub.f');
  const step2Anchor = document.createElement('span');
  step2Anchor.className = 'f cv-ys-anchor';
  step2Anchor.dataset.ysStep = '2';
  step2Anchor.setAttribute('aria-hidden', 'true');

  const step3Anchor = document.createElement('span');
  step3Anchor.className = 'f cv-ys-anchor';
  step3Anchor.dataset.ysStep = '3';
  step3Anchor.setAttribute('aria-hidden', 'true');

  if (existingSub) {
    existingSub.insertAdjacentElement('afterend', step2Anchor);
    step2Anchor.insertAdjacentElement('afterend', step3Anchor);
  }

  // 순수 코드 시각효과 DOM 오버레이 주입
  const overlay = document.createElement('div');
  overlay.className = 'cv-ys-layer';
  overlay.innerHTML = `
    <div class="cv-ys-dots" aria-hidden="true">
      <span class="cv-ys-dot" data-d="1"></span>
      <span class="cv-ys-dot" data-d="2"></span>
      <span class="cv-ys-dot" data-d="3"></span>
      <span class="cv-ys-stage-label" id="cvYsLabel">STANDBY</span>
    </div>

    <div class="cv-ys-burst-ring" id="cvYsRing"></div>

    <div class="cv-ys-math-fx" aria-hidden="true">
      <div class="cv-ys-orbit o1"></div>
      <div class="cv-ys-orbit o2"></div>
      <span class="cv-ys-glyph g1">∑</span>
      <span class="cv-ys-glyph g2">π</span>
      <span class="cv-ys-glyph g3">∞</span>
      <span class="cv-ys-glyph g4">Δ</span>
      <span class="cv-ys-glyph g5">√x</span>
      <span class="cv-ys-glyph g6">∫</span>
    </div>

    <div class="cv-ys-cap cap-1">
      <p class="lead">AI × 초등 수학 · 생각의 힘을 키우는 미래 수리력 수업</p>
      <p class="sub-meta">INCHEON YESONG ELEMENTARY · 2026 AI TRAINING</p>
    </div>

    <div class="cv-ys-finale">
      <div class="cv-ys-beam-wrap">
        <div class="cv-ys-beam"></div>
        <span class="cv-ys-beam-pill">AI 맞춤형 교수학습 플랫폼 × 공식 학교 연수</span>
        <div class="cv-ys-beam right"></div>
      </div>

      <div class="cv-ys-crest-stage">
        <div class="cv-ys-crest-halo"></div>
        <div class="cv-ys-crest-glow"></div>
        <div class="cv-ys-crest-disc">${YESONG_EMBLEM_SVG}</div>
      </div>

      <div class="cv-ys-finale-foot">
        <div class="en">AIEP · INCHEON YESONG ELEMENTARY SCHOOL</div>
        <div class="kr">인천광역시교육청 AI 맞춤형 교수학습 플랫폼 · 인천예송초등학교</div>
      </div>
    </div>
  `;
  slide.appendChild(overlay);

  const kicker = slide.querySelector('.cv-kicker');
  const hint = document.getElementById('cvHint');
  const ring = document.getElementById('cvYsRing');
  const label = document.getElementById('cvYsLabel');
  const dots = [...overlay.querySelectorAll('.cv-ys-dot')];

  if (hint) {
    hint.innerHTML = '<span class="key">SPACE</span> 연수 표지 시작 (3단계)';
  }

  function fireRing(isGold) {
    if (!ring) return;
    ring.classList.remove('fire', 'gold');
    void ring.offsetWidth;
    if (isGold) ring.classList.add('gold');
    ring.classList.add('fire');
  }

  function getStep() {
    const onCount = slide.querySelectorAll('.f.on').length;
    return Math.min(3, onCount);
  }

  let lastUiStep = -1;
  function syncUI(step) {
    if (step === lastUiStep) return;
    const prev = lastUiStep;
    lastUiStep = step;

    slide.classList.remove('ys-stage-0', 'ys-stage-1', 'ys-stage-2', 'ys-stage-3');
    slide.classList.add(`ys-stage-${step}`);

    if (hint) hint.classList.toggle('hide', step !== 0);

    const kickers = [
      '2026 · INCHEON YESONG TRAINING',
      '2026 · AI × NUMERACY',
      '2026 · Keynote',
      '2026 · AIEP × INCHEON YESONG'
    ];
    if (kicker) kicker.textContent = kickers[step] || kickers[0];

    const labels = ['STANDBY', '01 · NUMERACY', '02 · VIBE CODING', '03 · AIEP × YESONG'];
    if (label) label.textContent = labels[step] || 'STANDBY';

    dots.forEach((d, idx) => {
      const n = idx + 1;
      d.classList.toggle('active', n === step);
      d.classList.toggle('done', n < step);
    });

    if (prev !== -1 && step > 0) {
      fireRing(step === 3);
    }
  }

  // 3단계 GPU/2D 입자 목표 정의 (순수 코드 Canvas 렌더러)
  // 각 픽셀의 R 값으로 GPU 색 채널 인코딩:
  //   40 -> 1(보라·시안·핑크 그라데이션)
  //   80 -> 2(순백)
  //  120 -> 3(AIEP 일렉트릭 시안-블루)
  //  160 -> 4(예송 개나리 골드)
  //  200 -> 5(예송 도약 오렌지)
  //  240 -> 6(예송 느티나무 초록)
  const STAGES = {
    1: (ctx, W, H) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgb(80, 240, 255)'; // 순백 (code 2)
      ctx.font = '800 164px Pretendard, "Apple SD Gothic Neo", sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
      ctx.fillText('AI를 활용한', W / 2, 378);

      ctx.fillStyle = 'rgb(40, 180, 255)'; // 그라데이션 (code 1)
      ctx.font = '800 210px Pretendard, "Apple SD Gothic Neo", sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
      ctx.fillText('수리력 지도 방안', W / 2, 622);
    },
    2: (ctx, W, H) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgb(80, 240, 255)'; // 순백 (code 2)
      ctx.font = '900 225px Pretendard, "Apple SD Gothic Neo", sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '-2px';
      ctx.fillText('AI Agent와', W / 2, 380);

      ctx.fillStyle = 'rgb(40, 180, 255)'; // 그라데이션 (code 1)
      ctx.font = '900 315px Pretendard, "Apple SD Gothic Neo", sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '-4px';
      ctx.fillText('바이브코딩', W / 2, 650);
    },
    3: (ctx, W, H) => {
      // 상단: 초대형 AIEP (code 3: 일렉트릭 시안-블루)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgb(120, 220, 255)';
      ctx.font = '900 295px Pretendard, "Apple SD Gothic Neo", sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '18px';
      ctx.fillText('AIEP', W / 2, 305);

      // 하단 좌측: 인천예송초등학교 공식 교표 (중심 416, 692 — SVG 홀로그램 크레스트와 완벽 일치!)
      drawYesongEmblemMask(ctx, 416, 692, 220);

      // 하단 우측: 인천예송초등학교 (code 2: 순백 · 넓은 자간으로 초선명 가독성)
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgb(80, 240, 255)';
      ctx.font = '800 128px Pretendard, "Apple SD Gothic Neo", sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '8px';
      ctx.fillText('인천예송초등학교', 580, 695);
    }
  };

  window.__coverTemp = {
    enabled: true,
    getStep,
    syncUI,
    stages: STAGES
  };

  syncUI(0);
})();
