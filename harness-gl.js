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

// ---------- 장면 (GPU 입자 · 셰이더 발광 — 표지/은하와 같은 방식) ----------
const W = 1400, H = 1080;
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, powerPreference: 'high-performance' });
const PR = Math.min(devicePixelRatio, 1.5); renderer.setPixelRatio(PR); renderer.setSize(W, H, false);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
cam.position.set(0, 3.2, 29); cam.lookAt(0, -.6, 0);
const root = new THREE.Group(); root.scale.setScalar(.86); scene.add(root);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
const COL = c => new THREE.Color(c);

const VS = `attribute vec3 aStart; attribute float aSize, aDelay, aSeed, aK;
uniform float uScale, uForm, uTime, uPR, uPulse, uHold, uFill, uMode, uOp, uUseCol, uDir; uniform vec3 uCol;
varying vec3 vC; varying float vA, vH;
void main(){ float k = smoothstep(aDelay, aDelay + .5, uForm); vec3 p = mix(aStart, position, k);
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  float tw = .72 + .28 * sin(uTime * 2.3 + aSeed * 50.);
  float a = (.2 + .8 * k) * tw * (1. + uPulse * 1.4);
  if (uMode == 1.) a *= smoothstep(aK * 10. - .2, aK * 10. + .2, uFill) * .9 + .1 * step(.99, aSeed);
  if (uMode == 2.) { float f = fract(aK * 7. - uTime * .55 * uDir); a *= .55 + 2.2 * pow(f, 6.); }
  if (uMode == 3.) a *= 1. + uHold * (1. + sin(uTime * 14.));
  vH = uHold; vC = mix(color, uCol, uUseCol); vA = a * uOp;
  gl_PointSize = aSize * uPR * (uScale / -mv.z) * (1. + uPulse * .7); }`;
const FS = `varying vec3 vC; varying float vA, vH; void main(){ vec2 c = gl_PointCoord - .5; float d = dot(c, c) * 4.;
  float core = exp(-d * 14.), halo = exp(-d * 3.) * .6; float a = (core + halo) * vA * 1.7;
  vec3 col = mix(vC, vec3(1., .35, .3), vH * .45); gl_FragColor = vec4(mix(col, vec3(1.), core * .55) * a, a); }`;
const G = { uScale: { value: 120 }, uForm: { value: 0 }, uTime: { value: 0 }, uPR: { value: PR } };
function cloud(b, o = {}) {
  const n = b.S.length, g = new THREE.BufferGeometry(), st = new Float32Array(n * 3), dl = new Float32Array(n), sd = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = rnd() * 6.283, z = rnd() * 2 - 1, r = 9 + rnd() * 18, q = Math.sqrt(1 - z * z);
    st.set([b.P[i * 3] + Math.cos(a) * q * r, b.P[i * 3 + 1] + z * r * .6, b.P[i * 3 + 2] + Math.sin(a) * q * r], i * 3); dl[i] = rnd() * .5; sd[i] = rnd(); }
  const A = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a, s));
  A('position', new Float32Array(b.P), 3); A('color', new Float32Array(b.C), 3); A('aSize', new Float32Array(b.S), 1); A('aK', new Float32Array(b.K), 1);
  A('aStart', st, 3); A('aDelay', dl, 1); A('aSeed', sd, 1);
  const u = { ...G, uPulse: { value: 0 }, uHold: { value: 0 }, uFill: { value: 0 }, uMode: { value: o.mode || 0 }, uOp: { value: o.op ?? 1 }, uUseCol: { value: o.useCol || 0 }, uDir: { value: 1 }, uCol: { value: COL(o.col || '#ffffff') } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; return pts;
}
const Bf = () => ({ P: [], C: [], S: [], K: [] });
const add = (b, x, y, z, c, s, k = 0) => { b.P.push(x, y, z); b.C.push(c.r, c.g, c.b); b.S.push(s); b.K.push(k); };
const jit = (c, a = .12) => c.clone().offsetHSL((rnd() - .5) * a, 0, (rnd() - .5) * .15);

