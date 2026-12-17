// 05 하네스 해부도 — Three.js 3D 구조 + 클릭 용어 설명 + 임무 시뮬레이션 (개념 모델)
import * as THREE from './vendor/three/three.module.js';
const $ = id => document.getElementById(id);
const slide = $('s-hn'), view = $('hnView'), cv = $('hnCv'), labels = $('hnLabels'), pkt = $('hnPkt');

// ---------- 용어 ----------
const T = {
  harness: ['Agent Harness', '하네스', 'LLM을 감싸서 손(도구)과 눈(관찰)을 달아 주는 프로그램 전체. AI가 쓴 글을 실제 행동으로 바꾸고, 결과를 다시 읽혀 주며, 이 과정을 목표를 이룰 때까지 반복시킵니다.', '말 위의 마구(harness). 힘은 말(LLM)에게서, 방향과 연결은 마구에서.', 'Claude Code · Codex · Antigravity\n= 모두 "하네스"입니다'],
  llm: ['LLM · Reasoning', '두뇌 (거대 언어 모델)', '할 수 있는 일은 단 하나, "다음 글자 예측"입니다. 화면을 클릭하지도, 파일을 만들지도 못합니다. 대신 무엇을 해야 할지 글로 정확히 씁니다. 요즘 모델은 답하기 전에 길게 생각(추론)합니다.', '보지도 움직이지도 못하지만 지시는 완벽한 천재', '→ 생각: "먼저 학사일정에서 날짜를 확인하자"'],
  loop: ['Agent Loop · ReAct', '에이전트 루프', '생각(Reason) → 행동(Act) → 관찰(Observe)을 목표를 이룰 때까지 반복하는 구조. 한 번에 정답을 내는 대신, 해 보고 확인하고 고칩니다.', '백스페이스를 쓸 수 있는 글쓰기', 'while (목표 미완료) { 생각 → 도구 → 관찰 }', 'ReAct 논문 · Yao 외, 2022.10'],
  ctx: ['Context Window', '컨텍스트 창 (작업 기억)', 'LLM이 한 번에 볼 수 있는 글의 전부. 목표, 규칙, 지금까지의 도구 결과가 모두 여기에 쌓입니다. 가득 차면 하네스가 요약(압축)해서 공간을 만듭니다.', '책상 위 공책 — 책상이 넓을수록 큰 일을 함', '[목표][규칙][호출1][결과1][호출2]…'],
  sys: ['System Prompt', '시스템 프롬프트', '하네스가 매번 맨 앞에 넣어 주는 업무 지침. 역할, 말투, 쓸 수 있는 도구 목록과 사용법, 금지 사항이 들어 있습니다.', '출근 첫날 받는 업무 매뉴얼', '"너는 교사를 돕는 비서다.\n학부모 발송 전엔 반드시 승인을 받아라."'],
  call: ['Tool / Function Calling', '도구 호출', 'LLM이 "이 도구를 이 값으로 써 줘"라는 약속된 형식(JSON)의 글을 쓰면, 하네스가 그 글을 읽고 실제 프로그램을 실행합니다. AI의 "손"은 결국 이 주문서 한 장입니다.', '식당 주문서 — 손님(AI)은 쓰고, 주방(하네스)이 만든다', '{"tool":"calendar.search",\n "query":"4학년 체험학습"}', 'OpenAI 함수 호출 · 2023.6.13'],
  tools: ['Tools', '도구', '검색, 캘린더, 파일 읽기·쓰기, 코드 실행, 마우스 클릭·키보드 입력(컴퓨터 사용)까지 — 하네스가 실제로 실행해 주는 기능들.', '조수의 공구함', 'search · calendar · file · run · click(x,y)', 'Claude 컴퓨터 사용 · 2024.10.22'],
  mcp: ['MCP · Model Context Protocol', 'MCP (연결 규격)', '도구를 AI에 연결하는 공개 표준. 한 번 MCP로 만들어 두면 어떤 하네스에서도 꽂아 쓸 수 있습니다.', 'AI용 USB-C 포트', 'Google Drive · Notion · 나이스 연동 …', 'Anthropic 공개 · 2024.11.25'],
  obs: ['Observation', '관찰 (눈)', '도구를 실행한 결과 — 검색 결과, 오류 메시지, 화면 스크린샷 — 를 다시 글이나 이미지로 LLM에게 보여 줍니다. 컴퓨터 사용에서는 화면을 찍어 보여 주고, Claude는 픽셀을 세어 클릭할 좌표를 정합니다.', '조수가 찍어 보내 주는 현장 사진', '결과: "11/18(수) 4학년 현장체험학습"'],
  mem: ['Memory', '장기 메모리', '컨텍스트 창은 작업이 끝나면 사라집니다. 다음에도 기억해야 할 것(학교 양식, 선호 말투)을 파일에 적어 두고 다음 작업 때 다시 읽습니다.', '다음 날에도 남아 있는 인수인계 노트', 'AGENTS.md / CLAUDE.md\n"우리 학교 양식 = hwpx"'],
  guard: ['Guardrails · Human-in-the-loop', '가드레일 · 사람 승인', '되돌릴 수 없는 행동(발송, 결제, 삭제)은 하네스가 막고 사람의 승인을 기다립니다. 권한 범위와 위험한 요청 차단도 여기서 합니다.', '결재 도장 — 최종 책임은 사람', '⛔ send_message → 승인 대기'],
  goal: ['Goal / Prompt', '목표 (사람의 부탁)', '사람이 주는 것은 "무엇을, 왜"입니다. "어떻게"는 에이전트가 단계로 나누어 스스로 찾습니다.', '셰프에게 "오늘 손님 10명"이라고만 말하기', '"다음 주 체험학습 안내장 만들어서\n학부모님께 보내 줘"']
};
const ERA = [['2022.10', 'ReAct 루프', 'loop'], ['2023.06', '함수 호출', 'call'], ['2023~', '이미지 보는 눈', 'obs'], ['2024.10', '컴퓨터 사용', 'tools'], ['2024.11', 'MCP', 'mcp']];
$('hnEra').innerHTML = ERA.map(([y, t]) => `<span><b>${y}</b>${t}</span>`).join('');

