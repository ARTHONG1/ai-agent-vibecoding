// 30 · 3D 고래와 기본 화면이 같은 단계와 재생 시간을 공유한다.
(() => {
  let auto=0;
  function stop(){clearInterval(auto);auto=0;}
  Ocean.scene(30,{
    topic:'인공지능과 생성형 AI',title:'컴퓨터는 이 장면에서 무엇을 알아볼까요?',
    notes:`<b>그대로 보여 주기 → 알아보기 → 만들기</b>를 차례로 누르거나 연속 재생합니다. WebGL 화면에서는 ‘3D 크게 보기’에서 고래를 드래그해 옆이나 등 쪽을 보여 주고 ‘고래 도약’을 누릅니다. Esc로 실험에 돌아옵니다.<br>영상 재생 버튼을 만들었다고 프로그램이 동물을 알아보는 건 아닙니다.<br>인공지능은 인식·예측·생성처럼 지능이 필요한 일을 컴퓨터가 수행하게 하는 기술입니다. 많은 AI 모델은 학습할 때 데이터에서 패턴을 익히고, 추론할 때 새 입력에 적용합니다. 입자와 윤곽은 비유입니다.<br>사진과 지시로 글을 만드는 모델을 채팅 서비스에서도, 내 퀴즈 앱에서도 쓸 수 있습니다. 화면은 모델 자체가 아닙니다. 실제 모델은 틀릴 수 있습니다.`,
    leave:stop,
    init(root,tell){
      root.classList.add('tide');
      root.innerHTML=`<div class="tide-pad" role="img" aria-label="고래를 가로질러 드래그하면 스캔을 미리 볼 수 있어요"><span>↔　고래 위를 드래그해 보세요</span></div>
        <div class="tide-copy" aria-live="polite"></div>
        <nav aria-label="인공지능의 역할">${['화면에 보여 주기','대상 알아보기','문제 만들기'].map((v,i)=>`<button><small>0${i+1}</small>${v}</button>`).join('')}<button class="oc-primary">▶ 연속 재생</button></nav>`;
      const copy=root.querySelector('.tide-copy'), buttons=[...root.querySelectorAll('button')], play=buttons[3];
      const transform=Pelagic.create(root);
      const states=[
        ['앱의 역할','영상을 틀면<br>고래가 보여요.','하지만 재생 버튼은 화면 속 동물이<br>무엇인지 판단하지 않아요.','<b>인공지능</b>은 인식·예측·생성처럼 지능이 필요한 일을 컴퓨터가 하게 하는 기술이에요.'],
        ['인식 · AI 모델','물 밖으로 뛴 건<br><em>고래</em>예요.','여러 사례에서 배운 패턴을<br>처음 보는 장면에 적용해요.','데이터에서 패턴을 익히는 건 <b>학습</b>, 새 입력에 적용하는 건 <b>추론</b>이에요.'],
        ['생성 · 초등 과학','“고래는 왜 수면 위로<br>올라올까요?”','같은 장면을 보고도 지시에 따라<br>새로운 질문을 만들 수 있어요.','<b>생성형 AI</b>는 학습한 패턴을 바탕으로 새로운 글이나 그림 등을 만들어요.']
      ];
      let step;
      function show(i,reset=false){
        step=i;root.dataset.frame=i;transform(i,reset);
        const [label,title,explain,caption]=states[i];
        copy.innerHTML=`<div><span>${label}</span><h3>${title}</h3><p>${explain}</p></div>`;
        buttons.slice(0,3).forEach((b,k)=>b.setAttribute('aria-pressed',k===step));tell(caption);
        if(i===2||!auto){clearInterval(auto);auto=0;play.textContent='▶ 연속 재생';}
      }
      buttons.slice(0,3).forEach((b,i)=>b.onclick=()=>{stop();show(i);});
      play.onclick=()=>{
        if(auto){clearInterval(auto);auto=0;play.textContent='▶ 연속 재생';return;}
        if(step===2)show(0,true);
        play.textContent='Ⅱ 일시 정지';auto=setInterval(()=>show(step+1),4300);
      };
      return ()=>{stop();show(0,true);};
    }
  });
})();

