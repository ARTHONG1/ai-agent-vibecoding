// 표지 B안 (WebGL2 · Three.js): GPU 입자 군집 타이포그래피
// 입자 물리는 모두 GPU 셰이더에서 계산(GPGPU) → CPU 부하 거의 0.
// 품질 자동 조절: 시작 시 GPU 수준에 맞춰 입자 수를 고르고, 실행 중 FPS가 떨어지면 해상도를 낮춤.
import * as THREE from './vendor/three/three.module.js';
import { QUAD_VS, VEL_FS, POS_FS, PT_VS, PT_FS } from './cover-gl-shaders.js?v=yesong1';

const slide = document.getElementById('s-cover');
const canvas = document.getElementById('swarm');
const sub = slide.querySelector('.cv-sub');
const hint = document.getElementById('cvHint');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
} catch (e) { console.warn('WebGL 불가 → 2D 표지 사용'); window.__coverFallback?.(); throw e; }
renderer.setClearColor(0x070b18, 1);
const gl = renderer.getContext();
const floatOK = !!gl.getExtension('EXT_color_buffer_float');

// ---- 품질 단계 (텍스처 한 변 → 입자 수) ----
const TIERS = [{ s: 256, n: '65K', pr: 1.5 }, { s: 192, n: '37K', pr: 1.25 }, { s: 128, n: '16K', pr: 1 }];
const params = new URLSearchParams(location.search);
let tier = params.has('q') ? Math.min(2, +params.get('q')) : 0;
{ // GPU 이름으로 1차 추정
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const name = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
  if (!params.has('q') && /Intel|Mali|Adreno [1-5]|PowerVR|SwiftShader|llvmpipe/i.test(name)) tier = 1;
  if (!params.has('q') && /SwiftShader|llvmpipe/i.test(name)) tier = 2;
  window.__gpu = name;
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 16 / 9, .1, 100);
camera.position.set(0, 0, 14);

const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.BufferGeometry();
quadGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const quad = new THREE.Mesh(quadGeo); quad.frustumCulled = false; quadScene.add(quad);

// ---- 가벼운 블룸(빛 번짐): 장면 → 1/4 해상도 블러 2회 → 합성 ----
const rtOpt = { type: THREE.HalfFloatType, depthBuffer: false };
const sceneRT = new THREE.WebGLRenderTarget(16, 16, rtOpt), blurA = new THREE.WebGLRenderTarget(16, 16, rtOpt), blurB = new THREE.WebGLRenderTarget(16, 16, rtOpt);
const blurMat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QUAD_VS, uniforms: { t: { value: null }, dir: { value: new THREE.Vector2() }, res: { value: new THREE.Vector2() } },
  fragmentShader: `precision highp float; out vec4 o; uniform sampler2D t; uniform vec2 dir, res;
  void main(){ vec2 uv=gl_FragCoord.xy/res; vec3 c=texture(t,uv).rgb*.227;
    c+=(texture(t,uv+dir*1.38).rgb+texture(t,uv-dir*1.38).rgb)*.316; c+=(texture(t,uv+dir*3.23).rgb+texture(t,uv-dir*3.23).rgb)*.07; o=vec4(c,1.); }` });
const compMat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QUAD_VS, uniforms: { tScene: { value: sceneRT.texture }, tBloom: { value: blurB.texture }, res: { value: new THREE.Vector2() }, glow: { value: 1.4 }, time: U_time() },
  fragmentShader: `precision highp float; out vec4 o; uniform sampler2D tScene, tBloom; uniform vec2 res; uniform float glow, time;
  void main(){ vec2 uv=gl_FragCoord.xy/res; vec3 bg=vec3(.027,.043,.094);
    vec3 c = texture(tScene,uv).rgb + texture(tBloom,uv).rgb*glow;
    c = vec3(1.)-exp(-c*1.6);                                   // 톤매핑(부드러운 하이라이트)
    float v = smoothstep(1.25,.35,length((uv-.5)*vec2(1.6,1.)));   // 비네트
    c = bg + c*mix(.55,1.,v);
    c += (fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/255.*2.; // 밴딩 방지 디더
    o=vec4(c,1.); }` });
