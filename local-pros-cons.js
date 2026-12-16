// 34 · 완성본을 전달하는 경로와 새로 계산하는 경로는 다르다.
(() => {
  let cancel, release;
  window.Ocean.scene(34, {
    title: '퀴즈를 나눠 주면 AI도 따라갈까요?',
    topic: '교실에서 공유하기',
    notes: `<b>상황</b>　선생님은 내 PC에서 만든 문제를 확인하고 학급 게시판에 올렸습니다. 학생 세 명에게는 모델이 없습니다.<br>
      <b>실험</b>　‘완성본 열기’ → ‘각자 새 문제 만들기’를 누릅니다. 같은 학생 기기인데 왜 멈췄을까요? ‘교사 PC 연결’을 켜고 다시 만들어 봅니다. 다시 연결을 끊어도 받은 문제는 남습니다.<br>
      <b>조건</b>　여기서 연결은 학교가 허용한 내부망과 인증된 중계 앱을 가정합니다. 교사 PC가 켜져 있어야 하고 요청이 몰리면 기다릴 수 있습니다. 학생 기기마다 모델을 설치하거나 승인된 외부 서비스를 쓰는 방법도 있습니다.`,
    init(root, tell) {
      root.classList.add('share34');
      const paths = [90,270,450].map(y=>[556,270,820,270,780,y,1053,y]);
      const quiz = '고래는 무엇으로 숨을 쉴까요?';
      const variants = ['고래가 수면 위로 오는 이유는?', '고래는 어떤 동물 무리일까요?', '아기 고래는 무엇을 먹을까요?'];
      root.innerHTML = `
        <canvas class="s34-field" width="1720" height="560" aria-hidden="true"></canvas>
        <button class="s34-teacher" aria-label="선생님 화면에서 연결 전환" title="연결 전환">
          <span class="s34-whale">${window.Ocean.whale()}</span>
          <span>${quiz}</span><b>교사 PC · 로컬 AI</b>
        </button>
        <div class="s34-joint"></div>
        ${paths.map((_,i)=>`<button class="s34-device" style="--n:${i}" aria-label="${i+1}번 기기에서만 새로 요청" title="이 기기만 새로 요청">
          <span class="s34-icon" aria-hidden="true">${window.Ocean.whale()}<em>?</em></span>
          <span><b>학생 ${i+1}</b><span class="s34-result"></span></span>
        </button>`).join('')}
        <div class="s34-actions">
          <button class="oc-primary" data-act="read">완성본 열기</button>
          <button class="oc-primary" data-act="ask">각자 새 문제 만들기</button>
          <button class="s34-bridge"><i></i>교사 PC 연결 <span></span></button>
        </div>`;
      const joint = root.querySelector('.s34-joint');
      const outputs = root.querySelectorAll('.s34-result');
      const bridge = root.querySelector('.s34-bridge');
      const devices = root.querySelectorAll('.s34-device');
      let connected, timer, start, target, mode;
      const states = ['ready','ready','ready'];
      const scene = window.Ocean.signalField(root.querySelector('.s34-field'),(fx,now)=>{
        const elapsed=now-start;
        fx.dock(302,450,.92,mode==='ask'&&elapsed>700&&elapsed<1400);
        fx.glow(794,270,155,connected?'#42eaff':'#9e87ff',.25);
        for(let i=0;i<3;i++) {
          const a=now*.001+i*2.08;
          fx.orbit(794,270,114+i*9,114+i*9,'#a9dcff',.37,1.5,0,a,4.6);
          fx.orbit(794,270,114+i*9,114+i*9,'#81ffef',.95,4,0,a,.41);
        }
        paths.forEach((p,i)=>{
          const active=target===-1||target===i, t=elapsed-(target===-1?i*95:0);
          const inbound=[p[6],p[7],p[4],p[5],p[2],p[3],p[0],p[1]];
          fx.wire(p,active,mode==='blocked'&&active);
          if(!active)return;
          if(mode==='read')fx.shot(p,.49+t/1340,true);
          if(mode==='ask') {
            fx.shot(inbound,t/690,false);
            fx.hit(565,270,(t-680)/470,false);
            fx.shot(p,(t-1150)/720,true);
          }
          if(mode==='blocked') {
            fx.shot(inbound,t/1010,false,.41);
            fx.hit(848,270+(i-1)*115,(t-415)/435,true);
          }
        });
      });
      release=scene.stop;
      cancel=()=>{
        clearTimeout(timer);mode='';start=-Infinity;target=-1;
        root.removeAttribute('data-flow');
        devices.forEach(el=>el.classList.remove('s34-active'));
      };
      function show() {
        devices.forEach((el,i)=>{
          const kind=states[i];el.dataset.state=kind;
          outputs[i].textContent={ready:'게시판에 퀴즈가 도착했어요',read:quiz,ask:variants[i],blocked:'새 문제를 만들 AI가 없어요'}[kind];
        });
        scene.still();
      }
      function run(action,index=-1) {
        cancel();
        const end=action==='read'?'read':connected?'ask':'blocked';
        mode=end;start=performance.now();target=index;
        root.dataset.launched=start;
        root.dataset.flow=end;
        devices.forEach((el,i)=>el.classList.toggle('s34-active',index===-1||i===index));
        joint.textContent=action==='read'?'배포 중':'요청 중';
        tell(index!==-1?`<b>학생 ${index+1}</b>만 새 문제를 요청합니다.`:action==='read'?'세 명이 <b>게시판에 올린 한 문제</b>를 엽니다.':'세 명이 동시에 <b>새 문제</b>를 요청합니다. 누가 계산할까요?');
        timer=setTimeout(()=>{
          cancel();
          if(index===-1)states.fill(end);else states[index]=end;
          root.dataset.result=end;
          joint.textContent={read:'완성본 1개',ask:index===-1?'새 요청 3건':'새 요청 1건',blocked:'연결 필요'}[end];
          show();
          if(end==='read')tell('모두 같은 문제를 열었습니다. <b>AI가 다시 계산할 필요는 없습니다.</b>');
          if(end==='blocked')tell('문제만 받았습니다. <b>교사 PC 연결</b>을 켜고 다시 요청해 보세요.');
          if(end==='ask')tell(index===-1?'<b>교사 PC가 세 번 계산</b>했습니다. 요청이 몰리면 기다릴 수 있습니다.':`<b>학생 ${index+1}</b>의 문제만 새로 만들었습니다.`);
        },window.Ocean.reduced.matches?0:end==='ask'?2100:1050);
      }
      function link(on) {
        cancel();connected=on;
        bridge.setAttribute('aria-pressed',on);
        bridge.querySelector('span').textContent=on?'켜짐':'꺼짐';
        states.forEach((v,i)=>{if(v==='blocked')states[i]='ready';});
        root.dataset.result=states[0];root.dataset.connected=String(on);
        joint.textContent=on?'교실 내부망':'학급 게시판';show();
        tell(on?'이제 <b>교사 PC의 AI</b>를 함께 씁니다. 새 문제를 요청해 보세요.':'교사 PC 연결을 껐습니다. <b>이미 받은 문제</b>는 그대로 볼 수 있습니다.');
      }
      bridge.onclick=root.querySelector('.s34-teacher').onclick=()=>link(!connected);
      devices.forEach((el,i)=>el.onclick=()=>run('ask',i));
      root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>run(b.dataset.act));
      return function reset(){
        states.fill('ready');link(false);scene.play();
        tell('선생님이 만든 문제를 게시판에 올렸습니다. <b>학생들이 열어 볼까요?</b>');
      };
    },
    leave(){cancel?.();release?.();}
  });
})();
