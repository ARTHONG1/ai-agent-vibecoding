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

// ---------- 장면 ----------
const W = 1400, H = 1080;
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setSize(W, H, false);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
cam.position.set(0, 3.2, 29); cam.lookAt(0, -.6, 0);
const root = new THREE.Group(); root.scale.setScalar(.86); scene.add(root);
scene.add(new THREE.AmbientLight(0x6a6fa8, .9));
const key = new THREE.PointLight(0x9b7bff, 260, 40); key.position.set(-6, 8, 10); scene.add(key);
const rim = new THREE.PointLight(0x22d3ee, 220, 40); rim.position.set(8, -4, 8); scene.add(rim);
const core = new THREE.PointLight(0xb69cff, 60, 12); root.add(core);

// 발광 스프라이트 텍스처
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const glow = (color, s) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .55 })); m.scale.set(s, s, 1); return m; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .25, metalness: .35, roughness: .3, ...o });
const glass = (color, op = .22) => new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: .2, transparent: true, opacity: op, roughness: .1, metalness: .1, depthWrite: false, side: THREE.DoubleSide });
const wire = (geo, color, op = .5) => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending }));

// ---------- 부품 (모두 코드로 만든 3D 오브젝트) ----------
const N = {}, pickables = [];
function node(k, pos, group, lbOff = -1.9, big) {
  group.position.set(...pos); root.add(group);
  group.traverse(o => { if (o.isMesh) { o.userData.k = k; pickables.push(o); } });
  const lb = document.createElement('div'); lb.className = 'hn-lb' + (big ? ' big' : '');
  lb.innerHTML = `<b>${T[k][1].split(' (')[0].split(' · ')[0]}</b><span>${T[k][0].split(' · ')[0]}</span>`;
  lb.onclick = () => select(k); labels.appendChild(lb);
  N[k] = { g: group, p: new THREE.Vector3(...pos), lb, off: lbOff, pulse: 0 };
}
// 두뇌(LLM): 회전하는 다면체 + 와이어 + 발광 코어 + 궤도 링
{ const g = new THREE.Group();
  const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), std(0x7c5cff, { flatShading: true, transparent: true, opacity: .55, emissiveIntensity: .45 }));
  const w = wire(new THREE.IcosahedronGeometry(1.95, 1), 0xc4b5fd, .9), inner = new THREE.Mesh(new THREE.SphereGeometry(.9, 32, 16), new THREE.MeshBasicMaterial({ color: 0xe9e3ff }));
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(2.8, .03, 8, 120), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .7 }));
  const r2 = r1.clone(); r2.rotation.x = Math.PI / 2.3; r1.rotation.x = Math.PI / 2.8; r1.rotation.y = .5;
  g.add(ico, w, inner, r1, r2, glow(0x8b5cf6, 9)); g.userData.spin = [ico, w]; g.userData.rings = [r1, r2];
  node('llm', [0, .8, 0], g, -3.4, true); }
// 컨텍스트 창: 유리 상자 안에 쌓이는 판 (게이지와 연동)
const slabs = [];
{ const g = new THREE.Group(), box = new THREE.BoxGeometry(2.6, 3.4, 1.6);
  g.add(new THREE.Mesh(box, glass(0x34d399, .12)), wire(box, 0x34d399, .8));
  for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(2.2, .22, 1.2), std(i < 2 ? 0xfbbf24 : 0x34d399, { emissiveIntensity: .6 })); s.position.y = -1.45 + i * .32; s.visible = false; g.add(s); slabs.push(s); }
  g.rotation.y = .35; node('ctx', [-6, -.6, 0], g, -2.5); }
// 시스템 프롬프트: 떠 있는 매뉴얼 판 3장
{ const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, .06), std(0xfbbf24, { emissiveIntensity: .3 + i * .15, transparent: true, opacity: .75 })); p.position.set(i * .22, i * .22, -i * .3); g.add(p); }
  g.add(wire(new THREE.BoxGeometry(1.8, 1.2, .06), 0xfde68a, .9)); g.rotation.set(-.2, .5, .08); node('sys', [-9.3, 2.2, -1], g, -1.6); }
