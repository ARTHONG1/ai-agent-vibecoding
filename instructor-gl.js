// 강사 소개 · 활동 은하수 (WebGL · Three.js)
// 별 122개 = 실제 활동 122건(안쪽 2023 → 바깥 2026), 금색 큰 별 10개 = 수상. 별을 클릭하면 활동이 표시됨.
import * as THREE from './vendor/three/three.module.js';
const $ = id => document.getElementById(id);
const slide = $('s-me'), view = $('gxView'), cv = $('gxCv');
const { careers, awards } = window.ME_DATA;
const BOOKS = [['바로 배워서 바로 써먹는 바이브코딩', '다빈치books · 2025.09 · 공저', 'book-vibe.jpg'], ['교실로 온 ON 제미나이', '다빈치books · 2026.03 · 공저', 'book-gemini.jpg'], ['바로 배워서 바로 써먹는 AI 에이전트', '다빈치books · 2026.09 · 공저', 'book-agent.jpg']];
const YC = { 2023: '#ffce96', 2024: '#b9ddff', 2025: '#ded0ff', 2026: '#fff1a8', award: '#ffd166' };
const ykey = y => y.slice(0, 4);

const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
renderer.setClearColor(0x04060d, 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 16 / 9, .1, 200);
const gal = new THREE.Group(); gal.rotation.z = -.28; scene.add(gal);
let rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
const ARM = (r, arm) => arm + r * .62;               // 나선팔 각도
const R = 9.5;

// ---- 공통 셰이더 ----
const VS = `attribute vec3 aStart; attribute float aSize; attribute float aDelay; attribute float aOn; attribute float aSeed;
uniform float uForm, uTime, uPR, uSel; varying vec3 vC; varying float vA, vS;
void main(){ float k = smoothstep(aDelay, aDelay + .45, uForm); vec3 p = mix(aStart, position, k);
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  float tw = .8 + .2 * sin(uTime * 2.2 + aSeed * 40.);
  gl_PointSize = aSize * uPR * tw * (22. / -mv.z) * (1. + step(abs(aSeed - uSel), .0001) * 1.6);
  vC = color; vA = (.35 + .65 * aOn) * (.25 + .75 * k); vS = aSize; }`;
const DUST_FS = `varying vec3 vC; varying float vA, vS; void main(){ vec2 c = gl_PointCoord - .5; float d = dot(c, c) * 4.;
  gl_FragColor = vec4(vC, 1.) * exp(-d * 4.) * vA * .95; }`;
const STAR_FS = `varying vec3 vC; varying float vA, vS; void main(){ vec2 c = gl_PointCoord - .5; float d = length(c);
  float core = exp(-d * d * 90.), halo = exp(-d * 7.) * .45;
  float sp = (max(0., 1. - abs(c.x) * 26.) + max(0., 1. - abs(c.y) * 26.)) * max(0., 1. - d * 2.1);
  float a = (core * 1.4 + halo + sp * .9) * vA; gl_FragColor = vec4(mix(vC, vec3(1.), core * .7) * a, a); }`;