function U_time() { return { value: 0 }; }
function sizeBloom(w, h) { sceneRT.setSize(w, h); const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2); blurA.setSize(bw, bh); blurB.setSize(bw, bh);
  blurMat.uniforms.res.value.set(bw, bh); compMat.uniforms.res.value.set(w, h); }
function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }
function renderFrame() {
  renderer.setRenderTarget(sceneRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const r = blurMat.uniforms.res.value;
  for (let i = 0; i < 2; i++) {
    blurMat.uniforms.t.value = i ? blurB.texture : sceneRT.texture; blurMat.uniforms.dir.value.set(1 / r.x * (1 + i), 0); pass(blurMat, blurA);
    blurMat.uniforms.t.value = blurA.texture; blurMat.uniforms.dir.value.set(0, 1 / r.y * (1 + i)); pass(blurMat, blurB);
  }
  compMat.uniforms.time.value = U.time.value % 100; pass(compMat, null);
}

let S, RT, matVel, matPos, points, tgtTex = {}, built = false;
const U = { time: { value: 0 }, dt: { value: .016 }, form: { value: 0 }, settle: { value: 0 },
  mouse: { value: new THREE.Vector3(99, 99, 0) }, shock: { value: new THREE.Vector4(0, 0, 0, 99) } };

const mkRT = () => new THREE.WebGLRenderTarget(S, S, { type: floatOK ? THREE.FloatType : THREE.HalfFloatType,
  minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
const dataTex = arr => { const t = new THREE.DataTexture(arr, S, S, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };

// ---- 커스텀 캔버스(글자+로고+다색 코드) → 목표 좌표 텍스처 (임시 연수 표지용) ----
function canvasTargets(drawFn) {
  const W = 1920, H = 1080, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true });
  drawFn(x, W, H);
  const d = x.getImageData(0, 0, W, H).data, cand = [];
  for (let y = 0; y < H; y += 2) for (let xx = 0; xx < W; xx += 2) {
    const idx = (y * W + xx) * 4;
    if (d[idx + 3] > 128) cand.push(xx, y, Math.max(1, Math.min(6, Math.round(d[idx] / 40))));
  }
  const n = S * S, out = new Float32Array(n * 4), m = cand.length / 3;
  const take = Math.min(n, Math.round(n * .90));
  const hw = 14 * Math.tan(THREE.MathUtils.degToRad(20)) * (16 / 9), sc = hw * 2 / W;
  for (let i = 0; i < n; i++) {
    if (i < take && m > 0) {
      const j = (Math.random() * m | 0) * 3, px = cand[j] + Math.random() * 2, py = cand[j + 1] + Math.random() * 2;
      out.set([(px - W / 2) * sc, -(py - H / 2) * sc, (Math.random() - .5) * .07, cand[j + 2]], i * 4);
    } else out.set([0, 0, 0, 0], i * 4);
  }
  for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; for (let k = 0; k < 4; k++) { const t = out[i * 4 + k]; out[i * 4 + k] = out[j * 4 + k]; out[j * 4 + k] = t; } }
  return dataTex(out);
}

// ---- 글자 → 목표 좌표 텍스처 ----
function textTargets(lines) {
  const W = 1920, H = 1080, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(l => { x.font = `900 ${l.size}px Pretendard, "Apple SD Gothic Neo", sans-serif`;
    if ('letterSpacing' in x) x.letterSpacing = (l.ls || 0) + 'px'; x.fillText(l.text, W / 2, l.y); });
  const d = x.getImageData(0, 0, W, H).data, cand = [];
  for (let y = 0; y < H; y += 2) for (let xx = 0; xx < W; xx += 2) if (d[(y * W + xx) * 4 + 3] > 128) cand.push(xx, y);
  const n = S * S, out = new Float32Array(n * 4), m = cand.length / 2;
  const take = Math.min(n, Math.round(n * .88)); // 12%는 주변을 떠도는 '대기 에이전트'
  const hw = 14 * Math.tan(THREE.MathUtils.degToRad(20)) * (16 / 9), sc = hw * 2 / W;
  for (let i = 0; i < n; i++) {
    if (i < take) { const j = (Math.random() * m | 0) * 2, px = cand[j] + Math.random() * 2, py = cand[j + 1] + Math.random() * 2;
      const line = lines.reduce((b, l) => Math.abs(l.y - py) < Math.abs(b.y - py) ? l : b);
      out.set([(px - W / 2) * sc, -(py - H / 2) * sc, (Math.random() - .5) * .25, line.white ? 2 : 1], i * 4); }
    else out.set([0, 0, 0, 0], i * 4);
  }
  // 섞어서 같은 입자가 매번 다른 자리로 (군집 느낌)
  for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; for (let k = 0; k < 4; k++) { const t = out[i * 4 + k]; out[i * 4 + k] = out[j * 4 + k]; out[j * 4 + k] = t; } }
  return dataTex(out);
}