// 31 · 요청의 조건, 응답의 필드, 화면의 버튼을 한 문제로 연결한다.
(() => {
  const items=[
    {question:'고래가 뛰어오른 곳은 어디일까요?',choices:['숲','바다','사막'],answer:'바다',reason:'그림에서 고래 아래로 바닷물과 물보라가 보여요.'},
    {question:'고래는 무엇으로 숨을 쉴까요?',choices:['아가미','피부','폐'],answer:'폐',reason:'고래는 포유류라 수면 위로 올라와 폐로 숨을 쉬어요.'}
  ];
  function simulate(grade,format,omit){
    if(!format)return {caption:'고래가 물 밖으로 뛰어오르고 있어요.'};
    const result={...items[grade]};
    if(omit) delete result.answer;
    return result;
  }
  function check(result){
    return result.question && result.choices?.length===3 && result.choices.includes(result.answer) && result.reason;
  }
  let flight;
  Ocean.scene(31,{
    title:'사진 설명을 퀴즈로 바꾸려면?',topic:'버튼 뒤의 요청과 응답',
    notes:`<b>실습</b> 첫 요청은 문장 한 줄뿐입니다. 퀴즈 형식 → 정답 누락 → 요청 보내기 → 다시 요청 → 검토 후 출제 → 직접 풀기 순으로 눌러 보세요. 초2로 바꿔 질문과 정답 위치를 비교합니다.<br>사진에서 관찰한 사실과 모델이 덧붙인 과학 지식은 다릅니다. 교사가 사실과 학년 적합성을 확인합니다. 여기서는 모의 응답을 실제 코드가 검사합니다.<br><b>바이브코딩 요청 예:</b> 사진과 학년을 받아 서버에서 AI에 문제·보기 3개·정답·해설을 요청해 줘. 필드가 없거나 정답이 보기에 없으면 출제하지 말고, 교사 검토 후 보기 버튼을 만들어 줘.`,
    leave(){clearTimeout(flight);},
    init(root,tell){
      root.classList.add('forge');
      root.innerHTML=`<div class="forge-left"><div class="forge-label">내 앱의 백엔드 · 요청</div>
        <div class="forge-source">${Ocean.whale()}<div><strong>고래 장면 한 컷</strong><div class="fg-grade"><button>초2</button><button>초5</button></div></div></div>
        <div class="fg-kind"><button>사진 설명</button><button>퀴즈 형식</button></div>
        <div class="fg-prompt"></div><div class="fg-actions"><button class="fg-fault">정답 누락 실험</button><button class="oc-primary fg-send">요청 보내기 →</button></div></div>
        <div class="fg-bridge"><span>AI API</span></div>
        <div class="fg-out"></div>`;
      const $=q=>root.querySelector(q), out=$('.fg-out'), send=$('.fg-send'), fault=$('.fg-fault');
      const grades=[...root.querySelectorAll('.fg-grade button')],formats=[...root.querySelectorAll('.fg-kind button')];
      let grade,format,omit;
      const reactor=Pelagic.reactor(root);
      function inputs(){
        clearTimeout(flight);reactor('idle');root.classList.remove('fg-flight');
        grades.forEach((b,i)=>b.setAttribute('aria-pressed',i===grade));
        formats.forEach((b,i)=>b.setAttribute('aria-pressed',i===format));
        fault.disabled=!format;fault.setAttribute('aria-pressed',!!omit);send.disabled=false;
        $('.fg-prompt').innerHTML=format?`초등 ${grade?5:2}학년용 ${grade?'과학':'관찰'} 퀴즈를 내 줘.<br><b>문제, 보기 3개, 정답, 해설</b>을<br>나눠서 보내 줘.`:`초등 ${grade?5:2}학년에게 이 장면을<br>한 문장으로 설명해 줘.`;
        out.innerHTML=`<div class="fg-center"><i>?</i><h3>어떤 답이 돌아올까요?</h3></div>`;
        tell(omit?'정답이 빠진 응답을 준비했어요. <b>그대로 출제해도 될까요?</b>':'<b>요청 보내기</b>를 누르면 바뀐 조건으로 AI의 답이 다시 만들어져요.');
      }
      function publish(data){
        reactor('pass');
        out.innerHTML=`<div class="forge-label">내 앱 · 학생 화면</div><div class="fg-quiz">${Ocean.whale()}<h3>${data.question}</h3><div>${data.choices.map(v=>`<button>${v}</button>`).join('')}</div><p>정답을 골라 보세요.</p></div>`;
        out.querySelectorAll('button').forEach((b,i)=>{
          b.onclick=()=>{
            const ok=data.choices[i]===data.answer;reactor('pass',ok?b:null);
            out.querySelectorAll('button').forEach(v=>v.className='');b.className=ok?'fg-right':'fg-wrong';
            $('.fg-quiz p').textContent=ok?data.reason:'다시 한번 생각해 보세요.';
            tell(ok?'문제와 해설은 <b>모델</b>이 만들고, 보기 버튼과 채점은 <b>우리 앱</b>이 맡았어요.':'보기를 다시 눌러도 <b>AI를 다시 부르지 않아요.</b> 앱이 정답과 비교해요.');
          };
        });
        tell('응답 속 <b>보기 세 개</b>가 눌러 볼 수 있는 버튼이 됐어요. 직접 풀어 보세요.');
      }
      function result(data){
        root.classList.remove('fg-flight');send.disabled=false;
        if(data.caption){reactor('caption');
          out.innerHTML=`<div class="forge-label">AI 모델 · 응답</div><div class="fg-center"><h3>“${data.caption}”</h3><p>이대로는 선택할 보기가 없어요.</p><button class="oc-primary">퀴즈 형식으로 바꾸기</button></div>`;
          out.querySelector('button').onclick=()=>{format=1;inputs();};
          tell('AI가 틀린 걸까요? 우리는 <b>사진 설명</b>만 부탁했어요.');return;
        }
        const valid=check(data);reactor(valid?'ready':'error');
        const fields=[['문제',data.question],['보기',data.choices.join('　/　')],['정답',data.answer],['해설',data.reason]];
        out.innerHTML=`<div class="forge-label">AI 모델 · 응답 <strong>${valid?'형식 확인 완료':'출제 보류'}</strong></div><dl>${fields.map(([k,v],i)=>`<div style="--order:${i}"><dt>${k}</dt><dd>${v||'<em>비어 있음</em>'}</dd></div>`).join('')}</dl><button class="oc-primary">${valid?'내용 확인 후 출제하기':'정답을 포함해 다시 요청'}</button>`;
        out.querySelector('button').onclick=valid?()=>publish(data):()=>{omit=false;inputs();request();};
        tell(valid?'형식 검사는 통과했어요. <b>정답과 해설의 정확성</b>은 교사가 확인해요.':'<b>정답이 빠졌어요.</b> 백엔드에서 응답을 검사해 출제를 멈췄어요.');
      }
      function request(){
        root.dataset.sent=performance.now();reactor('send');send.disabled=true;root.classList.add('fg-flight');
        out.innerHTML='<div class="fg-center"><h3><i class="fg-pulse"></i>응답을 기다리고 있어요…</h3></div>';
        tell('백엔드가 <b>그림 한 장과 요청 문장</b>을 AI API로 전달해요.');
        flight=setTimeout(()=>result(simulate(grade,format,omit)),Ocean.reduced.matches?0:2050);
      }
      grades.forEach((b,i)=>b.onclick=()=>{grade=i;inputs();});
      formats.forEach((b,i)=>b.onclick=()=>{format=i;omit=false;inputs();});
      fault.onclick=()=>{omit=!omit;inputs();};send.onclick=request;
      return ()=>{grade=1;format=0;omit=false;inputs();result(simulate(grade,format,omit));};
    }
  });
})();
