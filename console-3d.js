// The API as a brass and titanium armillary, followed by a physical patch bay.
export function makeConsole({T,scene,camera,n,root}) {
  const {sin,cos,PI}=Math,V=(...v)=>new T.Vector3(...v);
  const material=(color,metalness=.8,roughness=.25)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const steel=material(0x9eacbb),blue=material(0x27465d),black=material(0x0d1421,.44,.41),gold=material(0xe89a52,.86,.29);
  const light=new T.MeshBasicMaterial({color:0x66fff3}),violet=new T.MeshBasicMaterial({color:0xc2a4ff});
  function put(parent,m,x=0,y=0,z=0){parent.add(m);m.position.set(x,y,z);return m;}
  const mesh=(p,g,m,...pos)=>put(p,new T.Mesh(g,m),...pos);
  const group=(p,...pos)=>put(p,new T.Group(),...pos);
  const ring=(p,r,w,m,z=0)=>mesh(p,new T.TorusGeometry(r,w,12,92),m,0,0,z);
  const shell=(p,r,h,m,y)=>mesh(p,new T.CylinderGeometry(r,r,h,72),m,0,y,0);
  const ball=new T.SphereGeometry(1,16,12);
  function glow(parent,r,m){
    const aura=mesh(parent,new T.PlaneGeometry(r,r),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{tint:{value:m.color}},vertexShader:`varying vec2 v;void main(){v=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy;gl_Position=projectionMatrix*p;}`,
      fragmentShader:`uniform vec3 tint;varying vec2 v;void main(){gl_FragColor=vec4(tint,.68*pow(max(0.,1.-2.*length(v-.5)),2.4));}`}));return aura;
  }
  function lathe(parent,r,count,w,h,z,mat){
    const ticks=put(parent,new T.InstancedMesh(new T.BoxGeometry(w,h,.056),mat,count),0,0,z),obj=new T.Object3D();
    for(let i=0;i<count;i++){
      const a=2*PI*i/count;obj.position.set(r*sin(a),r*cos(a),0);obj.rotation.z=-a;
      obj.scale.y=i%5?1:1.75;obj.updateMatrix();ticks.setMatrixAt(i,obj.matrix);
    }
  }
  function pipe(p,curve,r,m){return mesh(p,new T.TubeGeometry(curve,42,r,12,false),m);}
  const orbital=(d,a,b)=>{camera.position.set(sin(a)*cos(b)*d,sin(b)*d,cos(a)*cos(b)*d);camera.lookAt(0,0,0);};
  if(n===31){
    const g=group(scene,0,.21,0),rings=[];
    const span=root.querySelector('.fg-bridge span');
    for(const sign of [-1,1]){
      const mount=group(g);mount.rotation.z=sign===1?0:PI;
      for(const [i,r] of [1.11,1.09,1.04,.94,.91,.75,.66,.58].entries())shell(mount,r,i%2?.047:.098,[blue,steel,black,gold,blue,light,black,steel][i],2.34-i*.073);
      for(let i=0;i<3;i++)shell(mount,.42-i*.1,.14,[gold,black,light][i],1.78-.12*i);
      const field=mesh(mount,new T.CylinderGeometry(.09,.035,1.31,24),light,0,.92,0);field.material=light;
    }
    for(let i=0;i<3;i++){
      const r=1.56-i*.305,axis=group(g);rings.push(axis);
      ring(axis,r,.092,i===1?gold:blue);ring(axis,r+.04,.029,steel,.067);ring(axis,r-.038,.019,i===1?violet:light,.078);
      ring(axis,r,.022,gold,-.092);lathe(axis,r,80,.014,.068,.096,i===1?black:steel);
      for(let k=0;k<4;k++){
        const stud=mesh(axis,ball,steel,r*cos(k*PI/2),r*sin(k*PI/2),0);stud.scale.setScalar(.128);
      }
    }
    const crystal=mesh(g,new T.IcosahedronGeometry(.68,1),new T.MeshStandardMaterial({color:0x105377,metalness:.45,roughness:.12,flatShading:true,emissive:0x0d4966}));
    const lattice=put(crystal,new T.LineSegments(new T.EdgesGeometry(crystal.geometry),new T.LineBasicMaterial({color:0xb3ffff,transparent:true,opacity:.58})));
    const lamp=put(g,new T.PointLight(0x4cfff5,5,4),0,.2,.88),aura=glow(g,4.5,light);aura.position.z=.88;
    const streams=[];
    for(const sign of [-1,1])for(let i=0;i<3;i++){
      const y=(i-1)*.22,curve=new T.CatmullRomCurve3([V(2.66*sign,y,.06),V(1.87*sign,y,.1),V(1.19*sign,y*1.8,-.54),V(0,0,0)]);
      pipe(g,curve,.043,blue);pipe(g,curve,.018,sign<0?light:violet).position.z=.04;
      const packet=mesh(g,ball,sign<0?light:violet);packet.scale.setScalar(.091);glow(packet,6,packet.material);streams.push({curve,sign,packet,i});
    }
    return {rect:[559,0,586,680],frame(t,dt,yaw,pitch,zoom){
      orbital(9.25/zoom,yaw,pitch+.14);
      const state=root.dataset.core,busy=state==='send',u=(performance.now()-Number(root.dataset.sent))*.001;
      const phase=busy?(u<.5?'요청 전송':u<1.55?'응답 생성 중':'응답 수신'):({error:'정답 누락',ready:'형식 확인',pass:'앱에서 채점'})[state]||'AI API';
      if(span.textContent!==phase)span.textContent=phase;
      light.color.set(state==='error'?0xff6843:busy?0xe496ff:state==='idle'?0x68ccff:0x51ffcd);
      lamp.color.copy(light.color);lamp.intensity=busy?10:3;crystal.material.emissive.copy(light.color).multiplyScalar(.18);
      crystal.rotation.set(t*.37,t*.56,t*.13);lattice.material.color.copy(light.color);
      aura.scale.setScalar(.85+.16*sin(t*(busy?8:2)));
      for(const [i,r] of rings.entries())r.rotation.set(.38+i*.66+.19*sin(t*.54+i),.25+i*.4+t*(.16+i*.077)+(busy&&!Ocean.reduced.matches?u*PI:0),t*(i+1)*.18);
      for(const {curve,sign,packet,i} of streams){
        const v=(u-(sign>0?1.28:0)-i*.038)/.66;packet.visible=busy&&v>0&&v<1;
        if(packet.visible)curve.getPoint(sign>0?1-v:v,packet.position);
      }
    },click(hits){if(hits.length)root.querySelector('.fg-actions .oc-primary').click();}};
  }
  // Dimensions below use 100 slide pixels per unit at the socket plane.
  const choices=[...root.querySelectorAll('.slot32 button')],modules=[],lines=[];
  function slab(parent,w,h,d,r,m,z){
    const s=new T.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x,y,-x,y+r);s.lineTo(-x,-y-r);s.quadraticCurveTo(-x,-y,-x-r,-y);
    s.lineTo(x+r,-y);s.quadraticCurveTo(x,-y,x,-y-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
    return mesh(parent,new T.ExtrudeGeometry(s,{depth:d,bevelSize:.024,bevelThickness:.024,bevelSegments:3,curveSegments:5}),m,0,0,z-d);
  }
  const box=group(scene,0,-.33,0);
  slab(box,4.33,4.32,.6,.22,steel,-.18);slab(box,4.27,4.24,.12,.21,blue,-.09);slab(box,4.08,4.05,.08,.16,black,-.04);
  for(let i=0;i<3;i++){
    const y=1.29*(1-i),g=group(box,0,y,0);modules.push(g);g.userData.button=choices[i];
    slab(g,3.92,1.16,.53,.12,steel,.05);slab(g,3.86,1.1,.058,.1,blue,.108);slab(g,3.73,.98,.036,.1,black,.146);
    for(const s of [-1,1]){
      const node=group(g,s*1.68,0,.21);ring(node,.146,.039,gold);ring(node,.097,.023,steel);lathe(node,.191,16,.017,.04,0,steel);
      const diode=mesh(node,ball,black);diode.scale.setScalar(.076);
      const curve=new T.CatmullRomCurve3([V(4.19*s,0,-.18),V(3.67*s,-.18,-.08),V(2.92*s,y*.78-.23,.53),V(2.39*s,y,.53),V(1.68*s,y,.24)]);
      const wire=pipe(box,curve,.075,blue),signal=pipe(box,curve,.024,black);signal.position.z=.069;
      const plug=group(box,2.37*s,y,.51);plug.rotation.z=PI/2;
      for(let j=0;j<8;j++)shell(plug,.113+.027*sin(j*.49),.05,j%2?steel:gold,(j-4)*.053);
      const packet=mesh(box,ball,light);packet.scale.setScalar(.084);glow(packet,5,light);lines.push({i,s,wire,signal,diode,curve,packet});
    }
  }
  return {rect:[0,80,1720,600],frame(t,dt,yaw,pitch,zoom){
    const large=root.closest('.oc-inspect');
    orbital(3/Math.tan(PI*35/360)/(large?zoom:1),large?yaw:0,large?pitch:0);
    const near=choices.findIndex(b=>b.classList.contains('near32')),sel=near<0?choices.findIndex(b=>b.getAttribute('aria-pressed')==='true'):near;
    const ok=near>=0||root.dataset.match==='yes';light.color.set(ok?0x62fff2:0xff6641);
    // Keep the selectable keys registered with their DOM keyboard targets while inspecting the chassis.
    box.rotation.set(large?.055:.055+.19*sin(pitch),large?0:.57*sin(yaw),0);box.scale.z=large?1:zoom;
    modules.forEach((m,i)=>{m.position.z=i===sel?.13:0;m.children[1].material=i===sel?gold:blue;});
    for(const {i,s,wire,signal,diode,curve,packet} of lines){
      const live=i===sel&&(ok||s<0);wire.material=live?blue:black;diode.material=signal.material=live?(s<0?light:violet):blue;
      packet.visible=live;const u=(t*.76+(s>0?.5:0))%1;if(live)curve.getPoint(s>0?1-u:u,packet.position);
    }
  },click(hits){for(const {object} of hits){for(let o=object;o;o=o.parent)if(o.userData.button)return o.userData.button.click();}}};
}
