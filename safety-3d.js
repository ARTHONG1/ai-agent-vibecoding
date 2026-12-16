// Procedural models for Ocean. Units at the focal plane are 100 stage pixels.
const {sin,cos,PI,abs,max,min,pow} = Math;
const tau=PI*2, clamp=x=>max(0,min(1,x));
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
export function makeSafety({T,scene,camera,root,n,slide}) {
  n=Number(n);
  if(n>=37) return trainingScene({T,scene,camera,root});
  const rect=[0,86,1170,424];
  const V=(...xyz)=>new T.Vector3(...xyz);
  const add=(parent,node,x=0,y=0,z=0)=>{parent.add(node);node.position.set(x,y,z);return node;};
  const group=(parent,...xyz)=>add(parent,new T.Group(),...xyz);
  const mesh=(parent,geo,mat,...xyz)=>add(parent,new T.Mesh(geo,mat),...xyz);
  const material=(color,metalness=.48,roughness=.32,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
  const enamel=(color,extra={})=>new T.MeshPhysicalMaterial({color,metalness:.27,roughness:.29,clearcoat:.75,clearcoatRoughness:.14,...extra});
  const light=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  const steel=material(0x8faab8,.85,.26), carbon=material(0x142234,.65,.32), brass=material(0xffb54c,.81,.23);
  const aqua=light(0x66fff0),red=light(0xff6349),white=light(0xf2ffff),purple=light(0xcfacff);
  const sphere=n===36?new T.SphereGeometry(1,12,8):new T.SphereGeometry(1,40,28), cube=new T.BoxGeometry();
  function oval(p,m,x,y,z,w,h=w,d=w){const o=mesh(p,sphere,m,x,y,z);o.scale.set(w,h,d);return o;}
  function box(p,m,x,y,z,w,h,d){const o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o;}
  function disc(p,m,x,y,z,r,h,segments=48){const o=mesh(p,new T.CylinderGeometry(r,r,h,segments),m,x,y,z);o.rotation.x=PI/2;return o;}
  function ring(p,m,x,y,z,r,w){return mesh(p,new T.TorusGeometry(r,w,10,64),m,x,y,z);}
  function plate(p,m,points,z,depth=.02,bevel=.012){
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    shape.closePath();
    return mesh(p,new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3}),m,0,0,z);
  }
  function pipe(p,m,points,r){
    return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>V(...q))),28,r,8,false),m);
  }
  function bolts(p,r,z,num,size){
    const bolts=new T.InstancedMesh(new T.CylinderGeometry(size,size,size,6).rotateX(PI/2),steel,num);
    list(num,i=>{const a=i*tau/num;bolts.setMatrixAt(i,new T.Matrix4().makeRotationZ(a).setPosition(r*cos(a),r*sin(a),z));});p.add(bolts);
  }
  function batch(parent,count,geo,mat){
    const particles=new T.InstancedMesh(geo,mat,count),tmp=new T.Object3D();
    particles.frustumCulled=false;particles.raycast=()=>{};
    particles.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(particles);
    return (i,x,y,z,r,stretch=1)=>{
      tmp.position.set(x,y,z);tmp.scale.set(r*stretch,r,r);tmp.updateMatrix();particles.setMatrixAt(i,tmp.matrix);
      if(i===count-1) particles.instanceMatrix.needsUpdate=true;
    };
  }
  const clickOn=(node,fn)=>{node.userData.press=fn;return node;};
  const go=()=>root.querySelector('.sf-go').click();
  const pick=(name,i)=>root.querySelectorAll(`[data-${name}]`)[i].click();
  const halo=(color,strength)=>new T.MeshBasicMaterial({color,transparent:true,opacity:strength,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const stage=group(scene);
  add(scene,new T.PointLight(0x86fff4,14,8),-1,1.4,3);
  add(scene,new T.PointLight(0xffbf78,10,9),3,2,2);

  // A spindle-shaped fuselage with dorsal countershading, a silver flank and rows of scales.
  function fishGeometry(){
    const geo=new T.BufferGeometry(),verts=[],colors=[],idx=[];
    const bands=24,rings=34;
    for(let i=0;i<=rings;i++){
      const u=i/rings, a=pow(sin(PI*u),.67)*(.41+.97*u)+.105*(1-u);
      for(let j=0;j<bands;j++){
        const theta=tau*j/bands, h=sin(theta);
        verts.push(1.65*u-.77,.306*a*h,.173*a*cos(theta));
        const color=new T.Color(h>.36?0x147e98:h>-.04?0x4de3dd:0xc9e3e7);
        if(h>.35) color.lerp(new T.Color(0x0a2749),h*.9);
        if(j===0||j===12)color.set(0xffcd71);
        color.multiplyScalar(.82+.23*sin(i*5+j*31));colors.push(...color.toArray());
        if(i===rings)continue;
        const b=i*bands+j,c=i*bands+(j+1)%bands;
        idx.push(b,b+bands,c,c,b+bands,c+bands);
      }
    }
    geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();return geo;
  }
  function school(){
    const skin=enamel(0xffffff,{vertexColors:true,metalness:.38}), fin=material(0x12839a,.36,.37);
    const proto=new T.Group();
    mesh(proto,fishGeometry(),skin);
    plate(proto,fin,[[.25,.21],[-.19,.44],[-.1,.3],[-.44,.15]],-.012);
    plate(proto,fin,[[-.18,-.14],[-.55,-.25],[-.42,-.10]],-.012);
    for(const s of [-1,1]){
      oval(proto,brass,.55,.078,s*.129,.087,.087,.033);
      oval(proto,carbon,.564,.079,s*.15,.059,.059,.027);
      oval(proto,white,.58,.10,s*.174,.016);
      const flap=plate(proto,fin,[[.25,.01],[-.19,-.2],[.03,-.009]],s*.15);
      flap.rotation.y=s*.25;
      pipe(proto,steel,[[.4,.194,s*.081],[.32,.046,s*.166],[.39,-.151,s*.124]],.012);
    }
    const tail=group(proto,-.74,0,0);tail.name='fork';
    plate(tail,material(0xe3a240,.45),[[0,.05],[-.44,.39],[-.26,0],[-.44,-.39],[0,-.05]],-.014);
    const shoal=clickOn(group(stage,-2.62,0,0),()=>pick('quiz',root.safety.base===1?1:0));
    // Batch homologous parts, while preserving each articulated tail and the raycast target.
    const parts=[];
    proto.traverse(node=>{
      if(!node.isMesh)return;
      const batch=new T.InstancedMesh(node.geometry,node.material,30);
      batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;
      batch.boundingSphere=new T.Sphere(V(),5);
      shoal.add(batch);parts.push({node,batch});
    });
    const fish=list(30,()=>V());
    // A pressure-rated lock, front escutcheon and toothed brass key.
    const lock=clickOn(group(stage,2.85,-.11,0),()=>pick('key',root.safety.server?0:1));
    const cover=enamel(0x104667);
    disc(lock,carbon,0,0,0,1.23,.69);disc(lock,steel,0,0,.30,1.21,.19);
    disc(lock,cover,0,0,.42,1.13,.11);ring(lock,brass,0,0,.49,.92,.046);
    bolts(lock,1.035,.49,20,.054);ring(lock,carbon,0,0,-.29,1.2,.07);
    const status=ring(lock,red,0,0,.43,1.174,.028);
    const shackle=group(lock,0,.77,-.08);
    pipe(shackle,steel,[[-.65,0,0],[-.65,.58,0],[-.47,.98,0],[0,1.14,0],[.47,.98,0],[.65,.58,0],[.65,0,0]],.128);
    const key=group(lock,0,0,.55);key.rotation.z=.56;
    ring(key,brass,-.42,0,0,.273,.091);box(key,brass,.28,0,0,.96,.15,.13);
    box(key,brass,.675,-.125,0,.15,.31,.13);box(key,brass,.39,-.12,0,.13,.25,.13);
    const gate=group(stage,1.01,0,0);box(gate,halo(0x36e5f5,.2),0,0,0,.09,3.05,1.43);
    for(const s of [-1,1])box(gate,aqua,0,0,s*.71,.026,3.06,.024);
    list(16,i=>box(gate,aqua,0,i*.19-1.43,0,.015,.009,1.4));
    const dots=new T.IcosahedronGeometry(1,1);
    const packets=batch(stage,30,dots,aqua),overload=batch(stage,100,dots,red),sparks=batch(stage,200,dots,white);
    let prev,start;
    return (t,dt,yaw,pitch,state)=>{
      if(state!==prev){start=t;prev=state;}
      const age=t-start;
      const {phase,added,total,base,server}=state;
      gate.visible=!!server;status.material=server?aqua:red;
      cover.color.set(server?0x12646e:0x632331);
      lock.rotation.set(.11+pitch,-.31+yaw+.09*sin(t),-.07);
      lock.position.y=-.26+.045*sin(2*t);
      shackle.rotation.z=server?0:-.62;shackle.position.x=server?0:-.35;shackle.position.y=server ? .77:.95;
      shoal.rotation.set(pitch*.72,yaw*.72,0);
      fish.forEach((position,i)=>{
        const beat=6*t+i*4.31, col=i%6,row=Math.floor(i/6);
        position.set((col-2.5)*.877+.28*sin(t*.75+row*1.6),(.636*(2-row)+.181*cos(t+col)+.09*sin(i*7)),.55*sin(i*15+t*.7));
        proto.position.copy(position);proto.scale.setScalar(.41+.1*cos(i*1.8));
        proto.rotation.set(.14*sin(beat),-.23+.25*cos(beat*.4),.1*cos(t+col));tail.rotation.y=.68*sin(beat);
        proto.updateMatrixWorld(true);
        for(const {node,batch} of parts) batch.setMatrixAt(i,node.matrixWorld);
      });
      for(const {batch} of parts) batch.instanceMatrix.needsUpdate=true;
      for(let i=0;i<30;i++){
        const a=age-i*.026,u=clamp(a/.83),x=fish[i].x-2.62;
        packets(i,x+(2.62-x)*u,fish[i].y*(1-u*.89),.44*cos(i*6)+.4,
          phase&&i<base&&a>0&&a<.83 ? .042:0,3.7);
      }
      for(let i=0;i<100;i++){
        const b=age-.38-i*.014,h=clamp(b/.83),hit=base+i>=total;
        const yy=1.42*sin((base+i)*16),d=clamp((b-.83)/.55);
        overload(i,-1.5+((hit?1:2.62)+1.5)*h,yy*(1-h*(hit ? .09:.89)),.35*cos(i)+.2,added&&b>=0&&b<.83 ? .039:0,4);
        for(let j=0;j<2;j++) sparks(i*2+j,1-d*(.35+.59*abs(sin(i))),yy*.91+(j?1:-1)*d*.48,d*sin(i),added&&hit&&d>0 ? .038*(1-d):0);
      }
    };
  }

  const draw=school();
  return {rect,
    frame(t,dt,yaw=0,pitch=0,zoom=1,large=false){
      camera.position.set(0,0,rect[3]/200/Math.tan(camera.fov*PI/360));camera.lookAt(0,0,0);
      stage.scale.setScalar(zoom);
      draw(t,dt,yaw,pitch,root.safety || {base:1,phase:0,added:0,total:1},zoom,large);
    },
    click(hit){
      for(const {object} of hit){
        let action,visible=true;
        for(let node=object;node;node=node.parent){visible=visible&&node.visible;action ||= node.userData.press;}
        if(visible&&action){action();return true;}
      }
      return false;
    }
  };
}
// A hologram of the quiz whale. The gold stream represents eligibility, not actual training.
function trainingScene({T,scene,camera,root}) {
  const control=root.classList.contains('tr-control');
  const rect=control?[615,150,1100,382]:[595,0,1140,492];
  const place=(parent,node,x=0,y=0,z=0)=>{parent.add(node);node.position.set(x,y,z);return node;};
  const stage=place(scene,new T.Group());
  const group=(...xyz)=>place(stage,new T.Group(),...xyz);
  const metal=color=>new T.MeshStandardMaterial({color,metalness:.83,roughness:.25});
  const glow=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  const nickel=metal(0x84aac6),ink=metal(0x1a3953),mint=glow(0x53ffe7),warm=glow(0xffa24a);
  const box=new T.BoxGeometry();
  function slab(parent,m,y,w,h,d){
    const obj=place(parent,new T.Mesh(box,m),0,y);obj.scale.set(w,h,d);return obj;
  }
  const tower=group(-3.47,-.08);
  const glass=new T.MeshPhysicalMaterial({color:0x529ee3,metalness:.24,roughness:.12,clearcoat:1,transparent:true,opacity:.65,depthWrite:false});
  const layers=list(7,i=>{
    const layer=place(tower,new T.Group(),0,-.63+i*.216);
    const m=!control&&i<2?mint:warm;
    slab(layer,ink,0,1.38,.124,1.38);
    const stripe=slab(layer,m,.063,1.36,.019,1.36);
    slab(layer,glass,.091,1.34,.052,1.34);
    const light=slab(layer,m,-.01,.22,.027,.016);
    light.position.set(-.46,-.01,.697);
    return {layer,stripe,light};
  });
  const lid=slab(tower,nickel,.82,1.42,.08,1.42);
  slab(tower,nickel,-.799,1.51,.124,1.51);
  // machined emitter with a luminous floor and double iris
  for(const [r,w,m] of [[1.43,.036,nickel],[1.35,.012,mint],[1.04,.05,ink],[1,.016,mint]]){
    const ring=place(tower,new T.Mesh(new T.TorusGeometry(r,w,8,96),m),0,-.94);
    ring.rotation.x=PI/2;
  }
  const gate=group(-1.68,0);
  const rings=[-.09,.09].map(x=>{
    const ring=place(gate,new T.Mesh(new T.TorusGeometry(.78,.047,12,72),nickel),x);
    ring.rotation.y=PI/2;return ring;
  });
  const iris=place(gate,new T.Mesh(new T.CircleGeometry(.748,64),new T.MeshBasicMaterial({color:0x056f92,transparent:true,opacity:.82,side:T.DoubleSide})));
  iris.rotation.y=PI/2;
  const lock=place(gate,new T.Group(),0,0,.65);
  slab(lock,mint,-.09,.48,.35,.13);
  place(lock,new T.Mesh(new T.TorusGeometry(.155,.045,8,32),mint),0,.085);
  slab(lock,ink,-.08,.048,.145,.14);
  const whale=group(1.75,.05);
  const clock={value:0},heat={value:0};
  const additive={transparent:true,blending:T.AdditiveBlending,depthWrite:false};
  let seed=321;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const positions=[],tones=[],edges=[],wireColors=[];
  // Elliptic cross-sections narrow to a caudal peduncle. Sample fins separately.
  function surface(nx,ny,point){
    const grid=[];
    for(let i=0;i<=nx;i++)for(let j=0;j<ny;j++){
      const u=(i+.5*rnd())/(nx+.5),a=tau*(j+.45*rnd())/ny;
      const p=point(u,a); grid.push(p);positions.push(...p);
      const bright=rnd();tones.push(bright,cos(a)*.5+.5,rnd());
      if(i>=4&&rnd()<.21){
        const q=grid[grid.length-1-ny*(1+Math.floor(rnd()*3))-Math.floor(rnd()*4)];
        edges.push(...p,...q);wireColors.push(.06,.55,.99,.27,.99,.93);
      }
    }
  }
  surface(175,80,(u,a)=>{
    const h=1.18*pow(sin(PI*u),.47)*(1.28-u)+.048;
    return [-4.86+9.65*u,.23*sin(5*u)+h*cos(a)+.43*u**6,h*(.95-.38*u)*sin(a)];
  });
  for(const sign of [-1,1]){
    surface(49,25,(u,a)=>[4.54+1.07*u**2+(.58+.29*sin(PI*u))*(1-u**3)*cos(a),.19+.68*u**3+.115*sin(a)*(1-u),sign*2.53*u]);
    surface(52,24,(u,a)=>[-1.71+2.69*u+(.42+.1*sin(PI*u))*(1-u**4)*cos(a),-.24-1.46*u+.15*sin(a)+.25*cos(a)*(1-u),sign*(.65+2.16*u)]);
  }
  surface(21,18,(u,a)=>[1.75+.81*u+.74*(1-u)**2*cos(a),.45+.73*u,.19*(1-u)*sin(a)]);
  const geo=(p,c)=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g;
  };
  const flex=`vec3 p=position;
    p.y+=smoothstep(.9,5.6,p.x)*(.58*sin(time*1.82-p.x*.53)+.51);
    p.z+=.18*sin(p.x*.63-time*.8);`;
  const dot=`float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;`;
  const uniforms={time:clock,heat};
  const vertex=`uniform float time,heat; varying vec4 tint;
    void main(){${flex}
      float band=exp(-2.*abs(p.x+6.-mod(time*2.7,13.)));
      float shimmer=.71+.29*sin(7.*time+color.z*417.);
      vec3 c=mix(vec3(.11,.52,.99),vec3(.42,1.,.95),color.y);
      float hot=heat*smoothstep(.74,.96,color.z);
      c=mix(c,vec3(1.,.46,.09),hot);
      tint=vec4(c,(.29+.57*color.x+.5*band)*shimmer);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_PointSize=(1.25+3.7*pow(color.x,5.)+band*1.7+hot*1.6)*6.5/-mv.z;
      gl_Position=projectionMatrix*mv;}`;
  const fragment=`varying vec4 tint;void main(){${dot} gl_FragColor=vec4(tint.rgb,tint.a*(1.-d*d));}`;
  place(whale,new T.Points(geo(positions,tones),new T.ShaderMaterial({...additive,uniforms,vertexColors:true,vertexShader:vertex,fragmentShader:fragment})));
  const wire=new T.ShaderMaterial({...additive,uniforms,vertexColors:true,vertexShader:`uniform float time;varying vec3 v;void main(){${flex}v=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec3 v;void main(){gl_FragColor=vec4(v,.17);}`});
  place(whale,new T.LineSegments(geo(edges,wireColors),wire));
  const eye=place(whale,new T.Mesh(new T.SphereGeometry(.112,16,12),glow(0xfff4c8)),-2.91,.08,1.002);
  // Each selected field has its own filament. Stopping the gold path does not stop inference.
  const flow=[],phase=[];
  for(let i=0;i<7;i++)for(let j=0;j<228;j++){
    flow.push(j/228,i,rnd());phase.push(rnd(),rnd(),rnd());
  }
  const stop={value:0},sending={value:0};
  const streams=geo(flow,phase);
  const paths=place(stage,new T.Points(streams,new T.ShaderMaterial({...additive,vertexColors:true,uniforms:{...uniforms,stop,sending},
    vertexShader:`uniform float time,heat,stop,sending;varying vec4 tint;
    void main(){
      float u=fract(position.x+time*.32), k=position.y;
      float a=k*.91+u*6.28-time*.78;
      float r=.07+.03*color.z+.27*abs(cos(u*4.4))+.65*u*u;
      float spread=sin(u*3.14);
      float x=mix(-2.89,mix(.5,-1.72,stop),u);
      vec3 p=vec3(x,mix(-.61+k*.183,cos(a)*r,smoothstep(0.,.4,u)),sin(a)*r);
      if(sending>.5){p.x=-1.46-1.94*u;p.y=.05+u*.97+spread*.39;p.z=.32;}
      vec3 col=mix(vec3(.2,.96,1.),vec3(1.,.48,.12),heat);
      tint=vec4(col,(.57+.43*color.x)*smoothstep(.0,.06,u)*(1.-smoothstep(.76,1.,u)));
      gl_PointSize=2.0+4.8*pow(color.y,7.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,fragmentShader:fragment})));
  paths.frustumCulled=false;
  // The blue feedback route is independent of the training gate.
  const loop=new T.CatmullRomCurve3([[-2.81,.27,.44],[-2.23,.66,.51],[-1.61,1.18,.55],[-2.45,1.42,.34],[-3.36,1.08,.26]].map(p=>new T.Vector3(...p)));
  const feedback=place(stage,new T.Mesh(new T.TubeGeometry(loop,60,.017,8,false),mint));
  const pulseGeo=new T.SphereGeometry(.052,10,8);
  const pulses=list(7,()=>place(feedback,new T.Mesh(pulseGeo,mint)));
  const paths3d=list(7,i=>{
    const path=new T.CatmullRomCurve3([[-2.94,-.65+i*.174,.47],[-2.36,-.44+i*.139,.29],[-1.68,-.271+i*.096,.2],[-1.13,-.39+i*.15,.29],[.45,-.61+i*.224,.42]].map(q=>new T.Vector3(...q)));
    const line=place(stage,new T.Mesh(new T.TubeGeometry(path,48,.013,6,false),warm));
    const pulse=place(stage,new T.Mesh(pulseGeo,warm));
    return {path,line,pulse};
  });
  return {rect,frame(t,dt,yaw,pitch,zoom,large){
    const s=root.route;if(!s)return;
    const age=Ocean.reduced.matches?10:(performance.now()-s.since)/1000;
    clock.value=t;heat.value=s.branch?1:0;stop.value=s.blocked?1:0;sending.value=s.run?1:0;
    const close=s.run&&!s.blocked;
    const size=control ? .46 : .53;
    whale.scale.setScalar(size*(close ? .83 : 1));
    whale.rotation.set(.48+.07*sin(t*.41),.17+.16*sin(t*.29),-.103);
    whale.position.y=.1+.11*sin(t*.86);eye.position.z=1.002+.18*sin(-2.91*.63-t*.8);
    tower.scale.setScalar(control ? .8 : .92);
    tower.rotation.set(.28,-.49+.12*sin(t*.53),0);
    tower.position.y=(7-s.count)*.092-.21;
    layers.forEach(({layer,stripe,light},i)=>{
      layer.visible=i<s.count;
      layer.position.y=-.63+.216*i+.025*sin(t*1.7+i);
      if(control)stripe.material=light.material=s.revealed?mint:warm;
    });
    lid.position.y=-.66+.216*s.count;
    gate.scale.setScalar(.87);gate.rotation.y=-.38;gate.visible=!close;iris.visible=lock.visible=s.blocked;
    rings[0].material=s.branch?warm:mint;
    feedback.visible=!s.intro;
    pulses.forEach((p,i)=>loop.getPointAt((i/7+t*.55)%1,p.position));
    paths3d.forEach(({path,line,pulse},i)=>{
      line.visible=pulse.visible=i<s.count&&!s.blocked&&!close;
      line.material=pulse.material=s.branch?warm:mint;
      path.getPointAt((t*.56+i*.17)%1,pulse.position);
    });
    streams.setDrawRange(0,s.count*228);
    stage.rotation.set(pitch,yaw,0);stage.scale.setScalar(zoom*(large ? .9 : 1));
    const dolly=age<1.5 ? .028*sin(PI*age/1.5):0;
    camera.position.set(0,0,rect[3]/200/Math.tan(camera.fov*PI/360)*(1-dolly));camera.lookAt(0,0,0);
  }};
}