// 장기 메모리: 디스크 스택
{ const g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .28, 40), std(0x60a5fa, { emissiveIntensity: .35 + i * .1 })); d.position.y = i * .36; g.add(d); const dw = wire(new THREE.CylinderGeometry(1, 1, .28, 20), 0xbfdbfe, .35); dw.position.copy(d.position); g.add(dw); }
  g.rotation.x = .25; node('mem', [-2.4, -5.6, -.5], g, -1.2); }
// 목표: 빛나는 크리스털
{ const g = new THREE.Group(), o = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), std(0xfbbf24, { emissiveIntensity: .7, flatShading: true }));
  const ow = wire(new THREE.OctahedronGeometry(1.05, 0), 0xfff1a8, .8); o.scale.y = 1.5; ow.scale.y = 1.5;
  g.add(o, ow, glow(0xfbbf24, 4)); g.userData.spin = [o, ow];
  node('goal', [-9.6, -4.2, 0], g, -2.2); }
// 도구 호출: 코드 줄이 새겨진 주문서 카드
{ const g = new THREE.Group(), c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d');
  x.fillStyle = '#0b1230'; x.fillRect(0, 0, 256, 320); x.strokeStyle = '#22d3ee'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 314);
  x.font = 'bold 30px monospace'; x.fillStyle = '#22d3ee'; x.fillText('{ "tool":', 20, 60);
  [['#fbbf24', 150], ['#a78bfa', 190], ['#34d399', 120], ['#a78bfa', 170], ['#fbbf24', 100]].forEach(([col, w], i) => { x.fillStyle = col; x.fillRect(40, 100 + i * 36, w, 14); });
  x.fillStyle = '#22d3ee'; x.fillText('}', 20, 300);
  const card = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.1, .06), (() => { const s = std(0x22d3ee), f = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }); return [s, s, s, s, f, s]; })());
  g.add(card, glow(0x22d3ee, 4.5)); g.rotation.y = -.3; node('call', [4.6, 3.3, 0], g, -1.9); }
// 도구: 공전하는 공구 오브젝트들
{ const g = new THREE.Group(), cols = [0x22d3ee, 0xf472b6, 0x34d399, 0xfbbf24];
  const geos = [new THREE.BoxGeometry(.8, .8, .8), new THREE.TorusGeometry(.42, .16, 12, 32), new THREE.ConeGeometry(.45, .9, 24), new THREE.CylinderGeometry(.35, .35, .9, 24)];
  const hub = new THREE.Mesh(new THREE.SphereGeometry(.55, 24, 12), std(0xffffff, { emissiveIntensity: .8 })); g.add(hub);
  g.userData.orbit = geos.map((ge, i) => { const m = new THREE.Mesh(ge, std(cols[i], { emissiveIntensity: .5 })); g.add(m); return m; });
  g.add(new THREE.Mesh(new THREE.TorusGeometry(1.5, .02, 6, 90), new THREE.MeshBasicMaterial({ color: 0x8b93b8, transparent: true, opacity: .5 })));
  node('tools', [8, -.2, 0], g, -2.3); }
// MCP: 규격 커넥터 (본체 + 핀)
{ const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(1.6, .8, .9), std(0xa78bfa, { metalness: .8, roughness: .25 }));
  g.add(b, wire(new THREE.BoxGeometry(1.6, .8, .9), 0xddd6fe, .7));
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.12, .5, .12), std(0xfde68a, { metalness: 1, emissiveIntensity: .6 })); p.position.set(-.45 + i * .3, .65, 0); g.add(p); }
  g.rotation.set(.3, -.5, 0); node('mcp', [9.4, -4.4, 0], g, -1.4); }
