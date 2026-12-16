// 30 · Animated matte, articulated humpback and a point sampler. One design space in deck pixels.
(()=>{
  const {sin,cos,PI}=Math,TAU=2*PI,clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const surface=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d');};
  function ramp(g,...colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
  function halo(c,x,y,r,color){c.fillStyle=ramp(c.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00');c.fillRect(x-r,y-r,2*r,2*r);}
  function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
  function line(c,d,stroke,width=1){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(new Path2D(d));}
  function humpback(rand){
    const c=surface(1050,460),fill=(d,f)=>{c.fillStyle=f;c.fill(new Path2D(d));};
    const tail='M210 290 Q155 263 116 202 Q88 158 9 157 Q60 185 68 244 Q80 299 129 308 Q67 324 40 409 Q81 383 146 383 Q197 382 221 314Z';
    const body='M168 294 C305 332 335 195 452 147 Q462 142 434 116 Q475 109 514 127 C710 37 958 36 1022 97 Q1043 114 1012 145 C931 237 833 300 684 301 C501 300 370 266 219 323 L179 325Z';
    fill(tail,ramp(c.createLinearGradient(70,158,157,380),'#8decef','#104e75','#06192c','#397598'));
    line(c,tail,'#a9ebf6',2);
    for(let i=0;i<10;i++)line(c,`M197 305 Q${104+i*6} 279 ${59+i*6} ${204-i*2} M196 315 Q132 335 ${74+i*8} 374`,'#93f2ff30',2);
    fill(body,ramp(c.createLinearGradient(619,61,665,302),'#b8e7f5','#2879a5','#0f4166','#061930','#071326','#829bb2'));
    c.save();c.clip(new Path2D(body));
    halo(c,768,45,310,'#ebe7ff77');
    // Vary the ridges and speckles of the skin rather than repeating a texture tile.
    for(let i=0;i<12500;i++){
      const x=rand()*1050,y=60+rand()*280;
      c.fillStyle=rand()>.5?'#dcffff23':'#031b3b4b';c.fillRect(x,y,rand()*4,rand()*1.8);
    }
    for(let i=0;i<42;i++){
      const x=rand()*1000;line(c,`M${x} 55 q${-60+rand()*170} 20 ${-50+rand()*120} ${45+rand()*88}`,'#b7f7ff0c',rand()*16);
    }
    const jaw='M544 281 Q638 259 745 203 C864 189 943 143 1039 107 L1003 307 L645 331Z';
    fill(jaw,ramp(c.createLinearGradient(768,184,795,310),'#edf4e9','#a7d8db','#48758b','#133353'));
    c.save();c.clip(new Path2D(jaw));
    for(let j=0;j<23;j++){
      const p=`M1033 ${111+j*4.5} Q${822+j*7} ${202+j*7} ${515+j*18} ${236+j*6}`;
      line(c,p,'#0d294f99',4);line(c,p,'#f1ffff99',1);
    }c.restore();
    line(c,'M750 203 C867 190 948 140 1037 107','#031527',6);
    line(c,'M750 199 C867 186 948 136 1037 103','#a7e7fd',2);
    for(let j=0;j<80;j++){
      const x=850+rand()*178,y=89+rand()*52-0.05*(x-850),r=1+rand()*4;
      dot(c,x,y,r,'#03244799');dot(c,x-1,y-2,r*.72,'#b4e1ec88');
    }
    c.restore();line(c,'M228 299 Q354 241 448 150 M514 127 C710 37 958 36 1022 97','#ffedce',4);
    line(c,'M712 197 Q739 176 767 191','#57b5cf',3);
    dot(c,741,191,12,'#091325');dot(c,741,191,8,'#d69858');dot(c,742,190,6,'#020d21');dot(c,744,187,3,'#fff');
    const fin='M641 192 C585 200 539 242 511 278 Q481 321 413 358 Q356 392 311 423 C375 442 441 406 478 398 Q518 385 551 354 Q578 360 614 315 Q656 305 675 246';
    fill(fin,ramp(c.createLinearGradient(526,239,600,363),'#246793','#0d3756','#051830','#72c7d5'));
    line(c,fin,'#79c1da',2);line(c,'M640 208 C555 234 510 366 315 422','#94d4ef6e',5);
    for(let i=0;i<260;i++){const u=rand();dot(c,362+238*u,423-126*u+rand()*12-13*cos(u*5),rand()*2,'#abf5ff77');}
    return c;
  }
  function sky(rand){
    const c=surface(1920,1080);
    c.fillStyle=ramp(c.createLinearGradient(0,10,0,678),'#020b21','#113a67','#7465a2','#fc9180','#ffda90');c.fillRect(0,0,1920,680);
    halo(c,829,477,545,'#ff995fe8');halo(c,829,477,317,'#ffc681e3');dot(c,829,477,182,'#fff3c7');
    for(let i=0;i<450;i++)dot(c,rand()*1920,rand()*410,rand()*1.6,'#fff6d980');
    for(let i=0;i<310;i++){
      const x=rand()*1920,y=263+rand()*345,w=10+rand()*175;
      c.fillStyle=i%3?'#ffe6c136':'#ff87a32b';c.beginPath();c.ellipse(x,y,w,rand()*3.5,-.03,0,TAU);c.fill();
    }
    for(let j=0;j<5;j++){
      c.beginPath();c.moveTo(0,675);
      for(let x=0;x<=1920;x+=4){const side=Math.min(1,Math.abs(x-820)*.00145);c.lineTo(x,618+11*j-side*(91+45*sin(x*.009+j*8)+14*sin(x*.048)+rand()*8)*(1-j*.15));}
      c.lineTo(1920,680);c.fillStyle=['#b0658955','#865686aa','#484586bd','#243668f2','#11284c'][j];c.fill();
    }
    c.fillStyle=ramp(c.createLinearGradient(0,658,0,1010),'#feaa7b','#244571','#0c2444','#07132a','#020a1a');c.fillRect(0,658,1920,422);
    return c.canvas;
  }
  function create(root){
    let seed=837;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
    const art=humpback(rand),matte=sky(rand),sample=art.getImageData(0,0,1050,460).data;
    const stars=[],foam=Array.from({length:970},()=>[rand(),rand(),rand(),rand()]);
    for(let y=0;y<460;y+=4)for(let x=0;x<1050;x+=4){
      const k=4*(x+1050*y);if(sample[k+3]>90)stars.push([x,y,sample[k+1],rand()*TAU,rand()]);
    }
    let target=0,scan=0,pointer=0,aim=0,burst=-10,clock=0,held=false;
    const render=Ocean.paint(root,(c,t)=>{
      const dt=Math.min(.065,Math.max(0,t-clock));clock=t;
      const reduced=Ocean.reduced.matches;
      pointer+=(aim-pointer)*(1-Math.exp(-dt*6));
      scan=reduced||held?target:scan+Math.sign(target-scan)*Math.min(Math.abs(target-scan),dt*.78);
      const morph=smooth(scan-1),a=smooth(scan)*(1-.72*morph);
      c.drawImage(matte,0,0);c.fillStyle=`rgba(1,18,47,${.83*a})`;c.fillRect(0,0,1920,1080);
      const jump=reduced?0:Math.max(0,Math.sin((t-burst)*2.7))*(t-burst<1.16?1:0);
      for(let i=0;i<650;i++){
        const [p,q,r,h]=foam[i],y=659+q*q*235,x=p*1920+11*sin(t*1.4+h*61),w=4+r*(10+q*93);
        c.fillStyle=Math.abs(x-820)<95+q*640*r&&i%2===0?'#fffabc':'#7ebadf';
        c.globalAlpha=.09+.28*h;c.fillRect(x,y+q*5*sin(p*100+t*1.9),w,1+q*3);
      }
      c.globalAlpha=1;
      for(let j=0;j<5;j++){
        const x=1000+41*j+35*sin(t*.3),y=262+22*sin(j)+8*j;
        line(c,`M${x} ${y} q10 ${sin(4*t+j)*12} 17 3 q8 ${sin(4*t+j)*11} 17 -2`,'#121a3996',2.4);
      }
      c.save();c.translate(598+pointer*35+24*sin(t*.56)+jump*33,471+20*sin(t*1.12)-61*jump);
      c.rotate(-.13+.029*cos(t*.94)-.075*jump);c.translate(-525,-230);
      const boundary=scan*1240-85,flex=x=>(1-clamp(x/640))**2*48*sin(t*2.4+x*.003);
      for(let x=0;x<1050;x+=5){
        c.globalAlpha=clamp(1-.95*smooth((boundary-x+42)/84)+.2*morph);
        c.drawImage(art.canvas,x,0,5,460,x,flex(x),5.6,460);
      }
      if(scan>0){
        c.globalAlpha=1;c.globalCompositeOperation='lighter';
        for(let i=0;i<stars.length;i++){
          const [x,y,v,p,q]=stars[i],f=boundary-x;if(f< -40)continue;
          const flare=1-smooth(Math.abs(f)/100),u=q*TAU;
          let xx=x+flare*45*cos(p), yy=y+flex(x)+flare*96*sin(p)+2*sin(t*1.6+p+x*.02);
          // Some points leave the scanned surface to form a suspended question mark.
          if(i%3===0&&morph){
            const arc=q<.68,angle=q*6.25-PI,dx=arc?993+108*cos(angle):1002+(q<.92?(q-.92)**2*610:0),dy=arc?123+94*sin(angle):q<.92?202+(q-.68)*345:354;
            xx+=(dx+cos(p)*17-xx)*morph;yy+=(dy+sin(p)*18-yy)*morph;
          }
          c.globalAlpha=clamp((f+42)/84)*(.48+.26*sin(u+t*2)+v*.0017);
          c.fillStyle=i%3===0&&morph?'#ffce78':v>148?'#fff3d4':q>.3?'#64fff5':'#7597ff';
          const r=1.4+q*1.8+flare*2;c.fillRect(xx,yy,r,r);
        }
        if(boundary<1130){
          c.globalAlpha=1;halo(c,boundary,216,169,'#58ebff88');c.fillStyle='#a5fffb';c.fillRect(boundary,16,3,396);
        }c.globalCompositeOperation='source-over';
      }
      c.restore();
      // Ballistic water spray, with an extra impulse when the whale is tapped.
      for(let i=0;i<foam.length;i++){
        const [p,q,r,h]=foam[i],u=(t*.58+p)%1;
        const x=325+(r-.5)*(356+525*u)+sin(q*50)*45,y=714-4*u*(1-u)*(h*h*141+57+jump*92)+q*27;
        c.globalAlpha=(1-u)*.9;c.fillStyle=i%4?'#93ecff':'#fffadc';c.fillRect(x,y,1+r*4,2+h*5);
      }
      c.globalAlpha=1;
      c.fillStyle=ramp(c.createLinearGradient(940,0,1650,0),'#030c1f00','#031025b0','#041027f5','#030d21');c.fillRect(940,0,980,1080);
      c.fillStyle=ramp(c.createLinearGradient(0,665,0,913),'#030a1c00','#061124b8','#050d20');c.fillRect(0,665,1920,415);
      c.fillStyle=ramp(c.createLinearGradient(0,0,0,249),'#020919e8','#03102400');c.fillRect(0,0,1920,250);
    },1920,1080);
    const pad=root.querySelector('.tide-pad');
    function xOf(e){const b=pad.getBoundingClientRect();return clamp((e.clientX-b.left)/b.width);}
    pad.onpointermove=e=>{aim=xOf(e)*2-1;if(held){target=xOf(e);render();}};
    pad.onpointerleave=()=>{aim=0;};
    pad.onpointerdown=e=>{if(e.button!==0)return;pad.setPointerCapture(e.pointerId);held=true;target=xOf(e);burst=clock;render();};
    pad.onlostpointercapture=()=>{held=false;target=Number(root.dataset.frame);render();};
    return (value,reset)=>{target=value;if(reset){scan=0;burst=-10;aim=pointer=0;held=false;}render();};
  }
  window.Pelagic={create};
})();

// 31 · Rotating lattice, bursts and data streams are driven by request state, not an endless loading GIF.
Pelagic.reactor=function(root){
  const {sin,cos,PI}=Math;
  let mode='',since=0,turn=0,success=0,burstX=0;
  const span=root.querySelector('.fg-bridge span');
  const pad=root.querySelector('.fg-bridge');
  pad.onpointermove=e=>{const b=pad.getBoundingClientRect();turn=(e.clientX-b.left)/b.width*2-1;};
  pad.onpointerleave=()=>{turn=0;};
  const draw=Ocean.paint(root,(c,t)=>{
    const u=(performance.now()-since)*.001,busy=mode==='send',fail=mode==='error',active=busy&&u>.48&&u<1.65;
    const tone=fail?'#ff7552':mode==='ready'||mode==='pass'?'#42ffcc':'#87baff';
    const phase=busy?(u<.5?'요청 전송':u<1.55?'응답 생성 중':'응답 수신'):mode==='error'?'정답 누락':mode==='ready'?'형식 확인':mode==='pass'?'앱에서 채점':'AI API';
    if(span.textContent!==phase)span.textContent=phase;
    c.translate(860,327);c.globalCompositeOperation='lighter';
    for(let side of [-1,1]){
      const lit=busy&&(side===-1?u<.74:u>1.26);
      for(let j=-9;j<=9;j++){
        c.strokeStyle=(side===-1?'#40decf':tone)+(lit?'7a':'34');c.lineWidth=1.2;c.beginPath();
        for(let k=0;k<34;k++){
          const a=k/33, x=side*(73+a*181), y=(1-a)*j*8+sin(a*5+t*3+j*.06)*16+a*j*14;
          c.lineTo(x,y);
        }c.stroke();
        const v=(t*(lit?2.7:.32)+j*.218+90)%1,a=side===1?v:1-v;
        c.fillStyle=lit?'#c1ffff':'#73efff80';c.fillRect(side*(73+a*181),(1-a)*j*8+sin(a*5+t*3+j*.06)*16+a*j*14,lit?21:5,lit?4:2);
      }
    }
    const r=active?161+9*sin(u*17):142+4*sin(t*2);
    const glow=c.createRadialGradient(0,0,0,0,0,r*1.65);
    glow.addColorStop(0,tone+'0d');glow.addColorStop(.54,tone+'43');glow.addColorStop(1,tone+'00');c.fillStyle=glow;c.fillRect(-300,-300,600,600);
    for(let i=0;i<3;i++){
      c.save();c.rotate(t*(i-1)*.3+turn*.47+i*1.09);c.strokeStyle=tone+'75';c.lineWidth=1.6;c.beginPath();c.ellipse(0,0,r+52,75,0,0,PI*2);c.stroke();
      const p=t*1.5+i*2;c.fillStyle='#ffffce';c.beginPath();c.arc((r+52)*cos(p),75*sin(p),5,0,2*PI);c.fill();c.restore();
    }
    // Project successive latitude rings in perspective and cross-link their moving nodes.
    let previous=[];const rot=t*.48+turn+(busy?Math.min(u,2)*1.8:0);
    for(let i=0;i<=29;i++){
      const v=PI*i/29,row=[];
      for(let j=0;j<=46;j++){
        const a=PI*j/23+rot+i*.085,rad=r*(1+.05*sin(5*a+t*2)*sin(8*v));
        const x=rad*sin(v)*cos(a),y=rad*cos(v),z=rad*sin(v)*sin(a),k=1+z/730;
        const X=(x*.85+y*.527)*k,Y=(y*.85-x*.527)*k*.87+z*.31;
        row.push([X,Y]);c.fillStyle=(j%5?tone:'#ffe0a9')+(z<0?'77':'dd');
        const w=z>0?2.8:1.6;c.fillRect(X,Y,w,w);
        if(i&&j){c.strokeStyle=tone+(z<0?'19':'66');c.beginPath();c.moveTo(...previous[j]);c.lineTo(X,Y);c.lineTo(...row[j-1]);c.stroke();}
      }previous=row;
    }
    if(mode==='pass'&&success&&u<1.15&&!Ocean.reduced.matches){
      c.translate(burstX,109);c.globalAlpha=1-u/1.15;
      for(let i=0;i<100;i++){
        const f=i*2.4,speed=170+(i*89)%290;c.fillStyle=i%2?'#ffce79':'#66ffdf';c.fillRect(u*speed*cos(f),u*(speed*sin(f)-245)+312*u*u,6,9);
      }
    }
  });
  return (state,button)=>{mode=state;since=performance.now();success=!!button;
    if(button){const b=button.getBoundingClientRect(),r=root.getBoundingClientRect();burstX=(b.left+b.width/2-r.left)*1720/r.width-860;}
    root.dataset.core=state;draw();};
};

// 32 · Patch bay: drag the input to a socket, or select a model by keyboard.
Pelagic.patch=function(root,choices){
  const input=root.querySelector('.in32'),rack=root.querySelector('.rack32');
  let selected=0,blocked=false,drag=null,focus=-1,points=[],start=0;
  const refresh=Ocean.paint(root,(c,t)=>{
    if(rack.hidden||!points.length)return;
    const dt=Ocean.reduced.matches?1:(performance.now()-start)/1000;
    function link(x,y,X,Y,color,live,stop){
      const dx=X-x;
      function at(a){const f=a*a*(3-2*a);return [x+dx*(a+.052*Math.sin(a*6.28)),y+(Y-y)*f+Math.sin(a*3.14159)*13];}
      c.lineCap='round';c.beginPath();for(let i=0;i<=50;i++)c.lineTo(...at(i/50));
      for(const [w,s] of [[18,'#031529'],[13,'#1c4863'],[7,live?color+'77':'#467192'],[2,live?color:'#789eb180']]){c.strokeStyle=s;c.lineWidth=w;c.stroke();}
      if(live){
        c.globalCompositeOperation='lighter';
        for(let j=0;j<6;j++){
          const a=(t*.74+j/6)%1;
          if(a>dt*2)continue;
          for(let i=0;i<9;i++){
            const [px,py]=at(Math.max(0,a-i*.008));c.globalAlpha=(9-i)/12;c.fillStyle=color;c.beginPath();c.arc(px,py,4.6-i*.36,0,6.29);c.fill();
          }
        }c.globalAlpha=1;c.globalCompositeOperation='source-over';
      }
      for(const b of [0,1]){
        const [px,py]=at(b);
        c.fillStyle='#0c1c32';c.strokeStyle=live?color:'#487394';c.lineWidth=4;c.beginPath();c.arc(px,py,15,0,6.29);c.fill();c.stroke();
        c.fillStyle=live?'white':'#436384';c.beginPath();c.arc(px,py,6,0,6.29);c.fill();
        if(stop&&b){for(let i=0;i<25;i++){
          const f=(t*1.65+i*.37)%1;c.globalAlpha=1-f;c.fillStyle=i%2?'#ff9170':'#ffe4a5';c.fillRect(px-f*(34+48*Math.abs(Math.sin(i*32))),py+f*92*Math.sin(i*6.7)+f*f*25,5,4);
        }c.globalAlpha=1;}
      }
    }
    const active=focus>=0?focus:selected,origin=points[3],end=points[4];
    points.slice(0,3).forEach(([x,y,right],i)=>{
      if(i!==active){link(origin[2],origin[1],x,y,'',false);link(right,y,end[0],end[1],'',false);}
    });
    const [x,y,right]=points[active];
    link(origin[2],origin[1],drag&&focus<0?drag.x:x,drag&&focus<0?drag.y:y,blocked&&!drag?'#ff785f':'#43ffda',true,blocked&&!drag);
    link(right,y,end[0],end[1],'#c796ff',!drag&&!blocked&&dt>.25);
  });
  function move(e){
    const r=root.getBoundingClientRect();drag={x:(e.clientX-r.x)*1720/r.width,y:(e.clientY-r.y)*680/r.height};
    focus=points.slice(0,3).findIndex(([x,y,right])=>drag.x>=x-45&&drag.x<=right&&Math.abs(drag.y-y)<65);
    choices.forEach((b,i)=>b.classList.toggle('near32',i===focus));refresh();
  }
  input.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();input.setPointerCapture(e.pointerId);move(e);};
  input.onpointermove=e=>{if(drag)move(e);};
  input.onpointerup=()=>{if(focus>=0)choices[focus].click();};
  input.onlostpointercapture=()=>{focus=-1;drag=null;choices.forEach(b=>b.classList.remove('near32'));refresh();};
  return (index,fail)=>{
    selected=index;blocked=fail;start=performance.now();
    // Local offsets are stable during the deck's entry transform and the image reveal.
    points=[...choices,input,root.querySelector('.out32')].map(el=>{
      let x=0,y=0;for(let n=el;n&&n!==root;n=n.offsetParent){x+=n.offsetLeft+n.clientLeft;y+=n.offsetTop+n.clientTop;}
      return [x,y+el.offsetHeight/2+(el===input||el.classList.contains('out32')?32:0),x+el.offsetWidth];
    });refresh();
  };
};
