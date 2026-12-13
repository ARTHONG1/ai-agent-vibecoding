// 29쪽 · 네트워크나 저장소를 사용하지 않는 발표용 타임라인
(() => {
  const slide = document.querySelector('#s-ais');
  const $ = selector => slide.querySelector(selector);
  const el = Object.fromEntries([...slide.querySelectorAll('[id^="ai"]')].map(node => [node.id.slice(2), node]));
  const chapters = [...slide.querySelectorAll('.sx-rail button')];
  const choices = [...slide.querySelectorAll('.ai-answers button')];
  const starts = [0,4,11,17,24,29,37,43];
  const end = starts.at(-1);
  const explanation = '고래가 바다 위로 힘차게 뛰어오르고 있어요. 고래가 이렇게 물 밖으로 뛰어오르는 행동을 브리칭이라고 해요.';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = v => Math.max(0,Math.min(1,v));
  const mix = (a,b,k) => a+(b-a)*k;
  const text = (node,value) => { if (node.textContent !== value) node.textContent = value; };
  const show = (node,alpha,transform='') => {
    node.style.display = alpha > 0 ? '' : 'none';
    if (alpha > 0) {
      node.style.opacity = alpha;
      node.style.transform = transform;
    }
  };
  text($('#aiCard p'),explanation);
  // 격자마다 같은 원본의 서로 다른 영역을 인용한다.
  const tiles = Array.from({length:12},(_,i) => {
    const tile = $('#aiInput>svg').cloneNode(true);
    const x = i%4, y = Math.floor(i/4);
    tile.setAttribute('viewBox',`${x*90} ${y*60} 90 60`);
    tile.style.left = x*25+'%'; tile.style.top = y*100/3+'%';
    el.Tiles.append(tile);
    return tile;
  });
  const words = [...el.Words.children];
  const ctx = $('canvas').getContext('2d');
  const points = Array.from({length:920},(_,i) => {
    const y = 1-2*(i+.5)/920, r = Math.sqrt(1-y*y), angle = i*2.399963;
    return [r*Math.cos(angle),y,r*Math.sin(angle)];
  });
  let lastFrame = -1;
  function globe(t) {
    if (!ctx) return;
    const frame = reduce.matches ? 0 : Math.floor(t*30);
    if (frame === lastFrame) return;
    lastFrame = frame;
    const a = frame*.012, s = Math.sin(a), c = Math.cos(a);
    ctx.clearRect(0,0,720,720);
    for (const [x,y,z] of points) {
      const u = x*c-z*s, depth = x*s+z*c;
      const radius = 267+11*Math.sin(7*y+4*u+5*a);
      const size = 3+depth*1.9;
      ctx.fillStyle = y+u>.2 ? '#84eaff' : '#dec5ff';
      ctx.globalAlpha = .54+.43*depth;
      ctx.beginPath();ctx.arc(360+radius*u,360+radius*y,size,0,Math.PI*2);ctx.fill();
    }
  }
  const script = [
    [0,'버튼 하나를 눌렀는데, AI는 어떻게 답했을까요?','이 장면을 <strong class="ap-lav">AI에게 설명해 달라고</strong> 해 볼까요?'],
    [4,'앱은 사진에 어떤 질문을 붙였을까요?','사용자는 버튼을 눌렀고, <strong class="c">앱은 질문을 준비했어요.</strong>'],
    [11,'AI에게 보낼 요청을 완성해요.','<strong class="y">백엔드</strong>가 <strong class="ap-lav">Gemini API</strong>로 사진과 질문을 보내요.'],
    [17,'사진은 한 장, 설명은 두 문장.','<strong class="ap-lav">AI 모델</strong>이 사진과 질문을 바탕으로 답을 만들어요.'],
    [24,'AI가 보낸 답은 어디에 나타날까요?','답변이 <strong class="y">백엔드</strong>를 거쳐 <strong class="c">앱 화면</strong>으로 돌아와요.'],
    [25.6,'AI가 보낸 답은 어디에 나타날까요?','<strong class="c">프론트엔드</strong>가 답변을 읽기 좋은 카드로 보여 줘요.'],
    [29,'같은 사진으로 퀴즈도 만들 수 있을까요?','같은 사진, 같은 AI. 이번엔 <strong class="ap-lav">퀴즈</strong>를 부탁했어요.'],
    [32.2,'퀴즈의 보기 버튼은 누가 만들었을까요?','<strong class="ap-lav">AI는 문제와 보기</strong>를 보내고, <strong class="c">프론트엔드는 버튼</strong>을 그려요.'],
    [37,'이 퀴즈를 다음에도 보려면?','퀴즈는 <strong class="g">서버 DB</strong>에 저장하고, 음량은 <strong class="p">이 브라우저</strong>에 남겨요.'],
    [40,'사진은 그대로, 질문을 바꿔 두 가지 기능을 만들었어요.','AI에게 질문하면 답변을 얻습니다. <strong class="ap-lav">AI를 앱에 연결하면 기능을 만들 수 있습니다.</strong>']
  ];
  let time = 0, playing = false, origin = 0, raf = 0, manual = null, line = null;
  function render(t) {
    time = t;
    // 모든 위치와 상태를 절대 시간에서 계산하여 일시정지와 장면 이동을 일치시킨다.
    const ramp = (a,b) => { const k = clamp((t-a)/(b-a)); return k*k*(3-2*k); };
    const span = (a,b,c,d) => ramp(a,b)-ramp(c,d);
    const section = script.findLast(item => t >= item[0]);
    if (section !== line) {
      line = section; text($('h2'),line[1]);$('.sx-caption').innerHTML = line[2];
    }
    chapters.forEach((button,i) => {
      const pos = clamp((t-starts[i])/(starts[i+1]-starts[i]));
      button.firstElementChild.style.transform = `scaleX(${pos})`;
      if (t >= starts[i] && (t < starts[i+1] || i === chapters.length-1)) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    text(el.Run,playing?'Ⅱ 일시정지':t===end?'↻ 다시 재생':t?'▶ 계속':'▶ 재생');
    const focus = span(4,5.2,10,11), close = span(16.4,17.5,23.45,24.25), final = ramp(37.35,38.3);
    const net = 1-span(3.7,4.25,10.4,11.1)-span(16.5,17.1,23.75,24.25)-span(25.2,25.65,37.45,38.25);
    show(el.Network,net);
    show(el.Vault,span(11.4,12,16.35,16.9));
    text(el.Direction, t<4?'요청과 응답':t<17?'요청 →':t<29?'← 응답':'사진 + 프롬프트 ↔ 답변');
    show(el.SavePath,final);show(el.Storage,final);
    text(el.DbLabel,t<39.9?'데이터베이스':'데이터베이스 · 퀴즈 저장 완료');
    const model = Math.max(net,close);
    show(el.Model,model,`translateX(${-680*close}px) scale(${1+.23*close})`);
    show($('#aiModel small'),close);show($('#aiModel b'),1-final);
    if (model) globe(t);
    show(el.Phone,1-close,`perspective(1000px) translate(${-58*focus}px,${-66*final}px) rotateY(${reduce.matches?0:-25*focus}deg) scale(${1-.2*focus-.27*final})`);
    const preview = t>=11 && t<25.65 || t>=32.25;
    el.Preview.hidden = !preview;
    el.Make.hidden = el.Describe.hidden = preview;
    text($('#aiPreview b'),t<29?'AI 설명 요청':t<37.16?'AI 퀴즈':t<39.9?'퀴즈 저장 중…':'퀴즈 저장 완료');
    text($('#aiPreview p'),t<29?'사진 한 장 + 프롬프트':'사진 속 동물은 무엇일까요?');
    el.Describe.classList.toggle('hit',t>=3.35 && t<4.5);
    el.Make.classList.toggle('hit',t>=29.55 && t<30.5);
    const lift = ramp(4,5.3);
    show(el.Extract,span(4,4.35,10,10.9),`translate(${402*lift}px,${140*lift}px) scale(${1+.25*lift})`);
    const prompt = span(5,5.8,10.45,11);
    show(el.Prompt,prompt,`translateX(${60*(1-prompt)}px)`);
    show(el.Input,span(17,17.6,21,21.5));
    $('#aiInput>svg').style.opacity = 1-ramp(17.8,18.3);
    tiles.forEach((tile,i) => {
      const k = ramp(18+i*.12,19.4+i*.12);
      show(tile,ramp(17.65,17.9)*(1-k),`translate(${(650-121*(i%4))*k}px,${(130-80*Math.floor(i/4))*k}px) scale(${1-.85*k})`);
    });
    words.forEach((word,i) => {
      const k = ramp(19+i*.35,20.1+i*.35);
      show(word,1-k,`translate(${(620-i*150)*k}px,${-120*k}px) scale(${1-.7*k})`);
    });
    show(el.Output,span(19.4,20,23.55,24));
    text($('#aiOutput p'),explanation.slice(0,Math.ceil(explanation.length*clamp((t-19.85)/3.1))));
    const card = span(25.6,26.05,28.8,29.15);
    show(el.Card,card,`translateY(${40*(1-card)}px) scale(${.95+.05*card})`);
    show(el.Again,span(29.45,29.9,31.95,32.35));
    const trip = ramp(30.45,31.15)-ramp(31.3,32.05);
    show($('.ai-short i'),span(30.2,30.5,32,32.25),`translateX(${trip*493}px)`);
    text($('.ai-short b'),t<31.3?'사진 + 새 질문 →':'← 문제 · 보기 · 정답 · 해설');
    const quiz = span(32.25,32.7,37.35,37.75);
    show(el.Quiz,quiz,`translateY(${40*(1-quiz)}px)`);
    const answer = manual ?? (t>=35.15?1:null);
    choices.forEach((btn,i) => {
      btn.classList.toggle('good',answer!==null && i===1);
      btn.classList.toggle('bad',answer===i && i!==1);
    });
    text(el.Feedback,answer===null?'보기를 직접 골라 보세요.':(answer===1?'정답이에요! ':'정답은 ② 고래예요. ')+'고래는 물고기가 아니라 공기로 숨을 쉬는 포유류예요.');
    el.Save.classList.toggle('hit',t>=37.15);
    // 사진과 지시문만 본문에 표시한다. 키는 서버 인증 표시에만 사용한다.
    const sending = t<17, saving = t>=37;
    const packet = span(11.15,11.5,16.45,16.95)+span(24,24.2,25.37,25.65)+span(37.85,38.15,39.65,39.9);
    show(el.Packet,packet);show($('#aiPacket svg'),sending?1:0);
    text($('#aiPacket b'),sending?'사진 + 질문':saving?'퀴즈 저장':'두 문장');
    const x = sending?420+445*ramp(11.4,12.7)+565*ramp(14.05,16.7):saving?464+401*ramp(37.9,38.55)-228*ramp(38.65,39)+204*ramp(39.4,39.85):1440-575*ramp(24.1,24.85)-435*ramp(24.85,25.55);
    el.Packet.style.left = x+'px';el.Packet.style.top = (saving?305+26*ramp(38.55,38.65)+221*ramp(39,39.4):305)+'px';
    const gesture = [[1.5,3.35,3.95,373,403],[29,29.55,30.05,372,511],
      ...(manual===null?[[34.3,35.15,35.5,1220,307]]:[]),[36.4,37.15,37.5,1590,123]].find(([a,,b])=>t>=a && t<b);
    if (!gesture) show(el.Pointer,0);
    else {
      const [start,click,stop,x,y] = gesture, k = ramp(start,click);
      show(el.Pointer,span(start,start+.18,stop-.15,stop),`translate(${mix(x+175,x,k)}px,${mix(y+93,y,k)}px) scale(${1-.21*span(click-.1,click,click+.05,click+.2)})`);
    }
  }
  function tick(now) {
    const t = Math.min(end,Math.max(0,(now-origin)/1000));
    playing = t<end;
    render(t);
    if (playing) raf = requestAnimationFrame(tick);
  }
  function seek(t,run,clear=false) {
    cancelAnimationFrame(raf);
    if (clear) manual = null;
    playing = run;
    render(t);
    if (run) {origin = performance.now()-t*1000;raf = requestAnimationFrame(tick);}
  }
  const reset = () => seek(0,false,true);
  el.Run.onclick = () => time===end?seek(0,true,true):seek(time,!playing);
  el.Reset.onclick = reset;
  el.Describe.onclick = () => seek(3.35,true,true);
  el.Make.onclick = () => seek(29,true,true);
  el.Save.onclick = () => seek(37,true);
  chapters.forEach((btn,i) => btn.onclick = () => seek(starts[i],true,true));
  choices.forEach((btn,i) => btn.onclick = () => {manual=i;seek(35.6,false);});
  slide.addEventListener('keydown',e => {
    if (e.target.closest('button') && [' ','Enter'].includes(e.key)) e.stopPropagation();
  });
  document.addEventListener('visibilitychange',() => {if (document.hidden && playing) seek(time,false);});
  window.HOOKS ||= {};
  HOOKS['s-ais'] = {enter:reset,leave:reset};
  reset();
})();
