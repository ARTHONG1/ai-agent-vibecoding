// GPU 셰이더 (WebGL2 / GLSL3). 입자 상태: pos.xyz + seed, vel.xyz + life
export const QUAD_VS = `
in vec3 position; void main(){ gl_Position = vec4(position.xy, 0., 1.); }`;

const NOISE = `
vec3 hash3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx)*2.-1.; }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(dot(hash3(i),f),dot(hash3(i+vec3(1,0,0)),f-vec3(1,0,0)),f.x),
                 mix(dot(hash3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(hash3(i+vec3(1,1,0)),f-vec3(1,1,0)),f.x),f.y),
             mix(mix(dot(hash3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(hash3(i+vec3(1,0,1)),f-vec3(1,0,1)),f.x),
                 mix(dot(hash3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(hash3(i+vec3(1,1,1)),f-vec3(1,1,1)),f.x),f.y),f.z); }
// 회전 없는(divergence-free) 컬 노이즈 → 새 떼 같은 유영
vec3 curl(vec3 p){ const float e=.1; vec3 dx=vec3(e,0,0), dy=vec3(0,e,0), dz=vec3(0,0,e);
  float x = (vn(p+dy+vec3(31.))-vn(p-dy+vec3(31.))) - (vn(p+dz+vec3(57.))-vn(p-dz+vec3(57.)));
  float y = (vn(p+dz)-vn(p-dz)) - (vn(p+dx+vec3(57.))-vn(p-dx+vec3(57.)));
  float z = (vn(p+dx+vec3(31.))-vn(p-dx+vec3(31.))) - (vn(p+dy)-vn(p-dy));
  return vec3(x,y,z)/(2.*e); }`;

// 속도 갱신
export const VEL_FS = `
precision highp float; out vec4 o;
uniform sampler2D tPos, tVel, tTarget; uniform vec2 res;
uniform float time, dt, form, settle; uniform vec3 mouse; uniform vec4 shock;
${NOISE}
void main(){ vec2 uv=gl_FragCoord.xy/res;
  vec4 P=texture(tPos,uv), V=texture(tVel,uv), T=texture(tTarget,uv);
  vec3 p=P.xyz, v=V.xyz; float seed=P.w;
  bool has = T.w > .5;
  float delay = clamp(T.x/18.+.5, 0., 1.)*.55 + seed*.25;   // 왼쪽부터 순차 집결 (0~0.8)
  float k = has ? smoothstep(delay, delay+.35, form) : 0.;
  // 유영: 컬 노이즈 + 중심 복원 (구름 모양 유지)
  vec3 flow = curl(p*.55 + vec3(0., 0., time*.08))*1.6 - p*vec3(.06,.1,.25);
  vec3 acc = mix(flow, vec3(0.), k);
  // 집결: 감쇠 스프링
  vec3 tgt = vec3(T.xy, T.z);
  acc += (tgt - p) * (14. + 30.*settle) * k;
  float damp = mix(.985, .80, k);
  // 마우스 흩뜨리기
  vec3 d = p - mouse; float r = length(d.xy);
  acc += normalize(d + vec3(0,0,.001)) * smoothstep(.9, 0., r) * 38.;
  // 클릭 충격파
  vec3 ds = p - shock.xyz; float sr = length(ds.xy);
  acc += normalize(ds + vec3(0,0,.001)) * smoothstep(.35, 0., abs(sr - shock.w)) * 140. * max(0., 1.-shock.w/6.);
  v = v*pow(damp, dt*60.) + acc*dt;
  o = vec4(v, V.w); }`;

// 위치 갱신
export const POS_FS = `
precision highp float; out vec4 o;
uniform sampler2D tPos, tVel; uniform vec2 res; uniform float dt;
void main(){ vec2 uv=gl_FragCoord.xy/res; vec4 P=texture(tPos,uv);
  o = vec4(P.xyz + texture(tVel,uv).xyz*dt, P.w); }`;

// 입자 그리기 (가산 혼합 + 부드러운 원형 글로우)
export const PT_VS = `
uniform sampler2D tPos, tVel, tTarget; uniform float form, size, pr;
attribute vec2 ref; varying vec3 vCol; varying float vA;
vec3 pal(float t){ vec3 a=vec3(.545,.361,.965), b=vec3(.133,.827,.933), c=vec3(.957,.447,.714);
  return t<.5 ? mix(a,b,t*2.) : mix(b,c,t*2.-1.); }
vec3 palAiep(float t){ return mix(vec3(.15,.88,1.), vec3(.32,.52,1.), clamp(t,0.,1.)); }
vec3 palGold(float t){ return mix(vec3(.99,.91,.30), vec3(.95,.66,.08), clamp(t,0.,1.)); }
vec3 palGreen(float t){ return mix(vec3(.62,.84,.22), vec3(.28,.64,.18), clamp(t,0.,1.)); }
void main(){ vec4 P=texture2D(tPos,ref), V=texture2D(tVel,ref), T=texture2D(tTarget,ref);
  float sp = length(V.xyz);
  float hue = fract(P.w*.7 + P.x*.04);
  vec3 c = pal(hue);
  if (T.w > .5) {
    float tx = clamp(T.x/7.+.5, 0., 1.);
    vec3 tc = pal(tx);
    if (T.w > 5.5) tc = palGreen(fract(P.w*.4 + tx));          // 6: 예송 느티나무 초록
    else if (T.w > 4.5) tc = vec3(.99,.52,.10);                // 5: 예송 도약 오렌지
    else if (T.w > 3.5) tc = palGold(fract(P.w*.4 + tx));      // 4: 예송 개나리 골드
    else if (T.w > 2.5) tc = palAiep(tx);                      // 3: AIEP 일렉트릭 시안-블루
    else if (T.w > 1.5) tc = vec3(.94,.96,1.);                 // 2: 순백
    c = mix(c, tc, smoothstep(.2,1.,form));
  }
  vCol = c + vec3(.35,.4,.6)*smoothstep(1.5, 6., sp);   // 빠를수록 하얗게 달아오름
  vA = T.w > .5 ? mix(.6, 1.2, smoothstep(.2,1.,form)) : mix(.6, .18, smoothstep(.2,1.,form));
  vec4 mv = modelViewMatrix*vec4(P.xyz,1.);
  gl_PointSize = size*pr*2.*(1. + .35*P.w) * (8./-mv.z);
  gl_Position = projectionMatrix*mv; }`;

export const PT_FS = `
varying vec3 vCol; varying float vA;
void main(){ vec2 c=gl_PointCoord-.5; float d=length(c); if(d>.5) discard;
  float g = exp(-d*d*18.);
  gl_FragColor = vec4(vCol*g, g*vA); }`;
