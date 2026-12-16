// 33·34 공통 광섬유 장면. 베지어 위의 위치와 충돌 시각은 같은 시계로 계산한다.
window.Ocean.signalField = (canvas, draw) => {
  const ctx = canvas.getContext('2d');
  const tau = Math.PI*2, mint='#6fffe3', gold='#ffce70', violet='#b198ff';
  const reduced = window.Ocean.reduced;
  let frame, time;
  const points = Array.from({length:330},(_,i)=>{
    const y=2*i/330-1, r=Math.sqrt(1-y*y);
    return [Math.cos(i*2.4)*r,y,Math.sin(i*2.4)*r];
  });
  function circle(x,y,r,color,alpha=1) {
    ctx.globalAlpha=alpha;ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function glow(x,y,r,color,alpha) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);gradient.addColorStop(1,color+'00');
    circle(x,y,r,gradient,alpha);
  }
  function orbit(x,y,rx,ry,c,opacity,width=1,angle=0,from=0,arc=tau) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,from,from+arc);
    ctx.globalAlpha=opacity;ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke();
  }
  function dock(x,y,scale,hot) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    const metal=ctx.createLinearGradient(-205,0,205,0);
    ['#6352aa','#192052','#675bc1','#221945','#0a0920','#392c72','#a495ff'].forEach((c,i)=>metal.addColorStop(i/6,c));
    for(let i=0;i<4;i++) {
      const h=40-i*30+(hot?-i*5:0),w=207-i*7;
      ctx.globalAlpha=1;ctx.fillStyle=metal;ctx.beginPath();ctx.ellipse(0,h+17,w,49,0,0,Math.PI);
      ctx.lineTo(-w,h);ctx.ellipse(0,h,w,49,0,Math.PI,tau);ctx.fill();
      ctx.fillStyle='#151a42';ctx.beginPath();ctx.ellipse(0,h,w,49,0,0,tau);ctx.fill();
      orbit(0,h,w,49,violet,.94,2);
      ctx.setLineDash([4,7]);orbit(0,h+10,w-1,49,hot?mint:'#c9bbff',.88,5,0,.17,2.8);ctx.setLineDash([]);
      orbit(0,h,w-6,45,mint,.95,3,0,time*1.5+i,1.2);
    }
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<7;i++)orbit(0,-51,56+i*20,12+i*5,'#9e91ff',.42,2);
    const light=ctx.createLinearGradient(0,-216,0,-50);
    light.addColorStop(0,'#4634dd00');light.addColorStop(1,'#876fff70');
    ctx.fillStyle=light;ctx.globalAlpha=.9;ctx.beginPath();ctx.moveTo(-170,-216);ctx.lineTo(170,-216);ctx.lineTo(95,-50);ctx.lineTo(-95,-50);ctx.fill();
    for(let i=0;i<58;i++)circle(92*Math.sin(i*4.5),-50-(time*58+i*37)%168,1+i%2,'#d2acff',.54);
    ctx.restore();
  }
  function globe(x,y,r,hot) {
    ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
    glow(0,0,r*1.65,'#6746ff',hot?.85:.52);
    glow(0,0,r*.94,hot?mint:violet,.34);
    const a=time*.55, ca=Math.cos(a),sa=Math.sin(a);
    const dots=points.map(([u,v,w])=>[(u*ca+w*sa)*r,v*r,w*ca-u*sa]);
    dots.forEach(([u,v,z],i)=>{
      if (i>=21) {
        ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(...dots[i-21].slice(0,2));
        if (i>=34)ctx.lineTo(...dots[i-34].slice(0,2));
        ctx.strokeStyle='#c4b5ff';ctx.globalAlpha=.11+.12*(1+z);ctx.lineWidth=1;ctx.stroke();
      }
      circle(u,v,1.8+z*.95,i%5?'#ddd6ff':mint,.6+.35*z);
    });
    for(let j=0;j<3;j++){
      const theta=j*1.04+Math.sin(time*.46)*.31;
      orbit(0,0,r*1.34,r*.45,mint,.36,1.6,theta);
      orbit(0,0,r*1.34,r*.45,'#e9eeff',.94,3,theta,time*1.8+j,.68);
    }
    ctx.restore();
  }
  function wire(p,on,broken=false) {
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for (let i=-3;i<=3;i++) {
      const d=i*4+Math.sin(time*1.8+i)*4;
      const path=p.slice();path[3]+=d;path[5]+=d;
      ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.bezierCurveTo(...path.slice(2));
      ctx.strokeStyle=broken?'#ff8c7f':'#62ceff';ctx.globalAlpha=on?.2:.075;ctx.lineWidth=i===0?9:1.4;ctx.stroke();
      if (!i) {
        ctx.setLineDash([3,12]);ctx.lineDashOffset=-time*28;ctx.lineWidth=3;ctx.globalAlpha=on?.78:.38;ctx.stroke();ctx.setLineDash([]);
      }
    }
    ctx.restore();
  }
  function shot(p,t,response,limit=1) {
    if(t<0 || t>limit+.11)return;
    const color=response?mint:gold;
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=46;i>=0;i--) {
      const a=t-i*.0045,b=1-a;if(a<0||a>limit)continue;
      const pos=k=>p[k]*b*b*b+3*p[k+2]*b*b*a+3*p[k+4]*a*a*b+p[k+6]*a*a*a;
      const x=pos(0),y=pos(1),s=1-i/48;
      circle(x,y,s*8,color,s*.53);
      circle(x+Math.cos(i*2)*17,y+Math.sin(i*3+time*11)*15,s*3,color,s*.86);
      if (!i) {
        glow(x,y,65,color,.85);circle(x,y,13,'white');
        orbit(x,y,22,22,color,.89,2.5);
      }
    }
    ctx.restore();
  }
  function hit(x,y,t,broken) {
    if(t<0||t>=1)return;
    const color=broken?'#ff643f':mint;
    ctx.save();ctx.globalCompositeOperation='lighter';
    glow(x,y,135,color,1-t);orbit(x,y,1+130*t,1+130*t,color,1-t,3);
    for(let n=0;n<75;n++){
      const a=n*2.4,dist=(1-(1-t)**3)*(26+n*1.65);
      ctx.beginPath();ctx.moveTo(x+Math.cos(a)*dist,y+Math.sin(a)*dist+t*t*48);
      ctx.lineTo(x+Math.cos(a)*(dist+15),y+Math.sin(a)*(dist+15)+t*t*48);
      ctx.globalAlpha=1-t;ctx.strokeStyle=n%4?color:gold;ctx.lineWidth=1+n%4;ctx.stroke();
    }
    ctx.restore();
  }
  const fx={wire,shot,hit,dock,globe,orbit,glow,circle};
  function paint(now){if(canvas.closest('.gpu-on'))return;time=now*.001;ctx.clearRect(0,0,canvas.width,canvas.height);draw(fx,now);}
  function tick(now){paint(now);if(!reduced.matches)frame=requestAnimationFrame(tick);}
  function stop(){cancelAnimationFrame(frame);}
  return {play(){stop();tick(performance.now());},stop,still(){if(reduced.matches)paint(0);}};
};

