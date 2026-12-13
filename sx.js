// 27 · 장면마다 같은 재생 시각에서 같은 화면을 그린다. 실제 저장소나 서버는 건드리지 않는다.
(() => {
  const slide = document.getElementById('s-sx');
  const el = Object.fromEntries([...slide.querySelectorAll('[id]')].map(node => [node.id.slice(2), node]));
  const rail = slide.querySelector('.sx-rail');
  const chapters = [
    [0, '화면 만들기', '#73dcff'], [4.6, '음량 낮추기', '#fa98ca'],
    [11.8, '댓글 쓰기', '#79dfff'], [16, '확인과 저장', '#ffce65'],
    [24, '세 화면 비교', '#5fe4b9'], [30, '사이트 데이터 삭제', '#ff9ac8'], [36, '결과', '#8deede']
  ];
  const duration = 41;
  const title = el.Title.innerHTML;
  const lines = [
    [0, '우리가 누르고 움직이는 화면, 어떻게 만들까요?', '눈에 보이고 손으로 조작하는 부분이 <strong class="c">프론트엔드</strong>예요.'],
    [4.6, '내 폰의 <span class="p">음량</span>을 줄여 볼게요.', '음량을 <strong class="p">70에서 30으로</strong> 낮추면, 이 브라우저가 기억해요.'],
    [8.1, '새로고침하면 음량도 돌아갈까요?', '<strong class="p">로컬스토리지</strong>에서 30을 다시 읽어 와요. 서버에 물어볼 필요가 없죠.'],
    [11.8, '이번엔 <span class="g">공개 댓글</span>을 남겨 볼게요.', '등록을 누르면 <strong class="c">프론트엔드</strong>가 댓글을 서버로 보내요.'],
    [16, '<span class="y">백엔드</span>는 무엇을 확인할까요?', '누가 썼는지, 글이 너무 길지 않은지, 댓글을 써도 되는지 확인해요.'],
    [19, '확인을 마친 댓글은 어디로 갈까요?', '<strong class="y">백엔드</strong>가 댓글을 서버의 <strong class="g">데이터베이스</strong>에 저장해요.'],
    [21.5, '저장이 끝나면 답장이 돌아와요.', '서버가 저장했다고 알려 주면, <strong class="c">내 화면에 댓글이 나타나요.</strong>'],
    [24, '같은 영상을 다른 기기에서 열면?', '각 기기가 <strong class="y">백엔드</strong>에 공개 댓글을 요청해요.'],
    [26.3, '<span class="p">음량은 제각각</span>인데, <span class="g">댓글은 똑같아요.</span>', '각자 음량을 정해도 <strong class="g">“와, 고래다!”</strong>는 세 화면에서 모두 볼 수 있어요.'],
    [30, '내 폰에서 <span class="p">사이트 데이터</span>를 지우면?', '이 브라우저에 저장했던 <strong class="p">음량 30</strong>이 사라져요.'],
    [33, '그럼 내가 쓴 댓글도 사라질까요?', '음량은 기본값으로 돌아가지만, <strong class="g">서버에 저장한 댓글은 남아요.</strong>'],
    [36, '<span class="p">음량은 이 브라우저에</span>, <span class="g">공개 댓글은 서버에.</span>', '<strong class="p">소리는 따로</strong> 듣고, <strong class="g">댓글은 함께</strong> 봐요.']
  ];
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x * x * (3 - 2 * x);
  const attr = (node, key, value) => {
    if (node.getAttribute(key) !== String(value)) node.setAttribute(key, value);
  };
  const alpha = (node, value) => attr(node, 'opacity', Number(value).toFixed(3));
  const place = (node, x, y, scale = 1, rot = 0) => attr(node, 'transform', `translate(${x} ${y}) rotate(${rot}) scale(${scale})`);
  const text = (node, str) => { if (node.textContent !== str) node.textContent = str; };
  const paths = ['Save','Req','Write','Back'].map(key => {
    const path = el[key];
    return {path, length: path.getTotalLength()};
  });
  const flights = [ // 시각, 경로, 역방향, 색
    [6.35,7.45,0,false,'#ff89c4'], [8.95,10.05,0,true,'#ffbadc'],
    [14.75,16,1,false,'#6adeff'], [19,20.2,2,false,'#ffcd67'], [21.5,22.95,3,false,'#66eaba']
  ];
  function travel(t) {
    const flight = flights.find(([a,b]) => a <= t && t < b);
    alpha(el.Parcel, !!flight); alpha(el.Trail, !!flight);
    if (!flight) return;
    const [a,b,i,reverse,color] = flight;
    const {path,length} = paths[i];
    const p = (t-a)/(b-a), d = length * (reverse ? 1-p : p);
    const here = path.getPointAtLength(d), next = path.getPointAtLength(d + (reverse ? -2 : 2));
    const from = reverse ? d : Math.max(0,d-118), to = reverse ? Math.min(length,d+118) : d;
    attr(el.Trail,'d',path.getAttribute('d'));
    attr(el.Trail,'stroke',color);
    attr(el.Trail,'stroke-dasharray',`0 ${from} ${to-from} ${length}`);
    const angle = Math.atan2(next.y-here.y,next.x-here.x)*180/Math.PI;
    place(el.Parcel,here.x,here.y,1,angle);
    attr(el.Parcel,'fill',color);
  }
  let wording;
  function render(t) {
    const ramp = (a, b) => ease(clamp((t-a)/(b-a)));
    const span = (a,b,c,d) => ramp(a,b) * (1-ramp(c,d));
    const idle = t < 0;
    const cue = idle ? [-1,title,'내 폰에서 소리를 줄이면 <strong class="p">친구 폰</strong>도 조용해질까요?'] : lines.findLast(line => line[0] <= t);
    if (cue[0] !== wording) {
      wording = cue[0]; el.Title.innerHTML = cue[1]; el.Caption.innerHTML = cue[2];
    }
    const intro = span(-1,0,3.95,4.32);
    const local = span(4.25,4.7,11.1,11.85);
    const send = span(11.25,12,23.25,23.8);
    const clear = span(29.7,30.45,35.25,36);
    const compare = span(23.72,24.42,29.65,30.15) + ramp(35.65,36.25);
    const map = idle ? 1 : ramp(4.27,4.75)*(1-span(23.27,23.75,30.12,30.54))*(1-ramp(35.17,35.66));
    const gone = ramp(31.5,32.45);
    const ack = ramp(22.8,23.18);
    const drag = ramp(5.25,6.28);
    const volume = Math.round(70-40*drag*(1-gone));
    const zoom = 1 + .037 * local + .045 * span(15.2,16,21.3,22.8);
    place(el.World,960*(1-zoom),535*(1-zoom),zoom);
    alpha(el.Remote, map*(1-.83*local));
    alpha(el.Local, map*(1-span(11.22,11.77,30.11,30.57)));
    alpha(el.Learn, intro); alpha(el.Inspect, send); alpha(el.Delete, clear*map);
    alpha(el.Other, compare); place(el.Other,0,65*(1-compare));
    place(el.Phone,108,256);
    text(el.Mine, compare > .5 ? '내 폰' : '① 프론트엔드');
    [...el.Learn.lastElementChild.children].forEach((line,i) => {
      const p = ramp(.05+i*1.23,.58+i*1.23);
      alpha(line,p); place(line,50*(1-p),0);
    });
    alpha(el.Skeleton,span(-.1,.32,1.25,1.9));
    alpha(el.Content,idle ? 1 : ramp(1.25,1.9));
    const play = Math.max(0,t-2.52);
    place(el.Whale,0,4*Math.sin(play*1.65),1,1.3*Math.sin(play*1.7));
    attr(el.Scrub,'transform',`translate(15 0) scale(${.16+.79*play/duration} 1) translate(-15 0)`);
    text(el.Vol, String(volume));
    attr(el.Fill,'transform',`translate(87 290) scale(${volume/100} 1)`);
    place(el.Thumb,87+1.99*volume,290);
    const pointer = span(4.63,5.14,6.38,6.7)+span(13.31,14.1,14.69,15.05);
    alpha(el.Pointer, pointer);
    if (t < 10) place(el.Pointer,195+1.99*volume+92*(1-pointer),546+96*(1-pointer));
    else place(el.Pointer,431-94*(1-pointer),752+74*(1-pointer));
    const click = span(14.15,14.4,14.4,14.68);
    place(el.Send,323*.12*click,496*.12*click,1-.12*click);
    const tap = t < 5 ? (t-2.62)/1.05 : (t-14.36)/.78;
    alpha(el.Pulse,tap>0 && tap<1 ? 1-tap : 0);
    if (tap>=0 && tap<1) {
      place(el.Pulse, t<5?334:431,t<5?546:752,.35+tap);
      attr(el.Pulse,'stroke',t<5?'#f98ab9':'#88deff');
    }
    // A. 음량은 복사해서 저장하고, 새로고침 때 같은 경로로 다시 읽는다.
    const tray = span(5.6,6.52,7.57,8.02)+span(8.45,8.94,10.2,10.8)+span(30.2,31,32.52,33);
    place(el.Tray,-33*tray,21*tray);
    alpha(el.Paper,1-gone); place(el.Paper,0,55*gone - 22*tray);
    text(el.Value,t < 7.31 ? '음량 70' : '음량 30');
    alpha(el.Refresh,span(8.3,8.65,9.85,10.15));
    for (const label of el.Local.querySelectorAll(':scope > text')) alpha(label, t>=30 ? 0 : 1);
    text(el.Action,t<6.4?'음량 설정':t<8.3?'음량 30 저장':'저장한 음량 30 불러오기');
    text(el.ClearNote,gone>.5?'음량 설정 삭제 완료':'저장한 음량 30');
    // B. 공개 댓글은 백엔드의 확인과 저장 응답을 거친다.
    const message = '와, 고래다!';
    const typing = Math.floor(clamp((t-12)/1.35)*message.length);
    text(el.Typed, t>=14.8 ? '등록 중…' : typing ? message.slice(0,typing) : '댓글 추가…');
    attr(el.Typed,'fill',typing?'#ffffff':'#aebed9');
    alpha(el.Before,1-ramp(22.6,22.8)); alpha(el.Input,1-ramp(22.6,22.8)); alpha(el.Posted,ack);
    alpha(el.Done,ack*(1-ease(clamp(compare*2)))); alpha(el.DeviceNote,ease(clamp(compare*2-1)));
    text(el.DeviceNote,gone>.5?'기본 음량으로 복원':'내가 설정한 음량');
    const ticket = ramp(14.6,15.23);
    alpha(el.Ticket,ticket); place(el.Ticket,-60*(1-ticket),25*(1-ticket));
    alpha(el.Status.previousElementSibling, ticket); alpha(el.Status,ticket);
    text(el.Status,t<16?'등록 요청':t<19?'게시 조건 확인':t<20.3?'댓글 저장 중':t<21.5?'저장 완료':'등록 완료');
    attr(el.Status,'fill', t<20.3?'#ffcb73':'#72edc2');
    [...el.Checks.children].forEach((check,i) => alpha(check,ramp(16.1+i*.87,16.5+i*.87)));
    const store = ramp(20.15,20.65);
    alpha(el.Stored,store); place(el.Stored,0,-52*(1-store));
    alpha(el.Route, t>=30 ? 0 : 1);
    const [request, write, reply] = el.Route.children;
    alpha(request, idle ? 1 : span(14,14.65,16.2,16.7));
    alpha(write, idle ? 1 : span(18.5,19,20.55,21));
    alpha(reply, ramp(20.55,21.1));
    alpha(el.LaptopPost,ramp(25.38,25.94)); alpha(el.FriendPost,ramp(25.8,26.38));
    travel(t);
    [...rail.children].forEach((button,i) => {
      const start = chapters[i][0], end = chapters[i+1]?.[0] ?? duration;
      const active = t >= start && (t < end || i===chapters.length-1);
      if (active) attr(button,'aria-current','step'); else button.removeAttribute('aria-current');
      button.firstElementChild.style.transform = `scaleX(${clamp((t-start)/(end-start))})`;
    });
  }

  let time = -1, start, frame = 0;
  function controls() {
    el.Run.textContent = frame ? 'Ⅱ 일시정지' : time < 0 ? '▶ 시작' : time >= duration ? '↻ 다시 보기' : '▶ 계속';
    el.Reset.hidden = time < 0 || time >= duration;
  }
  function tick(now) {
    time = Math.min(duration, Math.max(0,(now-start)/1000));
    render(time);
    frame = time < duration ? requestAnimationFrame(tick) : 0;
    if (!frame) controls();
  }
  function seek(seconds, run) {
    cancelAnimationFrame(frame);
    time = seconds; start = performance.now() - time*1000;
    frame = run ? requestAnimationFrame(tick) : 0;
    render(time); controls();
  }
  for (const [seconds,name,color] of chapters) {
    const button = document.createElement('button');
    button.style.setProperty('--ink', color);
    button.append(document.createElement('i'),name);
    button.onclick = () => seek(seconds,true);
    rail.appendChild(button);
  }
  el.Run.onclick = () => seek(time < 0 || time >= duration ? 0 : time,!frame);
  el.Reset.onclick = () => seek(0,true);
  slide.addEventListener('keydown', e => {
    if (e.target.closest('button') && [' ','Enter'].includes(e.key)) e.stopPropagation();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && frame) seek(time,false); });
  window.HOOKS = window.HOOKS || {};
  window.HOOKS['s-sx'] = {enter: () => seek(-1,false), leave: () => seek(-1,false)};
})();