// ---------- 부품 ----------
const N = {}, pickables = [];
function node(k, pos, group, lbOff = -1.9, big, r = 1.6) {
  group.position.set(...pos); root.add(group);
  const px = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ visible: false })); px.userData.k = k; group.add(px); pickables.push(px);
  const lb = document.createElement('div'); lb.className = 'hn-lb' + (big ? ' big' : '');
  lb.innerHTML = `<b>${T[k][1].split(' (')[0].split(' · ')[0]}</b><span>${T[k][0].split(' · ')[0]}</span>`;
  lb.onclick = () => select(k); labels.appendChild(lb);
  N[k] = { g: group, p: new THREE.Vector3(...pos), lb, off: lbOff, pulse: 0, mats: [] };
  group.traverse(o => o.isPoints && N[k].mats.push(o.material));
}
const ring = (b, r, n, c, s, tilt = 0, jt = .05) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; add(b, Math.cos(a) * r + gauss() * jt, Math.sin(a) * r * Math.sin(tilt) + gauss() * jt, Math.sin(a) * r * Math.cos(tilt) + gauss() * jt, jit(c), s); } };
const seg = (b, A, B, n, c, s, jt = .03) => { for (let i = 0; i < n; i++) { const t = rnd(); add(b, A[0] + (B[0] - A[0]) * t + gauss() * jt, A[1] + (B[1] - A[1]) * t + gauss() * jt, A[2] + (B[2] - A[2]) * t + gauss() * jt, jit(c, .06), s); } };
const boxEdges = (b, w, h, d, n, c, s) => { const x = w / 2, y = h / 2, z = d / 2, V = [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]];
  [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => seg(b, V[i], V[j], n, c, s)); };
const BIG = matchMedia('(max-width:1200px)').matches ? .55 : 1;

// 두뇌(LLM): 성운 구 + 백색 코어 + 궤도 입자 고리 2개
{ const g = new THREE.Group(), b = Bf(), cv1 = COL('#8b5cf6'), cv2 = COL('#e9e3ff'), cv3 = COL('#22d3ee');
  for (let i = 0; i < 7000 * BIG; i++) { const t = Math.pow(rnd(), 1.8), r = t * 2.1, a = rnd() * 6.283, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z);
    add(b, Math.cos(a) * q * r, z * r, Math.sin(a) * q * r, t < .25 ? cv2 : jit(cv1.clone().lerp(COL('#f472b6'), rnd() * .35)), t < .25 ? 3.4 + rnd() * 2 : 1.4 + rnd() * 2.2); }
  const core = cloud(b); g.add(core);
  const rings = [[2.9, 1.15, cv3], [3.3, -.55, COL('#c4b5fd')]].map(([r, tl, c]) => { const rb = Bf(); ring(rb, r, 1300 * BIG, c, 1.6 + rnd(), 0, .07);
    const p = cloud(rb); const h = new THREE.Group(); h.add(p); h.rotation.x = tl; h.rotation.z = tl * .4; g.add(h); return p; });
  g.userData.spin = [core]; g.userData.rings = rings; node('llm', [0, .8, 0], g, -3.6, true, 2.4); }
// 컨텍스트 창: 입자 상자 — 대화가 쌓일수록 아래부터 채워짐
const slabs = [], ctxFill = Array(10).fill(false);
for (let i = 0; i < 10; i++) slabs.push({ set visible(v) { ctxFill[i] = v; } });
{ const g = new THREE.Group(), e = Bf(), f = Bf(), cg = COL('#34d399'), cy = COL('#fbbf24');
  boxEdges(e, 2.6, 3.4, 1.6, 70, cg, 2.2); g.add(cloud(e, { op: .8 }));
  for (let i = 0; i < 3200 * BIG; i++) { const k = rnd(); add(f, (rnd() - .5) * 2.3, -1.6 + k * 3.2, (rnd() - .5) * 1.3, k < .2 ? jit(cy) : jit(cg), 1.4 + rnd() * 1.8, k); }
  const fill = cloud(f, { mode: 1 }); g.add(fill); g.userData.fill = fill; g.rotation.y = .35; node('ctx', [-6, -.6, 0], g, -2.6, false, 2); }
// 시스템 프롬프트: 떠 있는 빛의 문서 3장 (줄글 = 점선)
{ const g = new THREE.Group(), b = Bf(), c = COL('#fbbf24');
  for (let s = 0; s < 3; s++) { const ox = s * .25, oy = s * .25, oz = -s * .35;
    boxEdges(b, 1.8, 1.2, 0, 22, c, 1.8); for (let i = b.S.length - 12 * 22; i < b.S.length; i++) { b.P[i * 3] += ox; b.P[i * 3 + 1] += oy; b.P[i * 3 + 2] += oz; }
    for (let l = 0; l < 4; l++) { const w = .6 + rnd() * .7; seg(b, [-.7 + ox, .35 - l * .22 + oy, oz], [-.7 + w + ox, .35 - l * .22 + oy, oz], 26, COL('#fde68a'), 1.5, .01); } }
  g.add(cloud(b)); g.rotation.set(-.2, .5, .08); node('sys', [-9.3, 2.2, -1], g, -1.6, false, 1.3); }