function build() {
  S = TIERS[tier].s; const n = S * S;
  RT && RT.forEach(r => r.dispose()); Object.values(tgtTex).forEach(t => t.dispose());
  if (points) { scene.remove(points); points.geometry.dispose(); }
  const pos = new Float32Array(n * 4), vel = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const r = Math.cbrt(Math.random()) * 6, a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(b) * Math.cos(a) * 1.6, r * Math.sin(b) * Math.sin(a) * .9, r * Math.cos(b) * .6, Math.random()], i * 4); }
  RT = [mkRT(), mkRT(), mkRT(), mkRT()]; // pos A/B, vel A/B
  const init = (tex, rt) => { const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QUAD_VS,
      fragmentShader: `precision highp float; out vec4 o; uniform sampler2D t; uniform vec2 res; void main(){ o=texture(t,gl_FragCoord.xy/res); }`,
      uniforms: { t: { value: tex }, res: { value: new THREE.Vector2(S, S) } } });
    quad.material = m; renderer.setRenderTarget(rt); renderer.render(quadScene, quadCam); m.dispose(); tex.dispose(); };
  init(dataTex(pos), RT[0]); init(dataTex(vel), RT[2]); renderer.setRenderTarget(null);
  tgtTex.none = dataTex(new Float32Array(n * 4));
  tgtTex.A = textTargets([{ text: 'AI Agent', size: 400, y: 540, ls: -14 }]);
  tgtTex.B = textTargets([{ text: 'AI Agent와', size: 230, y: 380, white: true, ls: -8 }, { text: '바이브코딩', size: 330, y: 650, ls: -12 }]);
  if (window.__coverTemp?.enabled) {
    tgtTex.S1 = canvasTargets(window.__coverTemp.stages[1]);
    tgtTex.S2 = canvasTargets(window.__coverTemp.stages[2]);
    tgtTex.S3 = canvasTargets(window.__coverTemp.stages[3]);
  }
  const common = { ...U, res: { value: new THREE.Vector2(S, S) }, tPos: { value: null }, tVel: { value: null }, tTarget: { value: tgtTex.none } };
  matVel = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QUAD_VS, fragmentShader: VEL_FS, uniforms: common });
  matPos = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QUAD_VS, fragmentShader: POS_FS, uniforms: { res: common.res, dt: U.dt, tPos: { value: null }, tVel: { value: null } } });
  const ref = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { ref[i * 2] = (i % S + .5) / S; ref[i * 2 + 1] = (Math.floor(i / S) + .5) / S; }
  const g = new THREE.BufferGeometry(); g.setAttribute('ref', new THREE.BufferAttribute(ref, 2));
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  points = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: PT_VS, fragmentShader: PT_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { tPos: { value: null }, tVel: { value: null }, tTarget: common.tTarget, form: U.form, size: { value: tier === 0 ? 2.1 : tier === 1 ? 2.6 : 3.3 }, pr: { value: 1 } } }));
  points.frustumCulled = false; scene.add(points);
  built = true; ping = 0;
  document.getElementById('cvCount').dataset.total = Math.round(n * .88);
}

