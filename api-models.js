// 32 · 수업에 필요한 입력과 출력부터 정하고 모델을 선택한다.
(() => {
  const LOGOS = {
    google: `<svg viewBox="0 0 192 192" aria-hidden="true"><defs><linearGradient id="amGemG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4285F4"/><stop offset="50%" stop-color="#76e6ff"/><stop offset="100%" stop-color="#c084fc"/></linearGradient></defs><path fill="url(#amGemG)" d="M164.93 86.68c-13.56-5.84-25.42-13.84-35.6-24.01-10.17-10.17-18.18-22.04-24.01-35.6-2.23-5.19-4.04-10.54-5.42-16.02C99.45 9.26 97.85 8 96 8s-3.45 1.26-3.9 3.05c-1.38 5.48-3.18 10.81-5.42 16.02-5.84 13.56-13.84 25.43-24.01 35.6-10.17 10.16-22.04 18.17-35.6 24.01-5.19 2.23-10.54 4.04-16.02 5.42C9.26 92.55 8 94.15 8 96s1.26 3.45 3.05 3.9c5.48 1.38 10.81 3.18 16.02 5.42 13.56 5.84 25.42 13.84 35.6 24.01 10.17 10.17 18.18 22.04 24.01 35.6 2.24 5.2 4.04 10.54 5.42 16.02A4.03 4.03 0 0 0 96 184c1.85 0 3.45-1.26 3.9-3.05 1.38-5.48 3.18-10.81 5.42-16.02 5.84-13.56 13.84-25.42 24.01-35.6 10.17-10.17 22.04-18.18 35.6-24.01 5.2-2.24 10.54-4.04 16.02-5.42A4.03 4.03 0 0 0 184 96c0-1.85-1.26-3.45-3.05-3.9-5.48-1.38-10.81-3.18-16.02-5.42"/></svg>`,
    openai: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34d399" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>`,
    anthropic: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#f59e0b" d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"/></svg>`,
    deepseek: `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#818cf8" d="M11 36c3-13 15-21 29-19 7 1 12 6 15 12-5-2-9-1-12 2 5 1 9 4 11 8-9 7-21 10-33 6-7-2-11-5-10-9z"/><path fill="#c7d2fe" d="M19 37c6 4 15 5 24 2-6 5-15 6-23 3-2-1-2-3-1-5z"/><circle cx="24" cy="28" r="2.8" fill="#0b1024"/><path d="M51 29c4-6 8-7 10-4-3 3-4 6 0 10-4 1-8-1-10-6z" fill="#a5b4fc"/></svg>`,
    xai: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="23" fill="none" stroke="#f472b6" stroke-width="5" stroke-dasharray="116 28" stroke-linecap="round"/><path d="M19 45L45 19" stroke="#f8fafc" stroke-width="6.5" stroke-linecap="round"/><path d="M24 21L41 44" stroke="#f472b6" stroke-width="5.5" stroke-linecap="round"/></svg>`
  };

  const docs=[
    ['google','Gemini','https://ai.google.dev/gemini-api/docs/models'],
    ['openai','GPT','https://developers.openai.com/api/docs/models'],
    ['anthropic','Claude','https://platform.claude.com/docs/en/about-claude/models/overview'],
    ['deepseek','DeepSeek','https://api-docs.deepseek.com/quick_start/pricing'],
    ['xai','Grok','https://docs.x.ai/docs/models']
  ];
  const tasks=[
    ['사진으로 퀴즈','사진','글','물 밖으로 뛰어오른 동물은?','① 상어　② 고래　③ 문어'],
    ['해설을 음성으로','글','음성','고래는 폐로 숨을 쉬어요.','낭독 음성 · 파형 예시'],
    ['글로 OX 문제','글','글','고래는 아가미로 숨을 쉰다.','정답 X · 고래는 폐로 숨을 쉬어요.']
  ];
  const models=[['글 전용','글','글'],['사진 이해','사진 · 글','글'],['음성 합성','글','음성']];
  Ocean.scene(32,{
    title:'우리 수업에는 어떤 모델이 맞을까요?',topic:'AI 모델 선택',
    notes:`왼쪽 입력을 모델에 드래그하거나 모델을 직접 눌러 보세요. 그다음 사진 이해 모델을 연결해 결과를 비교합니다. 글만 입력한다면 두 모델 모두 쓸 수 있습니다.<br>각 모델은 기능을 단순화한 가상 예시입니다. 음성 파형도 모의 화면입니다. 회사 이름만으로 기능을 판단하지 마세요. ‘회사별 모델 확인’에서 공개 문서를 확인할 수 있습니다.<br>개발 전 모델별 입력과 출력, 토큰·이미지·음성 단가, 데이터 보관 조건과 대상 연령을 확인하세요.`,
    init(root,tell){
      root.classList.add('port32');
      const buttons=(a)=>a.map(([label])=>`<button>${label}</button>`).join('');
      root.innerHTML=`<nav aria-label="수업 목표">${buttons(tasks)}<button class="catalog32">회사별 모델 확인 ↗</button></nav>
      <div class="rack32"><div class="in32"></div>
      <div class="wire32"></div><div class="slot32"><small>모델 선택 · 가상 예시</small>${buttons(models)}</div>
      <div class="wire32"></div><div class="out32" aria-live="polite"></div></div>
      <article hidden><h3>회사별 공식 문서에서 확인할 것</h3>
        <p>입력과 출력 지원 여부　·　요금과 무료 한도　·　데이터 보관 및 연령 조건</p>
        <div>${docs.map(([id,name,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${LOGOS[id]}${name} ↗</a>`).join('')}</div>
        <p>링크는 공식 사이트를 새 탭에서 열어요. 수업 자료는 전송하지 않아요.</p></article>`;
      const q=s=>root.querySelector(s), work=[...root.querySelectorAll('nav button:not(.catalog32)')],
        choices=[...root.querySelectorAll('.slot32 button')], directory=q('article'), catalog=q('.catalog32');
      const patch=Pelagic.patch(root,choices);
      let goal,choice;
      function draw(){
        root.classList.remove('directory-open');directory.hidden=true;q('.rack32').hidden=false;catalog.textContent='회사별 모델 확인 ↗';
        const [,input,output,text,detail]=tasks[goal];
        const [,accepts,produces]=models[choice];
        const reason=!accepts.includes(input)?`이 모델은 ${input} 입력을 받지 않아요.`:produces!==output?`이 모델은 ${output} 대신 ${produces}로 답해요.`:'';
        root.dataset.match=reason?'no':'yes';
        work.forEach((b,i)=>b.setAttribute('aria-pressed',i===goal));
        choices.forEach((b,i)=>{b.setAttribute('aria-pressed',i===choice);b.innerHTML=`${models[i][0]}<small>${models[i][1]} → ${models[i][2]}</small>`;});
        q('.in32').innerHTML=`<small>입력 · ${input}</small>${goal?'<blockquote>“고래는 폐로<br>숨을 쉬어요.”</blockquote>':Ocean.whale()}`;
        const wave=`<svg viewBox="0 0 370 128" role="img" aria-label="음성 파형 예시">${Array.from({length:45},(_,i)=>{
          const h=9+Math.abs(Math.sin(i*1.68))*Math.sin(i*.07)*50;
          return `<path stroke-width="5" stroke-linecap="round" stroke="currentColor" d="M${9+i*8} ${64-h}v${2*h}" style="animation-delay:${-i*.18}s"/>`;
        }).join('')}</svg>`;
        q('.out32').innerHTML=`<small>원하는 출력 · ${output}</small>`+(reason?`<div><strong>연결 불가</strong><p>${reason}</p></div>`:`<div>${goal===1?wave:`<h3>${text}</h3>`}<p>${detail}</p></div>`);
        patch(choice,!!reason);
        tell(reason?`<b>${input} → ${output}</b>이 되는 모델로 바꿔 보세요.`:`<b>${input} → ${output}</b> 연결 성공! 수업 목표가 달라지면 필요한 기능도 달라져요.`);
      }
      work.forEach((b,i)=>b.onclick=()=>{goal=i;draw();});
      choices.forEach((b,i)=>b.onclick=()=>{choice=i;draw();});
      catalog.onclick=()=>{
        if(!directory.hidden)return draw();
        directory.hidden=false;q('.rack32').hidden=true;root.classList.add('directory-open');catalog.textContent='실험으로 돌아가기';
        tell('같은 회사 모델이라도 <b>지원하는 기능과 가격</b>이 다를 수 있어요.');
      };
      return ()=>{goal=0;choice=0;draw();};
    }
  });
})();
