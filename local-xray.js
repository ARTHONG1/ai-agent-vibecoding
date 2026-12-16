// 35 · 한 번에 메모리에 올리는 단순 모형. 실제 기기나 모델을 측정하지 않는다.
(() => {
  let stop;
  window.Ocean.scene(35, {
    title: '내 PC에 이 모델이 들어갈까요?',
    topic: '로컬 AI 투시 실험',
    notes: `<b>예측</b>　인터넷을 끈 채로 실행합니다. 모델을 24 GB로 바꾸면 어디에서 막힐까요? 인터넷을 켜 보는 것과 PC 메모리를 32 GB로 바꾸는 것을 비교해 보세요.<br>
      <b>가정</b>　앱과 모델은 이미 설치됐고, 운영체제와 실행 준비에 4 GB를 쓴다고 가정합니다. 금색 선은 PC 메모리 한도입니다. 8 GB PC에 4 GB 모델을 택하면 딱 맞지만 추가 여유가 없습니다.<br>
      <b>한계</b>　이 모형은 메모리에 전부 올리는 경우만 다룹니다. 실제로는 압축 방식, 입력 길이, 그래픽 메모리, 디스크 사용 등에 따라 달라집니다. 메모리가 맞아도 실행을 보장하지 않습니다. 메모는 가상 예시이며 실제 학생 자료는 학교 지침을 확인합니다.`,
    init(root, tell) {
      root.classList.add('xray35');
      const system = 4;
      const choices = (group, values) => values.map(v => `<button data-group="${group}" data-value="${v}">${v} GB</button>`).join('');
      const ring = (count, shape) => Array.from({length:count}, (_,i) => `<g transform="rotate(${i*360/count})">${shape}</g>`).join('');
      root.innerHTML = `
        <div class="x35-case">
          <button class="x35-view" aria-label="메인보드 분해와 조립" title="메인보드를 눌러 분해하거나 조립하세요">
            <span class="x35-board">
              <svg class="x35-traces" viewBox="0 0 1000 345" aria-hidden="true">
                <defs>
                  <pattern id="x35-grid" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M0 0H23V23" fill="none" stroke="#52ebd620"/><circle cx="3" cy="3" r="1" fill="#9bffe866"/></pattern>
                </defs>
                <rect width="1000" height="345" fill="url(#x35-grid)"/>
                ${Array.from({length:20},(_,i)=>`<g fill="none" stroke-width="2">
                  <path id="x35-track${i}" d="M65 ${30+14*i}h${186+i*6}l49 42H${597+i*6}l46-39H975" stroke="#4abba788"/>
                  <use href="#x35-track${i}" stroke="currentColor" stroke-dasharray="26 286" class="x35-bus" style="animation-delay:-${i*.093}s"/>
                </g>`).join('')}
                ${[10,301].map(y=>Array.from({length:23},(_,i)=>`<g transform="translate(${31+i*41} ${y})">
                  <rect x="-6" y="4" width="36" height="22" rx="5" fill="#c6a977"/><rect width="22" height="31" fill="#092132" stroke="#51a2a3"/>
                </g>`).join('')).join('')}
                <circle cx="171" cy="168" r="137" fill="#0c182b" stroke="#6999ac" stroke-width="5"/>
                <rect x="410" y="60" width="220" height="230" fill="#070e1c" stroke="#94c1c5" stroke-width="4"/>
                ${Array.from({length:13},(_,i)=>`<path d="M421 ${76+i*16}h199" stroke="#efc57a" stroke-width="7" stroke-dasharray="7 8"/>`).join('')}
              </svg>
              <span class="x35-cooler">
                <svg viewBox="-145 -145 290 290" aria-hidden="true">
                  <defs><linearGradient id="x35-fin" x2="1" y2="1"><stop stop-color="#d3ffff"/><stop offset=".45" stop-color="#35a8b9"/><stop offset="1" stop-color="#122043"/></linearGradient></defs>
                  ${ring(60,'<path d="M0-137v9" stroke="#aafcff" stroke-width="3"/>')}
                  <g class="x35-fan" fill="url(#x35-fin)">${ring(11,'<path d="M-7-26Q-52-58-25-118Q0-128 27-113Q-16-81 15-25Z"/>')}</g>
                  <circle r="32" fill="#0b273c" stroke="#b7f4ff" stroke-width="5"/><circle r="16" fill="currentColor"/>
                </svg>
              </span>
              <span class="x35-die">AI</span>
              ${[0,1,2,3].map(i=>`<span class="x35-ram" style="--i:${i}">${'<i></i>'.repeat(6)}</span>`).join('')}
            </span>
            <span class="x35-tip"></span>
          </button>
          <div class="x35-limit"><span></span></div>
          <div class="x35-memory"><i></i><i></i><i></i></div>
          <div class="x35-sum"></div>
          <div class="x35-answer"></div>
        </div>
        <div class="x35-controls">
          <div>PC 메모리</div>
          <div class="x35-row">${choices('ram',[8,16,32,256])}</div>
          <div>모델이 쓸 메모리 <span>가정값</span></div>
          <div class="x35-row">${choices('model',[4,10,24,150])}</div>
          <div>실행할 작업</div>
          <div class="x35-row"><button data-group="task" data-value="quiz">고래 퀴즈</button><button data-group="task" data-value="memo">가상 메모 정리</button></div>
          <div class="x35-row"><button class="x35-net"></button><button class="oc-primary">다시 실행</button></div>
        </div>`;
      const $ = s => root.querySelector(s);
      const options = root.querySelectorAll('[data-group]');
      const net = $('.x35-net');
      let config, timer;
      const view = $('.x35-view');
      function unfold(open) {
        view.setAttribute('aria-expanded',open);
        $('.x35-tip').textContent=open?'조립하기':'분해하기';
      }
      view.onclick=()=>unfold(view.getAttribute('aria-expanded')!=='true');
      stop = () => {
        clearTimeout(timer);
        root.classList.remove('x35-running');
      };
      function run() {
        stop();
        unfold(false);
        const {ram, model, task, online} = config;
        const need = model + system;
        const free = ram - need;
        root.dataset.launched = performance.now();
        root.dataset.usage = Math.min(1,need/ram);
        const scale = Math.max(need, ram);
        const percent = value => `${100 * value / scale}%`;
        root.dataset.fit = free < 0 ? 'over' : free === 0 ? 'exact' : 'fits';
        options.forEach(b => b.setAttribute('aria-pressed', String(config[b.dataset.group]) === b.dataset.value));
        net.setAttribute('aria-pressed', online);
        net.textContent = online ? '인터넷 연결됨' : '인터넷 끊김';
        root.style.setProperty('--limit', percent(ram));
        root.querySelectorAll('.x35-ram i').forEach((cell,i)=>{
          const amount = Math.min(1,Math.max(0,need*24/ram-i));
          cell.style.setProperty('--usage',`${amount*100}%`);
          cell.style.setProperty('--index',i);
        });
        root.style.setProperty('--os', percent(system));
        root.style.setProperty('--model', percent(Math.min(model,ram-system)));
        root.style.setProperty('--over', percent(Math.max(0,-free)));
        $('.x35-limit span').textContent = `PC 한도 ${ram} GB`;
        $('.x35-sum').innerHTML = `<span>기본 ${system} GB</span> + <b>모델 ${model} GB</b> = 총 ${need} GB 필요`;
        const answer = $('.x35-answer');
        answer.textContent = '모델을 메모리에 올리는 중…';
        tell('이 모형에서는 <b>기본 4 GB</b>와 모델이 한꺼번에 들어가야 합니다.');
        void root.offsetWidth;
        root.classList.add('x35-running');
        timer = setTimeout(() => {
          stop();
          if (free < 0) {
            answer.textContent = `메모리 ${-free} GB 부족 · 실행 중단`;
            tell('인터넷을 켜도 공간은 늘지 않습니다. <b>더 작은 모델</b>로 바꿔 보세요.');
            return;
          }
          answer.textContent = task === 'quiz' ? '고래는 무엇으로 숨을 쉴까요?' : '모둠에서 고래의 호흡 방법을 설명함.';
          if (!free) tell('<b>한도에 딱 맞습니다.</b> 다른 앱이 메모리를 더 쓰면 부족할 수 있습니다.');
          else tell(`<b>${free} GB 남았습니다.</b> 인터넷이 ${online ? '연결돼 있어도' : '끊겨 있어도'} 내 PC에서 계산합니다.`);
        }, window.Ocean.reduced.matches ? 0 : 1650);
      }
      options.forEach(b => b.onclick = () => {
        const {group,value} = b.dataset;
        config[group] = group === 'task' ? value : Number(value);
        run();
      });
      net.onclick = () => { config.online = !config.online; run(); };
      $('.oc-primary').onclick = run;
      return function reset() {
        config = {ram:16,model:10,task:'quiz',online:false};
        run();
      };
    },
    leave() { stop?.(); }
  });
})();