let ping = 0;
function step() {
  const pIn = RT[ping], pOut = RT[1 - ping], vIn = RT[2 + ping], vOut = RT[3 - ping];
  matVel.uniforms.tPos.value = pIn.texture; matVel.uniforms.tVel.value = vIn.texture;
  quad.material = matVel; renderer.setRenderTarget(vOut); renderer.render(quadScene, quadCam);
  matPos.uniforms.tPos.value = pIn.texture; matPos.uniforms.tVel.value = vOut.texture;
  quad.material = matPos; renderer.setRenderTarget(pOut); renderer.render(quadScene, quadCam);
  renderer.setRenderTarget(null); ping = 1 - ping;
  points.material.uniforms.tPos.value = pOut.texture; points.material.uniforms.tVel.value = vOut.texture;
}

// ---- 크기·해상도 ----
let prScale = 1;
function resize() {
  // 무대는 항상 1920×1080 논리 크기. 실제 화면 배율만큼만 픽셀을 그림
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  const pr = Math.min((window.devicePixelRatio || 1) * scale, TIERS[tier].pr) * prScale;
  renderer.setPixelRatio(pr); renderer.setSize(1920, 1080, false);
  const db = new THREE.Vector2(); renderer.getDrawingBufferSize(db); sizeBloom(db.x, db.y);
  canvas.style.width = '100%'; canvas.style.height = '100%';
  camera.aspect = 16 / 9; camera.updateProjectionMatrix();
  points && (points.material.uniforms.pr.value = pr);
}
addEventListener('resize', resize);

// ---- 연출 단계 ----
let phase = 'idle', phaseT = 0, tempStep = -1, bloomBoost = 0;
function setPhase(p) {
  phase = p; phaseT = 0;
  if (p === 'temp1' || p === 'temp2' || p === 'temp3') {
    matVel.uniforms.tTarget.value = p === 'temp1' ? tgtTex.S1 : p === 'temp2' ? tgtTex.S2 : tgtTex.S3;
    U.shock.value.set(0, 0, 0, 0);
    U.form.value = 0.06;
    bloomBoost = p === 'temp3' ? 1.25 : 0.8;
    if (p === 'temp2') countUp();
    return;
  }
  matVel.uniforms.tTarget.value = p === 'formA' ? tgtTex.A : p === 'final' ? tgtTex.B : tgtTex.none;
  if (p === 'burst') U.shock.value.set(0, 0, 0, 0);
  if (p === 'final') countUp();
  if (!window.__coverTemp?.enabled) hint.classList.toggle('hide', p !== 'idle');
}
function countUp() {
  const el = document.getElementById('cvCount'), to = +el.dataset.total, t0 = performance.now();
  (function s(n) { const k = Math.min(1, (n - t0) / 2200); el.textContent = Math.round(to * (1 - (1 - k) ** 3)).toLocaleString(); if (k < 1) requestAnimationFrame(s); })(t0);
}

// ---- 입력: 화면 좌표 → z=0 평면 ----
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
function toWorld(e) { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(plane, hit) ? hit.clone() : null; }
slide.addEventListener('mousemove', e => { const w = toWorld(e); w && U.mouse.value.copy(w); });
slide.addEventListener('mouseleave', () => U.mouse.value.set(99, 99, 0));
slide.addEventListener('mousedown', e => { const w = toWorld(e); w && U.shock.value.set(w.x, w.y, 0, 0); });

