// 39–40 · One fictional text request. No API, storage or account settings are accessed.
(() => {
  const docs = 'https://developers.openai.com/api/docs/guides/your-data';
  const link = `<a href="${docs}" target="_blank" rel="noopener noreferrer">OpenAI 공식 문서 ↗</a>`;
  const sample = '“고래는 아가미로 숨을 쉬어요.”';
  const days = [0, 7, 31, 61];
  const choices = (key,items) => items.map((text,i)=>`<button type="button" data-${key}="${i}">${text}</button>`).join('');
  const notes = `38쪽에서 식별정보를 뺀 가상 답안으로 OpenAI Chat Completions 텍스트 요청 한 건을 가정합니다. 학습 공유는 끈 상태입니다. 빛나는 카드는 요청·응답 본문을, 눈금은 남은 보관 기간의 비율을 뜻합니다. 실제 서버에서 기록을 조회하거나 삭제하지 않습니다.<br>`;
  const scenes = [
    { title:'학습에 쓰지 않아도 <span>답안은 남을까요?</span>',topic:'데이터 보관 · 위험',
      notes:notes+`기본 악용 모니터링 로그에는 입력·출력이 포함될 수 있습니다. 여기서는 최대 기간인 30일을 모두 채우는 경우입니다. 법적 의무나 위해 방지 등으로 연장될 수 있습니다. 우리 앱의 60일은 교육용 가정이며 권장 기간이 아닙니다.<br>31일 후를 눌러 보세요. 제공자의 기본 기간이 끝나도 앱의 로그에는 답안이 남습니다. 필요 이상으로 보관하면 유출 시 노출되는 자료가 늘어납니다. 파일·대화 저장 기능은 별도의 정책을 확인합니다.` },
    { title:'<span>ZDR</span>을 적용해도 답안이 남는 곳은?',topic:'데이터 보관 · 보호',
      notes:notes+`Zero Data Retention은 지원 범위에서 제공자가 요청·응답 본문을 보관하지 않도록 하는 정책입니다. OpenAI는 사전 승인과 추가 요건이 있고 조직·프로젝트의 활성 설정과 모델·기능별 자격을 확인해야 합니다. 지원 요청에서 악용 모니터링 로그에 본문을 남기지 않으며 Chat Completions와 Responses의 store는 false로 처리합니다.<br>비교마다 새 요청을 가정합니다. 설정을 바꿔도 이전 기록은 소급 삭제되지 않습니다. 사용량 등 메타데이터, 우리 앱 DB·백업, 외부 도구는 별도입니다. 파일 저장 API는 ZDR 비대상입니다. 학교 지침과 처리 근거 확인, 최소 전송이 우선입니다.` }
  ];
  // Both renderers read the same snapshot, including each log's independent expiry.
  function fallback(root){
    return Ocean.paint(root,(c,t)=>{
      const s=root.archive;
      if(!s)return;
      c.save();c.translate(860,291);c.scale(1,.9);c.lineCap='round';
      for(const sign of [-1,1]){
        const capacity=sign===-1?s.app:s.provider;
        const color=capacity?'#ffbc76':'#61f2de';
        const x=sign*565;
        c.strokeStyle='#3681a5';c.lineWidth=3;
        for(const y of [-12,12]){
          c.beginPath();c.moveTo(sign*119,y);c.lineTo(x,y);c.stroke();
          const u=(t*.55+1)%1;
          if(s.day) continue;
          c.fillStyle='#89fbff';c.beginPath();c.arc(sign*(140+u*280),y,6,0,Math.PI*2);c.fill();
        }
        c.save();c.translate(x,0);c.lineWidth=6;c.strokeStyle='#385979';
        c.beginPath();c.arc(0,0,147,0,Math.PI*2);c.stroke();
        c.strokeStyle=color;c.beginPath();c.arc(0,0,147,-Math.PI/2,Math.PI*(2*capacity-.5));c.stroke();
        for(let j=0;j<6;j++){
          c.fillStyle=capacity>j/6?'#cc763e':'#183751';c.beginPath();c.ellipse(0,62-24*j,93,27,0,0,Math.PI*2);c.fill();
          c.strokeStyle=capacity>j/6?color:'#5587ac';c.lineWidth=3;c.stroke();
        }
        c.restore();
      }
      c.strokeStyle='#66f8ee';c.lineWidth=5;c.beginPath();c.arc(0,0,132,0,Math.PI*2);c.stroke();
      c.font='bold 58px sans-serif';c.textAlign='center';c.fillStyle='#9ffefa';c.fillText('AI',0,17);c.restore();
    });
  }
  scenes.forEach((scene,index)=>{
    const protect=index===1;
    Ocean.scene(39+index,{...scene,init(root,tell){
      root.classList.add('vault');
      root.innerHTML=`<div class="va-lead">${protect?'<b>Zero Data Retention</b> · 지원 요청의 입력과 출력을 제공자가 처리 후 보관하지 않는 정책':`<b>학생 답안</b>　${sample}　→　<b>AI 피드백</b>　“고래는 폐로 숨을 쉬어요.”`}</div>
        <div class="va-columns">
          <div><h3>우리 앱 · 서버 로그</h3><small>${protect?'개발자가 정한 기록 방식':'60일 보관으로 가정'}</small></div>
          <div><h3>OpenAI API</h3><small>Chat Completions · 학습 미사용</small></div>
          <div><h3>악용 모니터링 로그</h3><small>${protect?'OpenAI · 지원 모델 예시':'OpenAI · 기본 최대 30일'}</small></div>
        </div>
        <div class="va-readings"><strong></strong><strong></strong><strong></strong></div>
        <div class="va-controls">${protect?`<div><span>우리 앱</span><button class="va-app"></button></div><div><span>API 조건</span>${choices('policy',['기본','store: false만','승인된 ZDR'])}</div>`:`<div><span>요청 후</span>${choices('day',['응답 직후','7일 후','31일 후','61일 후'])}</div><button class="va-forward oc-primary"></button>`}</div>
        <div class="va-foot"><span></span>${link}</div>`;
      const redraw=fallback(root);
      const q=selector=>root.querySelector(selector);
      const steps=[...root.querySelectorAll(protect?'[data-policy]':'[data-day]')];
      const [app,mid,provider]=root.querySelectorAll('.va-readings strong');
      let step,logging;
      function update(){
        const day=protect?0:days[step];
        const zdr=protect&&step===2;
        const local= logging ? Math.max(0,60-day) : 0;
        const remote= zdr ? 0 : Math.max(0,30-day);
        root.archive={app:local/60,provider:remote/30,day,zdr,changed:performance.now()};
        const display=(el,d,disabled)=>{
          el.classList.toggle('va-live',d>0);
          el.textContent=disabled?'본문 기록 안 함':!d?'보관 기간 종료':protect?'본문 기록 예시':`본문 보관 · ${d}일 남음`;
        };
        display(app,local,!logging);display(provider,remote,zdr);
        mid.textContent=protect?'전송 · 피드백 생성':day?`응답 후 ${day}일`:'피드백 생성 완료';
        steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step)));
        let takeaway,detail;
        if(protect){
          q('.va-app').textContent=logging?'본문 기록 끄기':'본문 기록 켜기';
          detail=['비교할 때마다 새 요청을 가정합니다. 기존 기록이 지워지지는 않아요.',
            'store: false는 응답 저장 옵션입니다. 악용 모니터링 로그는 별도예요.',
            '사전 승인과 지원 기능 확인이 필요해요. 파일 저장 API는 ZDR 대상이 아닙니다.'][step];
          takeaway=!zdr?(step===1?'응답 저장을 꺼도 <b>악용 모니터링 로그</b>에는 본문이 남을 수 있어요.': '먼저 <b>승인된 ZDR</b>을 선택하세요. 어느 쪽 기록이 달라질까요?'):
            logging?'제공자가 남기지 않아도 <b>우리 앱에는 답안이 남아요.</b> 앱 기록도 꺼 보세요.':
              '두 로그에 본문은 없지만 <b>외부 전송은 그대로</b>예요. DB·백업·사용량 기록도 따로 확인하세요.';
        }else{
          q('.va-forward').textContent=['7일 뒤 보기 →','31일 뒤 보기 →','61일 뒤 보기 →','처음부터 ↺'][step];
          detail='제공자가 본문을 30일간 보관한 예시입니다. 법적 의무·위해 방지 등 예외가 있어요.';
          takeaway=[ '학습에 쓰지 않아도 <b>답안과 피드백이 로그에 남을 수 있어요.</b>',
            '기록을 오래 남길수록 <b>유출 시 노출될 수 있는 답안</b>이 쌓입니다.',
            '제공자의 보관 기간이 끝나도 <b>우리 앱의 기록은 따로 남아요.</b>',
            '두 곳 모두 만료됐어요. <b>처음부터 본문을 남기지 않을 방법</b>은 없을까요?' ][step];
        }
        q('.va-foot span').textContent=detail;
        tell(takeaway);redraw();
      }
      steps.forEach((b,i)=>b.onclick=()=>{step=i;update();});
      if(protect)q('.va-app').onclick=()=>{logging=!logging;update();};
      else q('.va-forward').onclick=()=>{step=(step+1)%days.length;update();};
      return ()=>{step=0;logging=true;update();};
    }});
  });
})();