// 33 · 같은 앱, 같은 입력. 모델이 계산하는 장소만 바꾼다.
(() => {
  let stop, release;
  window.Ocean.scene(33, {
    title: '인터넷을 끊어도 고래 퀴즈가 만들어질까요?',
    topic: '로컬과 클라우드',
    notes: `<b>먼저 예측</b>　클라우드로 한 번 만들고, 인터넷을 끊은 뒤 다시 눌러 보세요. 같은 사진과 요청을 그대로 두고 ‘내 PC’로 바꾸면 어떨까요?<br>
      <b>빛을 따라가기</b>　금빛은 사진과 요청, 민트색은 돌아오는 문제입니다. 두 경우 모두 앱은 API라는 약속에 맞춰 모델 실행 프로그램에 요청합니다. 컴퓨터 안에서도 API를 쓸 수 있습니다.<br>
      <b>실험 조건</b>　앱과 사진은 내 PC에 있고, 이미지 입력을 지원하는 모델과 실행 환경이 양쪽에 준비돼 있습니다. 저장된 답을 꺼내지 않고 매번 새로 계산하는 상황입니다. 두 결과는 비교용으로 같게 고정했습니다.`,
    init(root, tell) {
      root.classList.add('route33');
      root.innerHTML = `
        <button class="r33-pc" aria-label="노트북에서 바로 계산" title="여기에서 계산">
          <span class="r33-photo">${window.Ocean.whale()}</span>
          <span class="r33-chip" aria-hidden="true">AI</span>
          <span class="r33-text"></span>
          <span class="r33-keys" aria-hidden="true">${'<i></i>'.repeat(5)}</span>
        </button>
        <canvas class="r33-field" width="1720" height="570" aria-hidden="true"></canvas>
        <button class="r33-server" aria-label="외부 서버에서 바로 계산" title="여기에서 계산"></button>
        <div class="r33-internet"></div>
        <div class="r33-label r33-left"></div><div class="r33-label r33-right"></div>
        <div class="r33-controls">
          <span>계산할 곳</span>
          <button data-place="local">내 PC</button><button data-place="cloud">클라우드</button>
          <button class="r33-toggle"><i></i><span></span></button>
          <button class="oc-primary">퀴즈 만들기</button>
        </div>`;
      const $ = s => root.querySelector(s);
      const places = root.querySelectorAll('[data-place]');
      const toggle = $('.r33-toggle');
      let local, online, timer, start;
      const scene = window.Ocean.signalField($('.r33-field'), (fx, now) => {
        const t = now - start;
        const out = [729,208,908,45,1088,38,1288,207];
        const back = [1298,303,1118,449,880,449,733,306];
        const inside = [409,142,510,9,713,23,684,188];
        const loop = [684,188,649,319,425,292,409,142];
        const active = t>=0 && t<2200;
        fx.dock(1420,362, 1, !local && online && active && t>780 && t<1410);
        fx.globe(1420,173,132, !local && online && active && t>780 && t<1410);
        fx.wire(out,online && !local, !online);
        fx.wire(back,online && !local, !online);
        if (local) {
          fx.wire(inside,true); fx.wire(loop,true);
          fx.shot(inside,t/850,false);
          fx.hit(630,160,(t-800)/580,false);
          fx.shot(loop,(t-1250)/860,true);
        } else if (online) {
          fx.shot(out,t/870,false);
          fx.hit(1300,197,(t-850)/600,false);
          fx.shot(back,(t-1270)/865,true);
        } else {
          fx.shot(out,t/830,false,.5);
          fx.hit(1002,87,(t-415)/590,true);
        }
      });
      release = scene.stop;
      stop = () => {
        start = -Infinity;
        clearTimeout(timer);
        root.classList.remove('r33-moving');
      };
      function draw(state) {
        const done = state === 'done', running = state === 'run', blocked = state === 'blocked';
        root.dataset.phase = state;
        root.dataset.target = local ? 'local' : 'cloud';
        root.classList.toggle('r33-off', !online);
        root.classList.toggle('r33-blocked', blocked);
        places.forEach(b => b.setAttribute('aria-pressed', (b.dataset.place === 'local') === local));
        toggle.setAttribute('aria-pressed', online);
        $('.r33-toggle span').textContent = online ? '인터넷 연결됨' : '인터넷 끊김';
        $('.r33-internet').textContent = online ? '인터넷' : '연결 끊김';
        $('.r33-text').textContent = done ? '고래는 무엇으로 숨을 쉴까요?' : blocked ? '서버에 닿지 못했어요' : '“이 사진으로 고래 퀴즈를 만들어 줘”';
        scene.still();
        const status = done ? '계산 완료' : running ? '요청 중' : '모델 준비';
        $('.r33-left').textContent = '내 PC' + (local ? ` · ${status}` : ' · 퀴즈 앱');
        $('.r33-right').textContent = '외부 서버' + (local ? '' : blocked ? ' · 요청 미도착' : ` · ${status}`);
      }
      function ready() {
        stop();
        draw('ready');
        tell('사진과 요청은 같습니다. <b>어디에서 계산</b>하면 인터넷 없이도 될까요?');
      }
      places.forEach(b => b.onclick = () => { local = b.dataset.place === 'local'; ready(); });
      toggle.onclick = () => { online = !online; ready(); };
      $('.oc-primary').onclick = () => {
        stop();
        const blocked = !online && !local;
        draw('run');
        tell(local ? '앱이 <b>내 PC 안의 모델</b>에 사진과 요청을 건넵니다.' : '<b>외부 서버</b>에 사진과 요청을 보내 봅니다.');
        void root.offsetWidth; // 같은 조건으로 연속 실행해도 처음부터 재생
        start = performance.now();
        root.dataset.launched = start;
        root.classList.add('r33-moving');
        timer = setTimeout(() => {
          stop();
          draw(blocked ? 'blocked' : 'done');
          if (blocked) tell('서버로 가는 길이 끊겼습니다. <b>내 PC</b>로 바꿔 다시 만들어 보세요.');
          else if (local) tell('<b>내 PC에서 계산</b>했습니다. API는 앱이 요청을 주고받는 방식입니다.');
          else tell('<b>외부 서버에서 계산</b>한 문제가 돌아왔습니다. 인터넷을 끊고 다시 해 볼까요?');
        }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : blocked ? 1050 : 2200);
      };
      $('.r33-pc').onclick = () => { local = true; $('.oc-primary').click(); };
      $('.r33-server').onclick = () => { local = false; $('.oc-primary').click(); };
      return function reset() { local = false; online = true; ready(); scene.play(); };

    },
    leave() { stop?.(); release?.(); }
  });
})();
