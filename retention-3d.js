// A pair of independently timed glass archives. One turn of the dial is one log's lifetime.
export function makeRetention({T,root,scene,camera}) {
  const rect=[0,142,1720,300], tau=Math.PI*2;
  camera.fov=12;
  const place=(parent,node,x=0,y=0,z=0)=>{node.position.set(x,y,z);parent.add(node);return node;};
  const group=(parent,...xyz)=>place(parent,new T.Group(),...xyz);
  const mesh=(parent,g,m,...xyz)=>place(parent,new T.Mesh(g,m),...xyz);
  const metal=color=>new T.MeshStandardMaterial({color,roughness:.24,metalness:.84});
  const lit=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  const steel=metal(0x849eb7), navy=metal(0x173450),gold=metal(0xdba264);
  const aqua=lit(0x69fdf0),amber=lit(0xffb959),ice=lit(0xeaffff);
  const world=group(scene),v=(...xyz)=>new T.Vector3(...xyz);
  const ring=(p,r,w,m,z=0)=>mesh(p,new T.TorusGeometry(r,w,9,96),m,0,0,z);
  const drum=(p,r,h,m,y)=>mesh(p,new T.CylinderGeometry(r,r,h,64),m,0,y);
  const lens=new T.MeshPhysicalMaterial({color:0x569ccd,transparent:true,opacity:.18,metalness:.24,roughness:.08,clearcoat:1,depthWrite:false});
  // Data sheet: both cylinders hold the same miniature record, not different students.
  const paper=document.createElement('canvas');paper.width=360;paper.height=430;
  const c=paper.getContext('2d');c.fillStyle='#ffce85';c.beginPath();c.roundRect(0,0,360,430,30);c.fill();
  c.fillStyle='#57330d';c.font='bold 68px sans-serif';c.fillText('답안',43,105);
  for(let i=0;i<5;i++)c.fillRect(44,155+i*49,i===4?162:266,16);
  const tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace;
  const cardMat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false});
  const dot=new T.SphereGeometry(.05,10,8),tick=new T.BoxGeometry(.033,.113,.029);
  function vault(sign){
    const body=group(world,sign*5.62,0,0),dial=group(body,0,0,-.24);
    ring(dial,1.305,.047,steel);ring(dial,1.083,.021,navy);
    const ticks=new T.InstancedMesh(tick,lit(0xffffff),60);
    for(let i=0;i<60;i++){
      const a=i*tau/60;
      ticks.setMatrixAt(i,new T.Matrix4().makeRotationZ(-a).scale(v(i%5?1:1.6,i%5?1:1.55,1)).setPosition(1.19*Math.sin(a),1.19*Math.cos(a),0));
    }
    dial.add(ticks);
    const jar=group(body);jar.rotation.x=.19;
    drum(jar,.69,1.46,lens,0);
    for(const dir of [-1,1]){
      drum(jar,.755,.111,steel,.775*dir);
      drum(jar,.716,.085,navy,.867*dir);
      drum(jar,.608,.044,steel,.937*dir);
      drum(jar,.588,.022,navy,.971*dir);
      for(let j=0;j<12;j++){
        const a=j*tau/12;
        mesh(jar,dot,gold,.672*Math.cos(a),dir*.914,.672*Math.sin(a)).scale.setScalar(.65);
      }
    }
    const bands=[-1,1].map(s=>drum(jar,.71,.035,amber,.704*s));
    const record=group(jar);
    mesh(record,new T.PlaneGeometry(.72,.86),cardMat,0,0,.05);
    mesh(record,new T.BoxGeometry(.76,.898,.05),gold,0,0,0);
    const empty=group(jar);
    ring(empty,.381,.032,aqua);
    const check=new T.CatmullRomCurve3([v(-.217,0,0),v(-.055,-.145,0),v(.235,.163,0)],false,'catmullrom',.01);
    mesh(empty,new T.TubeGeometry(check,20,.034,8,false),aqua);
    let prev=-1;
    const full=new T.Color(0xffb75a),dim=new T.Color(0x345673),off=new T.Color(0x65e4df);
    return (t,ratio)=>{
      if(prev!==ratio){
        for(let j=0;j<60;j++)ticks.setColorAt(j,ratio===0?off:j<ratio*60?full:dim);
        ticks.instanceColor.needsUpdate=true;
        bands.forEach(b=>b.material=ratio?amber:aqua);
        record.visible=ratio>0;empty.visible=!ratio;prev=ratio;
      }
      record.rotation.set(-.19,Math.sin(t*.96)*.4,.024*Math.sin(t));
      record.position.y=.063*Math.sin(t*1.92);
      empty.rotation.x=-.19;
    };
  }
  const left=vault(-1),right=vault(1);
  // The processor never disappears, even with both logging paths turned off.
  const core=group(world);
  const orb=mesh(core,new T.IcosahedronGeometry(.72,2),new T.MeshStandardMaterial({color:0x036387,emissive:0x002b49,metalness:.53,roughness:.22,flatShading:true}));
  const wire=mesh(orb,new T.IcosahedronGeometry(.736,1),new T.MeshBasicMaterial({color:0x56eaff,wireframe:true,transparent:true,opacity:.58}));
  const hoops=[.85,1.01,1.19].map((r,i)=>{
    const g=group(core);ring(g,r,i===1?.033:.016,i===1?steel:aqua);mesh(g,dot,ice,r);return g;
  });
  const rays=[];
  for(let i=0;i<2;i++){
    const side=i?1:-1;
    for(let j=0;j<5;j++){
      const offset=(j-2)*.15;
      const path=new T.CatmullRomCurve3([v(side*.86,offset,.02),v(side*2.33,-offset*1.22,.29),v(side*3.66,offset,.06),v(side*4.29,offset*.52,0)]);
      const tube=mesh(world,new T.TubeGeometry(path,40,.014,6,false),amber);
      const photons=Array.from({length:9},()=>mesh(world,dot,aqua));
      rays.push((t,state)=>{
        const storing=i?state.provider:state.app;
        tube.material=storing?amber:navy;
        photons.forEach((p,k)=>{
          p.visible=!state.day;
          if(!p.visible)return;
          const u=(t*.32+j*.13+k/9)%1;
          path.getPointAt(storing?u:u*.4,p.position);
          p.material=storing?amber:aqua;
          p.scale.setScalar((storing?1:.72)*Math.sin(u*Math.PI));
        });
      });
    }
  }
  return {rect,frame(t,dt,yaw,pitch,zoom,large){
    const state=root.archive;if(!state)return;
    const age=Ocean.reduced.matches?1:(performance.now()-state.changed)*.001;
    camera.position.set(0,0,1.5/Math.tan(camera.fov*Math.PI/360));camera.lookAt(0,0,0);
    world.scale.setScalar(large?zoom*.67:1);
    // Keep the labels aligned while the lecturer spins the cylinders.
    world.rotation.set(large?pitch:0,large?yaw:0,0);
    for(const child of world.children.slice(0,3)){
      child.rotation.set(large?0:pitch,large?0:yaw,0);
      child.scale.setScalar((large?1:Math.min(1.05,zoom))*(1+.04*Math.sin(Math.PI*Math.min(age*2,1))));
    }
    left(t,state.app);right(t,state.provider);rays.forEach(fn=>fn(t,state));
    orb.rotation.set(.37,t*.33,.19);wire.rotation.y=-t*.1;
    hoops.forEach((o,i)=>o.rotation.set(.82*Math.sin(t*.46+i*2),.87*Math.cos(.73*t+i*2),.64*t+i*.7));
  }};
}
