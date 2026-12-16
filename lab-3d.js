// 33–35. The DOM owns the experiment state. These objects only project it and
// dispatch the same controls, so camera movement cannot change the experiment.
export function makeLab({T,scene,camera,root,n,slide}) {
  n=Number(n);
  const rect=n===35?[0,-14,1040,361]:[0,-8,1720,578];
  const V=(...v)=>new T.Vector3(...v), clamp=v=>Math.max(0,Math.min(1,v));
  const $=s=>root.querySelector(s), matrix=new T.Object3D(), pi=Math.PI;
  const reduced=window.Ocean.reduced;
  const group=(parent,x=0,y=0,z=0)=>{
    const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;
  };
  const world=group(scene), updates=[];
  const pbr=(color,metalness=.8,roughness=.29)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const unlit=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  const titanium=pbr(0xb6c8d8,.88,.24), dark=pbr(0x192133,.75,.31), silver=pbr(0xe8efef,.84,.19);
  const black=pbr(0x0a101c,.28,.4), copper=pbr(0xe1a35d,.8,.22), teal=pbr(0x176268,.63,.29);
  const mint=unlit(0x69ffdf), violet=unlit(0xb99aff), amber=unlit(0xffcd72), coral=unlit(0xff7862);
  const mesh=(parent,geo,mat,x=0,y=0,z=0)=>{
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o;
  };
  const geometries=new Map();
  // A radiused profile and a second, much smaller edge break catch the studio lights.
  function slab(w,h,d,r=0) {
    const key=[w,h,d,r].join(':');
    if(!geometries.has(key)) {
      if(!r)geometries.set(key,new T.BoxGeometry(w,h,d));
      else {
        const shape=new T.Shape(),b=Math.min(d*.22,r*.26,.024),a=w/2-b,c=h/2-b;
        r=Math.min(a,c,r);shape.moveTo(-a+r,-c);
        shape.lineTo(a-r,-c);shape.quadraticCurveTo(a,-c,a,-c+r);
        shape.lineTo(a,c-r);shape.quadraticCurveTo(a,c,a-r,c);
        shape.lineTo(-a+r,c);shape.quadraticCurveTo(-a,c,-a,c-r);
        shape.lineTo(-a,-c+r);shape.quadraticCurveTo(-a,-c,-a+r,-c);
        const depth=d-2*b;
        geometries.set(key,new T.ExtrudeGeometry(shape,{depth,curveSegments:5,bevelSegments:2,bevelThickness:b,bevelSize:b}).translate(0,0,-depth/2));
      }
    }
    return geometries.get(key);
  }
  const box=(g,m,x,y,z,w,h,d,r)=>mesh(g,slab(w,h,d,r),m,x,y,z);
  const disk=(g,m,x,y,z,r,d)=>mesh(g,new T.CylinderGeometry(r,r,d,48),m,x,y,z);
  const ring=(g,m,x,y,z,r,s)=>mesh(g,new T.TorusGeometry(r,s,8,84),m,x,y,z);
  function batch(g,geo,mat,count,position) {
    const o=new T.InstancedMesh(geo,mat,count);
    for(let i=0;i<count;i++){
      matrix.position.set(0,0,0);matrix.rotation.set(0,0,0);matrix.scale.setScalar(1);
      position(matrix,i);matrix.updateMatrix();o.setMatrixAt(i,matrix.matrix);
    }
    o.instanceMatrix.needsUpdate=true;g.add(o);return o;
  }
  function texture(w,h) {
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return [map,c.getContext('2d')];
  }
  const [soft,brush]=texture(128,128),gradient=brush.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'white');gradient.addColorStop(.24,'#ffffff66');gradient.addColorStop(1,'#ffffff00');
  brush.fillStyle=gradient;brush.fillRect(0,0,128,128);
  function glow(g,x,y,z,color,size,opacity=.65) {
    const sprite=new T.Sprite(new T.SpriteMaterial({map:soft,color,opacity,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
    sprite.position.set(x,y,z);sprite.scale.setScalar(size);g.add(sprite);return sprite;
  }
  function panel(g,w,h,z,source,label='') {
    const [map,c]=texture(1536,Math.round(1536*h/w)),H=c.canvas.height;
    mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),0,0,z);
    let previous;
    updates.push(()=>{
      const text=source.textContent, key=text;
      if(key===previous)return;previous=key;
      const grad=c.createLinearGradient(0,0,1536,H);
      grad.addColorStop(0,'#17476a');grad.addColorStop(.62,'#071a34');grad.addColorStop(1,'#152944');
      c.fillStyle=grad;c.fillRect(0,0,1536,H);
      c.save();c.beginPath();
      if(label){c.rect(0,0,386,H);c.clip();c.scale(.313,H/635);}
      else {c.rect(0,0,1536,H-190);c.clip();c.scale(1.27,(H-190)/635);}
      const sky=c.createLinearGradient(0,0,0,630);
      ['#173f8e','#e48494','#ffcf7f','#2a859e','#082949'].forEach((col,i)=>sky.addColorStop([0,.39,.61,.62,1][i],col));
      c.fillStyle=sky;c.fillRect(0,0,1240,640);c.fillStyle='#fff1c2';c.beginPath();c.arc(865,290,133,0,pi*2);c.fill();
      for(let i=0;i<390;i++){
        c.fillStyle=i%5?'#96e4f343':'#ffd29997';c.fillRect((i*157)%1250,394+(i*13)%238,12+i%81,1+i%4);
      }
      c.fillStyle='#102a48';c.fill(new Path2D('M270 450Q445 422 466 300Q600 107 791 160Q836 182 772 239Q632 378 479 392L270 478L172 482L236 441L150 385Q238 391 270 450'));
      c.fillStyle='#91b8cc';c.fill(new Path2D('M787 193Q708 285 548 303L438 399Q662 351 787 193'));
      c.fillStyle='#14385a';c.fill(new Path2D('M655 286Q581 412 429 426Q561 364 572 313'));
      c.restore();c.fillStyle='#ffffff';c.textAlign='center';
      const font=size=>`800 ${size}px Pretendard, "Apple SD Gothic Neo", sans-serif`;
      if(label){c.font=font(69);c.fillStyle='#82ffe3';c.fillText(label,950,H*.35);}
      c.font=font(label?84:94);c.fillStyle=text.includes('못했')||text.includes('없어요')?'#ffac9c':'#f2fbff';
      c.fillText(text,label?955:768,label?H*.77:H-65,label?1090:1450);
      c.fillStyle='#eef7ff0c';c.fill(new Path2D(`M0 0H970L330 ${H}H0Z`));map.needsUpdate=true;
    });
  }
  function computer() {
    const g=group(world,-4.84,.72,-.82);g.rotation.y=.31;g.scale.setScalar(.904);
    g.userData.control=$(n===33?'.r33-pc':'.s34-teacher');
    const lid=group(g);lid.rotation.x=-.11;
    box(lid,titanium,0,0,0,6.34,3.81,.16,.16);
    box(lid,black,0,0,.085,6.28,3.75,.054,.14);
    panel(lid,6.07,3.42,.117,$(n===33?'.r33-text':'.s34-teacher > span:nth-child(2)'));
    disk(lid,dark,0,1.8,.115,.052,.012).rotation.x=pi/2;
    disk(lid,teal,0,1.8,.123,.026,.014).rotation.x=pi/2;
    const base=group(g,0,-1.93,.25);base.rotation.x=.194;
    box(base,titanium,0,0,1.62,6.36,.155,3.42,.065);
    box(base,silver,0,-.035,1.62,6.36,.022,3.43);
    box(base,dark,0,.084,1.115,5.44,.018,1.77);
    box(base,dark,0,.08,2.67,2.43,.018,1.01);
    box(base,titanium,0,.094,2.67,2.401,.02,.98);
    const cap=slab(.352,.246,.067,.042);
    batch(base,cap,black,84,(o,i)=>{o.position.set((i%14-6.5)*.383,.137,.403+Math.floor(i/14)*.286);o.rotation.x=-pi/2;});
    batch(base,slab(.08,.009,.017),silver,84,(o,i)=>o.position.set((i%14-6.5)*.383,.173,.399+Math.floor(i/14)*.286));
    box(base,black,0,.161,1.829,1.96,.05,.256);
    batch(base,slab(.014,.007,.052),dark,210,(o,i)=>o.position.set((i%2?1:-1)*(2.81+.045*(i%5)),.081,.24+.083*Math.floor(i/10)));
    for(const side of [-1,1])disk(base,dark,side*2.02,.061,.028,.083,1.54).rotation.z=pi/2;
    box(base,mint,2.47,.007,3.339,.348,.026,.02);
    return g;
  }
  function rack() {
    const g=group(world,5.17,.23,-.65);g.rotation.y=-.44;g.rotation.x=.19;g.userData.control=$('.r33-server');
    box(g,dark,0,0,0,3.77,4.02,2.87,.12);
    box(g,black,0,0,1.44,3.54,3.84,.12,.06);
    for(const x of [-1.85,1.85])box(g,titanium,x,0,1.43,.124,4.14,.23,.045);
    for(const y of [-2.03,2.03])box(g,titanium,0,y,0,3.95,.12,3.15,.05);
    batch(g,slab(.076,3.34,.04),black,24,(o,i)=>{o.position.set(-1.897,0,-1.28+.108*i);o.rotation.y=pi/2;});
    for(let i=0;i<6;i++){
      const y=1.55-.621*i;
      box(g,i%2?dark:titanium,0,y,1.556,3.43,.558,.2,.05);
      box(g,black,0,y,1.66,3.19,.425,.09,.04);
      for(const x of [-1.64,1.64])box(g,silver,x,y,1.711,.07,.416,.16,.018);
      box(g,violet,.98,y,1.718,.98,.036,.022);
    }
    batch(g,slab(.024,.325,.025),titanium,6*27,(o,i)=>o.position.set(-1.48+(i%27)*.055,1.55-Math.floor(i/27)*.621,1.72));
    const lamps=batch(g,new T.SphereGeometry(.041,8,6),mint,24,(o,i)=>o.position.set(.055+i%4*.111,1.55-Math.floor(i/4)*.621,1.72));
    // The individual drive indicators follow the compute phase; the chassis stays still.
    const strip=box(g,mint,.98,0,1.746,1.02,.057,.035);
    const halo=glow(g,0,0,1.84,0x4580fc,4,.29);
    const light=new T.PointLight(0x55efff,1,5);light.position.set(-1,0,2.48);g.add(light);
    updates.push((t,u)=>{
      const hot=root.dataset.target==='cloud'&&!root.classList.contains('r33-off')&&u>.72&&u<1.43;
      light.intensity=hot?9:1.5;halo.material.opacity=hot?.68:.17;
      lamps.material=hot?amber:mint;
      strip.position.y=1.55-(reduced.matches?0:Math.floor(t*(hot?18:2))%6)*.621;
      strip.material=hot?amber:mint;
    });
  }
  function tablet(el,i) {
    const g=group(world,4.08,1.83-i*1.83,-.32+Math.abs(i-1)*.13);
    g.rotation.y=-.305;g.rotation.x=(i-1)*.125;g.userData.control=el;
    box(g,titanium,0,0,0,6.31,1.52,.18,.194);
    box(g,black,0,0,.099,6.255,1.468,.054,.176);
    panel(g,5.95,1.27,.13,el.querySelector('.s34-result'),`학생 ${i+1}`);
    box(g,silver,1.45,.785,-.008,.51,.045,.044);
    const led=box(g,violet,-3.041,0,.14,.027,.39,.018);
    updates.push(()=>{led.material=el.dataset.state==='blocked'?coral:el.classList.contains('s34-active')?amber:mint;});
  }
  function path(points,shade) {
    const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)));
    const tube=mesh(world,new T.TubeGeometry(curve,80,.018,8,false),shade);
    const packet=group(world),trail=[];
    const head=mesh(packet,new T.OctahedronGeometry(.128,1),amber);
    const halo=glow(packet,0,0,0,0xffaa36,1.36);
    for(let i=0;i<12;i++)trail.push(mesh(world,new T.SphereGeometry(.082*(1-i/14),10,8),amber));
    return (progress,reply,on=true,connected=true)=>{
      tube.visible=on;tube.material=connected?shade:broken;
      packet.visible=progress>=0&&progress<=1&&on;
      if(packet.visible){
        curve.getPointAt(progress,packet.position);head.material=reply?mint:amber;
        halo.material.color.copy(head.material.color);
      }
      trail.forEach((m,i)=>{
        const reverse=n===34?!reply:reply;
        const p=progress+(reverse?1:-1)*.014*(i+1);
        m.visible=packet.visible&&p>=0&&p<=1;
        if(m.visible){curve.getPointAt(p,m.position);m.material=head.material;}
      });
    };
  }
  const line=unlit(0x3fa1c4),broken=unlit(0x944850);
  function burst(x,y,z) {
    const g=group(world,x,y,z),flash=glow(g,0,0,0,0xff7652,2);
    const sparks=batch(g,new T.OctahedronGeometry(.037),coral,80,(o,i)=>{
      const phi=i*2.4,s=.23+.011*i;o.position.set(s*Math.sin(phi),s*Math.cos(phi),Math.sin(i));o.rotation.z=phi;o.scale.x=2.4;
    });
    return p=>{g.visible=p>=0&&p<1;if(g.visible){sparks.scale.setScalar(p);sparks.rotation.z=p*.6;flash.material.opacity=1-p;}};
  }
  if(n===33) {
    computer();rack();
    const out=path([[-1.83,.5,-1.4],[.9,1.45,.72],[2.91,.85,1]],line);
    const back=path([[-1.83,-.74,-1.4],[.92,-1.48,.68],[2.91,-.84,1]],line);
    const loop=path([[-3.85,-1.85,1.4],[-2.13,-.7,.05],[-2.34,1.38,-.49],[-3.47,1.92,.26],[-4.31,1.48,.79]],mint);
    const shatter=burst(.89,1.45,.72);
    updates.push((t,u)=>{
      const net=!root.classList.contains('r33-off'),cloud=root.dataset.target==='cloud';
      out(!net&&u>.41?-1:u/.86,false,cloud,net);back(net?1-(u-1.25)/.9:-1,true,cloud,net);
      loop(u<1?u:1-(u-1.15)/.96,u>=1,!cloud);shatter(!net&&cloud?(u-.42)/.59:-1);
    });
  }
  if(n===34) {
    computer();const devices=[...root.querySelectorAll('.s34-device')];
    devices.forEach((el,i)=>{
      tablet(el,i);
      const y=(1-i)*1.83;
      const cable=path([[-2.17,0,-1.54],[-.62,0,.33],[.09,y*.64,.88],[1.06,y,.65]],line);
      const shatter=burst(.09,y*.64,.88);
      updates.push((t,u)=>{
        const flow=root.dataset.flow,active=el.classList.contains('s34-active');
        const a=u-(devices.every(d=>d.classList.contains('s34-active'))?i*.095:0);
        const read=flow==='read',blocked=flow==='blocked',returning=read||a>=1.15;
        let p=read?.49+a/1.36:returning?(a-1.15)/.72:1-a/.69;
        if(blocked&&a>.4)p=-1;
        cable(active&&a>=0?p:-1,returning,true,!blocked||!active);
        shatter(active&&blocked?(a-.4)/.43:-1);
      });
    });
  }
  if(n===35) {
    const board=group(world,.22,-.09,0);board.rotation.set(-.62,.085,.035);
    const control=$('.x35-view');board.userData.control=control;
    const substrate=pbr(0x0c4048,.44,.38);
    box(board,substrate,0,0,0,10.44,3.64,.151,.135);
    box(board,copper,0,0,-.023,10.45,3.637,.026,.127);
    const [pcb,c]=texture(2048,704);
    c.fillStyle='#123e43';c.fillRect(0,0,2048,704);
    for(let i=0;i<61;i++){
      const y=19+10.8*i,offset=(i%8)*13;
      c.beginPath();c.moveTo(67,y);c.lineTo(599+offset,y);c.lineTo(643+offset,y+43);
      c.lineTo(1184+offset,y+43);c.lineTo(1236+offset,y);c.lineTo(1950,y);
      c.strokeStyle=i%9?'#377676':'#b9a778';c.lineWidth=i%9?2:3;c.stroke();
      for(let j=0;j<9;j++){
        c.fillStyle='#abac80';c.fillRect(120+207*j+(i*37)%127,y-2,5,5);
      }
    }
    mesh(board,new T.PlaneGeometry(10.32,3.51),new T.MeshStandardMaterial({map:pcb,metalness:.56,roughness:.38}),0,0,.079);
    for(const x of [-4.99,4.99])for(const y of [-1.596,1.596]){
      disk(board,silver,x,y,.121,.13,.082).rotation.x=pi/2;
      for(const a of [0,pi/2])box(board,dark,x,y,.166,.157,.026,.007).rotation.z=a;
    }
    batch(board,slab(.196,.172,.137),black,72,(o,i)=>o.position.set((i%36-17.5)*.268,i<36?1.553:-1.553,.164));
    batch(board,slab(.024,.209,.09),copper,144,(o,i)=>o.position.set((Math.floor(i/2)%36-17.5)*.268+(i%2?-.089:.089),i<72?1.553:-1.553,.139));
    batch(board,new T.CylinderGeometry(.118,.118,.25,20),silver,16,(o,i)=>{o.position.set(i<8?-1.325:1.408,(i%8-3.5)*.344,.227);o.rotation.x=pi/2;});
    // Radial blower, spindle, machined rim and finned heat spreader.
    const cooler=group(board,-3.17,0,.33);
    batch(cooler,slab(.054,2.398,.21),titanium,28,(o,i)=>o.position.set((i-13.5)*.099,0,-.083));
    disk(cooler,black,0,0,.036,1.401,.207).rotation.x=pi/2;
    ring(cooler,silver,0,0,.234,1.35,.079);
    ring(cooler,mint,0,0,.247,1.245,.026);
    const fan=group(cooler,0,0,.229);
    const blade=new T.Shape();blade.moveTo(-.14,.23);blade.quadraticCurveTo(-.57,.77,-.19,1.151);
    blade.quadraticCurveTo(.111,1.247,.42,1.052);blade.quadraticCurveTo(-.078,.783,.199,.259);blade.closePath();
    const vanes=new T.ExtrudeGeometry(blade,{depth:.06,bevelThickness:.018,bevelSize:.018,curveSegments:10,bevelSegments:2});
    batch(fan,vanes,pbr(0x55758d,.82,.25),10,(o,i)=>{o.rotation.order='ZXY';o.rotation.z=i*pi/5;o.rotation.y=-.26;});
    disk(fan,titanium,0,0,.054,.358,.223).rotation.x=pi/2;
    disk(fan,dark,0,0,.162,.297,.036).rotation.x=pi/2;
    ring(fan,mint,0,0,.183,.209,.011);
    box(fan,silver,0,.12,.191,.034,.112,.019);
    const socket=group(board,.024,0,.164);
    box(socket,silver,0,0,0,2.336,2.36,.113,.108);
    box(socket,black,0,0,.044,2.21,2.21,.109,.082);
    batch(socket,slab(.053,.053,.026),copper,484,(o,i)=>o.position.set((i%22-10.5)*.094,(Math.floor(i/22)-10.5)*.094,.102));
    const cpu=group(socket,0,0,.233);
    box(cpu,teal,0,0,0,2.155,2.15,.179,.074);
    box(cpu,copper,0,0,.117,1.988,1.98,.139,.109);
    box(cpu,silver,0,0,.225,1.855,1.833,.132,.13);
    const [die,ink]=texture(512,512);
    ink.fillStyle='#152734';ink.fillRect(0,0,512,512);ink.fillStyle='#d4fff7';ink.textAlign='center';ink.font='900 246px sans-serif';ink.fillText('AI',256,344);
    ink.strokeStyle='#a1cac9';ink.lineWidth=4;ink.strokeRect(17,17,478,478);
    mesh(cpu,new T.PlaneGeometry(1.525,1.525),new T.MeshBasicMaterial({map:die,toneMapped:false}),0,0,.296);
    const bars=[],modules=[];
    for(let j=0;j<4;j++){
      const x=2.082+.756*j;
      box(board,black,x,0,.163,.65,2.64,.145,.053);
      const dimm=group(board,x,0,.298);modules.push(dimm);
      box(dimm,teal,0,0,0,.582,2.496,.098,.046);
      batch(dimm,slab(.082,.041,.037),copper,32,(o,i)=>o.position.set(-.246,(i-15.5)*.075,.054));
      for(let i=0;i<6;i++){
        const y=(i-2.5)*.397;
        box(dimm,black,.031,y,.094,.411,.341,.094,.031);
        bars.push(box(dimm,mint,.031,y,.147,.311,.063,.022));
      }
    }
    let lift=0;
    const point=new T.PointLight(0x72fff1,2.4,5);point.position.set(2.9,.85,1.226);board.add(point);
    updates.push((t,u,dt)=>{
      const open=control.getAttribute('aria-expanded')==='true';
      const target=open?1:u>=0&&u<.94?Math.sin(pi*u/.94)*.68:0;
      lift+=((reduced.matches?Number(open):target)-lift)*(reduced.matches?1:1-Math.exp(-dt*10));
      board.position.z=-.96*lift;
      board.position.y=-.09-.24*lift;
      cooler.position.z=.33+lift*.89;cpu.position.z=.233+lift*1.65;
      modules.forEach((m,i)=>{m.position.z=.298+lift*(.85+.14*i);m.rotation.y=.45*lift;});
      fan.rotation.z-=reduced.matches?0:dt*(u>=0&&u<1.65?9:1.6);
      const progress=clamp((u-.48)/.81), load=Number(root.dataset.usage||0);
      const warning=root.dataset.fit==='over'&&progress===1;
      point.color.copy(warning?coral.color:mint.color);
      bars.forEach((m,i)=>{m.material=i<Math.ceil(24*progress*load)?warning?coral:mint:dark;});
    });
  }
  const pivot=n===35?7.98:10.18;
  function frame(t,dt,yaw=0,pitch=0,zoom=1) {
    const dist=pivot/zoom;
    camera.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);
    camera.lookAt(0,0,0);
    const running=n===33?root.dataset.phase==='run':n===34?root.dataset.flow:root.classList.contains('x35-running');
    const u=running?(performance.now()-Number(root.dataset.launched))/1000:Infinity;
    for(const update of updates)update(t,u,Math.max(.001,Math.min(dt||.016,.08)));
  }
  function click(hits) {
    for(const hit of hits){
      let object=hit.object;
      while(object){
        if(object.userData.control){object.userData.control.click();return true;}
        object=object.parent;
      }
    }
    return false;
  }
  return {rect,frame,click};
}