// 장기 메모리: 빛 원반 4층
{ const g = new THREE.Group(), b = Bf(), c = COL('#60a5fa');
  for (let l = 0; l < 4; l++) for (let i = 0; i < 380; i++) { const a = rnd() * 6.283, r = i < 220 ? 1 : Math.sqrt(rnd()) * .95; add(b, Math.cos(a) * r, l * .36 + gauss() * .03, Math.sin(a) * r, jit(i < 220 ? COL('#bfdbfe') : c), i < 220 ? 1.8 : 1.2); }
  g.add(cloud(b)); g.rotation.x = .25; node('mem', [-2.4, -5.6, -.5], g, -1.2, false, 1.3); }
// 목표: 빛나는 팔면체 결정 + 코어
{ const g = new THREE.Group(), b = Bf(), c = COL('#fbbf24'), V = [[1, 0, 0], [-1, 0, 0], [0, 1.5, 0], [0, -1.5, 0], [0, 0, 1], [0, 0, -1]];
  [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2]].forEach(([i, j]) => seg(b, V[i], V[j], 40, c, 2, .02));
  for (let i = 0; i < 500; i++) { const r = Math.pow(rnd(), 2) * .6, a = rnd() * 6.283, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z); add(b, Math.cos(a) * q * r, z * r * 1.3, Math.sin(a) * q * r, COL('#fff1a8'), 2.5 + rnd() * 2); }
  const p = cloud(b); g.add(p); g.userData.spin = [p]; node('goal', [-9.6, -4.2, 0], g, -2.3, false, 1.4); }
// 도구 호출: 빛으로 쓴 JSON 주문서 카드
{ const g = new THREE.Group(), b = Bf(), c = COL('#22d3ee');
  boxEdges(b, 1.7, 2.1, 0, 34, c, 2);
  seg(b, [-.6, .75, 0], [-.6, .45, 0], 10, c, 2.2); seg(b, [-.6, .75, 0], [-.45, .75, 0], 6, c, 2.2); seg(b, [-.6, -.75, 0], [-.6, -.45, 0], 10, c, 2.2); seg(b, [-.6, -.75, 0], [-.45, -.75, 0], 6, c, 2.2);
  [['#fbbf24', .9], ['#a78bfa', 1.1], ['#34d399', .7], ['#a78bfa', 1], ['#fbbf24', .6]].forEach(([col, w], i) => seg(b, [-.35, .45 - i * .22, 0], [-.35 + w, .45 - i * .22, 0], 34, COL(col), 1.7, .012));
  const p = cloud(b); g.add(p); g.rotation.y = -.3; node('call', [4.6, 3.3, 0], g, -1.9, false, 1.4); }
// 도구: 중심 허브 + 공전하는 4개의 입자 위성 + 궤도
{ const g = new THREE.Group(), hb = Bf(), cols = ['#22d3ee', '#f472b6', '#34d399', '#fbbf24'];
  for (let i = 0; i < 600; i++) { const r = Math.pow(rnd(), 2) * .55, a = rnd() * 6.283, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z); add(hb, Math.cos(a) * q * r, z * r, Math.sin(a) * q * r, COL('#ffffff'), 2 + rnd() * 2); }
  ring(hb, 1.6, 500, COL('#8b93b8'), 1.2, 0, .03); g.add(cloud(hb));
  g.userData.orbit = cols.map(col => { const sb = Bf(), c = COL(col); for (let i = 0; i < 420; i++) { const r = Math.pow(rnd(), 1.5) * .45, a = rnd() * 6.283, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z); add(sb, Math.cos(a) * q * r, z * r, Math.sin(a) * q * r, jit(c), 1.6 + rnd() * 2.2); }
    const p = cloud(sb); g.add(p); return p; });
  node('tools', [8, -.2, 0], g, -2.4, false, 1.8); }