// ---- 루프 + FPS 감시 ----
let raf = null, last = 0, fpsAcc = 0, fpsN = 0, slowSec = 0, fps = 60;
function frame(now) {
  const dt = Math.min(.033, (now - last) / 1000 || .016); last = now;
  const temp = window.__coverTemp?.enabled ? window.__coverTemp : null;
  if (temp) {
    const s = temp.getStep();
    if (s !== tempStep) {
      tempStep = s;
      temp.syncUI(s);
      setPhase(s === 0 ? 'idle' : `temp${s}`);
    }
  } else {
    const want = sub.classList.contains('on');
    if (!want && phase !== 'idle') setPhase('idle');
    if (want && phase === 'idle') setPhase('formA');
    if (phase === 'formA' && phaseT > 3.2) setPhase('burst');
    if (phase === 'burst' && phaseT > .5) setPhase('final');
  }
  phaseT += dt; U.time.value += dt; U.dt.value = dt;
  const forming = phase === 'formA' || phase === 'final' || phase === 'temp1' || phase === 'temp2' || phase === 'temp3';
  const speed = temp ? 1.15 : .55;
  U.form.value = forming ? Math.min(3, phaseT * speed) : Math.max(0, U.form.value - dt * 2);
  const settled = phase === 'final' || phase === 'temp1' || phase === 'temp2' || phase === 'temp3';
  U.settle.value = settled ? Math.min(1.5, Math.max(0, (phaseT - (temp ? 0.65 : 2.5)) * (temp ? 1.6 : 1.0))) : 0;
  bloomBoost = Math.max(0, bloomBoost - dt * 1.45);
  compMat.uniforms.glow.value = (phase === 'temp3' ? 1.38 : temp ? 1.25 : 1.4) + bloomBoost;
  if (U.shock.value.w < 99) U.shock.value.w += dt * 9;
  // 카메라 미세 흔들림 (깊이감)
  const t = U.time.value; camera.position.x = Math.sin(t * .13) * .6; camera.position.y = Math.cos(t * .11) * .35; camera.lookAt(0, 0, 0);
  step(); renderFrame();
  // 적응형 품질: 2초 이상 50fps 미만이면 해상도 ↓, 그래도 느리면 입자 수 ↓
  fpsAcc += dt; fpsN++;
  if (fpsAcc >= .5) { fps = fpsN / fpsAcc; fpsAcc = fpsN = 0; slowSec = fps < 50 ? slowSec + .5 : 0;
    if (slowSec >= 2) { slowSec = 0;
      if (prScale > .6) { prScale -= .2; resize(); }
      else if (tier < 2 && phase === 'idle') { tier++; prScale = 1; build(); resize(); } } }
  raf = requestAnimationFrame(frame);
}

const ready = (async () => { try { await document.fonts.load('900 200px Pretendard'); await document.fonts.ready; } catch (e) {} build(); resize(); })();
HOOKS['s-cover'] = {
  async enter() {
    await ready; resize(); cancelAnimationFrame(raf); last = performance.now();
    if (window.__coverTemp?.enabled) {
      tempStep = window.__coverTemp.getStep();
      window.__coverTemp.syncUI(tempStep);
      setPhase(tempStep === 0 ? 'idle' : `temp${tempStep}`);
    } else {
      setPhase(sub.classList.contains('on') ? 'final' : 'idle');
    }
    raf = requestAnimationFrame(frame);
  },
  leave() { cancelAnimationFrame(raf); raf = null; }
};
window.__swarm = { get phase() { return phase; }, get fps() { return Math.round(fps); }, get tier() { return TIERS[tier].n; }, get pr() { return renderer.getPixelRatio(); }, gpu: () => window.__gpu,
  probe(k = 8) { // 디버그: 입자 k개의 위치·목표 확인
    const buf = new Float32Array(S * 4); renderer.readRenderTargetPixels(RT[ping], 0, 0, S, 1, buf);
    const tg = matVel.uniforms.tTarget.value.image.data;
    return Array.from({ length: k }, (_, i) => [buf[i * 4].toFixed(2), buf[i * 4 + 1].toFixed(2), tg[i * 4].toFixed(2), tg[i * 4 + 1].toFixed(2), tg[i * 4 + 3]]); } };
// 첫 진입이 이미 지나갔다면(모듈은 지연 실행) 직접 시작
if (slide.classList.contains('active')) HOOKS['s-cover'].enter();
