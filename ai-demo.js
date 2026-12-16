// 29 · 고정된 회로 위에서 두 기기, 브라우저 설정, 계정 데이터를 따로 추적한다.
(() => {
  const slide = document.querySelector('#s-ais');
  const $ = s => slide.querySelector(s);
  const el = Object.fromEntries([...slide.querySelectorAll('[id^="wf"]')].map(n => [n.id.slice(2),n]));
  const front='#76e6ff', local='#ff94cb', back='#ffd076', api='#c7abff', db='#64efbf';
  const chapters = [
    [0,'음량 조절',local],[5,'다시 열기',local],[9,'퀴즈 요청',front],[13,'백엔드',back],
    [16,'AI API',api],[23,'문제 풀기',front],[29,'계정에 저장',db],[36,'다른 기기',db],[44,'결과 비교',front]
  ];
  const duration=48;
  const copy = [
    [0,'AI에게 퀴즈를 부탁하면, 다섯 역할은 어떻게 움직일까요?','먼저 <strong class="c">프론트엔드</strong>에서 내 폰의 음량을 낮춰 볼까요?','Front','오늘의 실험','내 폰에서 만든 퀴즈를\n태블릿으로 열어 봅니다.'],
    [2.4,'음량은 서버까지 갈 필요가 없어요.','<strong class="p">로컬스토리지</strong>에 이 브라우저의 음량만 기록합니다.','Local','이 브라우저에 쓰기','음량 설정 하나만\n남겨 둡니다.'],
    [5,'같은 폰에서 다시 열면 어떻게 될까요?','<strong class="c">프론트엔드</strong>가 <strong class="p">로컬스토리지</strong>에서 음량을 다시 읽습니다.','Local','이 브라우저에서 읽기','서버에 묻지 않아도\n음량이 돌아옵니다.'],
    [9,'이번에는 고래 영상으로 퀴즈를 만들어 볼게요.','<strong class="c">프론트엔드</strong>가 영상에서 한 장면을 골라 <strong class="y">백엔드</strong>에 보냅니다.','Front','버튼에 담긴 부탁','“이 사진으로\n보기 세 개짜리\n문제를 만들어 줘.”'],
    [13,'백엔드는 AI에게 무엇을 보낼까요?','<strong class="y">백엔드</strong>가 요청을 확인하고 사진에 질문을 붙입니다.','Back','사진 + 프롬프트','“문제, 보기, 정답을\n나눠서 보내 줘.”'],
    [16,'사진과 질문이 AI에게 건너갑니다.','비밀키는 <strong class="y">서버</strong>에 두고, <strong class="ap-lav">AI API</strong>가 정한 형식으로 요청합니다.','Api','요청에 포함된 자료','고래 사진 한 장과\n문제를 만드는 지시문'],
    [18.5,'API는 연결 방식, 문제를 만드는 건 AI 모델입니다.','<strong class="ap-lav">AI 모델</strong>이 사진을 보고 문제와 보기, 정답을 만듭니다.','Api','AI 모델이 만든 내용','문제　뛰어오른 동물은?\n보기　상어 · 고래 · 문어\n정답　고래'],
    [21.2,'답이 돌아오면 백엔드가 먼저 확인합니다.','<strong class="y">백엔드</strong>가 보기 세 개와 정답이 모두 있는지 확인합니다.','Back','응답 형식 확인','✓ 보기 세 개\n✓ 보기 안에 정답'],
    [23,'누를 수 있는 보기는 누가 만들까요?','AI가 보낸 내용을 <strong class="c">프론트엔드</strong>가 버튼으로 보여 줍니다.','Front','직접 풀어 보세요','보기를 누르면\n시연이 멈춥니다.'],
    [27.4,'지금 이 문제는 내 화면에만 있어요.','다른 기기에서도 풀려면 <strong class="g">내 계정에 저장</strong>을 눌러야 합니다.','Front','저장하기 전','화면에는 퀴즈가 있지만\nDB에는 아직 없어요.'],
    [29,'내 계정에 퀴즈를 저장해 볼게요.','<strong class="y">백엔드</strong>가 누구의 퀴즈인지 확인합니다.','Back','저장할 내용','내 계정과 퀴즈 한 개.\n음량은 보내지 않아요.'],
    [31.8,'퀴즈는 데이터베이스에 남습니다.','<strong class="y">백엔드</strong>가 문제와 보기, 정답을 <strong class="g">데이터베이스</strong>에 저장합니다.','Db','계정별 보관함','내 계정\n└ 고래 퀴즈'],
    [36,'다른 기기에서 같은 계정으로 열면?','새 기기에는 <strong class="p">이전 폰의 음량 설정</strong>이 없습니다.','Front','태블릿에서 접속','같은 계정이지만\n브라우저는 달라요.'],
    [38.3,'AI에게 다시 부탁해야 할까요?','<strong class="y">백엔드</strong>가 권한을 확인하고 <strong class="g">DB에 저장된 퀴즈</strong>를 읽어 옵니다.','Db','두 번째 기기','AI 추가 요청 0회\n저장한 문제를 조회해요.'],
    [41.6,'저장한 퀴즈가 새 화면에 도착합니다.','<strong class="c">프론트엔드</strong>가 같은 문제를 새 기기에 다시 그립니다.','Front','AI 추가 요청 0회','문제를 새로 만들지\n않고 불러왔어요.'],
    [44,'버튼을 만든 건 우리예요. AI는 무엇을 만들었을까요?','저장한 퀴즈를 다시 열 땐 <strong class="g">AI 요청이 0회</strong>예요. 처음 만들 때만 무엇을 부탁했을까요?','Db','같은 계정 · 같은 퀴즈','']
  ];
  const choices=[...el.Quiz.querySelectorAll('div button')];
  const names=['Front','Local','Back','Db','Api'];
  const hue={Front:front,Local:local,Back:back,Db:db,Api:api};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=x=>x*x*(3-2*x);
  const set=(node,value)=>{if(node.textContent!==String(value)) node.textContent=value;};
  const flow=el.Flow.getContext('2d'), orb=$('#wfOrb canvas').getContext('2d');
  // 미리 표본화한 경로를 따라 빛, 화살표, 잔상이 같은 방향으로 흐른다.
  const channels={Send:front,Return:front,Write:local,Read:local,Ask:api,Reply:api,Store:db,Load:db};
  const routes={};
  function prepareRoutes(){
    for(const key of Object.keys(channels)){
      const path=el[key], length=path.getTotalLength();
      routes[key]=Array.from({length:161},(_,i)=>path.getPointAtLength(length*i/160));
    }
  }
  const journeys = [
    [2.5,4.1,'Write','음량'], [5.9,7.6,'Read','음량'], [10.55,13,'Send','퀴즈 요청'],
    [16,18.35,'Ask','사진 + 질문'], [19.85,21.2,'Reply','문제 + 정답'],[22.05,24.35,'Return','퀴즈 데이터'],
    [29.5,31.35,'Send','저장 요청'],[31.9,33.55,'Store','퀴즈 쓰기'],[34,35.55,'Return','저장 완료'],
    [37.25,38.75,'Send','조회 요청'],[39,39.95,'Store','퀴즈 찾기'],[40,41.45,'Load','퀴즈 읽기'],[41.6,43.4,'Return','저장한 퀴즈']
  ];
  function trace(t,volume,tablet){
    for(const path of [el.Read,el.Write])path.style.visibility=tablet?'hidden':'visible';
    const trip=journeys.find(([a,b])=>a<=t&&t<b);
    el.Packet.hidden=!trip;
    if(flow) flow.clearRect(0,0,1920,700);
    for(const [key,points] of Object.entries(routes)){
      if(tablet&&(key==='Read'||key==='Write')) continue;
      const active=trip?.[2]===key, tone=channels[key];
      if(flow){
        const i=key==='Store'?90:76, p=points[i], q=points[i+3];
        flow.save();flow.translate(p.x,p.y);flow.rotate(Math.atan2(q.y-p.y,q.x-p.x));
        flow.beginPath();flow.moveTo(-8,-9);flow.lineTo(3,0);flow.lineTo(-8,9);
        flow.lineWidth=4;flow.strokeStyle=tone;flow.globalAlpha=active?1:.83;flow.stroke();flow.restore();
      }
      if(!active) continue;
      const [a,b,,label]=trip, u=(t-a)/(b-a), index=Math.round(160*u);
      const pos=points[index], short=key==='Read'||key==='Write', disk=key==='Store'||key==='Load';
      const center=(key==='Ask'||key==='Reply')?1300:684;
      const x=short?605:disk?1005:center+(pos.x-center)*.18;
      const y=short?382:disk?561:pos.y+(pos.y>230?54:-47);
      el.Packet.style.left=x+'px';el.Packet.style.top=y+'px';el.Packet.style.setProperty('--tone',tone);
      el.Packet.style.opacity=clamp(Math.min(u,1-u)*8);
      $('#wfPacket svg').style.display=key==='Ask'||a===10.55?'block':'none';
      set($('#wfPacket span'),short?label+' '+volume:label);
      if(!flow) continue;
      flow.save();flow.lineCap='round';flow.lineJoin='round';flow.shadowColor=tone;flow.shadowBlur=16;
      for(const [width,alpha] of [[17,.2],[7,.9],[2,1]]){
        flow.beginPath();flow.strokeStyle=width===2?'#fff':tone;flow.lineWidth=width;flow.globalAlpha=alpha;
        for(let i=Math.max(0,index-83);i<=index;i++)flow.lineTo(points[i].x,points[i].y);
        flow.stroke();
      }
      for(let j=0;j<24;j++){
        const pt=points[Math.max(0,index-j*2)], drift=reduced.matches?0:j*.64;
        flow.beginPath();flow.fillStyle=j===0?'white':tone;flow.globalAlpha=1-j/24;
        flow.arc(pt.x+Math.sin(j*2+t*4)*drift,pt.y+Math.cos(j*5-t*6)*drift,j?3:9,0,2*Math.PI);flow.fill();
      }
      flow.restore();
    }
  }
  // 서로 다른 기울기의 궤도와 회전하는 입체 점군. 재생 시간 이외의 타이머는 없다.
  const sphere=Array.from({length:1250},(_,i)=>{
    const y=1-(i+.5)/625,r=Math.sqrt(1-y*y), theta=i*2.39996;
    return [r*Math.cos(theta),y,r*Math.sin(theta)];
  });
  function drawModel(t,energy){
    if(!orb) return;
    const angle=reduced.matches?0:t*.24+energy*.85, c=Math.cos(angle),s=Math.sin(angle);
    orb.clearRect(0,0,640,640);orb.save();orb.translate(320,320);
    for(const [x,y,z] of sphere){
      const u=x*c-z*s, depth=x*s+z*c;
      const r=207+Math.sin(u*6+y*5+angle*4)*(9+energy*20);
      orb.globalAlpha=.55+depth*.42;orb.fillStyle=u+y>.35?'#78e4ff':depth>.45?'#e9dbff':'#ad87ff';
      orb.beginPath();orb.arc(u*r,y*r,2.5+depth*1.5+energy,0,Math.PI*2);orb.fill();
    }
    for(let j=0;j<3;j++){
      orb.save();orb.rotate(j*Math.PI/3+.43+angle*.21);orb.beginPath();orb.ellipse(0,0,269,90,0,0,2*Math.PI);
      orb.strokeStyle=j===2?'#8eeaff':'#cfbaff';orb.globalAlpha=.47+energy*.35;orb.lineWidth=2;orb.stroke();
      const a=j*2.1+angle*4;orb.beginPath();orb.arc(269*Math.cos(a),90*Math.sin(a),7,0,2*Math.PI);
      orb.fillStyle='white';orb.shadowColor='#c992ff';orb.shadowBlur=22;orb.globalAlpha=1;orb.fill();orb.restore();
    }
    orb.restore();
  }
  let time=0, running=false, origin=0, frame=0, phoneLevel=30, tabletLevel=70, choice=null, tabletChoice=null;
  let line=null, lastOrb=-1;
  const rail=chapters.map(([t,title,tone])=>{
    const btn=document.createElement('button');btn.textContent=title;btn.append(document.createElement('i'));
    btn.style.setProperty('--ink',tone);btn.onclick=()=>{choice=tabletChoice=null;seek(t,true);};
    $('.sx-rail').append(btn);return btn;
  });
  function render(t){
    time=t;
    const ramp=(a,b)=>ease(clamp((t-a)/(b-a)));
    const span=(a,b,c,d)=>ramp(a,b)-ramp(c,d);
    const tablet=t>=36.6, stored=t>=33.55, received=t>=35.55;
    const volume=tablet?tabletLevel:Math.round((70+(phoneLevel-70)*ramp(1.25,2.4))/5)*5;
    const current=copy.findLast(([at])=>at<=t);
    if(line!==current){
      line=current;
      set($('h2'),line[1]);$('.sx-caption').innerHTML=line[2];
      el.Proof.style.setProperty('--tone',hue[line[3]]);set($('#wfProof b'),line[4]);
    }
    set($('#wfProof p'),t>=44?`내 폰　　음량 ${phoneLevel}\n태블릿　음량 ${tabletLevel}\n고래 퀴즈는 둘 다 ✓`:line[5]);
    set(el.Run,running?'Ⅱ 일시정지':t===duration?'↻ 다시 재생':t?'▶ 계속':'▶ 재생');
    rail.forEach((btn,i)=>{
      const a=chapters[i][0], b=chapters[i+1]?.[0]??duration;
      btn.firstElementChild.style.transform=`scaleX(${clamp((t-a)/(b-a))})`;
      if(t>=a&&(t<b||i===rail.length-1))btn.setAttribute('aria-current','step');
      else btn.removeAttribute('aria-current');
    });
    const status={
      Front:tablet?'태블릿 · 같은 계정':t<10.55?'내 폰 · 화면과 조작':t<24.35?'응답 기다리는 중':received?'저장 확인':t>=29.5?'저장 요청 중':'보기 버튼 표시',
      Local:t<2.5?'내 폰의 브라우저':t<4.1?'음량 기록 중':t<5?'음량 저장 완료':t<7.6?'설정 다시 읽기':`내 폰 · 음량 ${phoneLevel}`,
      Back:t<10.55?'요청 처리':t<13?'요청 받는 중':t<16?'확인 · 질문 준비':t<21.2?'서버에서 인증':t<24.35?'응답 형식 검사':t<29.5?'전달 완료':t<31.9?'계정 확인':t<35.55?'저장 처리':t<37.25?'저장 완료':t<39?'권한 확인':t<43.4?'저장한 문제 조회':'조회 완료',
      Db:stored?(t>=39&&t<41.45?'고래 퀴즈 읽는 중':'내 계정 · 고래 퀴즈 1개'):t>=31.9?'퀴즈 기록 중':'내 계정 · 퀴즈 0개',
      Api:t<16?'요청과 응답의 약속':t<18.35?'사진과 질문 →':t<19.85?'모델이 문제 생성 중':t<21.2?'← 문제와 정답':t<36?'요청 1회 완료':'추가 요청 없음'
    };
    for(const name of names){
      set(el[name].querySelector('span'),status[name]);
      el[name].classList.toggle('lit',line[3]===name||t>=44);
    }
    el.Device.classList.toggle('tablet',tablet);
    const turn=span(36,36.6,36.6,37.2);
    el.Device.style.transform=reduced.matches?'':`rotateY(${(tablet?-1:1)*turn*90}deg) scale(${1-turn*.13})`;
    set(el.DeviceName,tablet?'태블릿':'내 폰');
    el.Range.value=volume;el.Range.style.setProperty('--level',volume+'%');
    set(el.Volume,volume);set(el.Memory,t<4.1?70:phoneLevel);
    el.Reload.hidden=!(t>=5.35&&t<7.6);
    el.Intro.hidden=t>=10.55;
    el.Busy.hidden=!(t>=10.55&&t<24.35||tablet&&t<43.4);
    set($('#wfBusy b'),tablet?'저장한 퀴즈를 불러오는 중':t<13?'사진 한 장을 보내는 중':t<18.35?'문제를 요청하는 중':t<21.2?'AI가 문제를 만드는 중':'문제를 확인하는 중');
    $('#wfBusy i').style.transform=`scaleX(${tablet?clamp((t-36.6)/6.8):clamp((t-10.55)/13.8)})`;
    el.Quiz.hidden=t<24.35||tablet&&t<43.4;
    const answer=tablet?tabletChoice:(choice??(t>=27.25?1:null));
    choices.forEach((button,i)=>{
      button.classList.toggle('good',answer!==null&&i===1);
      button.classList.toggle('bad',answer===i&&i!==1);
    });
    set($('#wfQuiz p'),answer===null?'보기를 직접 골라 보세요.':answer===1?'정답! 고래는 공기로 숨을 쉬어요.':'정답은 고래예요. 다시 골라 보세요.');
    el.Save.disabled=t>=29.5;
    set(el.Save,tablet?'✓ 내 계정에서 불러옴':received?'✓ 내 계정에 저장됨':t>=29.5?'저장 중…':'내 계정에 저장');
    el.Make.classList.toggle('hit',t>=10.3);el.Save.classList.toggle('hit',t>=29.25&&t<29.55);
    const peak=span(15.9,18.35,19.85,21.3), smooth=!reduced.matches;
    const orbFrame=reduced.matches?0:Math.floor(t*30);
    if(lastOrb!==orbFrame){drawModel(t,peak);lastOrb=orbFrame;}
    el.Orb.style.transform=`scale(${1+(smooth ? .09*peak:0)})`;
    el.Orb.style.opacity=t>=36 ? .64:1;
    el.Lights.style.opacity=line[3]==='Back'&&smooth ? .55+.45*Math.cos(t*12):.2;
    const rise=span(12.6,13.45,15.8,16.55)+span(30.9,31.5,32.2,32.95);
    [...el.Tower.querySelectorAll('use')].forEach((blade,i)=>blade.setAttribute('transform',`translate(0 ${smooth?(1-i)*rise*14:0})`));
    const write=ramp(31.9,33.55), read=span(39,39.8,40.1,41.25);
    el.Record.style.opacity=write;el.Record.setAttribute('transform',`translate(0 ${smooth?27*write-38*read:0})`);
    el.Record.style.visibility=t>=32?'visible':'hidden';
    el.Chip.style.filter=t>=2.5&&t<7.9?'drop-shadow(0 0 17px #ff5fa799)':'';
    el.Database.style.filter=line[3]==='Db'?'drop-shadow(0 0 17px #18feb466)':'';
    trace(t,volume,tablet);
    const gesture=[[.25,1.25,2.65,162+volume*2.25,384],[9,10.3,10.6,325,548],
      ...(choice===null?[[26.15,27.25,27.55,286,482]]:[]),[28.5,29.3,29.65,335,586]].find(([a,,b])=>a<=t&&t<b);
    el.Cursor.style.display=gesture&&smooth?'block':'none';
    if(gesture){
      const [start,hit,stop,x,y]=gesture,k=ramp(start,hit);
      el.Cursor.style.opacity=span(start,start+.15,stop-.12,stop);
      el.Cursor.style.transform=`translate(${x+110*(1-k)}px,${y+58*(1-k)}px) scale(${1-.22*span(hit-.12,hit,hit+.06,hit+.22)})`;
    }
  }
  function tick(now){
    const t=Math.min(duration,Math.max(0,(now-origin)/1000));
    running=t<duration;render(t);if(running)frame=requestAnimationFrame(tick);
  }
  function seek(t,play){
    cancelAnimationFrame(frame);running=play&&t<duration;render(t);
    if(running){origin=performance.now()-t*1000;frame=requestAnimationFrame(tick);}
  }
  function reset(play=false){
    phoneLevel=30;tabletLevel=70;choice=tabletChoice=null;seek(0,play);
  }
  el.Run.onclick=()=>time===duration?reset(true):seek(time,!running);
  el.Reset.onclick=()=>reset();
  el.Make.onclick=()=>{choice=null;seek(10.3,true);};
  el.Save.onclick=()=>seek(29.3,true);
  el.Range.oninput=()=>{
    const value=Number(el.Range.value);
    if(time>=36.6)tabletLevel=value;else phoneLevel=value;
    seek(Math.max(time,2.5),false);
  };
  choices.forEach((button,i)=>button.onclick=()=>{
    if(time>=36.6)tabletChoice=i;else choice=i;
    seek(Math.max(time,27.4),false);
  });
  slide.addEventListener('keydown',e=>{if(e.target.closest('button')&&[' ','Enter'].includes(e.key))e.stopPropagation();});
  el.Range.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)seek(time,false);});
  window.HOOKS ||= {};
  HOOKS['s-ais']={enter(){prepareRoutes();reset();},leave(){cancelAnimationFrame(frame);running=false;}};
})();