// MCP: 규격 커넥터 (입자 본체 + 4개 핀)
{ const g = new THREE.Group(), b = Bf(), c = COL('#a78bfa');
  boxEdges(b, 1.6, .8, .9, 30, c, 2); for (let i = 0; i < 500; i++) add(b, (rnd() - .5) * 1.5, (rnd() - .5) * .7, (rnd() - .5) * .8, jit(c), 1.1);
  for (let i = 0; i < 4; i++) seg(b, [-.45 + i * .3, .4, 0], [-.45 + i * .3, .95, 0], 24, COL('#fde68a'), 2.2, .02);
  g.add(cloud(b)); g.rotation.set(.3, -.5, 0); node('mcp', [9.4, -4.4, 0], g, -1.5, false, 1.2); }
// 관찰(눈): 동공 + 홍채 입자 + 회전 조리개 고리
{ const g = new THREE.Group(), b = Bf(), c = COL('#34d399');
  for (let i = 0; i < 1600; i++) { const a = rnd() * 6.283, r = .35 + Math.pow(rnd(), .7) * .55; add(b, Math.cos(a) * r, Math.sin(a) * r, gauss() * .05, jit(r < .5 ? COL('#a7f3d0') : c), 1.3 + rnd() * 1.6); }
  const eye = cloud(b); g.add(eye); const rb = Bf(); ring(rb, 1.25, 700, c, 2, Math.PI / 2, .03); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; seg(rb, [Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0], [Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0], 10, COL('#a7f3d0'), 1.8, .01); }
  const rp = cloud(rb); const rh = new THREE.Group(); rh.add(rp); g.add(rh); g.userData.rings = [rh]; node('obs', [3.4, -4.6, 0], g, -2, false, 1.5); }
// 가드레일: 육각 에너지 방패 (보류 시 붉게 깜빡임)
{ const g = new THREE.Group(), b = Bf(), c = COL('#fbbf24'), V = [...Array(6)].map((_, i) => [Math.cos(i / 6 * 6.283 + Math.PI / 6) * 1.15, Math.sin(i / 6 * 6.283 + Math.PI / 6) * 1.15, 0]);
  V.forEach((p, i) => { seg(b, p, V[(i + 1) % 6], 60, c, 2.4, .015); seg(b, p.map(x => x * .7), V[(i + 1) % 6].map(x => x * .7), 30, COL('#fde68a'), 1.6, .01); });
  for (let i = 0; i < 700; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 1; add(b, Math.cos(a) * r, Math.sin(a) * r, gauss() * .04, jit(c), 1); }
  const p = cloud(b, { mode: 3 }); g.add(p); g.userData.shield = p; node('guard', [10, 3.6, 0], g, -1.8, false, 1.4); }
// 하네스: 둥근 사각 경계를 따라 흐르는 입자 띠 + 얇은 성운 막
const hFrame = new THREE.Group();
{ const sh = new THREE.Shape(), [x0, y0, x1, y1, r] = [-11, -7.4, 11.4, 5.4, .8];
  sh.moveTo(x0 + r, y0); sh.lineTo(x1 - r, y0); sh.quadraticCurveTo(x1, y0, x1, y0 + r); sh.lineTo(x1, y1 - r); sh.quadraticCurveTo(x1, y1, x1 - r, y1);
  sh.lineTo(x0 + r, y1); sh.quadraticCurveTo(x0, y1, x0, y1 - r); sh.lineTo(x0, y0 + r); sh.quadraticCurveTo(x0, y0, x0 + r, y0);
  const pts = sh.getSpacedPoints(4000 * BIG | 0), b = Bf(), c1 = COL('#8b5cf6'), c2 = COL('#22d3ee');
  pts.forEach((p, i) => { const t = i / pts.length; add(b, p.x + gauss() * .05, p.y + gauss() * .05, -2 + gauss() * .08, c1.clone().lerp(c2, .5 + .5 * Math.sin(t * 12.566)), 1.6 + rnd() * 1.6, t); });
  const fr = cloud(b, { mode: 2 }); fr.material.uniforms.uDir.value = -1; hFrame.add(fr); hFrame.userData.tube = fr;
  const m = Bf(); for (let i = 0; i < 2600 * BIG; i++) add(m, x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), -2.4 - rnd() * .6, jit(COL('#3b2a7a'), .2), 1.2 + rnd() * 2.5);
  hFrame.add(cloud(m, { op: .35 })); }
