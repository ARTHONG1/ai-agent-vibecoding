// 슬라이드별 시각화·시뮬레이션. HOOKS[슬라이드id] = {enter, leave, frag, unfrag}
window.HOOKS = {};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = id => document.getElementById(id);
const clamp = v => Math.max(0, Math.min(100, v));
// 실행 토큰: 슬라이드를 떠나면 진행 중인 애니메이션을 중단
const tok = {};
const alive = (k, t) => tok[k] === t;