// ---------- 장면: 가로 흐름형 (사람 → 하네스 → 실제 세상) · 실물형 3D ----------
const W = 1920, H = 1080;
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25)); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, .1, 200);
const CAM0 = new THREE.Vector3(0, 24, 30), LOOK0 = new THREE.Vector3(0, 3.4, 2.2);
cam.position.copy(CAM0); cam.lookAt(LOOK0);
{ const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(40, 20, 40), new THREE.MeshBasicMaterial({ color: 0x0b0d18, side: THREE.BackSide })));
  [[0, 9.5, 0, 16, 16, 3.2, 0xffffff], [-19.5, 3, 0, 14, 6, 1.6, 0xb9a6ff], [19.5, 3, 0, 14, 6, 1.4, 0x8ee8ff], [0, 3, -19.5, 20, 5, 1, 0xffffff]].forEach(([x, y, z, w, h, k, c]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); });
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .04).texture; pm.dispose(); }
scene.add(new THREE.HemisphereLight(0xbfc6ff, 0x1a1626, .35));
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-10, 22, 12); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; scene.add(sun);
const root = new THREE.Group(); root.scale.setScalar(.84); scene.add(root);

const M = {
  metal: (c = 0xc9ced8, r = .28) => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: r }),
  plastic: (c, r = .45) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: r, clearcoat: .6, clearcoatRoughness: .25 }),
  paper: (map) => new THREE.MeshStandardMaterial(map ? { color: 0xffffff, roughness: .9, map } : { color: 0xf4f1ea, roughness: .9 }),
  glass: () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .04, transmission: 1, thickness: .6, ior: 1.45, envMapIntensity: 1.4, clearcoat: 1 }),
  pane: (c = 0x9fb4ff) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: .08, transparent: true, opacity: .13, envMapIntensity: 1.6, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }),
  glow: c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5, roughness: .4 })
};
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g }; return t; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const cyl = (rt, rb, h, m, seg = 40, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); return o; };
const shadowed = g => (g.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } }), g);
const FONT = '"Pretendard","Apple SD Gothic Neo",sans-serif';