root.add(hFrame); hFrame.position.set(0, 0, 0);
{ const lb = document.createElement('div'); lb.className = 'hn-lb'; lb.innerHTML = `<b>${T.harness[1]}</b><span>${T.harness[0]}</span>`; lb.onclick = () => select('harness'); labels.appendChild(lb);
  N.harness = { g: hFrame, p: new THREE.Vector3(), lb, off: 0, pulse: 0, mats: [], lbPos: new THREE.Vector3(-8.6, 5.4, -2) }; }

// ---------- 연결선: 베지어 곡선 위를 흐르는 입자 ----------
const E = {};
const EDGES = [['goal', 'ctx'], ['sys', 'ctx'], ['mem', 'ctx'], ['ctx', 'llm'], ['llm', 'call'], ['call', 'tools'], ['tools', 'obs'], ['obs', 'ctx'], ['call', 'guard'], ['guard', 'tools'], ['tools', 'mcp']];
const base = COL('#8b5cf6');
EDGES.forEach(([a, b]) => {
  const A = N[a].p, B = N[b].p, M = A.clone().lerp(B, .5); M.z += 2.2;
  const curve = new THREE.QuadraticBezierCurve3(A, M, B), bb = Bf(), n = Math.round(curve.getLength() * 55);
  for (let i = 0; i < n; i++) { const t = i / n, p = curve.getPoint(t); add(bb, p.x + gauss() * .05, p.y + gauss() * .05, p.z + gauss() * .05, COL('#ffffff'), 1.3 + rnd() * 1.4, t); }
  const pts = cloud(bb, { mode: 2, useCol: 1, col: '#8b5cf6', op: .85 }); root.add(pts);
  const mat = { get color() { return pts.material.uniforms.uCol.value; }, get opacity() { return pts.material.uniforms.uOp.value; }, set opacity(v) { pts.material.uniforms.uOp.value = v; }, u: pts.material.uniforms };
  E[a + '>' + b] = { curve, mat, dir: 1 }; E[b + '>' + a] = { curve, mat, dir: -1 };
});
// 배경 별 (깊이감)
{ const b = Bf(); for (let i = 0; i < 3000 * BIG; i++) add(b, (rnd() - .5) * 80, (rnd() - .5) * 46, -8 - rnd() * 40, jit(COL(rnd() < .7 ? '#c7d4ff' : '#b79cff'), .1), 1 + rnd() * 2.6);
  const s = cloud(b, { op: .55 }); scene.add(s); }
// 패킷: 혜성 (머리 + 입자 꼬리)
const packet = new THREE.Group();
{ const b = Bf(); for (let i = 0; i < 260; i++) { const r = Math.pow(rnd(), 2) * .35, a = rnd() * 6.283, z = rnd() * 2 - 1, q = Math.sqrt(1 - z * z); add(b, Math.cos(a) * q * r, z * r, Math.sin(a) * q * r, i < 60 ? COL('#ffffff') : jit(COL('#22d3ee')), 3 + rnd() * 4); }
  packet.add(cloud(b)); packet.visible = false; root.add(packet); }
const TRAIL = 90, trailPos = new Float32Array(TRAIL * 3), trailGeo = new THREE.BufferGeometry();
{ const C = new Float32Array(TRAIL * 3), S = new Float32Array(TRAIL), c = COL('#22d3ee'); for (let i = 0; i < TRAIL; i++) { const f = 1 - i / TRAIL; C.set([c.r * f + .2 * f, c.g * f, c.b * f], i * 3); S[i] = 7 * f + 1; }
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3)); trailGeo.setAttribute('color', new THREE.BufferAttribute(C, 3)); trailGeo.setAttribute('aSize', new THREE.BufferAttribute(S, 1));
  ['aStart'].forEach(k => trailGeo.setAttribute(k, new THREE.BufferAttribute(trailPos, 3)));
  trailGeo.setAttribute('aDelay', new THREE.BufferAttribute(new Float32Array(TRAIL), 1)); trailGeo.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(TRAIL), 1)); trailGeo.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(TRAIL), 1)); }
