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

// ---------- 장면: 실물형 3D (물리 재질 · 환경 반사 · 그림자) ----------
const W = 1400, H = 1080;
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W / H, .1, 200);
const CAM0 = new THREE.Vector3(0, 22, 22), LOOK0 = new THREE.Vector3(0, 0, 2.2);
cam.position.copy(CAM0); cam.lookAt(LOOK0);
// 스튜디오 환경맵 (반사용) — 코드로 만든 조명 박스
{ const env = new THREE.Scene(), bm = new THREE.MeshBasicMaterial({ color: 0x0b0d18, side: THREE.BackSide }); env.add(new THREE.Mesh(new THREE.BoxGeometry(40, 20, 40), bm));
  [[0, 9.5, 0, 16, 16, 3.2, 0xffffff], [-19.5, 3, 0, 14, 6, 1.6, 0xb9a6ff], [19.5, 3, 0, 14, 6, 1.4, 0x8ee8ff], [0, 3, -19.5, 20, 5, 1, 0xffffff]].forEach(([x, y, z, w, h, k, c]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); });
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .04).texture; pm.dispose(); }
scene.add(new THREE.HemisphereLight(0xbfc6ff, 0x1a1626, .35));
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-8, 18, 10); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 12, bottom: -12, near: 1, far: 50 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.radius = 4; scene.add(sun);
const root = new THREE.Group(); root.scale.setScalar(.72); scene.add(root);

// 재질
const M = {
  metal: (c = 0xc9ced8, r = .28) => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: r }),
  plastic: (c, r = .45) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: r, clearcoat: .6, clearcoatRoughness: .25 }),
  paper: (map) => new THREE.MeshStandardMaterial(map ? { color: 0xffffff, roughness: .9, map } : { color: 0xf4f1ea, roughness: .9 }),
  glass: () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .04, transmission: 1, thickness: .6, ior: 1.45, transparent: true, opacity: 1, envMapIntensity: 1.4, clearcoat: 1 }),
  glow: c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5, roughness: .4 })
};
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g }; return t; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const cyl = (rt, rb, h, m, seg = 40, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); return o; };
const shadowed = g => (g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }), g);
const FONT = '"Pretendard","Apple SD Gothic Neo",sans-serif';

// 받침대(하네스 보드) + 바닥
const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x020206, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.42; floor.receiveShadow = true; scene.add(floor);
const board = new THREE.Group();
{ const top = tex(1024, 640, (g, w, h) => { g.fillStyle = '#14172a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(139,150,255,.10)'; g.lineWidth = 2;
    for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  const b = box(25, .4, 15.6, [M.metal(0x2a2f45, .5), M.metal(0x2a2f45, .5), new THREE.MeshStandardMaterial({ map: top, roughness: .55, metalness: .3 }), M.metal(0x2a2f45, .5), M.metal(0x2a2f45, .5), M.metal(0x2a2f45, .5)], 0, -.2, .5);
  b.receiveShadow = true; board.add(b);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 8, 4), M.glow(0x8b5cf6)); // placeholder unused
  const strip = M.glow(0x8b5cf6); strip.emissiveIntensity = .9;
  [[25, .06, .08, 0, .02, 8.3], [25, .06, .08, 0, .02, -7.3], [.08, .06, 15.6, 12.5, .02, .5], [.08, .06, 15.6, -12.5, .02, .5]].forEach(a => board.add(box(a[0], a[1], a[2], strip, a[3], a[4], a[5])));
  board.userData.strip = strip; }
root.add(board);

