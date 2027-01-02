// World-space reflection bands, horizon glow and clear coat. Colours authored in sRGB.
const carVS=`
attribute vec3 pigment;
attribute float finish;
varying vec3 wp,wn,tint;
varying float style;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 wp=p.xyz; wn=mat3(modelMatrix)*normal; tint=pigment; style=finish;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const carFS=`
varying vec3 wp,wn,tint;
varying float style;
uniform sampler2D panorama;
uniform float loaded;
uniform float rain,brakeLight;
uniform vec3 mist;
void main(){
 vec3 n=normalize(wn),e=normalize(cameraPosition-wp);
 if(dot(n,e)<0.)n=-n;
 vec3 r=reflect(-e,n),l=normalize(vec3(0.8,0.47,-0.55));
 float face=max(dot(n,e),0.),fr=pow(1.-face,3.);
 float h=r.y+.04*sin(r.x*15.+wp.z*.05)+.013*sin(r.z*63.);
 vec3 env=mix(vec3(.86,.86,.9),vec3(.14,.33,.61),smoothstep(.03,.85,h));
 env=mix(vec3(.055,.075,.11)+.09*max(0.,-h),env,smoothstep(.005,.07,h));
 env+=vec3(1.,.85,.66)*(.62*exp(-abs(h-.18)*24.)+pow(max(dot(r,l),0.),45.)*1.7)*(1.-rain*.8);
 if(loaded>.5){
  vec2 skyUV=vec2(.5+.262*atan(r.x,-r.z),.136+.84*asin(clamp(h,-1.,1.)));
  vec3 sceneColor=texture2D(panorama,clamp(skyUV,.001,.999)).rgb;
  env=mix(env,sceneColor,.67*smoothstep(-.08,.12,h));
 }
 float streak=smoothstep(.96,1.,cos(wp.z*.49+r.x*6.))*smoothstep(.02,.12,h)*(1.-smoothstep(.12,.32,h));
 env+=vec3(.6,.84,1.)*streak;
 // GGX clearcoat above metallic paint with a Schlick Fresnel term.
 vec3 halfDir=normalize(l+e);
 float nh=max(dot(n,halfDir),0.),nl=max(dot(n,l),0.);
 float a2=.012,den=nh*nh*(a2-1.)+1.;
 float D=a2/(3.14159*den*den);
 float G=nl/(nl*.88+.12)*face/(face*.88+.12);
 float F=.045+.955*pow(1.-max(0.,dot(halfDir,e)),5.);
 float spec=D*G*F/(4.*max(face,.025));
 float key=dot(n,l)*.36+.78+.12*n.y;
 vec3 c=tint*key;
 if(style<.5)c=c*(.68+.19*n.y)+env*(.24+.67*fr)+tint*.12+vec3(1.,.82,.6)*pow(max(dot(r,l),0.),100.);
 else if(style<1.5)c=vec3(.015,.033,.055)+vec3(.11,.16,.24)*smoothstep(.52,.55,r.x+.4*r.z)+env*(.51+.42*fr);
 else if(style<2.5)c=tint*(key+.12)+env*(.055+fr*.22);
 else if(style<3.5)c=tint*.32+env*.83+.1;
 else if(style<4.5)c=tint+vec3(.08,.4,.23)*brakeLight;
 else c=tint*.45+env*(.19+.55*fr);
 if(style<1.5||style>4.5){
  c+=vec3(1.,.92,.76)*spec*(1.-.74*rain);
  c+=env*.15*smoothstep(.36,.4,n.y);
 }
 if(style<3.5||style>4.5)c*=.47+.53*smoothstep(.02,.56,wp.y);
 gl_FragColor=vec4(mix(c,mist,smoothstep(25.,155.,length(cameraPosition-wp))),1.);
}`
function car(color,model=0){
 const g=new T.Group
 g.model=model;g.paint=color;g.lamps=[];g.fire=[];g.wheels=[]
 scene.add(g)
 const black=0x111721,rubber=0x22242b,silver=0xabb4bd,red=0xff1535
 const rally=model===1,muscle=model===2
 let vertices=[],normals=[],pigments=[],finish=[]
 const surface=new T.ShaderMaterial({vertexShader:carVS,fragmentShader:carFS,side:T.DoubleSide,
 uniforms:{panorama:{value:null},loaded:{value:0},brakeLight:{value:0},rain:{value:0},mist:{value:new T.Vector3(1,.77,.58)}}})
 g.coat=surface
 function add(geo,c,k=2,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z)
  let a=geo.attributes.position.array,n=geo.attributes.normal.array
  const idx=geo.index?.array,cr=(c>>16)/255,cg=((c>>8)&255)/255,cb=(c&255)/255
  for(let j=0;j<(idx?idx.length:a.length/3);j++){
   let i=(idx?idx[j]:j)*3
   vertices.push(a[i],a[i+1],a[i+2]);normals.push(n[i],n[i+1],n[i+2])
   pigments.push(cr,cg,cb);finish.push(k)
  }
  geo.dispose()
 }
 function flush(parent){
  let geo=new T.BufferGeometry()
  for(let [key,values] of Object.entries({position:vertices,normal:normals,pigment:pigments,finish}))geo.setAttribute(key,new T.Float32BufferAttribute(values,key==='finish'?1:3))
  parent.add(new T.Mesh(geo,surface))
  vertices=[];normals=[];pigments=[];finish=[]
 }
 const box=(x,y,z,w,h,l,c=black,k=2,rx=0,ry=0,rz=0)=>add(new T.BoxGeometry(w,h,l),c,k,x,y,z,rx,ry,rz)
 const line=(p,r,c,k=2)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),Math.max(5,p.length*2),r,6,false),c,k)
 function sheet(rows,c,k){
  let geo=new T.BufferGeometry(),a=[],ix=[],w=rows[0].length
  rows.forEach((row,i)=>row.forEach((p,j)=>{
   let n=a.length/3;a.push(...p)
   if(i*j)ix.push(n-w-1,n-w,n,n-w-1,n,n-1)
  }))
  geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setIndex(ix);geo.computeVertexNormals();add(geo,c,k)
 }
 // Cross sections sculpted around the two wheel arches.
 const bell=(z,w)=>Math.exp(-z*z/w/w)
 const wide=z=>.976+.109*bell(Math.abs(z)-1.42,.62)-.13*bell(z+2.27,.33)
 const deck=z=>.79+.13*Math.tanh(z+.9)+.073*bell(z+1.48,.53)+.112*bell(z-1.49,.51)-.10*bell(z+2.24,.31)
 const glassTop=rally?1.49:muscle?1.34:1.27,tail=rally?1.82:1.58
 for(let s of [-1,1]){
  const flank=[],hood=[],arch=[[],[]]
  for(let j=0;j<=92;j++){
   const z=-2.24+4.44*j/92,w=wide(z),a=Math.abs(z)-1.42,curve=.404+Math.sqrt(Math.max(0,.456**2-a*a))
   const lip=curve-.26*Math.min(1,Math.max(0,(Math.abs(a)-.456)*10))
   const y=deck(z),f=Math.max(y+.024,lip+.041)
   flank.push([[w-.076,lip],[w+.004,lip+.02],[w+.009,(f+lip)*.5],[w,f-.026],[w-.026,f],[w-.10,f+.018]].map(([x,h])=>[s*x,h,z]))
   hood.push([[s*(w-.10),f+.018,z],[s*w*.777,y+.03,z],[s*w*.58,y+.011,z],[s*w*.31,y+.025,z],[0,y+.03,z]])
   if(Math.abs(a)<.56)arch[+(z>0)].push([s*(w+.005),lip+.012,z])
  }
  sheet(flank,color,0);sheet(flank.map(row=>[row[0],[s*.90,row[0][1]-.048,row[0][2]]]),black,2);sheet(hood,color,0)
  for(let pts of arch)line(pts,rally?.03:.021,rally?black:color,rally?2:0)
  // Glazed canopy and painted pillars.
  const crown=[],side=[],rail=[]
  for(let j=0;j<=32;j++){
   let u=j/32,z=-1.16+(tail+1.16)*u,flat=rally?.79:.56
   let f=u<.36?Math.sin(u/.36*1.571):u<flat?1:Math.cos((u-flat)/(1-flat)*1.571)
   let y=deck(z)+.018+(glassTop-deck(z))*f,w=.865-.195*f
   crown.push([[s*w,y-.04,z],[s*w*.91,y-.012,z],[s*w*.65,y+.012,z],[0,y+.026,z]])
   rail.push([s*w,y-.037,z]);side.push([[s*w,y-.04,z],[s*(w+.045),y-.084,z],[s*.88,deck(z)+.015,z]])
  }
  sheet(crown,black,1);sheet(side,black,1)
  line(rail,.032,color,0)
  const rear=rally?1.02:.41
  line([[s*.69,glassTop-.045,rear],[s*.77,1.12,rear+.21],[s*.89,.91,rear+.32]],.042,black)
  // Recessed side intake and sill.
  sheet([[[s*1.01,.32,.04],[s*1.04,.37,.75]],[[s*1.01,.39,.08],[s*1.062,.76,.85]]],black,2)
  line([[s*.99,.82,-.94],[s*.988,.785,-.35],[s*1.036,.76,.72]],.009,black)
  box(s*1.003,.739,-.15,.023,.028,.192,black)
  box(s*.984,.213,0,.133,.106,1.95)
  line([[s*1.012,.29,-.91],[s*1.019,.266,.4],[s*1.048,.47,.87]],.019,silver,3)
  line([[s*1.033,.398,.37],[s*1.044,.65,.74],[s*1.06,.73,.94]],.023,black)
  line([[s*.86,.92,-.58],[s*.994,.968,-.64],[s*1.087,.98,-.61]],.026,black)
  add(new T.SphereGeometry(1,12,8).scale(.147,.052,.079),color,0,s*1.086,1.001,-.61)
  // Rear lamp housings and LED signatures.
  const bumper=[]
  for(let j=0;j<=16;j++){
   const a=j*Math.PI/32,xx=.82+.18*Math.sin(a),zz=2.045+.18*Math.cos(a)
   bumper.push([[s*(xx-.07),.188,zz-.03],[s*xx,.36,zz],[s*(xx+.014),.56,zz],[s*(xx-.006),.875,zz],[s*(xx-.04),.95,zz-.04]])
  }
  sheet(bumper,color,0)
  if(!muscle)for(let j=0;j<6;j++)box(s*(.55+j*.054),.738,2.25,.021,.061,.012,red,4,0,0,-s*.32)
  box(s*.70,.733,2.219,.60,.178,.048)
  if(muscle){
   for(let x of [.55,.817])add(new T.TorusGeometry(.076,.017,6,20),red,4,s*x,.73,2.253)
  }else{
   line([[s*.11,.77,2.249],[s*.59,.776,2.25],[s*.92,.78,2.25],[s*.852,.68,2.25],[s*.60,.68,2.25]],.018,red,4)
   if(rally)line([[s*.95,.692,2.25],[s*.95,.951,2.234],[s*.865,1.16,1.76]],.029,red,4)
  }
  for(let a of [.681,.872]){
   add(new T.CylinderGeometry(.088,.088,.18,18),silver,3,s*a,.338,2.216,1.571)
   add(new T.CylinderGeometry(.073,.073,.188,18),0x020203,2,s*a,.338,2.219,1.571)
  }
  line([[s*.23,.53,-2.25],[s*.71,.57,-2.25],[s*.92,.69,-1.95]],.026,0xe7fcff,4)
  if(!muscle)box(s*.6,1.035,1.956,.043,.27,.095,black,2,-.34)
 }
 box(0,.193,2.16,1.98,.064,.24)
 box(0,.217,2.275,1.92,.018,.024,color,0)
 box(0,.558,2.227,1.32,.028,.036)
 box(0,.866,2.224,1.84,.018,.036)
 box(0,.48,0,1.871,.53,4.38,color,0)
 box(0,.731,2.175,1.956,.427,.082,color,0)
 box(0,.735,2.222,1.88,.186,.022)
 box(0,.35,2.173,1.965,.262,.127)
 for(let i=-4;i<=4;i++)box(i*.13,.234,2.21,.029,.127,.23,black,2,-.3)
 for(let i=0;i<4;i++)box(0,.641+.043*i,2.237,.78,.013,.006,0x333940)
 box(0,.495,2.242,.411,.122,.022,0x171922)
 for(let i=-2;i<=2;i++)box(i*.059,.497,2.257,.03,.064,.005,0xe2efff,3,0,0,-.26)
 box(0,.412,-2.22,1.78,.346,.052)
 box(0,.187,-2.165,1.944,.068,.259)
 if(!muscle){
  box(0,1.167,1.992,2.144,.049,.254,black,2,.08)
  for(let s of [-1,1])box(s*1.055,1.158,1.995,.038,.125,.348,black,2,.06)
 }else box(0,.964,2.116,1.962,.06,.187,black)
 if(rally)box(0,1.497,.37,1.287,.057,1.102,color,0)
 else box(0,glassTop+.023,.12,1.201,.035,.436,muscle?black:color,muscle?2:0)
 if(muscle)for(let s of [-1,1])box(s*.147,.58,2.221,.21,.103,.015,black)
 flush(g)
 // Rotating machined rims and tyres.
 for(let s of [-1,1])for(let z of [-1.42,1.42]){
  const wheel=new T.Group;wheel.position.set(.927*s,.406,z);g.add(wheel);g.wheels.push(wheel)
  add(new T.CylinderGeometry(.404,.404,.31,32),rubber,2,0,0,0,0,0,1.571)
  add(new T.TorusGeometry(.31,.02,6,32),silver,3,s*.16,0,0,0,1.571)
  add(new T.CylinderGeometry(.264,.264,.01,24),0x191a21,2,s*.157,0,0,0,0,1.571)
  for(let j=0;j<10;j++){
   const a=.62832*j;box(s*.195,.17*Math.cos(a),.17*Math.sin(a),.014,.274,.014,silver,3,a+.19)
   box(s*.174,.17*Math.cos(a),.17*Math.sin(a),.036,.278,.044,black,2,a+.19)
  }
  add(new T.CylinderGeometry(.068,.068,.052,12),black,2,s*.181,0,0,0,0,1.571)
  add(new T.CylinderGeometry(.035,.035,.018,12),color,0,s*.215,0,0,0,0,1.571);flush(wheel)
 }
 underCar(g);glow(g)
 return g
}
// Shared, locally hosted textures. Keep the basic scene available while assets load.
const art={},maps={}
async function preloadArt(loader){
 await Promise.all(['dusk','monsoon','tarmac','grove','fleet'].map(async key=>{
  if(!loader&&key==='fleet'&&renderer.isWebGLRenderer)return
  try{
   let im
   if(loader)im=await loader('lampang-rush/'+key+'.webp')
   else{
    im=new Image()
    im.src=key+'.webp'
    await im.decode()
   }
   art[key]=im
   const m=maps[key]=new T.Texture(im)
   if(key==='tarmac'){m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=Math.min(4,renderer.capabilities?.getMaxAnisotropy()||1)}
   m.needsUpdate=true
  }catch{}
 }))
 if(!loader){build();draw()}
}
function landscape(){
 const material=sky.material
 const key=wet?'monsoon':'dusk'
 material.uniforms.scenery.value=maps[key]||null
 material.uniforms.ready.value=maps[key]?1:0
}
function fogRGB(){
 const c=scene.fog.color.clone().convertLinearToSRGB()
 return new T.Vector3(c.r,c.g,c.b)
}
function asphalt(geo,coords){
 paving=true
 geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 const surface=new T.ShaderMaterial({
  uniforms:{city:{value:+(id===0)},image:{value:mirrorTexture()},asphaltMap:{value:maps.tarmac},moist:{value:+wet},mist:{value:fogRGB()}},
  vertexShader:`
  varying vec4 clip; varying vec2 q;
  varying vec3 worldP;
  void main(){q=uv;worldP=position;clip=gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`
  varying vec4 clip; varying vec2 q;
  varying vec3 worldP;
  uniform vec3 mist;
  uniform sampler2D image,asphaltMap;
  uniform float moist,city;
  void main(){
   vec3 view=normalize(worldP-cameraPosition);
   float dist=length(worldP-cameraPosition);
   float grain=texture2D(asphaltMap,q/5.).r;
   float variation=texture2D(asphaltMap,q*vec2(.13,.025)).g;
   float tracks=abs(abs(mod(q.x+2.57,5.14)-2.57)-.91);
   float side=smoothstep(6.8,8.,abs(q.x));
   float stripe=(1.-smoothstep(.03,.32,tracks))*.052;
   float light=.19+grain*.4+variation*.09-stripe-side*.1;
   float pools=smoothstep(.36,.53,variation+grain*.14);
   vec3 base=vec3(.87,.9,1.)*light;
   float shine=pow(max(0.,1.+view.y),3.);
   float sunSpot=exp(-abs(view.x-.245)*(9.+grain*21.));
   base+=vec3(1.,.69,.37)*(shine*sunSpot*(.76+grain)+shine*.26)*(1.-moist);
   base=mix(base,base*.48+vec3(.37,.51,.68)*(.16+pools*.36+shine*.64),moist);
   vec2 screen=clip.xy/clip.w*vec2(.5,-.5)+.5;
   vec2 wobble=vec2(grain-.42,variation-.42)*vec2(.019,.054);
   vec3 reflection=sqrt(max(vec3(0.),texture2D(image,screen+wobble).rgb));
   base=mix(base*.81,reflection,(.052+.136*shine+moist*(.24+.34*pools)));
   base+=vec3(1.,.45,.11)*sunSpot*shine*.28*(1.-moist);
   float shade=sin((q.y+.72*q.x)*.52)+.58*sin(q.y*2.1+.3*q.x)+.4*sin(q.y*5.3+q.x*2.);
   // Directional shadows from the track portals and the lamp posts.
   float gate=abs(mod(q.y-20.+q.x*.22+195.,390.)-195.);
   float pole=abs(mod(q.y+q.x*.35+18.,36.)-18.);
   float penumbra=1.-smoothstep(.54,1.45,gate);
   float post=(1.-smoothstep(.06,.25,pole))*smoothstep(-4.,7.,q.x);
   if(city>.5){
    float crossRoad=q.y+q.x*.29;
    float street=smoothstep(2.,7.,abs(q.x)+sin(crossRoad*.17)+.5*sin(crossRoad*.42));
    float iron=abs(mod(q.y+.17*q.x,8.)-4.);
    float bridge=step(54.,q.y)*step(q.y,126.);
    base*=1.-(.34-.17*moist)*mix(street,(1.-smoothstep(.1,.52,iron))*.72,bridge);
   }else base*=1.-(.31-.20*moist)*max(penumbra,post);
   base*=1.-smoothstep(.14,1.4,shade)*.23*smoothstep(-2.,7.,-q.x);
   gl_FragColor=vec4(mix(base,mist,1.-exp(-dist*dist*(.000042+.000051*moist))),1.);
  }`
 })
 world.add(new T.Mesh(geo,surface))
}
function plantTrees(trees){
 if(!maps.grove||!trees.length)return
 const g=new T.BufferGeometry(),p=[],uv=[],idx=[]
 for(let [x,z,h,i] of trees){
  const w=h*.49,n=p.length/3,u=(i%2)*.5,v=i<2?.5:0
  if(id===0){
   p.push(x,h<5?-1.28:-.31,-z-w,x,h<5?-1.28:-.31,-z+w,x,h,-z+w,x,h,-z-w)
   uv.push(u+.004,v+.004,u+.496,v+.004,u+.496,v+.496,u+.004,v+.496)
   idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  const base=p.length/3
  p.push(x-w,h<5?-1.28:-.31,-z,x+w,h<5?-1.28:-.31,-z,x+w,h,-z,x-w,h,-z)
  uv.push(u+.004,v+.004,u+.496,v+.004,u+.496,v+.496,u+.004,v+.496)
  idx.push(base,base+1,base+2,base,base+2,base+3)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 maps.grove.colorSpace=T.SRGBColorSpace
 world.add(new T.Mesh(g,new T.MeshBasicMaterial({map:maps.grove,alphaTest:.31,side:T.DoubleSide,color:wet?0x8cacc0:0xffdabe})))
}
function underCar(g){
 const geo=new T.PlaneGeometry(4.35,6.45)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
 varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 v;
 void main(){
  vec2 a=abs(v-.5);
  float z=length(max(a-vec2(.18,.25),0.)*vec2(4.6,6.4));
  gl_FragColor=vec4(.012,.014,.029,.87*(1.-smoothstep(.02,1.,z)));
 }`})
 const shadow=new T.Mesh(geo,m);shadow.rotation.x=-Math.PI/2;shadow.position.y=.024
 g.add(shadow);g.shadow=shadow
}
function glowTexture(){
 const c=document.createElement('canvas');c.width=c.height=96
 const ctx=c.getContext('2d'),a=ctx.createRadialGradient(48,48,0,48,48,48)
 a.addColorStop(0,'#ffffff');a.addColorStop(.21,'#ffffff79');a.addColorStop(1,'#ffffff00')
 ctx.fillStyle=a;ctx.fillRect(0,0,96,96)
 return new T.CanvasTexture(c)
}
let bloom
function glow(g){
 if(!renderer.isWebGLRenderer)return
 bloom??=glowTexture()
 for(let s of [-1,1]){
  for(let jet of [true,false]){
   const m=new T.SpriteMaterial({map:bloom,color:jet?0x29cfff:0xff1934,blending:T.AdditiveBlending,depthWrite:false})
   const o=new T.Sprite(m)
   o.position.set(.755*s,jet?.34:.738,jet?2.62:2.32)
   o.scale.set(jet?.47:.95,jet?.68:.34,1);g.add(o)
   if(jet)g.fire.push(o);else g.lamps.push(o)
  }
 }
}
