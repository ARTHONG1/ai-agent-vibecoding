// 28쪽: 덱의 단계 이동과 뒤로 가기를 같은 상태로 복원한다.
(() => {
  const slide = document.querySelector('#s-api');
  const scenes = [...slide.querySelectorAll('.ap-scene')];
  const sync = () => {
    const step = slide.querySelectorAll('.f.on').length;
    const {heading, tag} = scenes[step].dataset;
    slide.querySelector('h2').textContent = heading;
    slide.querySelector('.ap-count span').textContent = tag;
    slide.querySelectorAll('.ap-count i').forEach((mark,i) => mark.classList.toggle('on', i <= step));
    scenes.forEach((scene,i) => scene.hidden = i !== step);
  };
  window.HOOKS ||= {};
  HOOKS['s-api'] = {enter:sync, frag:sync, unfrag:sync};
})();