// ---------- 부품 (실물 비유) ----------
const N = {}, pickables = [];
function node(k, pos, g, lbY = 2.6, big) {
  g.position.set(pos[0], 0, pos[1]); root.add(shadowed(g));
  g.traverse(o => { if (o.isMesh) { o.userData.k = k; pickables.push(o); } });
  const lb = document.createElement('div'); lb.className = 'hn-lb' + (big ? ' big' : '');
  lb.innerHTML = `<b>${T[k][1].split(' (')[0].split(' · ')[0]}</b><span>${T[k][0].split(' · ')[0]}</span>`;
  lb.onclick = () => select(k); labels.appendChild(lb);
  N[k] = { g, p: new THREE.Vector3(pos[0], .9, pos[1]), lb, lbY, pulse: 0 };
}
const label = (txt, bg, fg = '#fff', w = 512, h = 160, fs = 64) => tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `800 ${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
const faceMat = (t, side) => { const s = side || M.plastic(0x30354d); return [s, s, s, s, new THREE.MeshStandardMaterial({ map: t, roughness: .5 }), s]; };
const topMat = (t, side) => { const s = side || M.plastic(0x30354d); return [s, s, new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), s, s, s]; };

// 두뇌(LLM): 금속 받침 위 유리 구슬, 안에 칩과 빛나는 코어
{ const g = new THREE.Group();
  g.add(cyl(1.3, 1.6, .5, M.metal(0x9aa3b8, .22), 64, 0, .25, 0), cyl(1.05, 1.05, .12, M.glow(0x8b5cf6), 64, 0, .56, 0));
  const glassBall = new THREE.Mesh(new THREE.SphereGeometry(1.75, 64, 32), M.glass()); glassBall.position.y = 2.25; glassBall.castShadow = false; g.add(glassBall);
  const chipT = tex(256, 256, (c) => { c.fillStyle = '#111522'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#8b5cf6'; c.lineWidth = 6; c.strokeRect(18, 18, 220, 220); c.fillStyle = '#c4b5fd'; c.font = `900 66px ${FONT}`; c.textAlign = 'center'; c.fillText('LLM', 128, 150); });
  const chip = box(1.3, .18, 1.3, topMat(chipT, M.metal(0x23263a, .3)), 0, 2.0, 0); g.add(chip);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { g.add(box(.08, .05, .3, M.metal(0xe8c46a, .2), -.5 + i * .2, 2.0, s * .78)); g.add(box(.3, .05, .08, M.metal(0xe8c46a, .2), s * .78, 2.0, -.5 + i * .2)); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(.38, 32, 16), M.glow(0xa78bfa)); core.position.y = 2.55; g.add(core);
  const lamp = new THREE.PointLight(0x8b5cf6, 6, 7); lamp.position.y = 2.6; g.add(lamp);
  g.userData = { core, lamp, chip }; node('llm', [1, -.8], g, 4.6, true); }
// 컨텍스트 창: 금속 서류 트레이 + 쌓이는 종이
const sheets = [];
{ const g = new THREE.Group(), m = M.metal(0xb7bfcc, .35);
  g.add(box(3, .1, 2.2, m, 0, .05, 0), box(3, .7, .08, m, 0, .4, -1.1), box(3, .7, .08, m, 0, .4, 1.1), box(.08, .7, 2.2, m, -1.5, .4, 0), box(.08, .5, 2.2, m, 1.5, .3, 0));
  const lines = (col) => tex(256, 180, (c) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, 256, 180); c.fillStyle = col; c.fillRect(0, 0, 256, 26); c.fillStyle = '#b9b4a8'; for (let i = 0; i < 5; i++) c.fillRect(24, 50 + i * 24, 120 + (i * 37) % 90, 8); });
  const papers = { in: lines('#fbbf24'), out: lines('#8b5cf6'), obs: lines('#34d399'), bad: lines('#f87171') };
  for (let i = 0; i < 10; i++) { const s = box(2.7, .045, 1.95, topMat(papers.in, M.paper()), (i % 2 ? .04 : -.04), .14 + i * .06, (i % 3 - 1) * .03); s.rotation.y = (i % 2 ? .02 : -.02); s.visible = false; s.userData.papers = papers; g.add(s); sheets.push(s); }
  node('ctx', [-5, -.8], g, 2.2); }
// 시스템 프롬프트: 두꺼운 매뉴얼 책
{ const g = new THREE.Group(), cover = label('SYSTEM', '#7a5a12', '#fde68a', 512, 360, 96);
  const b = box(2, .45, 2.7, topMat(cover, new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: .9 })), 0, .25, 0);
  g.add(b, box(2.06, .06, 2.76, M.plastic(0x7a5a12, .5), 0, .03, 0), box(.1, .5, 2.76, M.plastic(0x7a5a12, .5), -1.02, .25, 0)); g.rotation.y = .25; node('sys', [-10, -3.8], g, 1.8); }
// 목표: 클립보드 위 임무 카드
{ const g = new THREE.Group(), t = tex(360, 480, (c) => { c.fillStyle = '#fffdf5'; c.fillRect(0, 0, 360, 480); c.fillStyle = '#111'; c.font = `800 46px ${FONT}`; c.fillText('임무', 30, 80); c.font = `600 30px ${FONT}`; ['체험학습', '안내장 만들어', '학부모께 발송'].forEach((s, i) => c.fillText(s, 30, 160 + i * 56)); c.fillStyle = '#fbbf24'; c.fillRect(30, 360, 300, 10); });
  const pad = box(2, .08, 2.6, topMat(t, M.plastic(0x6b4a2b, .6)), 0, .5, 0); pad.rotation.x = -.5; g.add(pad, box(.8, .14, .3, M.metal(0xcfd5df, .2), 0, 1.15, -1.05), box(1.6, .45, .3, M.plastic(0x3a3f55), 0, .22, .7));
  node('goal', [-10, .6], g, 2.4); }
// 장기 메모리: 파일 서랍장
{ const g = new THREE.Group(), body = M.plastic(0x3b6fd8, .35), lab = label('AGENTS.md', '#e8eefc', '#1e3a8a', 512, 128, 60);
  g.add(box(1.8, 2.1, 1.6, body, 0, 1.05, 0));
  for (let i = 0; i < 3; i++) { g.add(box(1.6, .58, .06, faceMat(i === 1 ? lab : label('', '#2f5fc4'), body), 0, .4 + i * .66, .82), box(.5, .07, .1, M.metal(0xdfe4ee, .15), 0, .25 + i * .66, .88)); }
  node('mem', [-10, 5.6], g, 2.8); }
// 도구 호출: 주문서 프린터 (출력 카드가 나옴)
const printOut = { m: null };
{ const g = new THREE.Group(); g.add(box(2.4, 1, 1.6, M.plastic(0xe9ecf3, .35), 0, .5, 0), box(2.4, .12, 1.6, M.plastic(0x22d3ee, .3), 0, 1.06, 0), box(1.7, .06, .2, M.plastic(0x111), 0, 1.13, .3));
  const ledM = M.glow(0x22d3ee); g.add(cyl(.08, .08, .05, ledM, 16, .9, 1.14, -.5));
  const p = tex(256, 320, () => {}); const card = box(1.5, .03, 1.7, topMat(p, M.paper()), 0, 1.15, .3); card.visible = false; g.add(card);
  printOut.m = card; printOut.t = p; g.userData.led = ledM; node('call', [6.2, -4.6], g, 2.2); }
// 도구: 빨간 공구함 + 렌치·드라이버
{ const g = new THREE.Group(), red = M.plastic(0xd83b3b, .35);
  g.add(box(2.6, 1.2, 1.5, red, 0, .6, 0), box(2.7, .25, 1.6, M.plastic(0xb52e2e, .35), 0, 1.3, 0), box(.5, .1, .5, M.metal(0xcfd5df, .2), 0, 1.25, .8));
  const h = new THREE.Mesh(new THREE.TorusGeometry(.55, .07, 12, 32, Math.PI), M.metal(0x2b2f3d, .4)); h.position.y = 1.42; g.add(h);
  const wr = new THREE.Group(); wr.add(box(.16, .06, 1.6, M.metal(0xd8dde6, .18)), new THREE.Mesh(new THREE.TorusGeometry(.22, .07, 10, 24), M.metal(0xd8dde6, .18))); wr.children[1].position.z = -.85; wr.children[1].rotation.x = Math.PI / 2; wr.position.set(1.8, .05, .2); wr.rotation.y = .6; g.add(wr);
  const sd = new THREE.Group(); sd.add(cyl(.14, .14, .7, M.plastic(0xfbbf24, .4), 20), cyl(.04, .04, .8, M.metal(0xd8dde6, .15), 12, 0, -.75, 0)); sd.rotation.z = Math.PI / 2; sd.position.set(-1.9, .15, .4); g.add(sd);
  g.userData.lid = g.children[1]; node('tools', [10, .6], g, 2.6); }
// MCP: 표준 멀티탭 (같은 규격 플러그에 여러 서비스 연결)
{ const g = new THREE.Group(); g.add(box(2.8, .4, .9, M.plastic(0xeef0f5, .4), 0, .2, 0));
  const sockets = []; for (let i = 0; i < 3; i++) { const sk = M.glow(0xa78bfa); sk.emissiveIntensity = .4; sockets.push(sk); g.add(box(.5, .06, .5, M.plastic(0x1b1e2b, .6), -.9 + i * .9, .42, 0), cyl(.06, .06, .05, sk, 12, -.9 + i * .9 + .2, .44, -.3)); }
  ['#4285f4', '#34a853', '#ea4335'].forEach((c, i) => { g.add(box(.36, .5, .36, M.plastic(new THREE.Color(c).getHex(), .35), -.9 + i * .9, .7, 0)); const cab = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.9 + i * .9, .95, 0), new THREE.Vector3(-.9 + i * .9, 1.6, .9), new THREE.Vector3(-1.6 + i * 1.2, .1, 2)), 20, .05, 8), M.plastic(0x2b2f3d, .5)); g.add(cab); });
  g.add(box(1, .4, .1, faceMat(label('MCP', '#a78bfa', '#fff', 256, 96, 60), M.plastic(0xeef0f5)), 1.4, .2, .46).translateX(-2.8));
  g.userData.sockets = sockets; node('mcp', [10, 6], g, 2.1); }
// 관찰: 카메라 (촬영 시 플래시)
{ const g = new THREE.Group(); g.add(box(1.9, 1.2, 1, M.plastic(0x23252e, .4), 0, .9, 0), box(.6, .25, .5, M.plastic(0x23252e, .4), -.5, 1.6, 0), cyl(.12, .12, .1, M.metal(0xd8dde6, .2), 20, .6, 1.55, 0));
  const lens = cyl(.48, .5, .7, M.metal(0x15161c, .25), 48, 0, .9, .78); lens.rotation.x = Math.PI / 2; const glassL = cyl(.38, .38, .05, new THREE.MeshPhysicalMaterial({ color: 0x1f6b5a, metalness: .2, roughness: .05, clearcoat: 1, envMapIntensity: 2 }), 48, 0, .9, 1.14); glassL.rotation.x = Math.PI / 2;
  const fl = M.glow(0xffffff); fl.emissiveIntensity = 0; g.add(lens, glassL, box(.4, .2, .05, fl, .5, 1.3, .52), cyl(.14, .14, .9, M.metal(0x2b2f3d), 12, 0, .15, 0));
  g.rotation.y = -.5; g.userData.flash = fl; node('obs', [3.6, 5.4], g, 2.6); }
// 가드레일: 차단기 (승인 전에는 닫힘, 승인되면 올라감)
{ const g = new THREE.Group(), post = M.plastic(0xe6e8ee, .4);
  g.add(box(.5, 1.5, .5, post, -1.4, .75, 0), cyl(.2, .2, .2, M.metal(0x9aa3b8), 20, -1.4, 1.6, 0));
  const lamp = M.glow(0x34d399); g.add(new THREE.Mesh(new THREE.SphereGeometry(.18, 20, 10), lamp)); g.children[2].position.set(-1.4, 1.85, 0);
  const st = tex(512, 32, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e53935'; c.fillRect(i * 32, 0, 32, 32); } });
  const arm = new THREE.Group(); const a = box(3, .16, .16, new THREE.MeshStandardMaterial({ map: st, roughness: .5 }), 1.5, 0, 0); arm.add(a); arm.position.set(-1.4, 1.35, .3); g.add(arm, box(.3, .9, .3, post, 1.7, .45, .3));
  g.userData = { arm, lamp, hold: false, open: 0 }; node('guard', [10, -4.6], g, 2.4); }
// 하네스 라벨 (보드 전체)
{ const lb = document.createElement('div'); lb.className = 'hn-lb'; lb.innerHTML = `<b>${T.harness[1]}</b><span>${T.harness[0]}</span>`; lb.onclick = () => select('harness'); labels.appendChild(lb);
  N.harness = { g: board, p: new THREE.Vector3(-10.6, .1, 7.6), lb, lbY: 0, pulse: 0 }; }
board.traverse(o => { if (o.isMesh) { o.userData.k = 'harness'; } });

// ---------- 케이블 (보드 위 배선) ----------
const E = {}, cableOff = new THREE.Color(0x3a3f58), cableOn = new THREE.Color(0x22d3ee);
const EDGES = [['goal', 'ctx'], ['sys', 'ctx'], ['mem', 'ctx'], ['ctx', 'llm'], ['llm', 'call'], ['call', 'tools'], ['tools', 'obs'], ['obs', 'ctx'], ['call', 'guard'], ['guard', 'tools'], ['tools', 'mcp']];
EDGES.forEach(([a, b]) => {
  const A = N[a].p.clone().setY(.08), B = N[b].p.clone().setY(.08), Mi = A.clone().lerp(B, .5); Mi.y = .08;
  const flat = new THREE.QuadraticBezierCurve3(A, Mi, B);
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a3f58, emissive: 0x000000, roughness: .5, metalness: .4 });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(flat, 40, .07, 8), mat); tube.receiveShadow = true; root.add(tube);
  const arc = new THREE.QuadraticBezierCurve3(A.clone().setY(1.6), Mi.clone().setY(4.2), B.clone().setY(1.6));
  E[a + '>' + b] = { curve: arc, mat, dir: 1 }; E[b + '>' + a] = { curve: arc, mat, dir: -1 };
});
// ---------- 메신저: 실제로 오가는 종이 카드 ----------
const packet = new THREE.Group();
const pTex = tex(512, 320, () => {});
const pCard = box(1.9, .04, 1.2, topMat(pTex, M.paper()), 0, 0, 0); pCard.castShadow = true; packet.add(pCard);
const pLight = new THREE.PointLight(0x22d3ee, 0, 6); packet.add(pLight); packet.visible = false; root.add(packet);
const PCOL = { in: '#fbbf24', out: '#8b5cf6', obs: '#34d399', bad: '#f87171' };
function paint(t, head, body, col) { const { c, g } = t.userData, w = c.width, h = c.height;
  g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 70);
  g.fillStyle = '#fff'; g.font = `800 40px ${FONT}`; g.fillText(head, 22, 50);
  g.fillStyle = '#222'; g.font = `600 30px ${FONT}`; const words = [...body]; let line = '', y = 120;
  for (const ch of words) { if (g.measureText(line + ch).width > w - 44) { g.fillText(line, 22, y); line = ''; y += 40; if (y > h - 10) break; } line += ch; } if (y <= h - 10) g.fillText(line, 22, y);
  t.needsUpdate = true; }
// 스포트라이트 (지금 일하는 부품만 밝게)
const spot = new THREE.SpotLight(0xffffff, 0, 30, .32, .6, 1.2); spot.position.set(0, 16, 4); scene.add(spot, spot.target);
// 자막
const cap = document.createElement('div'); cap.className = 'hn-cap'; view.appendChild(cap);

// ---------- 설명 패널 ----------
const panel = $('hnPanel'), card = $('hnCard'), raw = $('hnRaw');
let sel = null;
function select(k) {
  sel = k; const [en, ko, d, an, ex, src] = T[k];
  card.style.animation = 'none'; card.offsetHeight; card.style.animation = '';
  card.innerHTML = `<div class="en">${en}</div><h3>${ko}</h3><p>${d}</p><div class="an"><b>비유</b>${an}</div>${ex ? `<div class="ex">${ex}</div>` : ''}${src ? `<div class="src">출처 · ${src}</div>` : ''}`;
  setMode('card'); for (const n in N) N[n].lb.classList.toggle('sel', n === k); (N[k] || N.llm).pulse = 1;
}
function intro() {
  sel = null; for (const n in N) N[n].lb.classList.remove('sel');
  card.innerHTML = `<div class="en">Agent Harness</div><h3>부품을 눌러 보세요</h3><p class="hint">부품이나 이름을 클릭하면 용어 설명이 나옵니다. 드래그하면 회전합니다.<br><br><b>▶ 다음 단계</b>를 누를 때마다 일이 한 단계씩 진행됩니다.</p>
  <div class="hn-pick">${Object.keys(T).map(k => `<button data-k="${k}">${T[k][1].split(' (')[0]}</button>`).join('')}</div>`;
  card.querySelector('.hn-pick').onclick = e => { const b = e.target.closest('button'); b && select(b.dataset.k); };
}
function setMode(m) { panel.classList.toggle('raw', m === 'raw'); panel.querySelectorAll('.hn-tab button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); }
panel.querySelector('.hn-tab').onclick = e => { const b = e.target.closest('button'); b && setMode(b.dataset.m); };
const log = (cls, tag, txt) => { raw.querySelectorAll('.now').forEach(d => d.classList.remove('now')); raw.insertAdjacentHTML('beforeend', `<div class="${cls} now"><i>${tag}</i>${txt.replace(/</g, '&lt;')}</div>`); while (raw.children.length > 7) raw.firstChild.remove(); };

// ---------- 시나리오: [경로, 부품, 카드 제목, 종류, 로그태그, 실제 데이터, 컨텍스트+, 보류, 자막] ----------
const SCRIPT = err => [
  [['goal', 'ctx'], 'goal', '사람의 부탁', 'in', '사람 → 하네스', '"다음 주 체험학습 안내장 만들어서 학부모님께 보내 줘"', 1, 0, '선생님의 부탁이 <b>컨텍스트 창</b>(AI가 읽을 서류함)에 들어갑니다'],
  [['sys', 'ctx'], 'sys', '시스템 프롬프트', 'in', '하네스가 덧붙임', 'system: 교사 비서. 도구 = calendar, search, file, send. 발송 전 승인 필수.', 1, 0, '하네스가 <b>규칙과 쓸 수 있는 도구 목록</b>을 함께 넣습니다'],
  [['mem', 'ctx'], 'mem', 'AGENTS.md', 'in', '장기 메모리 읽기', '"우리 학교 안내장 양식 = hwpx, 존댓말"', 1, 0, '지난번에 기억해 둔 <b>우리 학교 양식</b>도 꺼내 넣습니다'],
  [['ctx', 'llm'], 'llm', 'AI가 읽음', 'out', 'LLM 생각', '먼저 날짜를 확인해야겠다.', 0, 0, '<b>AI(두뇌)</b>가 서류함 전체를 읽고 생각합니다'],
  [['llm', 'call'], 'call', '주문서: 달력 검색', 'out', 'LLM 출력 (글자일 뿐!)', '{"tool":"calendar.search","query":"4학년 현장체험학습"}', 1, 0, 'AI는 직접 못 움직입니다. <b>"달력 검색해 줘"라는 주문서(글자)</b>만 씁니다'],
  [['call', 'tools'], 'tools', '하네스가 실행', 'in', '하네스가 실제 실행', 'calendar API 호출…', 0, 0, '<b>하네스</b>가 주문서를 읽고 <b>진짜 도구</b>를 실행합니다'],
  [['tools', 'obs', 'ctx'], 'obs', '결과 확인', 'obs', '결과 → 컨텍스트', '11/18(수) 09:00~14:30 · 국립생물자원관', 1, 0, '도구 결과를 <b>찍어서(관찰)</b> 다시 서류함에 넣습니다'],
  [['ctx', 'llm', 'call'], 'loop', '주문서: 파일 쓰기', 'out', 'LLM 출력', '{"tool":"file.write","path":"안내장.hwpx","body":"…귀가 15:30…"}', 1, 0, '<b>다시 읽고 → 다음 주문서</b>. 이 반복이 에이전트 루프입니다'],
  [['call', 'tools', 'mcp'], 'mcp', 'MCP로 저장', 'in', 'MCP 서버로 실행', 'hwp-mcp → 안내장.hwpx 저장', 0, 0, '한글 파일은 <b>MCP(표준 멀티탭)</b>에 꽂힌 프로그램이 저장합니다'],
  ...(err ? [
    [['tools', 'obs', 'ctx'], 'obs', '오류 발견!', 'bad', '관찰: 검증 실패', 'check: 귀가 15:30 ≠ 일정 14:30 ✗', 1, 0, '확인해 보니 <b style="color:#f87171">시간이 틀렸습니다!</b> 이 결과도 서류함으로'],
    [['ctx', 'llm', 'call'], 'loop', '스스로 수정', 'out', 'LLM 생각 → 출력', '시간이 틀렸다. {"tool":"file.edit","replace":"15:30→14:30"}', 1, 0, 'AI가 오류를 읽고 <b>스스로 고치는 주문서</b>를 씁니다'],
    [['call', 'tools'], 'tools', '다시 실행', 'in', '하네스 실행', 'file.edit 적용', 0, 0, '하네스가 수정을 실행합니다'],
  ] : []),
  [['tools', 'obs', 'ctx'], 'obs', '검증 통과', 'obs', '관찰', 'check: 일정·장소·준비물 일치 ✓', 1, 0, '다시 확인 → <b style="color:#34d399">통과</b>'],
  [['ctx', 'llm', 'call', 'guard'], 'guard', '주문서: 발송', 'out', 'LLM 출력 → 가드레일', '{"tool":"send_message","to":"4학년 학부모"} → 승인 필요', 1, 'hold', '발송은 위험한 행동이라 <b>차단기(가드레일)</b>에서 멈춥니다. 선생님 승인이 필요합니다'],
  [['guard', 'tools'], 'tools', '발송 완료', 'obs', '승인 후 실행', '학부모 알림 발송 완료 · 사람에게 보고', 1, 0, '승인되자 차단기가 열리고 <b>발송</b>. 끝나면 사람에게 보고합니다']
];

let run = 0, errOn = false, ctxN = 0, moving = null, idx = 0, busy = false, holdRes = null, focus = null;
const alive = t => t === run;
const wait = ms => new Promise(r => setTimeout(r, ms));
const setCtx = n => { ctxN = n; const pct = Math.min(100, Math.round(n / 10 * 100)); $('hnCtx').style.width = pct + '%'; $('hnCtxN').textContent = pct + '%'; sheets.forEach((s, i) => s.visible = i < n); };
function travel(a, b, label, t, cls) {
  const e = E[a + '>' + b]; if (!e) return Promise.resolve();
  paint(pTex, label, '', PCOL[cls] || '#22d3ee');
  return new Promise(res => { moving = { e, t0: performance.now(), dur: 1300, res, label, tok: t, col: new THREE.Color(PCOL[cls] || '#22d3ee') }; });
}
const steps = () => SCRIPT(errOn);
function setBtn() { const n = steps().length; $('hnRun').textContent = idx >= n ? '✓ 완료' : idx === 0 ? '▶ 시작' : `▶ 다음 단계 (${idx}/${n})`; $('hnRun').disabled = busy || idx >= n || !!holdRes; }
async function next() {
  if (busy || holdRes) return; const S = steps(); if (idx >= S.length) return;
  const t = run; busy = true; setBtn(); setMode('raw'); if (idx === 0) raw.innerHTML = '';
  const [path, k, head, cls, tag, txt, add, hold, capt] = S[idx];
  cap.innerHTML = `<i>${idx + 1}</i>${capt}`; cap.classList.add('show');
  for (const n in N) N[n].lb.classList.toggle('on', path.includes(n));
  for (let i = 0; i < path.length - 1; i++) { focus = path[i + 1]; await travel(path[i], path[i + 1], head, t, cls); if (!alive(t)) return; N[path[i + 1]].pulse = 1; }
  focus = N[k] ? k : path[path.length - 1]; (N[k] || N.llm).pulse = 1;
  if (k === 'obs') N.obs.g.userData.flashT = 1;
  if (ctxN + add > 10) { log('in', '하네스: 컨텍스트 압축', '오래된 기록을 요약해 공간 확보'); setCtx(4); }
  log(cls, tag, txt); if (add) { setCtx(ctxN + add); const s = sheets[Math.min(9, ctxN - 1)]; s.material[2] = new THREE.MeshStandardMaterial({ map: s.userData.papers[cls] || s.userData.papers.in, roughness: .85 }); }
  ERA.forEach(([, , ek], i) => S.slice(0, idx + 1).some(s => s[1] === ek) && $('hnEra').children[i].classList.add('on'));
  idx++;
  if (hold) {
    N.guard.g.userData.hold = true; const b = document.createElement('button'); b.className = 'primary'; b.textContent = '승인'; b.id = 'hnOk'; $('hnRun').after(b);
    await new Promise(r => { holdRes = r; b.onclick = r; window.__hn.approve = r; setBtn(); }); b.remove(); holdRes = null;
    if (!alive(t)) return; N.guard.g.userData.hold = false; N.guard.g.userData.open = 1; log('obs', '사람', '승인했습니다');
    busy = false; return next();
  }
  busy = false; setBtn();
  if (idx >= S.length) { cap.innerHTML = '<i>✓</i>AI는 <b>글자만</b> 썼습니다. 실행·확인·반복은 모두 <b>하네스</b>가 했습니다'; for (const n in N) N[n].lb.classList.remove('on'); focus = null; }
}
$('hnRun').onclick = () => next();
$('hnStep').textContent = '↺ 처음부터'; $('hnStep').onclick = () => reset();
$('hnErr').onclick = e => { errOn = !errOn; e.target.classList.toggle('on', errOn); if (idx === 0) setBtn(); };
function reset() { run++; moving = null; busy = false; if (holdRes) holdRes(); holdRes = null; idx = 0; focus = null; packet.visible = false; pkt.classList.remove('show'); cap.classList.remove('show'); setCtx(0); raw.innerHTML = '';
  $('hnOk')?.remove(); for (const n in N) N[n].lb.classList.remove('on'); $('hnEra').querySelectorAll('span').forEach(s => s.classList.remove('on'));
  Object.assign(N.guard.g.userData, { hold: false, open: 0 }); intro(); setMode('card'); setBtn(); }

// ---------- 상호작용 ----------
const ray = new THREE.Raycaster(), mp = new THREE.Vector2();
let drag = null, rotY = 0, rotX = 0;
const toLocal = e => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
function pick(e) { const [x, y] = toLocal(e); mp.set(x * 2 - 1, -(y * 2 - 1)); ray.setFromCamera(mp, cam); const h = ray.intersectObjects(pickables, false)[0]; return h ? h.object.userData.k : null; }
view.addEventListener('pointerdown', e => { if (e.target.closest('.hn-lb')) return; drag = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX, m: 0 }; });
addEventListener('pointermove', e => {
  if (!slide.classList.contains('active')) return;
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m = Math.max(drag.m, Math.abs(dx) + Math.abs(dy)); rotY = drag.ry + dx * .004; rotX = Math.max(-.25, Math.min(.3, drag.rx + dy * .003)); }
  else if (e.target instanceof Node && view.contains(e.target)) { const k = pick(e); view.style.cursor = k && k !== 'harness' ? 'pointer' : 'grab'; }
});
addEventListener('pointerup', e => { if (drag && drag.m < 6 && e.target instanceof Node && view.contains(e.target)) { const k = pick(e); if (k) select(k); } drag = null; });

// ---------- 렌더 루프 ----------
const v = new THREE.Vector3(), camT = new THREE.Vector3(), lookT = new THREE.Vector3(), look = LOOK0.clone(), tmp = new THREE.Vector3();
let raf = 0, last = 0, time = 0, enterT = 0;
function place() {
  for (const k in N) { const n = N[k]; v.copy(n.p); v.y += n.lbY; v.applyMatrix4(root.matrixWorld).project(cam);
    n.lb.style.left = (v.x + 1) / 2 * 100 + '%'; n.lb.style.top = (1 - v.y) / 2 * 100 + '%';
    n.lb.style.opacity = focus && k !== 'harness' ? (n.lb.classList.contains('on') || k === focus ? 1 : .35) : 1; }
}
function frame(now) {
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; time += dt; enterT += dt;
  if (!drag) rotY += (Math.sin(time * .2) * .06 - rotY) * .01;
  root.rotation.y = rotY;
  // 카메라: 진행 중이면 해당 부품 쪽으로 다가감
  const intro = Math.min(1, enterT / 2.2), ie = 1 - (1 - intro) ** 3;
  if (focus && N[focus] && focus !== 'harness') { tmp.copy(N[focus].p).applyMatrix4(root.matrixWorld); lookT.copy(LOOK0).lerp(tmp, .45); camT.copy(CAM0).multiplyScalar(.82).add(tmp.clone().multiplyScalar(.3)); }
  else { lookT.copy(LOOK0); camT.copy(CAM0); }
  camT.y += rotX * 10; camT.z -= rotX * 4; camT.add(tmp.set(0, (1 - ie) * 10, (1 - ie) * 8));
  cam.position.lerp(camT, Math.min(1, dt * 2.2)); look.lerp(lookT, Math.min(1, dt * 2.2)); cam.lookAt(look);
  // 스포트라이트
  if (focus && N[focus]) { tmp.copy(N[focus].p).applyMatrix4(root.matrixWorld); spot.target.position.lerp(tmp, Math.min(1, dt * 4)); spot.position.set(spot.target.position.x - 2, 14, spot.target.position.z + 4); spot.intensity += (420 - spot.intensity) * dt * 3; }
  else spot.intensity += (0 - spot.intensity) * dt * 3;
  sun.intensity = 2.2 - (spot.intensity / 420) * 1.2;
  // 부품 애니메이션
  for (const k in N) { const n = N[k]; n.pulse = Math.max(0, n.pulse - dt * 1.1); if (k === 'harness') continue;
    const s = 1 + Math.sin(n.pulse * Math.PI) * .08; n.g.scale.setScalar(s); }
  const L = N.llm.g.userData; L.core.material.emissiveIntensity = 1.2 + N.llm.pulse * 6 + Math.sin(time * 2) * .3; L.lamp.intensity = 6 + N.llm.pulse * 30; L.chip.rotation.y += dt * (.2 + N.llm.pulse * 3);
  N.call.g.userData.led.emissiveIntensity = 1 + N.call.pulse * 6;
  printOut.m.visible = N.call.pulse > .05; printOut.m.position.z = .3 + (1 - N.call.pulse) * .9;
  N.tools.g.userData.lid.rotation.x = -N.tools.pulse * .7; N.tools.g.userData.lid.position.z = -N.tools.pulse * .3;
  N.mcp.g.userData.sockets.forEach((m, i) => m.emissiveIntensity = .4 + N.mcp.pulse * 5 * (.5 + .5 * Math.sin(time * 10 + i * 2)));
  const O = N.obs.g.userData; O.flashT = Math.max(0, (O.flashT || 0) - dt * 2); O.flash.emissiveIntensity = O.flashT > .7 ? 25 : O.flashT * 2;
  const Gd = N.guard.g.userData; Gd.open = Gd.hold ? 0 : Math.max(0, Gd.open - dt * .25);
  Gd.arm.rotation.z += ((Gd.open > .05 ? 1.35 : 0) - Gd.arm.rotation.z) * Math.min(1, dt * 4);
  Gd.lamp.color.set(Gd.hold ? (Math.sin(time * 9) > 0 ? 0xf87171 : 0x401010) : 0x34d399); Gd.lamp.emissive.copy(Gd.lamp.color);
  board.userData.strip.emissiveIntensity = .7 + Math.sin(time * 1.4) * .2 + N.harness.pulse * 3;
  for (const id in E) { const m = E[id].mat; if (moving && moving.e.mat === m) continue; m.emissive.lerp(cableOff.clone().multiplyScalar(0), Math.min(1, dt * 2)); m.color.lerp(cableOff, Math.min(1, dt * 2)); }
  // 메신저 카드 이동
  if (moving) {
    const { e, t0, dur, res, label, tok, col } = moving; const k = Math.min(1, (now - t0) / dur);
    if (!alive(tok)) { moving = null; res(); }
    else { const kk = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, u = e.dir > 0 ? kk : 1 - kk, p = e.curve.getPoint(u), p2 = e.curve.getPoint(Math.min(1, Math.max(0, u + .02 * e.dir)));
      packet.visible = true; packet.position.copy(p); packet.lookAt(p2.applyMatrix4(root.matrixWorld)); packet.rotateY(Math.PI / 2); packet.rotation.z = Math.sin(k * Math.PI) * .25;
      pLight.color.copy(col); pLight.intensity = 14; e.mat.emissive.copy(col).multiplyScalar(1.6); e.mat.color.copy(col);
      v.copy(p).applyMatrix4(root.matrixWorld).project(cam); pkt.style.left = (v.x + 1) / 2 * 100 + '%'; pkt.style.top = (1 - v.y) / 2 * 100 + '%'; pkt.textContent = label; pkt.style.background = '#' + col.getHexString(); pkt.classList.add('show');
      if (k >= 1) { moving = null; res(); } }
  } else { pkt.classList.remove('show'); packet.visible = false; }
  renderer.render(scene, cam); if (window.__hnProbe) { window.__hnProbe(cv); window.__hnProbe = null; } root.updateMatrixWorld(); place();
  raf = requestAnimationFrame(frame);
}
HOOKS['s-hn'] = {
  enter() { reset(); last = 0; enterT = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
  leave() { cancelAnimationFrame(raf); reset(); }
};
intro(); setBtn();
window.__hn = { next, select, reset, get ctx() { return ctxN; }, get idx() { return idx; }, approve: null, _d: { root, cam, CAM0, LOOK0 } };
if (slide.classList.contains('active')) HOOKS['s-hn'].enter();