// 관찰(눈): 렌즈 + 조리개 링
{ const g = new THREE.Group(), eye = new THREE.Mesh(new THREE.SphereGeometry(.85, 32, 16), std(0x34d399, { emissiveIntensity: .35, metalness: .6 }));
  const iris = new THREE.Mesh(new THREE.CircleGeometry(.42, 32), new THREE.MeshBasicMaterial({ color: 0x05060f })); iris.position.z = .86;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, .06, 10, 60), std(0x34d399, { emissiveIntensity: .8 }));
  g.add(eye, iris, ring, glow(0x34d399, 4)); g.userData.rings = [ring]; node('obs', [3.4, -4.6, 0], g, -1.9); }
// 가드레일: 육각 방패
{ const g = new THREE.Group(), sh = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .2, 6), std(0xfbbf24, { transparent: true, opacity: .45, emissiveIntensity: .4 }));
  const sw = wire(new THREE.CylinderGeometry(1.15, 1.15, .2, 6), 0xfde68a, 1); sh.rotation.x = sw.rotation.x = Math.PI / 2;
  g.add(sh, sw, glow(0xfbbf24, 3.5));
  g.userData.shield = sh; node('guard', [10, 3.6, 0], g, -1.7); }
// 하네스: 전체를 감싸는 발광 프레임
const hFrame = new THREE.Group();
{ const sh = new THREE.Shape(), [x0, y0, x1, y1, r] = [-11, -7.4, 11.4, 5.4, .8];
  sh.moveTo(x0 + r, y0); sh.lineTo(x1 - r, y0); sh.quadraticCurveTo(x1, y0, x1, y0 + r); sh.lineTo(x1, y1 - r); sh.quadraticCurveTo(x1, y1, x1 - r, y1);
  sh.lineTo(x0 + r, y1); sh.quadraticCurveTo(x0, y1, x0, y1 - r); sh.lineTo(x0, y0 + r); sh.quadraticCurveTo(x0, y0, x0 + r, y0);
  const pts = sh.getPoints(30).map(p => new THREE.Vector3(p.x, p.y, -2));
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 300, .05, 6, true);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: .55 })); hFrame.add(m);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), new THREE.MeshBasicMaterial({ color: 0x1a1240, transparent: true, opacity: .18, depthWrite: false }));
  pl.position.set((x0 + x1) / 2, (y0 + y1) / 2, -2.05); hFrame.add(pl); hFrame.userData.tube = m; }
node('harness', [0, 0, 0], hFrame, 0);
pickables.splice(pickables.indexOf(hFrame.children[1]), 1); // 빈 배경 클릭은 하네스로 잡지 않음
N.harness.lbPos = new THREE.Vector3(-8.6, 5.4, -2);

// ---------- 연결선 (곡선 튜브) ----------
const E = {};
const EDGES = [['goal', 'ctx'], ['sys', 'ctx'], ['mem', 'ctx'], ['ctx', 'llm'], ['llm', 'call'], ['call', 'tools'], ['tools', 'obs'], ['obs', 'ctx'], ['call', 'guard'], ['guard', 'tools'], ['tools', 'mcp']];
EDGES.forEach(([a, b]) => {
  const A = N[a].p, B = N[b].p, M = A.clone().lerp(B, .5); M.z += 2.2;
  const curve = new THREE.QuadraticBezierCurve3(A, M, B);
  const mat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false });
  root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, .045, 6), mat));
  E[a + '>' + b] = { curve, mat, dir: 1 }; E[b + '>' + a] = { curve, mat, dir: -1 };
});
// 배경 입자
{ const n = 1400, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * 60; pos[i * 3 + 1] = (Math.random() - .5) * 34; pos[i * 3 + 2] = -6 - Math.random() * 30; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x8b93b8, size: .09, transparent: true, opacity: .6, depthWrite: false }))); }
// 패킷 (빛 + 꼬리)
const packet = new THREE.Group(); packet.add(new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), glow(0x22d3ee, 2.6)); packet.visible = false; root.add(packet);
const TRAIL = 40, trailPos = new Float32Array(TRAIL * 3), trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .8, blending: THREE.AdditiveBlending })); trail.frustumCulled = false; root.add(trail);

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
  else if (view.contains(e.target)) { const k = pick(e); view.style.cursor = k ? 'pointer' : 'grab'; }
});
addEventListener('pointerup', e => { if (drag && drag.m < 6 && view.contains(e.target)) { const k = pick(e); if (k) select(k); } drag = null; });