const U = { uForm: { value: 0 }, uTime: { value: 0 }, uPR: { value: 1 }, uSel: { value: -1 } };
const mat = fs => new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: fs, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
function geo(list) { // list: {p:[x,y,z], c:Color, s, d, seed}
  const n = list.length, g = new THREE.BufferGeometry(), A = k => new Float32Array(n * k);
  const P = A(3), S = A(3), C = A(3), Z = A(1), D = A(1), O = A(1), E = A(1);
  list.forEach((o, i) => { P.set(o.p, i * 3); C.set([o.c.r, o.c.g, o.c.b], i * 3); Z[i] = o.s; D[i] = o.d; O[i] = 1; E[i] = o.seed;
    const a = rnd() * 6.283, r = 14 + rnd() * 16; S.set([Math.cos(a) * r, gauss() * 6, Math.sin(a) * r], i * 3); });
  [['position', P, 3], ['aStart', S, 3], ['color', C, 3], ['aSize', Z, 1], ['aDelay', D, 1], ['aOn', O, 1], ['aSeed', E, 1]].forEach(([k, a, s]) => g.setAttribute(k, new THREE.BufferAttribute(a, s)));
  return g;
}
// ---- 은하 먼지 (GPU 입자) ----
const NDUST = matchMedia('(max-width:1200px)').matches ? 22000 : 42000, dust = [];
const cA = new THREE.Color('#ffe2b0'), cB = new THREE.Color('#c7d4ff'), cC = new THREE.Color('#b79cff'), cK = new THREE.Color('#5b4a3a');
for (let i = 0; i < NDUST; i++) {
  const core = rnd() < .16, t = core ? Math.pow(rnd(), 2) * .18 : Math.pow(rnd(), .75), r = t * R * 1.08;
  const ang = core ? rnd() * 6.283 : ARM(r, rnd() < .5 ? 0 : Math.PI) + gauss() * (.25 + .5 * (1 - t)), sp = .35 + r * .06;
  const x = Math.cos(ang) * r + gauss() * sp, z = Math.sin(ang) * r + gauss() * sp, y = gauss() * (.5 - t * .35);
  const c = (t < .35 ? cA.clone().lerp(cB, t / .35) : cB.clone().lerp(cC, (t - .35) / .65)); if (!core && rnd() < .12) c.copy(cK);
  dust.push({ p: [x, y, z], c, s: core ? 3.2 + rnd() * 2.4 : 1.2 + rnd() * 2, d: rnd() * .45, seed: 2 + rnd() });
}
gal.add(new THREE.Points(geo(dust), mat(DUST_FS)));
// ---- 활동 별 + 수상 별 ----
const stars = [];
const place = (t, big) => { const r = 1.3 + t * (R - 1.3) + gauss() * .25, ang = ARM(r, rnd() < .5 ? 0 : Math.PI) + gauss() * .14; return [Math.cos(ang) * r, gauss() * .12, Math.sin(ang) * r]; };
careers.forEach(([y, t, d], i) => stars.push({ y, k: ykey(y), t, d, p: place(i / (careers.length - 1)), c: new THREE.Color(YC[ykey(y)]), s: 11, d0: .35 + i / careers.length * .4 }));
const yT = { 2023: .03, 2024: .2, 2025: .45, 2026: .75 };
awards.forEach(([y, t, d], i) => stars.push({ y, k: 'award', yk: y, t, d, award: 1, p: place(Math.min(1, yT[y] + (i % 3) * .07)), c: new THREE.Color(YC.award), s: 20, d0: .8 }));
stars.forEach((s, i) => { s.i = i; });
const starGeo = geo(stars.map(s => ({ p: s.p, c: s.c, s: s.s, d: s.d0, seed: s.i / 1000 })));
gal.add(new THREE.Points(starGeo, mat(STAR_FS)));

// ---- 크기/카메라 ----
let W = 0, H = 0;
function resize() { W = view.offsetWidth; H = view.offsetHeight; if (!W) return; const pr = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pr); renderer.setSize(W, H, false); U.uPR.value = pr * H / 700; cam.aspect = W / H; cam.updateProjectionMatrix(); }
cam.position.set(0, 10.5, 15.5); cam.lookAt(0, -.6, 0);

// ---- UI 상태 ----
let tab = 'act', yearF = 'all', sel = -1, paused = false, tour = false, tourAt = 0, rotY = 0, drag = null;
const info = $('gxInfo'), ring = $('gxRing'), tip = $('gxTip'), list = $('gxList');
const pool = () => stars.filter(s => tab === 'award' ? s.award : !s.award && (yearF === 'all' || s.k === yearF));
function setOn() { const a = starGeo.getAttribute('aOn'); stars.forEach((s, i) => a.array[i] = (tab === 'award' ? s.award : !s.award && (yearF === 'all' || s.k === yearF)) ? 1 : .08); a.needsUpdate = true; }
function select(i) {
  sel = i; const s = stars[i]; U.uSel.value = i / 1000;
  $('gxYr').textContent = s.award ? `🏆 ${s.yk} · 수상` : s.y; $('gxT').textContent = s.t; $('gxD').textContent = s.d || (s.award ? '수상 이력' : '활동 이력');
  info.style.setProperty('--k', s.award ? '#ffd166' : '#e9c98a'); ring.style.setProperty('--k', s.c.getStyle());
  info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
  list.querySelectorAll('.it').forEach(el => { const on = +el.dataset.i === i; el.classList.toggle('on', on);
    if (on) { const top = el.offsetTop - list.offsetTop; if (top < list.scrollTop || top > list.scrollTop + list.clientHeight - 80) list.scrollTop = top - list.clientHeight / 2; } });
}
function renderList() {
  if (tab === 'book') { list.innerHTML = BOOKS.map(([t, m, f]) => `<div class="book"><img src="images/instructor/${f}" alt=""><div><b>${t}</b><span>${m}</span></div></div>`).join(''); return; }
  list.innerHTML = pool().map((s, n) => `<div class="it" data-i="${s.i}" style="--k:${s.c.getStyle()}"><i>${String(n + 1).padStart(2, '0')}</i><span>${s.t}</span><em>${s.award ? s.yk : s.y}</em></div>`).join('');
  list.scrollTop = 0;
}
list.addEventListener('click', e => { const it = e.target.closest('.it'); if (it) { tour = false; $('gxTour').classList.remove('on'); select(+it.dataset.i); } });
$('gxTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.t;
  $('gxTabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  $('gxSub').textContent = tab === 'award' ? '수상 10건 · 금색 별' : tab === 'book' ? '대표 저서 3권 · 공저' : '활동 122건 · 별 122개';
  setOn(); renderList(); if (tab === 'book') { $('gxYr').textContent = '대표 저서'; $('gxT').textContent = '바로 배워서 바로 써먹는 시리즈 외'; $('gxD').textContent = '바이브코딩 · 제미나이 · AI 에이전트 (공저 3권)'; } };
$('gxYears').onclick = e => { const b = e.target.closest('button'); if (!b) return; yearF = b.dataset.y;
  $('gxYears').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); if (tab !== 'act') $('gxTabs').querySelector('[data-t=act]').click(); else { setOn(); renderList(); } };
