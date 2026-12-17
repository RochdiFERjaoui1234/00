(() => {
  const stage = document.querySelector('#stage');
  const control = document.querySelector('#motion');
  if (!window.THREE || !document.createElement('canvas').getContext('webgl2')) return;
  const T = THREE;
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true});
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-4,4,3,-3,.1,60);
  camera.position.z=14;
  const emblem = new T.Group();
  scene.add(emblem);

  // Soft studio lighting reflected in polished metal, evaluated on the surface.
  const metal = new T.ShaderMaterial({
    vertexShader:`varying vec3 n, p;
      void main(){
        n = normalMatrix * normal;
        p = (modelViewMatrix * vec4(position, 1.)).xyz + vec3(0.,0.,14.);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 n, p;
      float strip(float d,float w,float blur) {return 1.-smoothstep(w,w+blur,abs(d));}
      void main(){
        vec3 N = normalize(n);
        vec3 R = reflect(vec3(0.,0.,-1.),N);
        float u = R.y + R.x*.23 + p.y*.24 - p.x*.14;
        float v = R.x - R.y*.25 + p.x*.17 + p.y*.05;
        float b = .045 + .12*abs(R.y);
        b += .97*strip(u-.54,.04,.4);
        b += .55*strip(u+.65,.035,.22);
        b += .9*strip(u+.34,.006,.038);
        b += .9*strip(v+.49,.04,.21);
        b += .72*strip(v-.85,.018,.3);
        b *= .18+.82*smoothstep(-.35,-.32,v+.5*u);
        b += .82*strip(v+.59,.015,.088);
        b += .93*strip(v+.93,.024,.27);
        b += .76*strip(v-.34,.01,.05);
        b += .72*strip(u-.93,.02,.12);
        b += .47*pow(1.-abs(N.z),4.);
        vec3 col = b*vec3(.95,.973,1.04);
        gl_FragColor=vec4(col,1.);
      }`
  });
  const chevron=new T.Group();
  emblem.add(chevron);
  // Inset profiles form the machined bevel and a fine secondary lip.
  const profile=[[.079,.30],[.046,.296],[.018,.276],[0,.236],[0,-.236],[.018,-.276],[.079,-.30]];
  function arm(side){
    const vertices=[], indices=[];
    profile.forEach(([inset,z],i)=>{
      const outer=1.71-inset*1.85,inner=.77-inset*1.85;
      const edge=.74*(outer+1.29-inset), inside=.74*(inner+1.29-inset);
      const corners=[[0,outer],[side*edge,-1.29+inset],[side*inside,-1.29+inset],[0,inner+3.7*inset]];
      corners.forEach(([x,y])=>vertices.push(x,y,z-side*x*.18));
      if(i>0) for(let j=0;j<4;j++){
        const a=4*(i-1)+j,b=4*(i-1)+(j+1)%4;
        indices.push(a,b,a+4,b,b+4,a+4);
      }
    });
    indices.push(0,2,1,0,3,2,24,25,26,24,26,27);
    if(side<0) indices.reverse();
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setIndex(indices);
    const flat=geo.toNonIndexed();flat.computeVertexNormals();
    const mesh = new T.Mesh(flat,metal);
    chevron.add(mesh);
  }
  arm(1);arm(-1);
  const orbit = new T.Group();
  emblem.add(orbit);
  const section = [[2.86,-.016],[2.876,-.036],[3.13,-.036],[3.154,-.022],[3.16,.011],[3.14,.03],[3.123,.039],[2.89,.039],[2.86,.024],[2.86,-.016]];
  const ring = new T.LatheGeometry(section.map(([x,y])=>new T.Vector2(x,y)),320).toNonIndexed();
  ring.computeVertexNormals();
  orbit.add(new T.Mesh(ring,metal));
  for(const radius of [3.19,2.82]){
    const wire=new T.Mesh(new T.TorusGeometry(radius,.006,6,256),metal);
    wire.rotation.x=Math.PI/2;
    orbit.add(wire);
  }
  // Faint orbital paths are separate from the thick metal ring.
  const trails=new T.Group();scene.add(trails);
  for(const [radius,angle,tilt,opacity] of [[3.74,.339,.235,.2],[4.46,.315,.235,.12],[3.64,.345,.235,.065]]){
    const points=Array.from({length:256},(_,i)=>new T.Vector3(radius*Math.cos(i*Math.PI/128),0,radius*Math.sin(i*Math.PI/128)));
    const path=new T.LineLoop(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xcbd0de,transparent:true,opacity}));
    path.rotation.set(tilt,0,angle,'ZXY');trails.add(path);
  }
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;
  const c=glowCanvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [x,a] of [[0,1],[.045,1],[.10,.6],[.26,.14],[.6,.038],[1,0]])g.addColorStop(x,`rgba(218,231,255,${a})`);
  c.fillStyle=g;c.fillRect(0,0,128,128);
  const texture=new T.CanvasTexture(glowCanvas);
  const lights=[];
  for (let i=0;i<4;i++){
    const s=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    lights.push(s);orbit.add(s);
  }
  // Sparse flecks of light soften the transition from the scene to the page.
  let seed=113;
  function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  const dust=new T.Group();scene.add(dust);
  for (let j=0;j<3;j++){
    const pos=[];
    for(let i=0;i<135/(j+1);i++){
      const a=rand()*Math.PI*2,d=Math.sqrt(rand());pos.push(Math.cos(a)*d*4.1,Math.sin(a)*d*2.5,rand()*2-5);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    dust.add(new T.Points(geo,new T.PointsMaterial({color:0xc6cede,size:.009+j*.004,transparent:true,opacity:.23+.12*j})));
  }
  let time=0,drag=null,rotate=0,visible=true,previous=0,id;
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(){
    emblem.rotation.set(.025*Math.sin(time*.6),rotate-.19+.21*Math.sin(time*.51),.005);
    emblem.position.y=.06*Math.sin(time*.9);
    chevron.rotation.x=.07+.07*Math.sin(time*.61);
    orbit.rotation.set(.235+.052*Math.sin(time*.82),0,.34+.05*Math.sin(time*.54),'ZXY');
    orbit.position.y=-.05;
    trails.rotation.z=.02*Math.sin(time*.4);
    dust.rotation.z=time*.012;
    lights.forEach((s,i)=>{
      const angle=[.43,2.73,.43,2.73][i]+.85*Math.sin(time*.76);
      s.position.set(3.165*Math.cos(angle),.048,3.165*Math.sin(angle));
      s.scale.set(i<2?.96:1.7,i<2?.96:.047,1);
    });
    renderer.render(scene,camera);
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio*1.35,2));
    renderer.setSize(w,h);
    const half=Math.max(4.28,2.28*w/h);
    camera.left=-half;camera.right=half;camera.top=half*h/w;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();draw();
  }
  function frame(now){
    if(previous&&!drag) time+=Math.min(80,now-previous)/1000;
    previous=now;draw();
    id=requestAnimationFrame(frame);
  }
  function update(){
    cancelAnimationFrame(id);previous=0;
    if(!paused&&visible)id=requestAnimationFrame(frame);
    control.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    control.querySelector('path').setAttribute('d',paused?'M7 5l11 7-11 7z':'M8 6v12M16 6v12');
  }
  stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag={start:e.clientX,r:rotate}};
  stage.onpointermove=e=>{if(drag){rotate=drag.r+(e.clientX-drag.start)*6.28/stage.clientWidth;draw()}};
  stage.onlostpointercapture=()=>{drag=null};
  control.onclick=()=>{paused=!paused;update()};
  stage.append(renderer.domElement);resize();stage.style.background='none';control.hidden=false;
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(stage);
})();
