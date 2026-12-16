// 30–38 · 같은 무대와 발표 조작. 장면별 상태는 입장할 때 새로 만든다.
window.Ocean = (() => {
  const whale = () => `<svg viewBox="0 0 360 175" role="img" aria-label="노을 지는 바다 위로 뛰어오르는 고래"><use href="#sxOcean"/></svg>`;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Only the current experiment owns a rendering loop, even while slides crossfade.
  const layers = new WeakMap();
  function paint(root,draw,width=1720,height=680){
    const canvas=document.createElement('canvas');
    canvas.className='oc-live'; canvas.setAttribute('aria-hidden','true');
    canvas.width=width;canvas.height=height;root.prepend(canvas);
    const ctx=canvas.getContext('2d');
    const layer={draw(t){ctx.clearRect(0,0,width,height);ctx.save();draw(ctx,t);ctx.restore();}};
    layers.set(root.closest('.slide'),layer);
    return ()=>{if(reduced.matches && root.closest('.active'))layer.draw(0);};
  }
  let frame=0;
  const depth=document.createElement('canvas');depth.width=1280;depth.height=720;
  depth.className='oc-depth';depth.setAttribute('aria-hidden','true');
  const plankton=Array.from({length:260},()=>[Math.random()*1280,Math.random()*720,Math.random(),Math.random()*6]);
  function water(t){
    const c=depth.getContext('2d');c.clearRect(0,0,1280,720);
    const sun=c.createLinearGradient(0,0,0,590);
    sun.addColorStop(0,'#4dfff4');sun.addColorStop(1,'#358eff00');c.fillStyle=sun;
    for(let i=0;i<26;i++){
      const x=725+i*21+Math.cos(t*.27+i*17)*24;
      c.globalAlpha=.012+.02*(1+Math.sin(i*91+t*.36));c.beginPath();c.moveTo(x,0);
      c.lineTo((x-1050)*2.7+860,660);c.lineTo((x-1050)*2.7+932,660);c.lineTo(x+14,0);c.fill();
    }
    for(let j=0;j<46;j++){
      c.beginPath();c.strokeStyle=j%7?'#29d3ff':'#81f9ed';c.globalAlpha=.032+j*.0018;
      for(let x=-5;x<=1290;x+=10){
        const y=503+j*4.8+39*Math.sin(x*.006+j*.085+t*.25)+24*Math.sin(x*.009-j*.067-t*.32)+66*Math.sin(x*.0028);
        c.lineTo(x,y);
      }c.stroke();
    }
    c.fillStyle='#a8faff';
    for(const [x,y,z,p] of plankton){
      c.globalAlpha=(.22+.19*Math.sin(p+t*.7))*z;c.beginPath();c.arc(x+18*Math.sin(p+t*.2),720-(y+t*(3+z*9))%720,.45+z*z*2,0,Math.PI*2);c.fill();
    }
  }
  function begin(slide,n){
    cancelAnimationFrame(frame);
    if(n!==30)slide.prepend(depth);
    const start=performance.now(),layer=layers.get(slide);let last=-1,sea=-1;
    function tick(now){
      const t=reduced.matches?0:(now-start)*.001;
      if(n!==30 && t-sea>.055){water(t);sea=t;}
      if(layer && !slide.classList.contains('gpu-on') && t-last>.015){layer.draw(t);last=t;}
      if(!reduced.matches && (n!==30 || !slide.classList.contains('gpu-on')))frame=requestAnimationFrame(tick);
    }
    tick(start);
  }
  reduced.addEventListener('change',()=>{const s=document.querySelector('.ocean.active');if(s)begin(s,+s.dataset.ocean);});
  function scene(n, {title, topic, notes, init, leave}) {
    const slide = document.querySelector(`[data-ocean="${n}"]`);
    slide.innerHTML = `<header class="oc-head"><div class="oc-meta"><span>${n}</span>인공지능 API <i></i> ${topic}</div>
      <h2>${title}</h2><div class="oc-actions"><span>모의 시연 · 외부 전송 없음</span>
      <button class="oc-reset" type="button"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 12a10 10 0 1 1 2 8M3 3v9h9"/></svg>처음으로</button></div></header>
      <div class="oc-stage"></div><div class="oc-tell" role="status"></div><aside class="notes">${notes}</aside>`;
    slide.dataset.title = slide.querySelector('h2').textContent;
    const line = slide.querySelector('.oc-tell');
    const root = slide.querySelector('.oc-stage');
    function tell(text) {
      line.innerHTML = text;
      if (!reduced.matches) line.animate([{opacity:.28,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:300});
    }
    const reset = init(root,tell);
    slide.querySelector('.oc-reset').onclick = reset;
    slide.addEventListener('keydown', e=>{
      if (e.target.closest('button,a,summary') && [' ', 'Enter'].includes(e.key)) e.stopPropagation();
    });
    // A touch gesture on a simulation is not a deck swipe.
    for(const event of ['touchstart','touchend']) slide.addEventListener(event,e=>{
      if(e.target.closest('.tide-pad,.in32,.oc-gpu'))e.stopPropagation();
    },{passive:true});
    window.HOOKS ||= {};
    HOOKS[slide.id] = {enter(){reset();begin(slide,n);},leave(){
      cancelAnimationFrame(frame);
      if (slide.contains(document.activeElement)) document.activeElement.blur();
      leave?.();
    }};
  }
  return {scene, whale, reduced, paint, begin};
})();
