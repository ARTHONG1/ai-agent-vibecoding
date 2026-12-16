import * as T from './vendor/three/three.module.js';
import {makeWhale} from './whale-3d.js';
import {makeConsole} from './console-3d.js';
import {makeLab} from './lab-3d.js';
import {makeRetention} from './retention-3d.js?v=1';
import {makeSafety} from './safety-3d.js?v=training1';

// One WebGL context for the whole section, allocated only on first entry.
const canvas=document.createElement('canvas'), cache=new Map(), ray=new T.Raycaster();
canvas.className='oc-gpu';canvas.setAttribute('role','img');
let renderer,env,current,raf,drag,yaw,pitch,zoom,failed=false;
function studio(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const room=new T.Scene(),generator=new T.PMREMGenerator(renderer),plane=new T.PlaneGeometry(1,1);
  room.background=new T.Color(0x37495f);
  for(const [x,y,z,w,h,tint,strength] of [[-3,4,2,5,4,0xdff9ff,5],[3,1,-4,2,7,0x77ccff,7],[1,4,-3,6,1,0xffce95,6],[-4,-2,1,5,1,0x66cfff,2],[3,0,4,1,5,0xffffff,2]]){
    const panel=new T.Mesh(plane,new T.MeshBasicMaterial({color:new T.Color(tint).multiplyScalar(strength)}));
    panel.position.set(x,y,z);panel.scale.set(w,h,1);panel.lookAt(0,0,0);room.add(panel);
  }
  env=generator.fromScene(room,.035,.1,50,{size:128});generator.dispose();plane.dispose();room.children.forEach(p=>p.material.dispose());
}
function build(slide,n,root){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.045,230);
  scene.environment=env.texture;scene.environmentIntensity=.82;
  scene.add(new T.HemisphereLight(0xdaf5ff,0x5876a1,1.5));
  for(const [x,y,z,color,k] of [[-4,6,4,0xffebd9,2.6],[3,4,-5,0x6de8ff,3]]){
    const lamp=new T.DirectionalLight(color,k);lamp.position.set(x,y,z);scene.add(lamp);
  }
  const factory=n===30?makeWhale:n<=32?makeConsole:n<=35?makeLab:n<=38?makeSafety:makeRetention;
  const instance=factory({T,scene,camera,root,n,slide});
  camera.aspect=instance.rect[2]/instance.rect[3];camera.updateProjectionMatrix();
  return {...instance,camera,scene,slide,root,n};
}
function reset(){yaw=pitch=0;zoom=1;drag=null;if(current)current.dirty=true;}
function leave(){
  cancelAnimationFrame(raf);
  if(current){
    current.slide.classList.remove('gpu-on','oc-inspect');
    current.slide.querySelector('.oc-enlarge').textContent='3D 크게 보기';
    current.camera.clearViewOffset();
  }
  current=null;canvas.remove();
}
function compose(large){
  const {slide,camera,n,rect}=current;
  slide.classList.toggle('oc-inspect',large);
  slide.querySelector('.oc-enlarge').textContent=large?'작게 보기':'3D 크게 보기';
  const [x,y,w,h]=large?[-100,-192,1920,1080]:rect;
  camera.clearViewOffset();camera.aspect=w/h;
  if(n===30&&!large)camera.setViewOffset(w,h,350,48,w,h);
  camera.updateProjectionMatrix();
  Object.assign(canvas.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  const scale=T.MathUtils.clamp(innerWidth/1920*devicePixelRatio,.7,1.25);
  renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
  current.large=large;current.dirty=true;
  // Preserve lateral framing on wide scenes, without stretching the objects.
  current.fit=large?({30:1.32,31:.83,32:1.06,33:.61,34:.61,35:.65,36:.71,37:.68,38:.68,39:.42,40:.42})[n]:1;

  reset();
}
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&current?.large&&!document.body.classList.contains('overview'))compose(false);
});
function fallback(error){
  const active=current?.slide;failed=true;leave();console.warn('3D 시연을 기본 화면으로 전환합니다.',error);
  if(active?.classList.contains('active'))Ocean.begin(active,+active.dataset.ocean);
}
canvas.addEventListener('webglcontextlost',()=>fallback('WebGL context lost'));
function enter(slide,n){
  if(failed)return;
  leave();const root=slide.querySelector('.oc-stage');
  try {
    if(!renderer)studio();
    if(!cache.has(n))cache.set(n,build(slide,n,root));
    current=cache.get(n);current.resetPose?.();
    canvas.setAttribute('aria-label',slide.dataset.title+' · 3D 시연. 드래그로 회전하고 휠로 조절합니다.');
    root.prepend(canvas);slide.classList.add('gpu-on');compose(false);
    const start=performance.now();let prev=start,last=start-1000;
    function draw(now){
      const reduced=Ocean.reduced.matches;
      if(!current||current.slide!==slide)return;
      if(!document.hidden&&(current.dirty||now-last>=(reduced?150:14))&&(current.large||!root.classList.contains('directory-open'))){
        try{
          current.frame(reduced?0:(now-start)*.001,reduced?0:Math.min(.09,(now-prev)*.001),yaw,pitch,zoom*current.fit,current.large);
          renderer.render(current.scene,current.camera);
          canvas.dataset.triangles=renderer.info.render.triangles;
          current.dirty=false;last=prev=now;
        }catch(error){fallback(error);return;}
      }
      raf=requestAnimationFrame(draw);
    }
    draw(start);
  }catch(error){fallback(error);}
}
canvas.onpointerdown=e=>{
  if(!current||e.button!==0||!e.isPrimary)return;
  canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw,pitch,moved:false};
};
canvas.onpointermove=e=>{
  if(!current||e.pointerId!==drag?.id)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(x,y)<5)return;
  drag.moved=true;const rate=4.1/canvas.getBoundingClientRect().height;
  yaw=drag.yaw-x*rate;pitch=T.MathUtils.clamp(drag.pitch+y*rate,-1.14,1.22);current.dirty=true;
};
canvas.onpointerup=e=>{
  if(!current||e.pointerId!==drag?.id)return;
  const click=!drag.moved;drag=null;if(!click||!current.click)return;
  if(current.large&&current.n!==35){
    if(current.n===30)current.jump();
    return;
  }
  const b=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},current.camera);
  current.click(ray.intersectObjects(current.scene.children,true));current.dirty=true;
};
canvas.onlostpointercapture=()=>{drag=null;};
canvas.addEventListener('wheel',e=>{
  if(!current||e.ctrlKey)return;e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.0016),.78,1.35);current.dirty=true;
},{passive:false});
for(const slide of document.querySelectorAll('.slide.ocean')){
  const n=+slide.dataset.ocean,hook=HOOKS[slide.id],original={...hook};
  const controls=slide.querySelector('.oc-actions');
  const button=document.createElement('button');button.className='oc-enlarge';button.textContent='3D 크게 보기';
  button.onclick=()=>compose(!current.large);controls.insertBefore(button,controls.querySelector('.oc-reset'));
  if(n===30){
    const jump=document.createElement('button');jump.className='oc-jump';jump.textContent='고래 도약';jump.onclick=()=>current.jump();
    controls.insertBefore(jump,button);
  }
  slide.querySelector('.oc-reset').addEventListener('click',()=>{
    if(current?.large)compose(false);reset();current?.resetPose?.();
  });
  slide.addEventListener('click',()=>{if(current)current.dirty=true;});
  hook.enter=()=>{original.enter();enter(slide,n);};
  hook.leave=()=>{leave();original.leave();};
  if(slide.classList.contains('active'))enter(slide,n);
}