// ---------- 렌더 루프 ----------
const v = new THREE.Vector3(); let raf = 0, last = 0, time = 0;
function place() {
  for (const k in N) { const n = N[k]; v.copy(n.lbPos || n.p); if (!n.lbPos) v.y += n.off; v.applyMatrix4(root.matrixWorld).project(cam);
    n.lb.style.left = (v.x + 1) / 2 * 100 + '%'; n.lb.style.top = (1 - v.y) / 2 * 100 + '%'; }
}
function frame(now) {
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; time += dt;
  if (!drag) { rotY += (Math.sin(time * .25) * .12 - rotY) * .01; }
  root.rotation.y = rotY; root.rotation.x = rotX;
  // 부품 애니메이션
  for (const k in N) { const n = N[k], u = n.g.userData;
    n.pulse = Math.max(0, n.pulse - dt * 1.4); const s = 1 + n.pulse * .22 + (k === sel ? .06 * Math.sin(time * 4) : 0);
    if (k !== 'harness') n.g.scale.setScalar(s);
    if (k !== 'harness') n.g.position.y = n.p.y + Math.sin(time * 1.2 + n.p.x) * .12;
    u.spin && u.spin.forEach(m => { m.rotation.y += dt * .5; m.rotation.x += dt * .2; });
    u.rings && u.rings.forEach((r, i) => r.rotation.z += dt * (i ? -.8 : .6));
    u.orbit && u.orbit.forEach((m, i) => { const a = time * .9 + i * Math.PI / 2; m.position.set(Math.cos(a) * 1.5, Math.sin(a * 1.3) * .3, Math.sin(a) * 1.5); m.rotation.x += dt; m.rotation.y += dt * 1.3; });
    if (u.shield) u.shield.material.emissiveIntensity = u.hold ? .6 + .5 * Math.sin(time * 8) : .4;
  }
  core.intensity = 60 + N.llm.pulse * 220; hFrame.userData.tube.material.opacity = .4 + .2 * Math.sin(time * 1.5) + N.harness.pulse * .4;
  for (const id in E) { const m = E[id].mat; if (!moving || moving.e.mat !== m) { m.opacity += (.28 - m.opacity) * .04; m.color.lerp(new THREE.Color(0x8b5cf6), .04); } }
  // 패킷 이동
  if (moving) {
    const { e, t0, dur, res, label, tok } = moving; let k = Math.min(1, (now - t0) / dur); if (!alive(tok)) { moving = null; res(); }
    else { const kk = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, p = e.curve.getPoint(e.dir > 0 ? kk : 1 - kk);
      packet.visible = true; packet.position.copy(p); trailPos.copyWithin(3, 0, (TRAIL - 1) * 3); trailPos.set([p.x, p.y, p.z], 0); trailGeo.attributes.position.needsUpdate = true;
      v.copy(p).applyMatrix4(root.matrixWorld).project(cam); pkt.style.left = (v.x + 1) / 2 * 100 + '%'; pkt.style.top = (1 - v.y) / 2 * 100 + '%'; pkt.textContent = label; pkt.classList.add('show');
      if (k >= 1) { moving = null; res(); } }
  } else { pkt.classList.remove('show'); }
  renderer.render(scene, cam); root.updateMatrixWorld(); place();
  raf = requestAnimationFrame(frame);
}
HOOKS['s-hn'] = {
  enter() { reset(); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
  leave() { cancelAnimationFrame(raf); reset(); }
};
intro();
window.__hn = { play, select, reset, get ctx() { return ctxN; }, approve: null, step: () => $('hnStep').click() };
if (slide.classList.contains('active')) HOOKS['s-hn'].enter();