const step = d => { const p = pool(); if (!p.length) return; const k = p.findIndex(s => s.i === sel); select(p[(k + d + p.length) % p.length].i); };
$('gxPrev').onclick = () => step(-1); $('gxNext').onclick = () => step(1);
$('gxPause').onclick = e => { paused = !paused; e.target.textContent = paused ? '움직임 재개' : '움직임 멈춤'; };
$('gxForm').onclick = () => { U.uForm.value = 0; };
$('gxTour').onclick = e => { tour = !tour; e.target.classList.toggle('on', tour); tourAt = 0; };
$('gxWide').onclick = () => { slide.classList.toggle('wide'); requestAnimationFrame(resize); };

// ---- 별 클릭/호버 (화면 좌표로 투영해 가장 가까운 별) ----
const v3 = new THREE.Vector3(), scr = [];
function project() { gal.updateMatrixWorld(); stars.forEach((s, i) => { v3.set(...s.p).applyMatrix4(gal.matrixWorld).project(cam); scr[i] = [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; }); }
function local(e) { const r = view.getBoundingClientRect(), k = r.width / W; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
function nearest([x, y], max = 30) { let b = -1, bd = max * max; const ok = new Set(pool().map(s => s.i));
  scr.forEach(([sx, sy], i) => { if (!ok.has(i)) return; const d = (sx - x) ** 2 + (sy - y) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }
view.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = { x: e.clientX, r: rotY, moved: 0 }; });
addEventListener('pointerup', e => { if (drag && drag.moved < 6 && slide.contains(e.target) && !e.target.closest('button')) { const i = nearest(local(e)); if (i >= 0) { tour = false; $('gxTour').classList.remove('on'); select(i); } } drag = null; });
view.addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); rotY = drag.r + dx * .006; }
  const i = nearest(local(e), 22); if (i >= 0) { const [x, y] = scr[i]; tip.textContent = stars[i].t; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.classList.add('show'); view.style.cursor = 'pointer'; }
  else { tip.classList.remove('show'); view.style.cursor = drag ? 'grabbing' : 'grab'; } });
view.addEventListener('pointerleave', () => tip.classList.remove('show'));

// ---- 루프 ----
let raf = 0, last = 0;
function frame(now) {
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
  U.uTime.value += dt; U.uForm.value = Math.min(1.3, U.uForm.value + dt / 3.2);
  if (!paused && !drag) rotY += dt * .035;
  gal.rotation.y = rotY;
  renderer.render(scene, cam); project();
  if (tour && U.uForm.value > 1 && now > tourAt) { step(1); tourAt = now + 2600; }
  if (sel >= 0 && U.uForm.value > 1) { const [x, y] = scr[sel]; ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.classList.add('show'); } else ring.classList.remove('show');
  raf = requestAnimationFrame(frame);
}
HOOKS['s-me'] = {
  enter() { resize(); U.uForm.value = 0; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
  leave() { cancelAnimationFrame(raf); tour = false; $('gxTour').classList.remove('on'); slide.classList.remove('wide'); }
};
addEventListener('resize', resize);
setOn(); renderList();
window.__gx = { stars, select, get sel() { return sel; }, scr, get form() { return U.uForm.value; } };
if (slide.classList.contains('active')) HOOKS['s-me'].enter();
