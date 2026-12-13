// 26 로컬스토리지 · 데이터베이스: 클릭 단계(s1~s5)를 슬라이드 클래스로
(() => {
  const apply = s => {
    const n = s.querySelectorAll('.st-step.on').length;
    ['s1', 's2', 's3', 's4', 's5'].forEach((c, i) => s.classList.toggle(c, n > i));
  };
  const S = () => document.getElementById('s-st');
  window.HOOKS = window.HOOKS || {};
  HOOKS['s-st'] = {
    enter(s) { apply(s || S()); },
    frag() { apply(S()); },
    unfrag() { apply(S()); },
    leave(s) { (s || S()).classList.remove('s1', 's2', 's3', 's4', 's5'); }
  };
})();
