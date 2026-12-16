// A breaching humpback. Coordinates are in model space; no image or mesh files.
export function makeWhale({T,scene,camera,root}) {
  const {sin,cos,PI,pow}=Math, tau=PI*2;
  let seed=878;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const V=(...args)=>new T.Vector3(...args);
  const clock={value:0}, mode={value:0}, sweep={value:0}, impact={value:0}, centre={value:3.36};
  const whale=new T.Group();scene.add(whale);
  const mesh=(parent,geo,mat)=>{const m=new T.Mesh(geo,mat);parent.add(m);return m;};
  // Tileable noise; use separate channels and frequencies for clouds, chop and skin.
  const bytes=Uint8Array.from({length:256*256*4},()=>rnd()*256);
  const noise=new T.DataTexture(bytes,256,256);
  noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=T.LinearFilter;
  noise.minFilter=T.LinearMipmapLinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true;
  const uniforms={tm:clock,grain:{value:noise},state:mode,scan:sweep,impact,centre};
  const common=`uniform sampler2D grain;uniform float tm,state,scan,impact,centre;
    const vec3 sun=vec3(-.262,.094,-.961);
    float N(vec2 p){return texture2D(grain,p/256.).x;}
    float fractal(vec2 p){return .54*N(p)+.26*N(2.12*p)+.13*N(4.3*p)+.07*N(9.6*p);}
    vec3 sky(vec3 d){
      float h=max(d.y,0.),r=length(d-sun);
      vec3 horizon=mix(vec3(.13,.13,.28),vec3(1.26,.285,.082),exp(-r*2.6));
      vec3 c=mix(horizon,vec3(.018,.082,.175),smoothstep(0.,.25,h));
      c+=vec3(1.,.33,.058)*(.011/(.013+r*r)+1.45*exp(-r*18.));
      return c+vec3(18.,13.,7.)*(1.-smoothstep(.025,.026,r));
    }`;
  const finish=`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  `;
  const dome=mesh(scene,new T.SphereGeometry(150,48,24),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:common+`varying vec3 dir;
    void main(){vec3 d=normalize(dir);vec3 c=sky(d);
      vec2 uv=vec2(atan(d.x,-d.z),d.y);
      vec2 p=uv*vec2(10.,36.)+vec2(tm*.018,9.);
      float cloud=fractal(p+fractal(p*1.6)*.92);
      float edge=smoothstep(.42,.62,cloud);
      c=mix(c,vec3(.052,.046,.113)+vec3(1.35,.35,.095)*exp(-length(d-sun)*4.)*(1.-edge),edge*.84*smoothstep(.0,.035,d.y));
      for(int i=0;i<3;i++){
        float f=float(i);float x=uv.x*24.+f*43.;
        float ridge=fractal(vec2(x,f*9.))*.07-.024-.005*f;
        c=mix(c,mix(vec3(.1,.074,.115),vec3(.018,.041,.072),f*.43),(.5+.15*f)*(1.-smoothstep(ridge,ridge+.001,uv.y)));}
      gl_FragColor=vec4(c,1.);`+finish+`}`}));
  dome.renderOrder=-2;
  // Non-linear grid: spend vertices on the near waves rather than on the horizon.
  const grid=new T.PlaneGeometry(2,2,260,170), gp=grid.attributes.position;
  for(let i=0;i<gp.count;i++){
    const x=gp.getX(i),z=gp.getY(i);gp.setXYZ(i,12*x+98*x**5,0,-(12*z+98*z**5));
  }
  mesh(scene,grid,new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    vertexShader:`uniform float tm;varying vec3 wp;
      void main(){vec2 p=position.xz;float t=tm*.64;
      float h=.076*sin(p.x*1.35+p.y*2.4+t)+.05*sin(p.y*3.86-p.x*.72-t*1.2)+.035*sin(p.x*4.9+p.y*7.+t*2.8)+.024*sin(p.y*11.7-p.x*3.-t*4.8);
      wp=position+vec3(0.,h*(1.-smoothstep(9.,28.,length(p))),0.);
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:common+`varying vec3 wp;
      void main(){vec3 v=normalize(cameraPosition-wp);vec2 p=wp.xz*vec2(2.,5.);
        vec2 q=texture2D(grain,(p+tm*.6)/256.).rg+texture2D(grain,(p*3.-tm)/256.).ba*.6-.8;
        vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));if(n.y<0.)n=-n;
        n=normalize(n+vec3(q.x*.29,.33,q.y*.41));vec3 r=reflect(-v,n);
        float f=pow(1.-clamp(dot(n,v),0.,1.),4.);
        vec3 deep=vec3(.004,.048,.082)+vec3(.007,.11,.15)*max(0.,wp.y*4.);
        vec3 c=mix(deep,sky(normalize(vec3(r.x,abs(r.y)+.08,r.z))),.16+.56*f);
        c+=vec3(6.,3.2,1.4)*pow(max(dot(r,sun),0.),340.);
        float ring=length((wp.xz-vec2(centre,.0))*vec2(.67,1.));
        float foam=(1.-smoothstep(.25,2.8+impact*1.8,ring))*smoothstep(.38,.66,fractal(p*2.+tm*.44)+wp.y+.17*impact);
        c=mix(c,vec3(1.2,1.,.92),foam);
        c=mix(c,vec3(.24,.115,.105),smoothstep(26.,115.,distance(cameraPosition,wp))*.82);
        gl_FragColor=vec4(c,1.);`+finish+`}`}));
  // Sweep an elliptical section along the rostrum, deep chest and thin caudal peduncle.
  // Stations: x, centre, vertical half-axis, lateral half-axis.
  const stations=[[-4.9,.17,.01,.02],[-4.81,.16,.19,.44],[-4.53,.13,.37,.79],[-4.1,.085,.49,1.01],[-3.35,.04,.71,1.13],[-2.62,.06,.91,1.12],[-2.05,.08,1.01,1.12],[-1,.095,1.1,1.1],[0,.12,1.05,.96],[1,.1,.9,.74],[2,.045,.71,.49],[3,-.075,.52,.31],[3.9,-.18,.34,.18],[4.58,-.145,.18,.23],[4.86,-.075,.1,.35],[5.06,0,.012,.03]];
  function section(x){
    let i=1;while(i<stations.length-1&&x>stations[i][0])i++;
    const a=stations[i-1],b=stations[i],p=stations[Math.max(0,i-2)],q=stations[Math.min(stations.length-1,i+1)],dx=b[0]-a[0],s=(x-a[0])/dx;
    return [1,2,3].map(j=>a[j]+(b[j]-a[j])*s*s*(3-2*s)+dx*s*(1-s)*((1-s)*(b[j]-p[j])/(b[0]-p[0])-s*(q[j]-a[j])/(q[0]-a[0])));
  }
  const flex=`float tail=smoothstep(1.1,5.7,position.x);transformed.y+=tail*(.42*sin(tm*1.67-position.x*.35)+.22);transformed.z+=tail*.32*sin(tm*1.35);`;
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.09,side:T.DoubleSide,envMapIntensity:.57,bumpMap:noise,bumpScale:.002});
  skin.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms);
    s.vertexShader='uniform float tm;varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;'+flex);
    s.fragmentShader=common+'varying vec3 localP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 st=localP.xy+localP.zy*vec2(.24,.46)+localP.zz*vec2(.0,.48);
      float mottled=fractal(st*vec2(4.,10.));
      float fleck=smoothstep(.71,.84,fractal(st*49.)+.22*(mottled-.5));
      diffuseColor.rgb*=.58+.84*mottled;
      diffuseColor.rgb+=vec3(.32,.38,.41)*fleck*(.14+.86*smoothstep(.31,.75,mottled));`)
      .replace('#include <opaque_fragment>',`float beam=abs(localP.x-scan);
        if(state>.5){float fi=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.);
          outgoingLight+=vec3(.06,1.,.87)*(fi*.85+2.7*exp(-beam*25.)+.24*exp(-beam*3.));}
        #include <opaque_fragment>`);
  };
  const navy=new T.Color(0x223446),silver=new T.Color(0xd7ddcf),slate=new T.Color(0x455369);
  const samples=[];
  function surface(nx,ny,shape,reverse=false){
    const xyz=[],rgb=[],uv=[],indices=[];
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
      const [x,y,z,col]=shape(i/nx,j/ny*tau);
      xyz.push(x,y,z);rgb.push(col.r,col.g,col.b);uv.push(i/nx*2,j/ny);
      if(rnd()<.064)samples.push(x,y,z);
      if(i&&j){const d=i*(ny+1)+j,b=d-ny-1;indices.push(...(reverse?[b-1,b,d,b-1,d,d-1]:[b-1,d-1,d,b-1,d,b]));}
    }
    const geo=new T.BufferGeometry();geo.setIndex(indices);
    for(const [k,a,l] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(a,l));
    geo.computeVertexNormals();mesh(whale,geo,skin);
  }
  function body(x,a){
    const [y,h,w]=section(x),k=cos(a),j=sin(a);
    const jaw=.23-.54*Math.exp(-((x+2.55)**2)/1.26),ventral=Math.min(1,Math.max(0,(-k-.12)*4))*Math.min(1,Math.max(0,(.8-x)*.7));
    const fold=pow(.5+.5*cos(a*54+sin(x*1.7)*.23),5)*ventral;
    const lip=x<-2.36?Math.exp(-((k-jaw)**2)/.0024):0;
    const radius=1-.026*fold-.041*lip;
    const col=navy.clone().lerp(slate,(1-k)*.31).lerp(silver,ventral*(.78+.18*sin(15*a+x)));
    col.multiplyScalar((1-.5*fold)*(1-.99*lip));
    return [x,y+h*k*radius,w*j*radius,col];
  }
  surface(232,256,(u,a)=>body(-4.9+9.96*u,a),true);
  for(const sign of [-1,1]){
    // Broad, swept flukes with a central notch; knobbled, tapered pectoral fins.
    surface(70,36,(u,a)=>{
      const width=.71*pow(1-u,.61)*(.57+.55*sin(PI*u))+.014;
      return [4.77+.83*u*u+.22*sin(PI*u)+width*cos(a),-.14+.18*u+.48*u**4+.16*width*sin(a)-.22*u*cos(a),sign*(.02+2.42*u),sin(a)<0?silver:navy];
    },sign<0);
    surface(90,42,(u,a)=>{
      const w=(.27+.24*sin(PI*u))*(1-u**4)**.68+.008,leading=pow(Math.max(0,-cos(a)),7);
      return [-1.99+2.21*u+.55*u**3+w*cos(a)-leading*.045*sin(60*u),-.32-1.06*u+.3*u**3+.34*w*sin(a)+.22*w*cos(a),sign*(.76+2.62*u-.63*u*u),navy.clone().lerp(silver,Math.min(1,(1-sin(a))*.46+u*.3+leading*.72))];
    },sign<0);
  }
  surface(34,20,(u,a)=>[2.08+.52*u+.63*(1-u)**2*cos(a),.62+.47*u,.12*(1-u)*sin(a),navy]);
  const sphere=new T.SphereGeometry(1,18,12),skinDark=new T.MeshStandardMaterial({color:0x253445,roughness:.34});
  const black=new T.MeshStandardMaterial({color:0x05080c,roughness:.09}),rim=new T.MeshStandardMaterial({color:0x72797a,roughness:.45});
  function oval(mat,x,y,z,a,b,c){const m=mesh(whale,sphere,mat);m.position.set(x,y,z);m.scale.set(a,b,c);return m;}
  for(const s of [-1,1]){
    // A continuous jaw seam follows the skin rather than a projected outline.
    const mouth=[],edge=[];
    for(let i=0;i<=54;i++){
      const xx=-4.89+2.46*i/54,a=s*Math.acos(.23-.54*Math.exp(-((xx+2.55)**2)/1.26));
      const [x,y,z]=body(xx,a);
      mouth.push(V(x,y,z*1.045));edge.push(V(x,y-.026,z*1.048));
    }
    for(const [path,rad,mat] of [[mouth,.018,black],[edge,.011,rim]]){
      mesh(whale,new T.TubeGeometry(new T.CatmullRomCurve3(path),58,rad,7,false),mat);
    }
    const [x,y,z]=body(-2.4,1.87*s);
    oval(skinDark,x,y,z,.246,.131,.078);oval(rim,x,y,z+s*.064,.126,.074,.036);
    oval(black,x-.01,y,z+s*.086,.092,.065,.037);
    for(let i=0;i<20;i++){
      const [a,b,c]=body(-4.73+i*.106,s*(i%2?1.13:.63)+.06*sin(i*15)),r=.032+.041*rnd();
      oval(i%5?skinDark:rim,a,b,c,r*1.42,r,r);
    }
    oval(black,-2.96,.875,.098*s,.126,.032,.045);
  }
  const stars=new T.BufferGeometry();stars.setAttribute('position',new T.Float32BufferAttribute(samples,3));
  const dots=new T.Points(stars,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float tm,scan,state;varying float opacity;
      void main(){vec3 transformed=position*1.014;${flex}
        float k=fract(17.831*position.x+position.y*19.31);
        opacity=state>1.5?.85:smoothstep(-.18,.2,scan-position.x);
        if(state>1.5){float t=fract(tm*.28+k);transformed=mix(transformed,vec3(5.2,2.1+.24*sin(k*63.+tm),.5*cos(k*63.+tm)),t*t);opacity*=sin(t*3.14);}
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);gl_PointSize=1.+2.4*k;}`,
    fragmentShader:`varying float opacity;void main(){gl_FragColor=vec4(.27,1.,.94,opacity*(1.-smoothstep(.25,.5,length(gl_PointCoord-.5))));}`}));whale.add(dots);
  // Ballistic spray from the flukes, backlit by the sun.
  const spray=new T.BufferGeometry();spray.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:16500},rnd),3));
  const drops=new T.Points(spray,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`uniform float tm,impact,centre;varying float a;void main(){float u=fract(position.x+tm*.52),phi=6.283*position.y;
      float rad=.18+u*(.6+position.z*2.1+impact*1.8);vec3 p=vec3(centre+cos(phi)*rad*1.65,4.*u*(1.-u)*(.22+2.4*pow(position.z,4.)+2.2*impact*position.z),sin(phi)*rad);
      a=(1.-u)*.92;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=1.+(4.+impact*4.)*fract(phi*53.);}`,
    fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.96,.94,.87,a*(1.-smoothstep(.12,.5,r)));}`}));
  drops.frustumCulled=false;scene.add(drops);
  const back=new T.DirectionalLight(0xff9660,5.8);back.position.set(-3,2,-7);scene.add(back);
  const bounce=new T.DirectionalLight(0x6cd7ff,1.3);bounce.position.set(0,-3,3);scene.add(bounce);
  let launched=-Infinity;
  return {jump(){launched=performance.now();},resetPose(){launched=-Infinity;},rect:[-100,-192,1920,1080],frame(t,dt,yaw,pitch,zoom){
    clock.value=t;mode.value=+root.dataset.frame;dots.visible=mode.value!==0;
    sweep.value=Ocean.reduced.matches?1:-5.25+(t*.29%1)*11.1;
    whale.position.y=2.02+.115*sin(t*1.55);whale.rotation.set(-.44+.055*sin(t*.75),-.18+.065*sin(.56*t),-.35+.037*sin(1.4*t),'YZX');
    // A presenter-triggered dive, breach, roll and re-entry. Pause on the teaching pose otherwise.
    const u=(performance.now()-launched)/1000;
    if(u<5.8){
      const smooth=(a,b)=>T.MathUtils.smoothstep(u,a,b);
      const dive=smooth(0,1.15)-smooth(1.15,2.55),splash=smooth(2.55,4.14)-smooth(4.14,5.8);
      const rise=smooth(1.28,2.52)-smooth(2.52,3.84);
      whale.position.y+=.69*rise-5.1*dive-5.4*splash;
      whale.rotation.z+=.78*smooth(0,.86)-1.15*smooth(.86,1.93)+1.23*smooth(1.93,3.77)-.86*smooth(4.1,5.8);
      whale.rotation.x+=1.31*rise;whale.position.x=.93*dive-.61*splash;
      impact.value=Math.max(0,1-Math.abs(u-1.74)*1.7,1-Math.abs(u-3.65)*1.45,1-Math.abs(u-4.9)*1.9);
      centre.value=3.36-5.4*(smooth(0,.69)-smooth(1.63,2.47)+smooth(2.88,3.59)-smooth(4.6,5.73));
    }else{whale.position.x=0;impact.value=0;centre.value=3.36;}
    const a=Math.max(-.062,Math.min(1.23,pitch-.05)),dist=17.35/zoom;
    camera.position.set(dist*sin(yaw)*cos(a),2+dist*sin(a),dist*cos(yaw)*cos(a));camera.lookAt(0,2,0);dome.position.copy(camera.position);
  },click(hits){if(hits.some(h=>h.object.parent===whale))root.querySelectorAll('nav button')[(+root.dataset.frame+1)%3].click();}};
}
