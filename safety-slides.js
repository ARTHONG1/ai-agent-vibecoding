// 36–38 · 수업용 가상 데이터만 사용한다. 요청, 피드백, 비용 모두 이 장면 안에서 계산한다.
(() => {
  'use strict';
  const press = (button, on) => button.setAttribute('aria-pressed', String(on));
  const action = label => `<button type="button" class="oc-primary sf-go">${label}</button>`;
  const choice = (key, labels) => `<div class="sf-pair">${labels.map(label =>
    `<button type="button" data-${key}>${label}</button>`).join('')}</div>`;

  const TAU = 2 * Math.PI;
  const {sin, cos, min, max} = Math;
  const mint = '#60ebdc', gold = '#ffd180', coral = '#ff735e';
  const canvas = '<canvas class="sf-water" width="1720" height="680" aria-hidden="true"></canvas>';
  const reduced = () => window.Ocean.reduced.matches;
  function glow(c, x, y, size, color, power = 1) {
    const g = c.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0, color); g.addColorStop(.25, color + '73'); g.addColorStop(1, color + '00');
    c.save(); c.globalAlpha *= power; c.fillStyle = g;
    c.fillRect(x-size,y-size,size*2,size*2); c.restore();
  }
  function circle(c, x, y, r, color, width = 0) {
    c.beginPath(); c.arc(x,y,r,0,TAU);
    if (width) { c.lineWidth=width; c.strokeStyle=color; c.stroke(); }
    else { c.fillStyle=color; c.fill(); }
  }
  function line(c,x,y,x2,y2,color,w=2) {
    c.strokeStyle=color; c.lineWidth=w; c.beginPath(); c.moveTo(x,y); c.lineTo(x2,y2); c.stroke();
  }
  // One local clock per scene. Animation time never enters the billing calculation.
  function water(root, draw) {
    const ctx = root.querySelector('.sf-water').getContext('2d');
    const pointer = {x:-999,y:-999};
    root.addEventListener('pointermove', e => {
      const r = root.getBoundingClientRect();
      pointer.x = (e.clientX-r.left)*1720/r.width; pointer.y = (e.clientY-r.top)*680/r.height;
    });
    root.addEventListener('pointerleave', () => { pointer.x = -999; });
    let raf, last, start, state;
    function frame(now) {
      if (root.closest('.gpu-on')) return;
      const still = reduced();
      const dt = min(.045,(now-last)/1000); last = now;
      ctx.clearRect(0,0,1720,680); ctx.save(); ctx.lineCap = 'round';
      draw(ctx, state, still ? 0 : now/1000, still ? 5 : (now-start)/1000, dt, pointer);
      ctx.restore();
      if (!still) raf = requestAnimationFrame(frame);
    }
    return {
      show(next) { cancelAnimationFrame(raf); state=next; start=last=performance.now(); frame(start); },
      stop() { cancelAnimationFrame(raf); pointer.x=-999; }
    };
  }

  function fish(c, f, t, i) {
    const beat = t*6+i*2.4;
    const tail = 7*sin(beat);
    c.save(); c.translate(f.x,f.y); c.rotate(.08*sin(beat*.4)+f.vy*.0009);
    const scale = .75+.24*sin(i*41)+.17*(i%2);
    c.scale(scale,scale); c.globalAlpha = .84+.15*cos(i*2);
    const skin = c.createLinearGradient(0,-16,0,16);
    const warm = i%5===0;
    [warm?'#ffeabe':'#80faff',warm?'#b67845':'#147d9b',warm?'#ffc26a':'#43dcda','#edffff','#8eb7cc'].forEach((col,k)=>skin.addColorStop(k/4,col));
    c.fillStyle=warm?'#ffae57':'#23b8c9';
    c.beginPath(); c.moveTo(-29,tail); c.lineTo(-54,-17+tail*1.7); c.quadraticCurveTo(-41,tail,-56,16+tail*1.7); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-21,-6); c.lineTo(-12,-23); c.lineTo(8,-11); c.closePath(); c.fill();
    c.fillStyle=skin; c.beginPath(); c.moveTo(41,-1); c.bezierCurveTo(20,-27,-4,-16,-35,tail-2);
    c.lineTo(-35,tail+2); c.bezierCurveTo(-4,11,12,26,41,-1); c.fill();
    c.strokeStyle='#092d5888'; c.lineWidth=1.8; c.beginPath(); c.arc(27,0,12,2.35,3.98); c.stroke();
    c.fillStyle='#105675b0'; c.beginPath(); c.moveTo(10,0); c.quadraticCurveTo(-5,1,-15,12+sin(beat)*4); c.lineTo(6,6); c.fill();
    for(let k=0;k<6;k++) circle(c,8-k*4,-7+k*.55,1,'#ffffff9a');
    circle(c,27,-4,4.5,'#ffefbd'); circle(c,27,-4,3.2,'#03152a'); circle(c,28,-5,1.1,'white'); c.restore();
  }

  function school(root) {
    const shoal = Array.from({length:30}, (_,i) => ({x:73+i%6*92,y:170+Math.floor(i/6)*68,vx:0,vy:0}));
    return water(root, (c, {base,added,total,server,phase},t,age,dt,p) => {
      const danger = added && !server;
      const tint = server?mint:coral;
      const surge = added ? Math.exp(-age*1.65) : 0;
      const y0 = 304;
      glow(c,885,y0,232,tint,.27+surge*.65);
      // Damped formation steering, individual tail beats, cursor avoidance and neighbour separation.
      shoal.forEach((f,i) => {
        const row = Math.floor(i/6), col=i%6;
        let dx = 75+col*91+34*sin(row*1.5+t*.81)+22*sin(i*2+t)-f.x;
        let dy = 170+row*67+22*sin(col*.74+t)+11*cos(i*3+t*1.4)-f.y;
        const push = (x,y,r,k) => {
          const d = Math.hypot(f.x-x,(f.y-y)*1.65) || 1;
          const force = k*max(0,r-d)/d;
          dx += (f.x-x)*force; dy += (f.y-y)*force;
        };
        push(p.x,p.y,182,2.2); shoal.forEach(other=>push(other.x,other.y,91,1.6));
        f.vx += (dx*19-f.vx*7-900*surge)*dt; f.vy += (dy*19-f.vy*7)*dt;
        f.x=max(56,min(608,f.x+f.vx*dt)); f.y=max(123,min(473,f.y+f.vy*dt));
        fish(c,f,t,i);
      });
      // One finite salvo. Confirmed charges stay visible as individual marks around the total.
      if (phase) {
        for (let i=0; i<base+added; i++) {
          const extra=i>=base, blocked=i>=total;
          const u=(age-(extra ? .35+(i-base)*.012:i*.021))/.88;
          const sy=extra?305+159*sin(i*35):shoal[i].y, sx=extra?489+85*sin(i):shoal[i].x;
          const color=extra?coral:mint;
          if (u>0 && u<1) {
            const x=sx+(710-sx)*u, y=sy+(305-sy)*u*.39+sin(Math.PI*u)*44*cos(i*26);
            line(c,x,y,x-30,y+(sy-305)*.055,color+'a4',3);
            glow(c,x,y,19,color,.94); circle(c,x,y,3.3,'white');
          } else if (u>=1 && u<1.47 && blocked) {
            const v=(u-1)/.47, y=sy+(305-sy)*.39;
            c.save(); c.globalAlpha=1-v; glow(c,710,y,35,coral);
            for(let k=-2;k<=2;k++) circle(c,710-v*(94-k*k*15),y+k*v*35+v*v*26,3,coral);
            c.restore();
          } else if (!blocked && u>=1 && u<2) {
            const v=u-1, x=1050+v*180, y=304+sin(v*Math.PI)*74*cos(i*5);
            line(c,x-25,y,x,y,gold,4); glow(c,x,y,21,gold); circle(c,x,y,3,'white');
          }
        }
      }
      // The iris closes at the 30-call quota.
      if (server) {
        const g=c.createLinearGradient(645,0,712,0); g.addColorStop(0,'#60ebdc00'); g.addColorStop(1,'#60ebdc50');
        c.fillStyle=g; c.fillRect(645,159,67,290);
        line(c,712,159,712,449,mint,5);
        for(let i=0;i<12;i++) circle(c,712,159+(i*25+t*44)%290,3,'white');
      }
      c.save(); c.translate(885,y0);
      for(let i=0;i<100;i++) {
        const a=i*TAU/100+t*.11, r=i%5?149:140;
        line(c,r*cos(a),r*sin(a),157*cos(a),157*sin(a),tint,i%5?1:4);
      }
      const lens=c.createRadialGradient(-46,-88,0,0,0,132);
      lens.addColorStop(0,server?'#278189':'#8e4950'); lens.addColorStop(.8,'#051629'); lens.addColorStop(1,'#123043');
      circle(c,0,0,130,lens); circle(c,0,0,130,tint,3); circle(c,0,0,121,'#ffffff46',1);
      c.strokeStyle=tint; c.lineWidth=7; c.beginPath();
      if (server) { c.roundRect(-75,-22,150,104,18); c.moveTo(-43,-24); c.arc(0,-30,43,Math.PI,TAU); }
      else { c.roundRect(-87,-69,174,138,15); c.moveTo(-87,-34); c.lineTo(87,-34); }
      c.stroke(); if(!server) for(let i=0;i<3;i++) circle(c,-66+i*16,-51,4,tint);
      c.translate(-28,server?29:16); c.rotate(-.25+.08*sin(t*2)); c.shadowColor=gold; c.shadowBlur=16;
      circle(c,0,0,22,gold,11); line(c,24,0,82,0,gold,11); line(c,81,0,81,17,gold,11); line(c,58,0,58,13,gold,11); c.restore();
      const hue=danger?coral:gold;
      glow(c,1445,304,207,hue,.16+surge*.44);
      for(let i=0;i<130;i++) {
        const a=i*TAU/130, active=phase && i<total, r=i%10?209:198;
        line(c,1445+1.14*r*cos(a),304+r*sin(a),1445+249*cos(a),304+218*sin(a),active?hue:'#8ddfff34',active?5:3);
      }
    });
  }

  let billing, sonar;
  window.Ocean.scene(36, {
    leave() { billing.stop(); },
    title: '30명이 고래 퀴즈를 풀면, AI 비용은 얼마일까요?',
    topic: 'API 키와 사용량',
    notes: `<b>먼저 예상</b> 물고기 한 마리가 학생 한 명입니다. 새 문제를 한 번 만들어 저장한 뒤 30명이 열면 생성은 몇 번일까요? 비용 확인 후 ‘각자 새로 만들기’로 바꿉니다. 1회 10원은 계산을 위한 가정이며 실제 요금은 모델·입출력량 등에 따라 다릅니다.<br>
      <b>추가 요청</b> 브라우저에 비밀 키를 넣으면 노출될 수 있습니다. 키가 노출되어 100회 더 사용된 상황을 가정합니다. 서버 방식에서는 처음부터 키를 서버에만 두고 인증과 학급별 생성 상한 30회를 적용합니다. 같은 학급에서 상한까지는 추가 요청도 통과합니다.<br>
      <b>구분</b> 제공자의 예산 알림은 앱에서 직접 구현한 차단과 다릅니다. 이미 유출된 키는 폐기·교체하고 사용 기록도 점검합니다.`,
    init(root, tell) {
      root.classList.add('sf-sea', 'sf-cost');
      root.innerHTML = `<div class="sf-cost-head">
          <div>${choice('quiz', ['한 문제 공유하기', '각자 새로 만들기'])}</div>
          <div>${choice('key', ['브라우저에 키', '서버에만 키'])}</div>
          <div class="sf-rate">가상 단가 <b>1회 10원</b></div>
        </div>
        ${canvas}
        <div class="sf-pupils">우리 반 <b>30명</b></div>
        <div class="sf-key-place"></div>
        <div class="sf-bill"><div class="sf-equation"></div><div><strong></strong> 원</div><div class="sf-extra"></div></div>
        <div class="sf-foot">${action('수업 비용 확인')}</div>`;
      const quiz = [...root.querySelectorAll('[data-quiz]')];
      const key = [...root.querySelectorAll('[data-key]')];
      const go = root.querySelector('.sf-go');
      billing = school(root);
      let individual, server, phase;
      function paint() {
        const base = individual ? 30 : 1;
        const added = phase === 2 ? 100 : 0;
        const total = server ? Math.min(base + added, 30) : base + added;
        quiz.forEach((button, i) => press(button, i === individual));
        key.forEach((button, i) => press(button, i === server));
        root.classList.toggle('sf-limited', Boolean(server));
        root.classList.toggle('sf-flood', Boolean(added && !server));
        root.safety={base,added,total,server,phase};
        billing.show(root.safety);
        if (phase && !reduced()) root.querySelector('.sf-bill strong').animate([
          {transform:'translateY(-18px) scale(.7)',opacity:.25}, {transform:'scale(1.12)',offset:.68}, {transform:'none'}
        ], {duration:630,easing:'ease-out'});
        root.querySelector('.sf-key-place').textContent = server ? '인증 · 학급당 30회 제한' : '브라우저에 키 전달 · 제한 없음';
        root.querySelector('.sf-equation').textContent = phase ? `AI 생성 ${total}회 × 10원` : 'AI 생성 몇 회?';
        root.querySelector('.sf-bill strong').textContent = phase ? (total * 10).toLocaleString('ko-KR') : '?';
        root.querySelector('.sf-extra').textContent = added ? `수업 ${base}회 + 추가 ${total - base}회` : phase ? '수업 요청만 계산' : '예상해 보세요';
        go.textContent = ['수업 비용 확인', '추가 100회 시도', '수업 비용만 보기'][phase];
        if (!phase) tell('같은 30명입니다. <b>저장한 문제를 열 때</b>도 AI가 새로 만들까요?');
        else if (!added) tell(individual ? '한 명씩 새로 만들면 <b>30회</b>입니다. 저장한 한 문제를 공유하면 1회입니다.' : '새로 만들 때만 <b>1회</b>입니다. 30명이 저장된 문제를 열어도 추가 생성은 없습니다.');
        else if (server) tell(`학급 한도 30회 중 ${base}회 사용 · 추가 100회 중 <b>${total - base}회 허용, ${base + added - total}회 차단</b>`);
        else tell('브라우저에 보낸 키가 노출돼 <b>100회 더 사용된 경우</b>입니다. 서버 설정과 비교해 보세요.');
      }
      quiz.forEach((button, i) => button.onclick = () => { individual = i; paint(); });
      key.forEach((button, i) => button.onclick = () => { server = i; paint(); });
      go.onclick = () => { phase = phase === 1 ? 2 : 1; paint(); };
      return function reset() { individual = server = phase = 0; paint(); };
    }
  });

  // One fictional record and one allow-list for the preview, counters and particles.
  const extra = [ ['이름','김하늘'], ['학교','가상초등학교'], ['소속','4학년 2반'],
    ['평가','과학 60점'], ['관찰','발표할 때 불안해함'] ];
  const answer = '고래는 아가미로 숨을 쉬어요.';
  const task = '초등학생의 오개념을 바로잡는 격려의 피드백을 작성해 주세요.';
  const reply = '고래도 물속에 살지만, 물고기와 달리 폐로 숨을 쉬어요. 수면으로 올라오는 이유를 생각해 볼까요?';
  const google = 'https://ai.google.dev/gemini-api/terms?hl=ko';
  const openai = 'https://developers.openai.com/api/docs/guides/your-data';
  const source = (url,label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
  const prompt = `초등학생의 과학 답안에 피드백을 주는 앱을 만들어 줘.
① 이름·학교·학번·점수·관찰 기록은 외부 AI 요청에서 제외해.
② 서버에서 허용한 답안과 피드백 지시만 요청에 넣어.
③ 답안 속 개인정보를 교사가 검토·수정하도록 해.
④ 전송 직전 실제 요청을 보여 주고 확인 후에만 보내.
⑤ 학생과 피드백은 앱 내부에서만 연결해.
⑥ 가상 자료로 전송 본문에 제외한 정보가 없는지 검증해.`;

  // Keep the explanation and path visible even in the 2D presentation mode.
  function network(root) {
    const control=root.classList.contains('tr-control');
    const redraw = Ocean.paint(root,(c,t)=>{
      const s=root.route;
      if(!s) return;
      c.translate(600,0);
      const y=control?360:282, color=s.branch?gold:mint;
      glow(c,731,y,300,'#389cee',.36);
      for(let i=0;i<(s.blocked||s.run?0:12);i++) {
        const a=i*2.4+t*.32;
        c.beginPath(); c.moveTo(179,y); c.bezierCurveTo(435, y+sin(a)*96,560,y+cos(a)*250,900,y-35);
        c.strokeStyle=(s.blocked?'#6689ad':color)+'66'; c.lineWidth=2; c.stroke();
        if(!s.blocked){const u=(i/12+t*.24)%1;circle(c,179+522*u,y+sin(u*Math.PI)*sin(a)*65,4,color);}
      }
      if(!s.intro){
        c.beginPath();c.moveTo(194,y);c.bezierCurveTo(475,y-120,204,y-226,116,y-98);c.strokeStyle=mint;c.lineWidth=5;c.stroke();
      }
      c.drawImage(whaleSilhouette,479,y-163,618,310);
      for(let i=0;i<s.count;i++){
        const h=y+75-i*22;
        c.fillStyle='#102c49'; c.fillRect(80,h,184,19); c.fillStyle=(control?s.revealed:i<2)?mint:gold;c.fillRect(82,h,180,5);
      }
      if(s.blocked) line(c,373,y-88,373,y+88,mint,10);
    });
    return (state,labels)=>{
      root.route = {...state,since:performance.now()};
      root.querySelector('.tr-flow').hidden=!!state.intro;
      root.querySelector('.tr-labels').innerHTML=labels.map(l=>`<span>${l}</span>`).join('');
      root.classList.toggle('tr-warn',state.branch);
      redraw();
    };
  }
  const whaleSilhouette=document.createElement('canvas');
  whaleSilhouette.width=620; whaleSilhouette.height=310;
  const ink=whaleSilhouette.getContext('2d');
  ink.fillStyle='#61ebe6'; ink.shadowBlur=20;ink.shadowColor='#14aaff';
  ink.fill(new Path2D('M24 122 Q46 44 225 69 Q309 74 350 108 Q373 71 405 95 Q390 113 408 130 Q512 183 531 106 Q463 82 462 22 Q520 24 552 79 Q577 38 612 52 Q607 105 556 112 Q515 225 349 209 Q366 260 431 286 Q307 310 239 214 Q65 225 24 122 Z M96 138 a7 7 0 1 1 14 0 a7 7 0 1 1 -14 0'),'evenodd');
  const labels='<div class="tr-flow" hidden>↶ 피드백</div><div class="tr-labels"></div>';
  const guide = [
    ['AI 학습','AI는 무엇으로 배울까요?',`문서와 이미지 같은 예시를 반복해서 보며 <b>모델 내부의 연결 강도</b>를 조정해요.`,`서비스 정책에 따라 <em>우리가 보낸 질문과 AI의 답변</em>도 학습 자료가 될 수 있어요.`],
    ['학생 답안','피드백을 요청했어요.',`<div class="tr-paper"><small>가상 학생 · 과학 평가</small><strong>“${answer}”</strong>${extra.map(f=>f[1]).join(' · ')}</div>`, `<b>AI 피드백</b>　고래는 물고기와 달리 폐로 숨을 쉬어요.`],
    ['추가 활용','답변이 돌아온 뒤에도',`회사는 정책에 따라 입력과 답변을 선별해 <em>품질 검토나 모델 학습</em>에 쓸 수 있어요.`, `학생의 이름과 관찰 기록까지 사람이 검토할 수 있고, 학습 후에는 <em>특정 정보의 영향만 지우기 어려워요.</em>`],
    ['공식 약관','Gemini API 무료 서비스',`<blockquote>“민감한 정보, 기밀 정보 또는 <mark>개인 정보를 '무료 서비스'에 제출하지 마세요.</mark>”</blockquote>`, `품질 개선을 위해 사람이 입력과 출력을 검토할 수 있어요.<br>${source(google,'Google 추가 서비스 약관')}`]
  ];
  const lesson = [
    '고래를 이루는 빛은 <b>학습에 쓰이는 수많은 예시</b>를 나타냅니다.',
    '지금 답변을 만드는 <b>추론</b>만으로 모델이 바로 바뀌지는 않습니다.',
    '주황색은 <b>약관상 가능한 경로</b>입니다. 보낸 답안이 모두 학습에 쓰이는 건 아닙니다.',
    '피드백을 위한 학생 정보, <b>모델 개선에 쓰이지 않게 하려면</b> 어떻게 해야 할까요?'
  ];
  Ocean.scene(37,{
    title:'학생의 답안이 <span>AI 학습 자료</span>가 된다면?', topic:'데이터 학습 · 위험',
    notes:`① 고래 형상은 모델 개선을 비유한 것입니다. 실제 서비스 내부를 관찰한 화면이 아닙니다.<br>② 교사는 과학 피드백만 원했는데 이름과 관찰 기록도 요청에 넣었습니다. 답변을 만드는 일(추론)과 나중에 모델을 바꾸는 일(학습)은 별개입니다.<br>③ 품질 검토와 모델 학습은 가능한 별도 용도입니다. 특정 정보가 다른 사용자에게 그대로 노출된다는 뜻은 아닙니다.<br>④ 한국의 Gemini API 무료 서비스 예입니다. Cloud Billing 적용 여부와 이용 지역에 따라 조건이 다릅니다. 다음 장에서 약관과 요청을 각각 바꿉니다.`,
    init(root,tell){
      root.classList.add('tr-lab','tr-story');
      root.innerHTML=`<div class="tr-text"></div>${labels}
        <div class="tr-nav">${guide.map(([label],i)=>`<button type="button" data-step="${i}"><small>0${i+1}</small> ${label}</button>`).join('')}
        <button class="oc-primary tr-next" type="button"></button></div>`;
      const show=network(root),next=root.querySelector('.tr-next');
      const steps=[...root.querySelectorAll('[data-step]')];
      let step;
      function go(i){
        step=i;
        const [,heading,a,b]=guide[i];
        root.querySelector('.tr-text').innerHTML=`<h3>${heading}</h3><div>${a}</div><div>${b}</div>`;
        steps.forEach((btn,k)=>press(btn,k===i));
        next.textContent=['학생 답안 보내기 →','추가 경로 보기 →','약관에서 확인 →','다시 살펴보기 ↺'][i];
        show({count:7,intro:i===0,branch:i>=2,blocked:false,run:i===1},[
          ['문서 · 이미지 · 코드','답안·지시 등 7개 항목','학생 정보 + 답변','무료 서비스 예시'][i],
          ['모델 학습','현재 요청만 처리','향후 학습에 활용 가능','품질 검토 · 모델 개선 가능'][i]
        ]);
        tell(lesson[i]);
      }
      steps.forEach((btn,i)=>btn.onclick=()=>go(i));
      next.onclick=()=>go((step+1)%guide.length);
      return ()=>go(0);
    }
  });

  const policies=[
    ['Gemini 무료','입력과 답변을 제품·머신러닝 기술 개선에 쓸 수 있어요.','개인정보를 제출하지 말라는 안내가 있어요.',google],
    ['Gemini 유료','입력과 답변을 Google 제품 개선에 쓰지 않아요.','활성 Cloud Billing 적용 시 무료 할당량도 이 조건이에요.',google],
    ['OpenAI API','기본적으로 입력과 답변을 기반 모델 학습에 쓰지 않아요.','데이터 공유에 따로 동의했다면 조건이 달라져요.',openai]
  ];
  Ocean.scene(38,{
    title:'AI 학습에 쓰이지 않게, <span>무엇을 바꿀까요?</span>',topic:'데이터 학습 · 보호',
    notes:`한국에서의 일반적인 이용 조건을 비교합니다. 실제 계약이나 계정 설정을 바꾸는 스위치가 아닙니다. 개인용 구독과 API는 별개입니다.<br>① 학습 미사용 정책을 선택해도 학생 정보는 전송됩니다. ② 오개념 피드백에 불필요한 항목을 빼고 답안 안의 식별 단서도 확인합니다. ③ 요청 본문을 검토한 뒤 모의 실행합니다. 이 실습의 두 조건은 시연용이며, 실사용 승인 기준이 아닙니다.<br>앱을 만들 때 학교 지침, 처리 근거, 사용 대상 연령, 최신 약관을 확인하세요. 프롬프트만으로 정책은 바뀌지 않습니다. 학습 미사용은 무보관을 뜻하지 않습니다.`,
    init(root,tell){
      root.classList.add('tr-lab','tr-control');
      const required=[['답안',answer],['지시',task]];
      const allFields=[...extra,...required];
      root.innerHTML=`<div class="tr-fields">
        <div class="tr-row"><h3>전송 항목 <span></span></h3><button class="tr-clear">정답 공개</button></div>
        ${allFields.map(([k,v])=>`<button class="tr-item"><small>${k}</small><span>${v}</span><i aria-hidden="true"></i></button>`).join('')}
      </div>
      <div class="tr-policy"><div>${policies.map(([name],i)=>`<button data-policy="${i}">${name}</button>`).join('')}</div><p></p></div>
      ${labels}<div class="tr-nav"><button class="tr-code">바이브코딩 프롬프트</button><button class="oc-primary tr-review">전송 내용 확인 →</button></div>
      <div class="tr-detail" hidden><div class="tr-row"><h3></h3><button class="tr-back">← 돌아가기</button></div><div class="tr-body"></div><div class="tr-actions"><button class="oc-primary"></button></div></div>`;
      const show=network(root),q=s=>root.querySelector(s);
      const fields=[...root.querySelectorAll('.tr-item')],tabs=[...root.querySelectorAll('[data-policy]')];
      const pane=q('.tr-detail'),body=q('.tr-body'),act=q('.tr-actions button'),review=q('.tr-review'),back=q('.tr-back');
      let choice,selected,mode,revealed;
      function reveal(){
        revealed=true;
        selected=allFields.map(field=>required.includes(field));
        paint();
        q('.tr-clear').focus({preventScroll:true});
      }
      function paint(view='edit'){
        mode=view;
        const [name,rule,note,url]=policies[choice];
        const request=allFields.filter((_,i)=>selected[i]);
        const count=request.length, blocked=choice!==0, ready=blocked&&revealed;
        const message=!revealed?'선택한 항목이 모두 피드백에 필요한가요?':!blocked?'모델 개선에 쓰지 않는 이용 조건을 선택하세요.':'답안 안에 이름 등 식별 단서가 없는지 확인하세요.';
        tabs.forEach((btn,i)=>press(btn,i===choice));
        root.classList.toggle('tr-revealed',revealed);
        fields.forEach((btn,i)=>{
          btn.disabled=revealed;
          press(btn,selected[i]);
          btn.lastElementChild.textContent=selected[i]?'✓':'';
        });
        q('.tr-clear').textContent=revealed?'다시 풀기':'정답 공개';
        q('.tr-code').hidden=!revealed;
        q('.tr-row h3 span').textContent=`${count} / ${allFields.length}`;
        q('.tr-policy p').innerHTML=`${rule}<br>${note} ${source(url,'공식 문서')}`;
        const done=mode==='done';
        const path=blocked?(choice===2?'기반 모델 학습 · 기본 미사용':'모델 개선 · 미사용'):'모델 개선 · 활용 가능';
        show({branch:!blocked,blocked,count,revealed,run:done},[done?'피드백 도착':`외부 전송 예정 · ${count}개`,path]);
        pane.hidden=mode==='edit';
        q('.tr-fields').hidden=!pane.hidden;
        q('.tr-nav').hidden=!pane.hidden;
        if(mode==='edit'){
          tell(!revealed?'오개념에 대한 피드백을 받으려면 <b>어떤 항목</b>만 보내면 될까요?':!blocked?'답안과 지시만 남겼어요. 이제 <b>API 이용 조건</b>을 바꿔 보세요.':'답안과 지시만 남겼어요. <b>실제 요청에 들어갈 문장</b>을 확인하세요.');
        }else if(mode==='review'){
          q('.tr-detail h3').textContent=`요청 미리보기 · ${count}개`;
          body.innerHTML=`<strong>${name}</strong><div class="tr-request">${request.map(a=>a.join(' : ')).join('\n')||'선택한 항목이 없어요.'}</div><p>${message}</p>`;
          act.textContent=!revealed?'정답 공개':ready?'확인 후 모의 실행 →':'설정 수정하기';
          tell(ready?'외부로 보낼 문장에 <b>학생을 알아볼 단서</b>가 남아 있나요?':'이 실습에서는 <b>학습 미사용 조건과 최소 전송</b>을 모두 확인해야 실행합니다.');
        }else if(done){
          q('.tr-detail h3').textContent='피드백 도착';
          body.innerHTML=`<strong>${name} · 답안과 지시만 전송</strong><blockquote>${reply}</blockquote><p>학생과 피드백은 우리 앱 안에서만 연결해요.</p>`;
          act.textContent='바이브코딩 프롬프트';
          tell('학습에 쓰지 않아도, <b>서버에 기록은 얼마나 남을까요?</b>');
        }else{
          q('.tr-detail h3').textContent='바이브코딩 지시문';
          body.innerHTML=`<div class="tr-prompt" tabindex="0">${prompt}</div>`;
          act.textContent='프롬프트 복사';
          tell('지시문만으로 <b>API 약관은 바뀌지 않아요.</b> 실제 요청과 학교 지침도 확인하세요.');
        }
      }
      tabs.forEach((btn,i)=>btn.onclick=()=>{choice=i;paint();});
      fields.forEach((btn,i)=>btn.onclick=()=>{selected[i]=!selected[i];paint();});
      function retry(){revealed=false;selected=allFields.map(()=>true);paint();}
      q('.tr-clear').onclick=()=>revealed?retry():reveal();
      function open(view){paint(view);act.focus({preventScroll:true});}
      review.onclick=()=>open('review');
      q('.tr-code').onclick=()=>open('code');
      back.onclick=()=>{paint();review.focus({preventScroll:true});};
      act.onclick=async()=>{
        if(mode==='review')return !revealed?reveal():choice?open('done'):back.click();
        if(mode==='done')return open('code');
        if(mode!=='code')return;
        try{await navigator.clipboard.writeText(prompt);if(mode==='code')act.textContent='복사 완료 ✓';}
        catch{
          if(mode!=='code')return;
          window.getSelection().selectAllChildren(q('.tr-prompt'));
          act.textContent='선택한 내용을 ⌘C / Ctrl+C로 복사';
        }
      };
      return ()=>{choice=0;retry();};
    }
  });
})();