const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: 0x020206, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.42; floor.receiveShadow = true; scene.add(floor);
// 하네스 기계: 금속 받침 + 격자 상판 + 유리 벽 + 발광 띠
const board = new THREE.Group(), BX0 = -8, BX1 = 8.4, BZ0 = -5.4, BZ1 = 6.2, BW = BX1 - BX0, BD = BZ1 - BZ0, BCX = (BX0 + BX1) / 2, BCZ = (BZ0 + BZ1) / 2;
{ const top = tex(1024, 720, (g, w, h) => { g.fillStyle = '#151a2e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(139,150,255,.10)'; g.lineWidth = 2;
    for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  const side = M.metal(0x2a2f45, .45), b = box(BW, .4, BD, [side, side, new THREE.MeshStandardMaterial({ map: top, roughness: .55, metalness: .3 }), side, side, side], BCX, -.2, BCZ);
  b.receiveShadow = true; board.add(b);
  const pane = M.pane(), hgt = 1.5;
  [[BW, hgt, .05, BCX, hgt / 2, BZ0], [BW, hgt, .05, BCX, hgt / 2, BZ1], [.05, hgt, BD, BX0, hgt / 2, BCZ], [.05, hgt, BD, BX1, hgt / 2, BCZ]].forEach(a => board.add(box(a[0], a[1], a[2], pane, a[3], a[4], a[5])));
  const strip = M.glow(0x8b5cf6); strip.emissiveIntensity = .9;
  [[BW, .06, .08, BCX, hgt, BZ0], [BW, .06, .08, BCX, hgt, BZ1], [.08, .06, BD, BX0, hgt, BCZ], [.08, .06, BD, BX1, hgt, BCZ], [BW, .06, .08, BCX, .02, BZ1 + .05]].forEach(a => board.add(box(a[0], a[1], a[2], strip, a[3], a[4], a[5])));
  board.userData.strip = strip; }
root.add(board);
// 사람·세상 받침 (원형 무대)
const stage = (x, z, r, c) => { const g = new THREE.Group(); g.add(cyl(r, r + .15, .3, M.metal(0x23273a, .5), 72, 0, -.27, 0)); const ring = new THREE.Mesh(new THREE.TorusGeometry(r + .02, .04, 8, 96), M.glow(c)); ring.rotation.x = Math.PI / 2; ring.position.y = -.1; ring.material.emissiveIntensity = .7; g.add(ring); g.position.set(x, 0, z); g.traverse(o => o.isMesh && (o.receiveShadow = true)); root.add(g); return g; };
stage(-13.6, .6, 3.6, 0xfbbf24); stage(14.6, .6, 4.4, 0x34d399);

// ---------- 부품 ----------
const N = {}, pickables = [];
function mkLabel(k, html) { const lb = document.createElement('div'); lb.className = 'hn-lb'; lb.innerHTML = html; lb.onclick = () => select(k); labels.appendChild(lb); return lb; }
function node(k, pos, g, lbY = 2.6, big, sk = k, html) {
  g.position.set(pos[0], 0, pos[1]); root.add(shadowed(g));
  g.traverse(o => { if (o.isMesh) { o.userData.k = sk; pickables.push(o); } });
  const lb = mkLabel(sk, html || `<b>${T[k][1].split(' (')[0].split(' · ')[0]}</b><span>${T[k][0].split(' · ')[0]}</span>`); if (big) lb.classList.add('big');
  N[k] = { g, p: new THREE.Vector3(pos[0], .9, pos[1]), lb, lbY, pulse: 0, sk };
}
const label = (txt, bg, fg = '#fff', w = 512, h = 160, fs = 64) => tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `800 ${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
const faceMat = (t, side) => { const s = side || M.plastic(0x30354d); return [s, s, s, s, new THREE.MeshStandardMaterial({ map: t, roughness: .5 }), s]; };
const topMat = (t, side) => { const s = side || M.plastic(0x30354d); return [s, s, new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), s, s, s]; };

// 사람(선생님): 부탁을 하고, 마지막에 승인하는 사람
{ const g = new THREE.Group(), skin = M.plastic(0xf2c9a5, .55), coat = M.plastic(0x3b82f6, .5), dark = M.plastic(0x1f2433, .6);
  g.add(cyl(.42, .5, 1.6, dark, 32, -.25, .8, 0), cyl(.42, .5, 1.6, dark, 32, .25, .8, 0));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.85, 1.5, 8, 24), coat); body.position.y = 2.9; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.62, 40, 24), skin); head.position.y = 4.65; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.66, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2.1), M.plastic(0x2a1d16, .6)); hair.position.y = 4.72; hair.rotation.x = -.25; g.add(hair);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(.22, 1.3, 6, 16), coat); armL.position.set(-1, 2.9, .1); armL.rotation.z = .15; g.add(armL);
  const armR = new THREE.Group(); const ar = new THREE.Mesh(new THREE.CapsuleGeometry(.22, 1.3, 6, 16), coat); ar.position.y = -.75; armR.add(ar); armR.position.set(1, 3.6, .1); g.add(armR);
  const t = tex(360, 460, (c) => { c.fillStyle = '#fffdf5'; c.fillRect(0, 0, 360, 460); c.fillStyle = '#111'; c.font = `800 46px ${FONT}`; c.fillText('부탁', 30, 76); c.font = `600 30px ${FONT}`; ['체험학습', '안내장 만들어', '학부모께 발송'].forEach((s, i) => c.fillText(s, 30, 150 + i * 54)); c.fillStyle = '#fbbf24'; c.fillRect(30, 340, 300, 10); });
  const pad = box(1.2, .06, 1.55, topMat(t, M.plastic(0x6b4a2b, .6)), 0, -1.55, .45); pad.rotation.x = 1.1; armR.add(pad); armR.rotation.x = -.7;
  g.userData = { armR, head }; g.rotation.y = .5; node('goal', [-13.6, .6], g, 5.6, false, 'goal', `<b>사람</b><span>선생님 · 목표를 줌</span>`); }

// 두뇌(LLM): 금속 받침 위 유리 구슬, 안에 칩과 코어
{ const g = new THREE.Group();
  g.add(cyl(1.3, 1.6, .5, M.metal(0x9aa3b8, .22), 64, 0, .25, 0), cyl(1.05, 1.05, .12, M.glow(0x8b5cf6), 64, 0, .56, 0));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1.75, 64, 32), M.glass()); ball.position.y = 2.25; g.add(ball);
  const chipT = tex(256, 256, (c) => { c.fillStyle = '#111522'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#8b5cf6'; c.lineWidth = 6; c.strokeRect(18, 18, 220, 220); c.fillStyle = '#c4b5fd'; c.font = `900 66px ${FONT}`; c.textAlign = 'center'; c.fillText('LLM', 128, 150); });
  const chip = box(1.3, .18, 1.3, topMat(chipT, M.metal(0x23263a, .3)), 0, 2.0, 0); g.add(chip);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { g.add(box(.08, .05, .3, M.metal(0xe8c46a, .2), -.5 + i * .2, 2.0, s * .78)); g.add(box(.3, .05, .08, M.metal(0xe8c46a, .2), s * .78, 2.0, -.5 + i * .2)); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(.38, 32, 16), M.glow(0xa78bfa)); core.position.y = 2.55; g.add(core);
  const lamp = new THREE.PointLight(0x8b5cf6, 6, 7); lamp.position.y = 2.6; g.add(lamp);
  g.userData = { core, lamp, chip }; node('llm', [.4, -2.4], g, 4.6, true); }
// 컨텍스트 창: 서류 트레이
const sheets = [];
{ const g = new THREE.Group(), m = M.metal(0xb7bfcc, .35);
  g.add(box(3, .1, 2.2, m, 0, .05, 0), box(3, .7, .08, m, 0, .4, -1.1), box(3, .7, .08, m, 0, .4, 1.1), box(.08, .7, 2.2, m, -1.5, .4, 0), box(.08, .5, 2.2, m, 1.5, .3, 0));
  const lines = (col) => tex(256, 180, (c) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, 256, 180); c.fillStyle = col; c.fillRect(0, 0, 256, 26); c.fillStyle = '#b9b4a8'; for (let i = 0; i < 5; i++) c.fillRect(24, 50 + i * 24, 120 + (i * 37) % 90, 8); });
  const papers = { in: lines('#fbbf24'), out: lines('#8b5cf6'), obs: lines('#34d399'), bad: lines('#f87171') };
  for (let i = 0; i < 10; i++) { const s = box(2.7, .045, 1.95, topMat(papers.in, M.paper()), (i % 2 ? .04 : -.04), .14 + i * .06, (i % 3 - 1) * .03); s.rotation.y = (i % 2 ? .02 : -.02); s.visible = false; s.userData.papers = papers; g.add(s); sheets.push(s); }
  node('ctx', [-3.6, .8], g, 2.2); }
// 시스템 프롬프트: 매뉴얼 책
{ const g = new THREE.Group(), cover = label('SYSTEM', '#7a5a12', '#fde68a', 512, 360, 96);
  g.add(box(2, .45, 2.7, topMat(cover, new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: .9 })), 0, .25, 0), box(2.06, .06, 2.76, M.plastic(0x7a5a12, .5), 0, .03, 0), box(.1, .5, 2.76, M.plastic(0x7a5a12, .5), -1.02, .25, 0));
  g.rotation.y = .25; node('sys', [-6.4, -3.2], g, 1.8); }
// 장기 메모리: 파일 서랍장
{ const g = new THREE.Group(), body = M.plastic(0x3b6fd8, .35), lab = label('AGENTS.md', '#e8eefc', '#1e3a8a', 512, 128, 60);
  g.add(box(1.8, 2.1, 1.6, body, 0, 1.05, 0));
  for (let i = 0; i < 3; i++) g.add(box(1.6, .58, .06, faceMat(i === 1 ? lab : label('', '#2f5fc4'), body), 0, .4 + i * .66, .82), box(.5, .07, .1, M.metal(0xdfe4ee, .15), 0, .25 + i * .66, .88));
  node('mem', [-6.4, 4.2], g, 2.8); }
// 도구 호출: 주문서 프린터
const printOut = { m: null };
{ const g = new THREE.Group(); g.add(box(2.4, 1, 1.6, M.plastic(0xe9ecf3, .35), 0, .5, 0), box(2.4, .12, 1.6, M.plastic(0x22d3ee, .3), 0, 1.06, 0), box(1.7, .06, .2, M.plastic(0x111), 0, 1.13, .3));
  const ledM = M.glow(0x22d3ee); g.add(cyl(.08, .08, .05, ledM, 16, .9, 1.14, -.5));
  const card = box(1.5, .03, 1.7, M.paper(), 0, 1.15, .3); card.visible = false; g.add(card);
  printOut.m = card; g.userData.led = ledM; node('call', [4.4, -2.6], g, 2.2); }
// 도구 실행기: 공구함 (하네스 안, 출구 쪽)
{ const g = new THREE.Group(), red = M.plastic(0xd83b3b, .35);
  g.add(box(2.6, 1.2, 1.5, red, 0, .6, 0), box(2.7, .25, 1.6, M.plastic(0xb52e2e, .35), 0, 1.3, 0), box(.5, .1, .5, M.metal(0xcfd5df, .2), 0, 1.25, .8));
  const h = new THREE.Mesh(new THREE.TorusGeometry(.55, .07, 12, 32, Math.PI), M.metal(0x2b2f3d, .4)); h.position.y = 1.42; g.add(h);
  const wr = new THREE.Group(); wr.add(box(.16, .06, 1.6, M.metal(0xd8dde6, .18)), new THREE.Mesh(new THREE.TorusGeometry(.22, .07, 10, 24), M.metal(0xd8dde6, .18))); wr.children[1].position.z = -.85; wr.children[1].rotation.x = Math.PI / 2; wr.position.set(-1.7, .05, .6); wr.rotation.y = .6; g.add(wr);
  g.userData.lid = g.children[1]; node('tools', [6.4, 1.6], g, 2.6); }
// 가드레일: 차단기 (하네스 출구)
{ const g = new THREE.Group(), post = M.plastic(0xe6e8ee, .4);
  g.add(box(.5, 1.5, .5, post, 0, .75, -1.5), cyl(.2, .2, .2, M.metal(0x9aa3b8), 20, 0, 1.6, -1.5));
  const lamp = M.glow(0x34d399); const lm = new THREE.Mesh(new THREE.SphereGeometry(.18, 20, 10), lamp); lm.position.set(0, 1.85, -1.5); g.add(lm);
  const st = tex(512, 32, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e53935'; c.fillRect(i * 32, 0, 32, 32); } });
  const arm = new THREE.Group(); arm.add(box(.16, .16, 3, new THREE.MeshStandardMaterial({ map: st, roughness: .5 }), 0, 0, 1.5)); arm.position.set(.3, 1.35, -1.5); g.add(arm, box(.3, .9, .3, post, .3, .45, 1.7));
  g.userData = { arm, lamp, hold: false, open: 0 }; node('guard', [8.4, -2.2], g, 2.4); }
// MCP: 하네스 벽의 표준 포트 패널 (세상으로 나가는 꽂개)
{ const g = new THREE.Group(); g.add(box(.5, 1.4, 3.4, M.plastic(0xeef0f5, .4), 0, .7, 0));
  const sockets = []; for (let i = 0; i < 3; i++) { const sk = M.glow(0xa78bfa); sk.emissiveIntensity = .4; sockets.push(sk); g.add(box(.1, .5, .5, M.plastic(0x1b1e2b, .6), .26, .8, -1.05 + i * 1.05), box(.06, .12, .12, sk, .3, 1.2, -1.05 + i * 1.05)); }
  g.add(box(.06, .34, 1.2, faceMat(label('MCP', '#a78bfa', '#fff', 256, 96, 60), M.plastic(0xa78bfa)), -.27, .9, 0)); g.children[g.children.length - 1].rotation.y = -Math.PI / 2;
  g.userData.sockets = sockets; node('mcp', [8.4, 4.2], g, 2.1); }
// 관찰: 카메라 (세상을 찍어 다시 넣음)
{ const g = new THREE.Group(); g.add(box(1.9, 1.2, 1, M.plastic(0x23252e, .4), 0, .9, 0), box(.6, .25, .5, M.plastic(0x23252e, .4), -.5, 1.6, 0), cyl(.12, .12, .1, M.metal(0xd8dde6, .2), 20, .6, 1.55, 0));
  const lens = cyl(.48, .5, .7, M.metal(0x15161c, .25), 48, 0, .9, .78); lens.rotation.x = Math.PI / 2; const gl = cyl(.38, .38, .05, new THREE.MeshPhysicalMaterial({ color: 0x1f6b5a, metalness: .2, roughness: .05, clearcoat: 1, envMapIntensity: 2 }), 48, 0, .9, 1.14); gl.rotation.x = Math.PI / 2;
  const fl = M.glow(0xffffff); fl.emissiveIntensity = 0; g.add(lens, gl, box(.4, .2, .05, fl, .5, 1.3, .52), cyl(.14, .14, .9, M.metal(0x2b2f3d), 12, 0, .15, 0));
  g.rotation.y = 1.9; g.userData.flash = fl; node('obs', [2.4, 4], g, 2.6); }

// ---------- 실제 세상 (하네스 밖): 달력 · 한글 파일 · 학부모 휴대폰 ----------
const W3 = {};
function world(k, pos, g, lbY, html) { g.position.set(pos[0], 0, pos[1]); root.add(shadowed(g)); g.traverse(o => { if (o.isMesh) { o.userData.k = 'tools'; pickables.push(o); } });
  const lb = mkLabel('tools', html); W3[k] = { g, p: new THREE.Vector3(pos[0], .9, pos[1]), lb, lbY, pulse: 0 }; }
{ const g = new THREE.Group(), t = tex(400, 420, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 400, 420); c.fillStyle = '#e53935'; c.fillRect(0, 0, 400, 90); c.fillStyle = '#fff'; c.font = `800 52px ${FONT}`; c.textAlign = 'center'; c.fillText('11월', 200, 64);
    c.fillStyle = '#333'; c.font = `600 30px ${FONT}`; for (let i = 0; i < 30; i++) { const x = 40 + (i % 6) * 64, y = 140 + Math.floor(i / 6) * 58; if (i === 17) { c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(x, y - 10, 26, 0, 7); c.fill(); c.fillStyle = '#111'; } c.fillText(i + 1, x, y); c.fillStyle = '#333'; } });
  const cal = box(2.2, 2.3, .1, faceMat(t, M.plastic(0xffffff)), 0, 1.4, 0); cal.rotation.x = -.25; g.add(cal, box(2.3, .25, 1, M.plastic(0x2b2f3d), 0, .12, -.25)); g.rotation.y = -.35;
  world('cal', [13.6, -2.2], g, 3.1, '<b>달력</b><span>calendar</span>'); }
{ const g = new THREE.Group(), lap = M.metal(0xb8bec9, .3), scr = tex(512, 320, () => {});
  const base = box(2.8, .12, 1.9, lap, 0, .06, 0), lid = new THREE.Group(); const sc = box(2.8, 1.8, .08, faceMat(scr, lap), 0, .9, 0); lid.add(sc); lid.position.set(0, .12, -.95); lid.rotation.x = -.2;
  g.add(base, lid, box(2.4, .02, 1.1, M.plastic(0x1f2433), 0, .13, .2)); g.rotation.y = -.55; g.userData.scr = scr;
  world('file', [16.4, 1.6], g, 2.7, '<b>한글 파일</b><span>안내장.hwpx</span>'); }
{ const g = new THREE.Group(), scr = tex(300, 600, () => {});
  const ph = box(1.1, 2.2, .12, faceMat(scr, M.plastic(0x16181f, .3)), 0, 1.4, 0); ph.rotation.x = -.15; g.add(ph, box(1.3, .2, .8, M.plastic(0x2b2f3d), 0, .1, -.1)); g.rotation.y = -.25; g.userData.scr = scr;
  world('phone', [12.8, 3.4], g, 3.1, '<b>학부모 알림</b><span>send_message</span>'); }
const paintScreen = (t, title, lines, col, bg = '#0f1424') => { const { c, g } = t.userData, w = c.width, h = c.height; g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, h * .14);
  g.fillStyle = '#fff'; g.font = `800 ${Math.round(h * .07)}px ${FONT}`; g.fillText(title, 18, h * .1); g.fillStyle = '#dfe4f5'; g.font = `600 ${Math.round(h * .055)}px ${FONT}`; lines.forEach((s, i) => g.fillText(s, 18, h * .26 + i * h * .1)); t.needsUpdate = true; };
const resetWorld = () => { paintScreen(W3.file.g.userData.scr, '한글', ['(빈 문서)'], '#3b82f6'); paintScreen(W3.phone.g.userData.scr, '알림', ['새 소식 없음'], '#34d399'); };
resetWorld();
// 하네스 라벨 + 영역 라벨
mkLabel('harness', `<b>하네스</b><span>Agent Harness · AI를 감싼 프로그램</span>`).classList.add('zone');
N.harness = { g: board, p: new THREE.Vector3(BX0 + .2, 1.7, BZ0 - .2), lb: labels.lastChild, lbY: 0, pulse: 0 };
board.traverse(o => { if (o.isMesh) o.userData.k = 'harness'; });
const ZW = mkLabel('tools', `<b>실제 세상</b><span>하네스가 대신 손을 뻗는 곳</span>`); ZW.classList.add('zone', 'w');

// ---------- 배선 (보드·세상 사이 케이블) ----------
const P = k => (N[k] || W3[k]).p;
const E = {}, cableOff = new THREE.Color(0x3a3f58);
const EDGES = [['goal', 'ctx'], ['sys', 'ctx'], ['mem', 'ctx'], ['ctx', 'llm'], ['llm', 'call'], ['call', 'tools'], ['tools', 'cal'], ['cal', 'obs'], ['obs', 'ctx'], ['tools', 'mcp'], ['mcp', 'file'], ['file', 'obs'], ['call', 'guard'], ['guard', 'goal'], ['guard', 'phone'], ['obs', 'goal']];
const LIFT = { 'guard>goal': 6, 'obs>goal': 4.5, 'goal>ctx': 2.6 };
EDGES.forEach(([a, b]) => {
  const A = P(a).clone().setY(.08), B = P(b).clone().setY(.08), Mi = A.clone().lerp(B, .5);
  const id = a + '>' + b, sky = LIFT[id];
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a3f58, emissive: 0x000000, roughness: .5, metalness: .4 });
  if (!sky) { const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, Mi.clone().setY(.08), B), 40, .07, 8), mat); tube.receiveShadow = true; root.add(tube); }
  const arc = new THREE.QuadraticBezierCurve3(A.clone().setY(1.6), Mi.clone().setY(sky || 3.6), B.clone().setY(1.6));
  E[id] = { curve: arc, mat, dir: 1 }; E[b + '>' + a] = { curve: arc, mat, dir: -1 };
});
// ---------- 메신저: 오가는 종이 카드 ----------
const packet = new THREE.Group(), pTex = tex(512, 320, () => {});
const pCard = box(1.9, .04, 1.2, topMat(pTex, M.paper()), 0, 0, 0); pCard.castShadow = true; packet.add(pCard);
const pLight = new THREE.PointLight(0x22d3ee, 0, 6); packet.add(pLight); packet.visible = false; root.add(packet);
const PCOL = { in: '#fbbf24', out: '#8b5cf6', obs: '#34d399', bad: '#f87171', act: '#22d3ee' };
function paint(t, head, col) { const { c, g } = t.userData, w = c.width, h = c.height; g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 90);
  g.fillStyle = '#fff'; g.font = `800 48px ${FONT}`; g.fillText(head, 24, 64); g.fillStyle = '#c9c3b5'; for (let i = 0; i < 4; i++) g.fillRect(24, 140 + i * 40, 200 + (i * 73) % 220, 14); t.needsUpdate = true; }
const spot = new THREE.SpotLight(0xffffff, 0, 34, .3, .6, 1.2); spot.position.set(0, 18, 4); scene.add(spot, spot.target);
const cap = $('hnCap'), loopEl = $('hnLoop'), bub = $('hnBub');

// ---------- 말풍선 (용어 설명 · 실제 데이터) ----------
let sel = null, bubAt = null;
function bubble(k3, html, cls = '') { bubAt = k3; bub.className = 'hn-bub show ' + cls; bub.innerHTML = html; bub.style.animation = 'none'; bub.offsetHeight; bub.style.animation = ''; }
function select(k) {
  sel = k; const [en, ko, d, an, ex, src] = T[k];
  const at = k === 'loop' ? 'llm' : k === 'harness' ? 'harness' : (N[k] ? k : 'llm');
  bubble(at, `<button class="x" aria-label="닫기">×</button><div class="en">${en}</div><h3>${ko}</h3><p>${d}</p><div class="an"><b>비유</b>${an}</div>${src ? `<div class="src">출처 · ${src}</div>` : ''}`, 'term');
  bub.querySelector('.x').onclick = e => { e.stopPropagation(); closeBub(); };
  for (const n in N) N[n].lb.classList.toggle('sel', n === k); (N[k] || N.llm).pulse = 1;
}
function closeBub() { sel = null; bubAt = null; bub.classList.remove('show'); for (const n in N) N[n].lb.classList.remove('sel'); }
const showData = (at, cls, tag, txt) => bubble(at, `<i>${tag}</i><code>${txt.replace(/</g, '&lt;')}</code>`, 'data ' + cls);

// ---------- 시나리오 ----------
// [경로, 부품, 카드 제목, 종류, 데이터 태그, 실제 데이터, 컨텍스트+, 보류, 자막, 루프 단계, 세상 변화]
const SCRIPT = err => [
  [['goal', 'ctx'], 'goal', '부탁', 'in', '사람 → 하네스', '"다음 주 체험학습 안내장 만들어서 학부모님께 보내 줘"', 1, 0, '선생님의 부탁이 하네스 안 <b>서류함(컨텍스트 창)</b>에 들어갑니다', ''],
  [['sys', 'ctx'], 'sys', '규칙·도구 목록', 'in', '하네스가 덧붙임', 'system: 교사 비서. 도구 = calendar, file, send. 발송 전 승인 필수.', 1, 0, '하네스가 <b>규칙과 쓸 수 있는 도구 목록</b>을 함께 넣습니다', ''],
  [['mem', 'ctx'], 'mem', '학교 양식', 'in', '장기 메모리', '"우리 학교 안내장 = hwpx 양식, 존댓말"', 1, 0, '기억해 둔 <b>우리 학교 양식</b>도 꺼내 넣습니다', ''],
  [['ctx', 'llm'], 'llm', 'AI가 읽음', 'out', 'LLM 생각', '먼저 체험학습 날짜를 확인해야겠다.', 0, 0, '<b>AI(두뇌)</b>가 서류함 전체를 읽고 생각합니다', 'think'],
  [['llm', 'call'], 'call', '주문서: 달력', 'out', 'LLM 출력 — 글자일 뿐', '{"tool":"calendar.search","query":"4학년 체험학습"}', 1, 0, 'AI는 손이 없습니다. <b>"달력 찾아 줘"라는 주문서(글자)</b>만 씁니다', 'think'],
  [['call', 'tools', 'cal'], 'tools', '달력 조회', 'act', '하네스가 실제 실행', 'GET calendar → 11/18(수) 09:00~14:30', 0, 0, '<b>하네스</b>가 주문서대로 <b>진짜 달력</b>을 엽니다', 'act', 'cal'],
  [['cal', 'obs', 'ctx'], 'obs', '결과', 'obs', '관찰 → 서류함', '11/18(수) 09:00~14:30 · 국립생물자원관', 1, 0, '결과를 <b>찍어서(관찰)</b> 다시 서류함에 넣습니다', 'see'],
  [['ctx', 'llm', 'call'], 'loop', '주문서: 파일', 'out', 'LLM 출력', `{"tool":"file.write","path":"안내장.hwpx","body":"…귀가 ${err ? '15:30' : '14:30'}…"}`, 1, 0, '<b>다시 읽고 → 다음 주문서</b>. 이 반복이 <b>에이전트 루프</b>입니다', 'think'],
  [['call', 'tools', 'mcp', 'file'], 'mcp', '한글 저장', 'act', 'MCP로 실행', 'hwp-mcp → 안내장.hwpx 저장', 0, 0, '한글 프로그램은 <b>MCP(표준 꽂개)</b>로 연결해 저장합니다', 'act', err ? 'fileBad' : 'file'],
  ...(err ? [
    [['file', 'obs', 'ctx'], 'obs', '오류 발견', 'bad', '관찰: 검증 실패', 'check: 귀가 15:30 ≠ 일정 14:30 ✗', 1, 0, '확인해 보니 <b class="r">시간이 틀렸습니다!</b> 이 결과도 서류함으로', 'see'],
    [['ctx', 'llm', 'call'], 'loop', '스스로 수정', 'out', 'LLM 생각 → 출력', '시간이 틀렸다. {"tool":"file.edit","replace":"15:30→14:30"}', 1, 0, 'AI가 오류를 읽고 <b>스스로 고치는 주문서</b>를 씁니다', 'think'],
    [['call', 'tools', 'mcp', 'file'], 'tools', '수정 실행', 'act', '하네스 실행', 'file.edit 적용', 0, 0, '하네스가 파일을 고칩니다', 'act', 'file'],
  ] : []),
  [['file', 'obs', 'ctx'], 'obs', '검증 통과', 'obs', '관찰', 'check: 일정·장소·준비물 일치 ✓', 1, 0, '다시 확인 → <b class="g">통과</b>', 'see'],
  [['ctx', 'llm', 'call', 'guard', 'goal'], 'guard', '승인 요청', 'out', 'LLM 출력 → 가드레일', '{"tool":"send_message","to":"4학년 학부모"} → 승인 필요', 1, 'hold', '발송은 되돌릴 수 없어 <b>차단기(가드레일)</b>가 멈추고 <b>선생님께 묻습니다</b>', 'think'],
  [['guard', 'phone'], 'tools', '발송', 'act', '승인 후 실행', '학부모 42명에게 알림 발송', 1, 0, '선생님의 승인으로 차단기가 열리고 <b>발송을 시연</b>합니다', 'act', 'phone'],
  [['phone', 'obs', 'goal'], 'obs', '보고', 'obs', '사람에게 보고', '완료: 안내장.hwpx 저장 · 학부모 42명 발송', 0, 0, '끝나면 결과를 확인해 <b>사람에게 보고</b>합니다', 'see']
];

let run = 0, errOn = false, ctxN = 0, moving = null, idx = 0, focus = null;
let playing = false, paused = false, elapsed = 0, dwell = null;
const alive = t => t === run;
// 카드 이동과 자막 읽기 모두 같은 재생 시간을 사용한다.
const wait = ms => new Promise(res => { dwell = { until: elapsed + ms, res }; });
const setCtx = n => { ctxN = n; const pct = Math.min(100, Math.round(n / 10 * 100)); $('hnCtx').style.width = pct + '%'; $('hnCtxN').textContent = pct + '%'; sheets.forEach((s, i) => s.visible = i < n); };
const setLoop = s => loopEl.querySelectorAll('[data-s]').forEach(e => e.classList.toggle('on', e.dataset.s === s));
function travel(a, b, label, t, cls) {
  const e = E[a + '>' + b]; if (!e) return Promise.resolve();
  paint(pTex, label, PCOL[cls] || '#22d3ee');
  return new Promise(res => { moving = { e, t0: elapsed, dur: 1100, res, label, tok: t, col: new THREE.Color(PCOL[cls] || '#22d3ee') }; });
}
function worldFx(w) {
  if (w === 'cal') W3.cal.pulse = 1;
  if (w === 'file' || w === 'fileBad') { W3.file.pulse = 1; paintScreen(W3.file.g.userData.scr, '안내장.hwpx', ['4학년 현장체험학습 안내', '일시 11/18(수) 09:00', w === 'file' ? '귀가 14:30 ✓' : '귀가 15:30 ✗', '장소 국립생물자원관'], '#3b82f6', '#ffffff'.replace('#ffffff', '#101830')); }
  if (w === 'phone') { W3.phone.pulse = 1; paintScreen(W3.phone.g.userData.scr, '봉수초 알림', ['체험학습 안내장', '11/18(수) 09:00', '귀가 14:30', '첨부: 안내장.hwpx'], '#34d399'); }
}
function setBtn(total) {
  $('hnRun').textContent = playing
    ? `${paused ? '▶ 계속' : 'Ⅱ 일시정지'} (${idx + 1}/${total})`
    : idx ? '↻ 다시 보기' : '▶ 시작';
  $('hnErr').disabled = playing;
}
async function play() {
  if (playing) { paused = !paused; setBtn(SCRIPT(errOn).length); return; }
  if (idx) reset();
  const t = run, S = SCRIPT(errOn);
  playing = true;
  for (idx = 0; idx < S.length; idx++) {
    setBtn(S.length);
    await playStep(S, t);
    if (!alive(t)) return;
  }
  playing = false; setBtn(); setLoop(''); focus = null;
  cap.innerHTML = '<i>✓</i><span>AI는 <b>글자만</b> 썼습니다. 실행·확인·반복은 모두 <b>하네스</b>가 했습니다</span>';
  for (const n in N) N[n].lb.classList.remove('on');
}
async function playStep(S, t) {
  closeBub();
  const [path, k, head, cls, tag, txt, add, hold, capt, ls, wf] = S[idx];
  cap.innerHTML = `<i>${idx + 1}</i><span>${capt}</span>`; cap.classList.add('show'); setLoop(ls);
  for (const n in N) N[n].lb.classList.toggle('on', path.includes(n));
  for (let i = 0; i < path.length - 1; i++) { focus = path[i + 1]; await travel(path[i], path[i + 1], head, t, cls); if (!alive(t)) return; const z = N[path[i + 1]] || W3[path[i + 1]]; z.pulse = 1; if (path[i + 1] === wf || (wf === 'fileBad' && path[i + 1] === 'file')) worldFx(wf); }
  const end = path[path.length - 1]; focus = end; (N[k] || N.llm).pulse = 1;
  if (k === 'obs') N.obs.g.userData.flashT = 1;
  if (ctxN + add > 10) setCtx(4);
  if (add && end === 'ctx' || add && k !== 'tools') { setCtx(Math.min(10, ctxN + add)); const s = sheets[Math.max(0, ctxN - 1)]; s.material[2] = new THREE.MeshStandardMaterial({ map: s.userData.papers[cls] || s.userData.papers.in, roughness: .85 }); }
  showData(end, cls, tag, txt);
  ERA.forEach(([, , ek], i) => S.slice(0, idx + 1).some(s => s[1] === ek) && $('hnEra').children[i].classList.add('on'));
  if (hold) {
    N.guard.g.userData.hold = true;
    await wait(2600);
    if (!alive(t)) return;
    N.guard.g.userData.hold = false; N.guard.g.userData.open = 1; N.goal.g.userData.nod = 1;
    showData('goal', 'obs', '선생님 승인 · 모의 시연', '“안내장 내용과 받는 사람을 확인했어요. 발송해 주세요.”');
    cap.innerHTML = '<i>✓</i><span><b>선생님이 확인하고 승인</b>한 뒤에만 발송할 수 있습니다</span>';
    await wait(2300);
  } else if (idx < S.length - 1) {
    await wait(Math.min(3000, 1450 + txt.length * 25));
  }
}
$('hnRun').onclick = play;
$('hnStep').onclick = () => reset();
$('hnErr').onclick = e => {
  if (idx) reset();
  errOn = !errOn;
  e.currentTarget.classList.toggle('on', errOn);
  e.currentTarget.setAttribute('aria-pressed', String(errOn));
};
function reset() {
  run++; moving?.res(); dwell?.res(); moving = dwell = null;
  playing = paused = false; elapsed = idx = 0; focus = null;
  packet.visible = false; pkt.classList.remove('show'); setCtx(0); closeBub(); setLoop('');
  cap.innerHTML = '<i>?</i><span>AI가 어떻게 <b>달력을 보고, 파일을 만들고, 발송</b>까지 할까요? <b>▶ 시작</b> 한 번으로 끝까지 재생됩니다</span>'; cap.classList.add('show');
  for (const n in N) N[n].lb.classList.remove('on'); $('hnEra').querySelectorAll('span').forEach(s => s.classList.remove('on'));
  Object.assign(N.guard.g.userData, { hold: false, open: 0 }); resetWorld(); setBtn(); }

// ---------- 상호작용 ----------
const ray = new THREE.Raycaster(), mp = new THREE.Vector2();
let drag = null, rotY = 0, rotX = 0;
const toLocal = e => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
function pick(e) { const [x, y] = toLocal(e); mp.set(x * 2 - 1, -(y * 2 - 1)); ray.setFromCamera(mp, cam); const h = ray.intersectObjects(pickables, false)[0]; return h ? h.object.userData.k : null; }
view.addEventListener('pointerdown', e => { if (e.target.closest('.hn-lb,.hn-bub')) return; drag = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX, m: 0 }; });
addEventListener('pointermove', e => {
  if (!slide.classList.contains('active')) return;
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m = Math.max(drag.m, Math.abs(dx) + Math.abs(dy)); rotY = Math.max(-.5, Math.min(.5, drag.ry + dx * .003)); rotX = Math.max(-.25, Math.min(.3, drag.rx + dy * .003)); }
  else if (e.target instanceof Node && view.contains(e.target)) { const k = pick(e); view.style.cursor = k && k !== 'harness' ? 'pointer' : 'grab'; }
});
addEventListener('pointerup', e => { if (drag && drag.m < 6 && e.target instanceof Node && view.contains(e.target) && !e.target.closest('.hn-bub')) { const k = pick(e); k ? select(k) : closeBub(); } drag = null; });

// ---------- 렌더 루프 ----------
const v = new THREE.Vector3(), camT = new THREE.Vector3(), lookT = new THREE.Vector3(), look = LOOK0.clone(), tmp = new THREE.Vector3();
let raf = 0, last = 0, time = 0, enterT = 0;
const scr = (p, dy = 0) => { v.copy(p); v.y += dy; v.applyMatrix4(root.matrixWorld).project(cam); return [(v.x + 1) / 2 * 100, (1 - v.y) / 2 * 100]; };
function place() {
  const all = [...Object.entries(N), ...Object.entries(W3)];
  for (const [k, n] of all) { const [x, y] = scr(n.p, n.lbY); n.lb.style.left = x + '%'; n.lb.style.top = y + '%';
    n.lb.style.opacity = focus && k !== 'harness' ? (n.lb.classList.contains('on') || k === focus ? 1 : .4) : 1; }
  { const [x, y] = scr(tmp.set(14.6, .1, 5.9)); ZW.style.left = x + '%'; ZW.style.top = y + '%'; }
  if (bubAt) { const n = N[bubAt] || W3[bubAt]; const [x, y] = bubAt === 'harness' ? scr(tmp.set(BCX, 1.6, BZ0 + 2)) : scr(n.p, 1.2);
    const r = view.getBoundingClientRect(), bw = bub.offsetWidth / r.width * 100, right = x < 62;
    bub.style.left = (right ? Math.min(x + 4, 98 - bw) : Math.max(2, x - 4 - bw)) + '%'; bub.style.top = Math.max(16, Math.min(y, 80 - bub.offsetHeight / r.height * 100)) + '%'; }
}
function frame(now) {
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; time += dt; enterT += dt;
  if (!drag) rotY += (Math.sin(time * .2) * .04 - rotY) * .01;
  root.rotation.y = rotY;
  const ie = 1 - (1 - Math.min(1, enterT / 2.2)) ** 3;
  if (focus && (N[focus] || W3[focus]) && focus !== 'harness') { tmp.copy((N[focus] || W3[focus]).p).applyMatrix4(root.matrixWorld); lookT.copy(LOOK0).lerp(tmp, .3); camT.copy(CAM0).multiplyScalar(.88).add(tmp.clone().multiplyScalar(.22)); }
  else { lookT.copy(LOOK0); camT.copy(CAM0); }
  camT.y += rotX * 10; camT.z -= rotX * 4; camT.add(tmp.set(0, (1 - ie) * 10, (1 - ie) * 10));
  cam.position.lerp(camT, Math.min(1, dt * 2)); look.lerp(lookT, Math.min(1, dt * 2)); cam.lookAt(look);
  if (focus && (N[focus] || W3[focus])) { tmp.copy((N[focus] || W3[focus]).p).applyMatrix4(root.matrixWorld); spot.target.position.lerp(tmp, Math.min(1, dt * 4)); spot.position.set(spot.target.position.x - 2, 16, spot.target.position.z + 4); spot.intensity += (480 - spot.intensity) * dt * 3; }
  else spot.intensity += (0 - spot.intensity) * dt * 3;
  sun.intensity = 2.2 - (spot.intensity / 480) * 1.1;
  for (const [k, n] of [...Object.entries(N), ...Object.entries(W3)]) { n.pulse = Math.max(0, n.pulse - dt * 1.1); if (k === 'harness') continue; n.g.scale.setScalar(1 + Math.sin(n.pulse * Math.PI) * .08); }
  const L = N.llm.g.userData; L.core.material.emissiveIntensity = 1.2 + N.llm.pulse * 6 + Math.sin(time * 2) * .3; L.lamp.intensity = 6 + N.llm.pulse * 30; L.chip.rotation.y += dt * (.2 + N.llm.pulse * 3);
  N.call.g.userData.led.emissiveIntensity = 1 + N.call.pulse * 6; printOut.m.visible = N.call.pulse > .05; printOut.m.position.z = .3 + (1 - N.call.pulse) * .9;
  N.tools.g.userData.lid.rotation.x = -N.tools.pulse * .7;
  N.mcp.g.userData.sockets.forEach((m, i) => m.emissiveIntensity = .4 + N.mcp.pulse * 5 * (.5 + .5 * Math.sin(time * 10 + i * 2)));
  const O = N.obs.g.userData; O.flashT = Math.max(0, (O.flashT || 0) - dt * 2); O.flash.emissiveIntensity = O.flashT > .7 ? 25 : O.flashT * 2;
  const Gd = N.guard.g.userData; Gd.open = Gd.hold ? 0 : Math.max(0, Gd.open - dt * .2);
  Gd.arm.rotation.x += ((Gd.open > .05 ? -1.3 : 0) - Gd.arm.rotation.x) * Math.min(1, dt * 4);
  Gd.lamp.color.set(Gd.hold ? (Math.sin(time * 9) > 0 ? 0xf87171 : 0x401010) : 0x34d399); Gd.lamp.emissive.copy(Gd.lamp.color);
  const Gu = N.goal.g.userData; Gu.nod = Math.max(0, (Gu.nod || 0) - dt * 1.2); Gu.head.rotation.x = Math.sin(Gu.nod * Math.PI * 3) * .25;
  Gu.armR.rotation.x = -.7 + (Gd.hold ? Math.sin(time * 3) * .12 : 0);
  board.userData.strip.emissiveIntensity = .7 + Math.sin(time * 1.4) * .2 + N.harness.pulse * 3;
  for (const id in E) { const m = E[id].mat; if (moving && moving.e.mat === m) continue; m.emissive.multiplyScalar(1 - Math.min(1, dt * 2)); m.color.lerp(cableOff, Math.min(1, dt * 2)); }
  if (playing && !paused) elapsed += dt * 1000;
  if (dwell && elapsed >= dwell.until) { dwell.res(); dwell = null; }
  if (moving) {
    const { e, t0, dur, res, label, tok, col } = moving; const k = Math.min(1, (elapsed - t0) / dur);
    if (!alive(tok)) { moving = null; res(); }
    else { const kk = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, u = e.dir > 0 ? kk : 1 - kk, p = e.curve.getPoint(u);
      packet.visible = true; packet.position.copy(p); packet.rotation.set(0, Math.atan2(-(e.curve.v2.z - e.curve.v0.z) * e.dir, (e.curve.v2.x - e.curve.v0.x) * e.dir), Math.sin(k * Math.PI) * .2);
      pLight.color.copy(col); pLight.intensity = 14; e.mat.emissive.copy(col).multiplyScalar(1.6); e.mat.color.copy(col);
      const [x, y] = scr(p); pkt.style.left = x + '%'; pkt.style.top = y + '%'; pkt.textContent = label; pkt.style.background = '#' + col.getHexString(); pkt.classList.add('show');
      if (k >= 1) { moving = null; res(); } }
  } else { pkt.classList.remove('show'); packet.visible = false; }
  renderer.render(scene, cam); if (window.__hnProbe) { window.__hnProbe(cv); window.__hnProbe = null; } root.updateMatrixWorld(); place();
  raf = requestAnimationFrame(frame);
}
HOOKS['s-hn'] = {
  enter() { reset(); last = 0; enterT = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
  leave() { cancelAnimationFrame(raf); reset(); }
};
reset();
window.__hn = { next: play, select, reset, get ctx() { return ctxN; }, get idx() { return idx; }, _d: { root, cam } };
if (slide.classList.contains('active')) HOOKS['s-hn'].enter();