const trailMat = new THREE.ShaderMaterial({ uniforms: { ...G, uForm: { value: 1 }, uPulse: { value: 0 }, uHold: { value: 0 }, uFill: { value: 0 }, uMode: { value: 0 }, uOp: { value: 0 }, uUseCol: { value: 0 }, uDir: { value: 1 }, uCol: { value: COL('#fff') } }, vertexShader: VS, fragmentShader: FS, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const trail = new THREE.Points(trailGeo, trailMat); trail.frustumCulled = false; root.add(trail);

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
  card.innerHTML = `<div class="en">Agent Harness</div><h3>부품을 눌러 보세요</h3><p class="hint">3D 부품이나 이름을 클릭하면 용어 설명이 나옵니다. 드래그하면 회전합니다.<br><br>▶ <b>임무 실행</b>을 누르면 빛 패킷이 실제 순서대로 움직입니다.</p>
  <div class="hn-pick">${Object.keys(T).map(k => `<button data-k="${k}">${T[k][1].split(' (')[0]}</button>`).join('')}</div>`;
  card.querySelector('.hn-pick').onclick = e => { const b = e.target.closest('button'); b && select(b.dataset.k); };
}
function setMode(m) { panel.classList.toggle('raw', m === 'raw'); panel.querySelectorAll('.hn-tab button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); }
panel.querySelector('.hn-tab').onclick = e => { const b = e.target.closest('button'); b && setMode(b.dataset.m); };
const log = (cls, tag, txt) => { raw.insertAdjacentHTML('beforeend', `<div class="${cls}"><i>${tag}</i>${txt.replace(/</g, '&lt;')}</div>`); while (raw.children.length > 7) raw.firstChild.remove(); };

// ---------- 시뮬레이션 시나리오 ----------
// [경로, 카드키, 패킷 라벨, 로그종류, 로그태그, 로그내용, 컨텍스트 증가]
const SCRIPT = err => [
  [['goal', 'ctx'], 'goal', '목표', 'in', '사람 → 하네스', '"다음 주 체험학습 안내장 만들어서 학부모님께 보내 줘"', 1],
  [['sys', 'ctx'], 'sys', '시스템 프롬프트', 'in', '하네스가 덧붙임', 'system: 교사 비서. 도구 = calendar, search, file, send. 발송 전 승인 필수.', 1],
  [['mem', 'ctx'], 'mem', 'AGENTS.md', 'in', '장기 메모리 읽기', '"우리 학교 안내장 양식 = hwpx, 존댓말"', 1],
  [['ctx', 'llm'], 'llm', '추론', 'out', 'LLM 생각', '먼저 날짜를 확인해야겠다.', 0],
  [['llm', 'call'], 'call', 'calendar.search', 'out', 'LLM 출력 (글자일 뿐!)', '{"tool":"calendar.search","query":"4학년 현장체험학습"}', 1],
  [['call', 'tools'], 'tools', '실행', 'in', '하네스가 실제 실행', 'calendar API 호출…', 0],
  [['tools', 'obs', 'ctx'], 'obs', '관찰', 'obs', '결과 → 컨텍스트', '11/18(수) 09:00~14:30 · 국립생물자원관', 1],
  [['ctx', 'llm', 'call'], 'loop', 'file.write', 'out', 'LLM 출력', '{"tool":"file.write","path":"안내장.hwpx","body":"…귀가 15:30…"}', 1],
  [['call', 'tools', 'mcp'], 'mcp', 'MCP', 'in', 'MCP 서버로 실행', 'hwp-mcp → 안내장.hwpx 저장', 0],
  ...(err ? [
    [['tools', 'obs', 'ctx'], 'obs', '오류!', 'bad', '관찰: 검증 실패', 'check: 귀가 15:30 ≠ 일정 14:30 ✗', 1],
    [['ctx', 'llm', 'call'], 'loop', '스스로 수정', 'out', 'LLM 생각 → 출력', '시간이 틀렸다. {"tool":"file.edit","replace":"15:30→14:30"}', 1],
    [['call', 'tools'], 'tools', '재실행', 'in', '하네스 실행', 'file.edit 적용', 0],
  ] : []),
  [['tools', 'obs', 'ctx'], 'obs', '검증 통과', 'obs', '관찰', 'check: 일정·장소·준비물 일치 ✓', 1],
  [['ctx', 'llm', 'call', 'guard'], 'guard', 'send_message', 'out', 'LLM 출력 → 가드레일', '{"tool":"send_message","to":"4학년 학부모"} → ⛔ 승인 필요', 1, 'hold'],
  [['guard', 'tools'], 'tools', '발송', 'obs', '승인 후 실행', '학부모 알림 발송 완료 · 사람에게 보고', 1]
];

let run = 0, stepMode = false, stepRes = null, errOn = false, ctxN = 0, moving = null, highlight = {};
const alive = t => t === run;
const wait = ms => new Promise(r => setTimeout(r, ms));
const setCtx = n => { ctxN = n; const pct = Math.min(100, Math.round(n / 10 * 100)); $('hnCtx').style.width = pct + '%'; $('hnCtxN').textContent = pct + '%'; slabs.forEach((s, i) => s.visible = i < n); };
function travel(a, b, label, t) {
  const e = E[a + '>' + b]; if (!e) return Promise.resolve();
  return new Promise(res => { moving = { e, t0: performance.now(), dur: 900, res, label, tok: t }; e.mat.color.set(0x22d3ee); e.mat.opacity = .9; });
}
async function gate(t) { if (!stepMode) return wait(380); await new Promise(r => stepRes = r); stepRes = null; }
async function play() {
  const t = ++run; raw.innerHTML = ''; setCtx(0); $('hnRun').disabled = true; setMode('raw');
  $('hnEra').querySelectorAll('span').forEach(s => s.classList.remove('on'));
  const used = new Set();
  for (const [path, k, label, cls, tag, txt, add, hold] of SCRIPT(errOn)) {
    if (!alive(t)) return;
    for (let i = 0; i < path.length - 1; i++) { N[path[i + 1]].pulse = 1; await travel(path[i], path[i + 1], label, t); if (!alive(t)) return; }
    (N[k] || N.llm).pulse = 1; for (const n in N) N[n].lb.classList.toggle('on', path.includes(n));
    if (ctxN + add > 10) { log('in', '하네스: 컨텍스트 압축', '오래된 기록을 요약해 공간 확보'); setCtx(4); }
    log(cls, tag, txt); used.add(k);
    ERA.forEach(([, , ek], i) => used.has(ek) && $('hnEra').children[i].classList.add('on'));
    setCtx(ctxN + add);
    if (hold) {
      const b = document.createElement('button'); b.className = 'primary'; b.textContent = '✅ 승인'; b.id = 'hnOk'; $('hnRun').after(b);
      N.guard.g.userData.hold = true;
      await new Promise(r => { b.onclick = r; window.__hn.approve = r; }); b.remove(); N.guard.g.userData.hold = false;
      if (!alive(t)) return; continue;
    }
    await gate(t);
  }
  $('hnRun').disabled = false; for (const n in N) N[n].lb.classList.remove('on');
}
$('hnRun').onclick = () => { stepMode = false; play(); };
$('hnStep').onclick = () => { if (stepRes) return stepRes(); if (!$('hnRun').disabled) { stepMode = true; play(); } };
$('hnErr').onclick = e => { errOn = !errOn; e.target.classList.toggle('on', errOn); };
function reset() { run++; moving = null; packet.visible = false; pkt.classList.remove('show'); setCtx(0); raw.innerHTML = ''; $('hnRun').disabled = false; $('hnOk')?.remove(); stepRes = null; for (const n in N) N[n].lb.classList.remove('on'); $('hnEra').querySelectorAll('span').forEach(s => s.classList.remove('on')); N.guard.g.userData.hold = false; intro(); setMode('card'); }


// ---------- 상호작용 (클릭·드래그) ----------
const ray = new THREE.Raycaster(), mp = new THREE.Vector2();
let drag = null, rotY = 0, rotX = 0;
const toLocal = e => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
function pick(e) { const [x, y] = toLocal(e); mp.set(x * 2 - 1, -(y * 2 - 1)); ray.setFromCamera(mp, cam); const h = ray.intersectObjects(pickables, false)[0]; return h ? h.object.userData.k : null; }
view.addEventListener('pointerdown', e => { if (e.target.closest('.hn-lb')) return; drag = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX, m: 0 }; });
addEventListener('pointermove', e => {
  if (!slide.classList.contains('active')) return;
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m = Math.max(drag.m, Math.abs(dx) + Math.abs(dy)); rotY = drag.ry + dx * .004; rotX = Math.max(-.35, Math.min(.35, drag.rx + dy * .003)); }
  else if (e.target instanceof Node && view.contains(e.target)) { const k = pick(e); view.style.cursor = k ? 'pointer' : 'grab'; }
});
addEventListener('pointerup', e => { if (drag && drag.m < 6 && e.target instanceof Node && view.contains(e.target)) { const k = pick(e); if (k) select(k); } drag = null; });

// ---------- 렌더 루프 ----------
const v = new THREE.Vector3(), CY = COL('#22d3ee'); let raf = 0, last = 0, time = 0, form = 0, fillV = 0, trailOp = 0;
function place() {
  for (const k in N) { const n = N[k]; v.copy(n.lbPos || n.p); if (!n.lbPos) v.y += n.off; v.applyMatrix4(root.matrixWorld).project(cam);
    n.lb.style.left = (v.x + 1) / 2 * 100 + '%'; n.lb.style.top = (1 - v.y) / 2 * 100 + '%'; n.lb.style.opacity = Math.min(1, form * 1.6 - .4); }
}
function frame(now) {
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; time += dt;
  form = Math.min(1.6, form + dt * .55); G.uForm.value = form; G.uTime.value = time;
  if (!drag) { rotY += (Math.sin(time * .25) * .12 - rotY) * .01; }
  root.rotation.y = rotY; root.rotation.x = rotX;
  for (const k in N) { const n = N[k], u = n.g.userData;
    n.pulse = Math.max(0, n.pulse - dt * 1.2); const sp = n.pulse + (k === sel ? .35 + .25 * Math.sin(time * 4) : 0);
    n.mats.forEach(m => m.uniforms.uPulse.value = sp);
    if (k === 'harness') { u.tube.material.uniforms.uPulse.value = sp; continue; }
    n.g.scale.setScalar(1 + n.pulse * .15); n.g.position.y = n.p.y + Math.sin(time * 1.2 + n.p.x) * .12;
    u.spin && u.spin.forEach(m => { m.rotation.y += dt * .35; m.rotation.x += dt * .08; });
    u.rings && u.rings.forEach((r, i) => r.rotation.z += dt * (i ? -.7 : .5));
    u.orbit && u.orbit.forEach((m, i) => { const a = time * .9 + i * Math.PI / 2; m.position.set(Math.cos(a) * 1.6, Math.sin(a * 1.3) * .3, Math.sin(a) * 1.6); });
    if (u.shield) u.shield.material.uniforms.uHold.value = u.hold ? 1 : 0;
  }
  fillV += (ctxN - fillV) * Math.min(1, dt * 4); N.ctx.g.userData.fill.material.uniforms.uFill.value = fillV;
  for (const id in E) { const e = E[id], m = e.mat; if (moving && moving.e.mat === m) { m.u.uDir.value = moving.e.dir; continue; } m.opacity += (.85 - m.opacity) * .04; m.color.lerp(base, .04); }
  if (moving) {
    const { e, t0, dur, res, label, tok } = moving; let k = Math.min(1, (now - t0) / dur); if (!alive(tok)) { moving = null; res(); }
    else { const kk = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, p = e.curve.getPoint(e.dir > 0 ? kk : 1 - kk);
      e.mat.opacity = 2.4; packet.visible = true; packet.position.copy(p); packet.rotation.y += dt * 3; trailOp = 1;
      v.copy(p).applyMatrix4(root.matrixWorld).project(cam); pkt.style.left = (v.x + 1) / 2 * 100 + '%'; pkt.style.top = (1 - v.y) / 2 * 100 + '%'; pkt.textContent = label; pkt.classList.add('show');
      if (k >= 1) { moving = null; res(); } }
  } else { pkt.classList.remove('show'); packet.visible = false; trailOp = Math.max(0, trailOp - dt * 2); }
  if (packet.visible || trailOp > 0) { trailPos.copyWithin(3, 0, (TRAIL - 1) * 3); trailPos.set([packet.position.x, packet.position.y, packet.position.z], 0); trailGeo.attributes.position.needsUpdate = true; }
  trailMat.uniforms.uOp.value = trailOp;
  renderer.render(scene, cam); if (window.__hnProbe) { window.__hnProbe(cv); window.__hnProbe = null; } root.updateMatrixWorld(); place();
  raf = requestAnimationFrame(frame);
}
HOOKS['s-hn'] = {
  enter() { reset(); last = 0; form = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
  leave() { cancelAnimationFrame(raf); reset(); }
};
intro();
window.__hn = { play, select, reset, get ctx() { return ctxN; }, approve: null, step: () => $('hnStep').click() };
if (slide.classList.contains('active')) HOOKS['s-hn'].enter();
