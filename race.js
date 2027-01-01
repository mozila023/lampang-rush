const T=THREE,$=id=>document.getElementById(id),S=Math.sin,C=Math.cos,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const names='เมืองลำปาง|เกาะคา|แม่เมาะ|แจ้ห่ม|งาว|แม่ทะ|เถิน|วังเหนือ|ห้างฉัตร|เสริมงาม|แม่พริก|สบปราบ|เมืองปาน'.split('|')
const routes='โค้งริมวัง|ทางทองพระธาตุ|เนินเหมือง|ยอดเขาในหมอก|ทางตรงกลางป่า|ทุ่งยามเย็น|ช่องเขาใต้|สายน้ำเหนือ|ป่าสน|หุบเขาสีทอง|ทางใต้สุด|ทุ่งกลางดอย|โค้งแจ้ซ้อน'.split('|')
let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false})}catch{renderer=liteRenderer()}
let scene=new T.Scene,camera=new T.PerspectiveCamera(60,1,.08,540)
document.body.prepend(renderer.domElement)
let sun=new T.DirectionalLight(0xffdfaf,2.65);sun.position.set(45,50,-30)
scene.add(sun,new T.HemisphereLight(0xfffaff,0x918699,1.75))
const sky=new T.Mesh(new T.SphereGeometry(490,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{daylight:{value:1},top:{value:new T.Color()},edge:{value:new T.Color()}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 top,edge;uniform float daylight;
void main(){vec3 d=normalize(p);float r=distance(d,normalize(vec3(.09,.185,-1.)));
vec3 a=mix(edge,top,pow(smoothstep(.01,.62,d.y),.45));
a+=daylight*(vec3(1.,.55,.19)*(.027/(r+.016))+vec3(1.,.94,.73)*(1.-smoothstep(.054,.057,r)));
gl_FragColor=vec4(a,1.);
#include <colorspace_fragment>
}`}))
scene.add(sky)
let cube=new T.BoxGeometry,cone=new T.CylinderGeometry(.02,.5,1,9),tube=new T.CylinderGeometry(.5,.5,1,20)
function car(color,model=0){
let g=new T.Group;g.model=model;scene.add(g)
function part(x,y,z,w,h,l,c,geo=cube,rot=0,lit=false){
let m=new T.Mesh(geo,lit?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:55,specular:0x555566}))
m.position.set(x,y,z);m.scale.set(w,h,l);m.rotation.x=rot;g.add(m);return m}
const dark=0x10121b,glass=0x182a43
function hull(rows,col){
let a=[],idx=[]
for(let [z,w,y,k] of rows){let n=a.length/3;a.push(-w,y,z,-w*.84,k,z,w*.84,k,z,w,y,z)
if(n)for(let j=n;j<n+3;j++)idx.push(j-4,j,j+1,j-4,j+1,j-3)}
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setIndex(idx);geo.computeVertexNormals()
let m=part(0,0,0,1,1,1,col,geo);m.material.side=T.DoubleSide}
hull([[-2.3,.94,.35,.53],[-1.55,1.09,.64,.83],[-.55,1,.58,.79],[.6,1.04,.64,.84],[1.45,1.14,.64,.99],[2.2,1.07,.56,.94]],color)
hull([[-1.12,.94,.66,.74],[-.26,.84,.81,1.3],[.51,.86,.82,1.32],[1.64,.98,.78,.91]],glass)
if(model===1){
 part(0,1.03,.52,1.59,.74,1.71,glass)
 part(0,1.41,.5,1.66,.08,1.9,color)
 part(0,1.07,1.49,1.64,.56,.47,glass,cube,-.33)
 part(0,1.425,1.42,1.95,.065,.38,dark)
 part(0,.96,1.87,1.8,.19,.57,color)
 for(let side of [-1,1]){
  part(.82*side,1.1,1.48,.08,.69,.14,color,cube,-.38)
  part(.62*side,1.49,.32,.07,.08,1.3,dark)
  part(1.11*side,.28,1.88,.24,.4,.06,dark)
 }
}else{
 part(0,1.313,.14,1.44,.052,.85,color)
 if(model===2)for(let side of [-1,1]){
  part(.18*side,1.345,.14,.23,.02,.85,dark)
  part(.18*side,.99,1.89,.23,.04,.66,dark,cube,.06)
  part(.18*side,.84,2.235,.23,.19,.02,dark)
 }
}
part(0,.47,0,1.95,.48,4.38,color);part(0,.23,0,2.07,.13,4.52,dark)
part(0,.76,2.16,2.1,.36,.14,color);part(0,.67,2.24,2.04,.234,.045,dark)
part(0,.71,2.272,1.95,.036,.026,0xff163c,cube,0,true)
part(0,.345,2.2,1.8,.25,.16,dark)
part(0,.443,2.29,.44,.155,.02,0xe6e4dc)
if(model===0)part(0,1.145,2,2.29,.055,.28,dark,cube,-.09)
if(model===2)part(0,1.014,2.14,2.12,.055,.17,dark,cube,-.12)
for(let i=-3;i<=3;i++)part(i*.14,.23,2.25,.032,.15,.24,dark,cube,.2)
if(!model)for(let i=0;i<5;i++)part(0,1.25-i*.055,.8+i*.153,1.29,.045,.07,dark)
g.fire=[];g.spokes=[];g.lamps=[]
for(let s of [-1,1]){
if(!model)part(.62*s,1.02,1.96,.055,.24,.12,dark)
part(1.01*s,.48,0,.09,.45,1.86,color)
part(1.052*s,.48,.48,.03,.32,.58,dark,cube,-.2)
part(.82*s,1.07,1.07,.13,.094,1.34,color,cube,.34)
part(1.06*s,.95,-.59,.27,.105,.19,color)
if(model===1)g.lamps.push(part(s*.91,.77,2.286,.115,.33,.03,0xff2541,cube,0,true))
else if(model===2)for(let offset of [.58,.87])g.lamps.push(part(s*offset,.662,2.284,.196,.04,.196,0xff2541,tube,1.571,true))
else for(let i=0;i<3;i++)g.lamps.push(part(s*(.62+i*.139),.677,2.277,.086,.142,.032,0xff2541,cube,0,true));if(!model)for(let light of g.lamps)light.rotation.z=-.32*Math.sign(light.position.x)
for(let z of [-1.45,1.46]){
for(let [x,d,w,c] of [[.97,.81,.32,0x090a0e],[1.136,.56,.02,0x79808c],[1.15,.45,.02,dark]]){
let m=part(s*x,.409,z,d,w,d,c,tube);m.rotation.z=Math.PI/2}
for(let i=0;i<5;i++)g.spokes.push(part(1.16*s,.409,z,.02,.47,.034,0x9da1ae,cube,i*.628))}
for(let x of [.65,.86]){
part(s*x,.356,2.29,.18,.15,.18,0x777988,tube,1.571)
part(s*x,.356,2.315,.14,.15,.14,dark,tube,1.571)
g.fire.push(part(s*x,.356,2.87,.21,1.2,.21,0x48eaff,cone,1.571,true))}
}
let shadow=part(0,.016,0,2.5,.018,4.68,0x101322,cube,0,true);shadow.material.transparent=true;shadow.material.opacity=.69
return g}
function chooseCar(i){
 if(i!==carId){
  scene.remove(player)
  for(let part of player.children){
   part.material.dispose()
   if(![cube,tube,cone].includes(part.geometry))part.geometry.dispose()
  }
  carId=i;player=car(cars[i].paint,i)
  try{localStorage.setItem('lampangCar',i)}catch{}
 }
 garageLabel()
}
let player=car(cars[carId].paint,carId),bots=[0xf73549,0x18aeff,0xeeeeff,0x9829ff].map((paint,i)=>car(paint,[2,1,0,0][i]))
let world=new T.Group;scene.add(world)
let id=0,len,seed,mode='menu',portrait
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function road(t){let u=Math.max(0,t-32)*.68,k=id+1;return (1-Math.exp(-u*u/7800))*(28*S(u/(68+k*2)+k)+11*S(u/(36+k%5*4))+17*C(u/119+k*2))}
function yaw(t){return -Math.atan((road(t+1)-road(t-1))/2)}
function build(){
seed=137+id*79;len=1800+100*id
for(let m of [...world.children]){if(m.isInstancedMesh)m.dispose();else m.geometry.dispose();m.material.dispose();world.remove(m)}
let theme=[0,1,2,3,4,0,2,3,4,1,0,1,3][id],haze=[0xffb790,0xffdcad,0xffab83,0xc7e2ed,0xffeabd][theme]
if(wet)haze=0xadc4d6
sky.material.uniforms.daylight.value=wet?0:1;sun.intensity=wet?1.55:2.65
scene.fog=new T.FogExp2(haze,wet?.0105:.0068)
sky.material.uniforms.edge.value.set(haze);sky.material.uniforms.top.value.set(wet?0x1a3353:[0x2864ac,0x197daa,0x694287,0x27649a,0x247db9][theme])
let batches={}
function put(x,y,z,w,h,l,c,geo=cube,angle=0,roll=0){
let key=geo.id+"_"+Math.floor(z/150), o=new T.Object3D;o.position.set(x,y,-z);o.scale.set(w,h,l);o.rotation.set(0,angle,roll);o.updateMatrix()
;(batches[key]??={geo,items:[]}).items.push([o.matrix,c])}
function strip(a,b,y,c,step=3,dash=0){
let v=[],ix=[]
for(let t=-120;t<len+300;t+=step){let e=t+(dash||step),n=v.length/3
v.push(road(t)+a,y,-t,road(t)+b,y,-t,road(e)+a,y,-e,road(e)+b,y,-e);ix.push(n,n+1,n+2,n+1,n+3,n+2)}
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix)
world.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:c})))}
strip(-450,450,-.17,[0x648477,0x9b9944,0xa26440,0x4c8564,0x708533][theme])
strip(-9,9,-.04,0x87858a);strip(-8,8,0,wet?0x273a50:0x363849)
if(wet){
 for(let lane of [-5.12,0,5.12]){
  for(let j of [-1,1])strip(lane+j*.9-.19,lane+j*.9+.19,.005,0x30485f)
 }
}
for(let s of [-1,1]){
strip(s*7.43-.08,s*7.43+.08,.014,0xfff4df)
strip(s*2.57-.07,s*2.57+.07,.013,0xe4dfcf,9,3)
strip(s*7.9-.11,s*7.9+.11,.013,0xffb328)
if(theme==0&&s==1)strip(10,75,-.09,0x5796ac)
}
for(let t=-60;t<len+240;t+=6){
let x=road(t)
for(let s of [-1,1]){
let p=x+s*8.6
put(p,.36,t,.15,.8,.16,0x434255)
put((road(t+6)+x)/2+s*8.6,.68,t+3,.16,.37,Math.hypot(6,road(t+6)-x)+.1,t%12?0xfff2cf:0xc4412d,cube,yaw(t+3))
if(!(t%36)){put(p,4,t,.13,8,.13,0x273144);put(p-s*.74,8,t,1.6,.16,.42,0xfff3b8);put(p+s*.56,5.87,t,1.04,2,.08,t%72?0xffbb00:0x19365a)}
let a=x+s*(12+rand()*20),h=3+rand()*9
if(theme===0&&s===1)a+=70
if(theme===0&&s===-1&&rand()<.62){
put(a,h*.65,t,7,h*1.3,5,rand()<.5?0xb68573:0xffe2bb)
for(let j=2;j<h*1.3;j+=2.5)put(a+3.51,j,t,.06,1.32,4,0x304361)
}else{
put(a,h*.27,t,.43,h*.54,.43,0x543633)
for(let j=0;j<3;j++)put(a,h*(.51+.18*j),t,h*(.6-.12*j),h*.49,h*(.6-.12*j),[0x174742,0x286153,0x61933f][j],cone)}
if(t%24===0)put(x+s*(88+rand()*70),-6,t,95,55+rand()*125,103,theme==2?0x633d57:0x324860,cone)
}}
for(let t=28;t<len+100;t+=200){
let x=road(t)+(t===28?1:t%400===28?1:-1)*(theme===0?24:19)
put(x,0,t,15,3,14,0x834e37)
for(let j=0;j<6;j++)put(x,1.8+j*.85,t,11-j,.93,11-j,j%2?0xffba26:0xc17818,tube)
put(x,9,t,7,7,7,0xffb720,cone);put(x,14,t,1.6,8,1.6,0xffcf38,cone)
}
for(let s of [-1,1])put(road(len)+s*8,4,len,.5,8,.5,0x132030)
for(let i=0;i<32;i++)for(let j=0;j<3;j++)put(road(len)-7.75+i*.5,7+j*.5,len,.5,.5,.46,(i+j)%2?0xffffff:0x111111)
for(let {geo,items} of Object.values(batches)){
let m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),items.length)
items.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,new T.Color(col))});world.add(m)}
}
const overlay=$('fx'),fx=overlay.getContext('2d'),mapCtx=$('map').getContext('2d')
let medals={},peakSpeed=0,recordKey=()=> 'rush52-v3-'+(wet?'wet-':'dry-')+id
try{medals=JSON.parse(localStorage.rushAwards||'{}')||{}}catch{}
function medal(i){
 const place=medals[(wet?'wet':'dry')+i]
 return place?['','🥇','🥈','🥉','อันดับ 4','อันดับ 5'][place]:''
}
function weatherButton(){
 $('weather').setAttribute('aria-pressed',String(wet))
 $('weather').innerHTML='<svg viewBox="0 0 24 24">'+(wet?'<path d="M6 14a4 4 0 0 1 0-8 6 6 0 0 1 12 2 3 3 0 0 1 0 6ZM7 16l-2 5M13 16l-2 5M19 16l-2 5"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>')+'</svg>'+(wet?'ฝนตก':'แดดออก')+' ⇄'
}
$('weather').onclick=()=>{wet=!wet;select(id)}
function radar(){
 const m=mapCtx
 m.clearRect(0,0,200,220)
 // Fit the upcoming 240 m and preserve vehicle offsets from the centre line.
 const end=Math.min(len,d+240),base=road(d)
 let span=38
 for(let a=d;a<end;a+=8)span=Math.max(span,Math.abs(road(a)-base))
 const scale=76/span
 const point=(t,lane=0)=>[100+scale*(road(t)-base)+lane*2.45,192-(t-d)*.72]
 m.beginPath();m.moveTo(...point(d-32))
 for(let t=d-24;t<end;t+=4)m.lineTo(...point(t))
 m.lineTo(...point(end));m.lineJoin='round'
 m.strokeStyle='#a0c3dc';m.lineWidth=42;m.stroke()
 m.strokeStyle='#243c54';m.lineWidth=36;m.stroke()
 m.setLineDash([6,7]);m.strokeStyle='#94b1ca';m.lineWidth=2;m.stroke();m.setLineDash([])
 if(end===len){let [cx,cy]=point(end);m.fillStyle='#fff';m.fillRect(cx-22,cy,44,6)}
 for(let b of bots){
  if(b.t<d-32||b.t>end||b.finish)continue
  m.beginPath();m.arc(...point(b.t,b.lane),6,0,Math.PI*2)
  m.fillStyle='#ff6170';m.fill()
 }
 m.save();m.translate(...point(d,x));m.rotate(heading-yaw(d));m.beginPath()
 m.moveTo(0,-17);m.lineTo(12,11);m.lineTo(0,6);m.lineTo(-12,11);m.closePath()
 m.lineWidth=3;m.strokeStyle='#121929';m.stroke();m.fillStyle='#ffe027';m.fill();m.restore()
}
function effects(){
 const w=overlay.width,h=overlay.height,racing=mode==='hud',t=racing?elapsed:0
 fx.clearRect(0,0,w,h)
 if(racing)radar()
 if(wet){
  let shade=fx.createLinearGradient(0,0,0,h)
  shade.addColorStop(0,'#11264573');shade.addColorStop(.58,'#609ec311');shade.addColorStop(1,'#497b9a49')
  fx.fillStyle=shade;fx.fillRect(0,0,w,h)
  fx.strokeStyle='#d1edff62';fx.lineWidth=1;fx.beginPath()
  for(let i=1;i<=125;i++){
   let y=((i*73.7+t*(550+i*3))%h+h)%h
   let a=(i*177.13-y*.19+w)%w,l=6+i%13+(racing?v*.12:0)
   fx.moveTo(a,y);fx.lineTo(a-l*.19,y+l)
  }
  fx.stroke()
 }
 if(!racing)return
 if(boost){
  fx.strokeStyle='#a2faff99';fx.beginPath()
  for(let i=0;i<42;i++){
   let theta=i*2.4,q=.32+((t*1.2+i*1.67)%1)*.25
   let a=C(theta)*w,b=S(theta)*h
   fx.moveTo(w*.5+a*q,h*.45+b*q);fx.lineTo(w*.5+a*(q+.08),h*.45+b*(q+.08))
  }
  fx.stroke()
 }
 if(drifting||wet&&v>12){
  const center=w*.5+x*.025*Math.min(w,h),radius=Math.min(w,h)*.13
  fx.fillStyle=drifting?'#fff8df34':'#badff925'
  for(let i=0;i<40;i++){
   let q=(t*2+i*.173)%1,side=i%2?1:-1
   fx.beginPath();fx.arc(center+radius*side*(1+q*(1.4+S(i*11))),h*((portrait?.62:.83)+q*.25),radius*(.025+.18*q),0,Math.PI*2);fx.fill()
  }
 }
 if(shock>.2){fx.fillStyle='rgba(255,85,31,'+shock*.19+')';fx.fillRect(0,0,w,h)}
}

let d,v,x,vx,fuel,elapsed,boost,keys={},sound=false,ctx,gain,osc
function size(){
overlay.width=innerWidth;overlay.height=innerHeight;portrait=innerWidth<innerHeight;camera.aspect=innerWidth/innerHeight
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1750000/innerWidth/innerHeight)))
renderer.setSize(innerWidth,innerHeight);draw()}
function place(g,t,offset,angle=0){
g.position.set(road(t)+offset,0,-t);g.rotation.y=yaw(t)+angle;g.fire.forEach(f=>f.visible=g===player&&boost)}
function draw(){
let p=portrait
if(!['hud','pause','end'].includes(mode)){
player.rotation.set(0,0,0);place(player,0,0)
camera.position.set(p?3.45:4.45,p?2.55:2.21,p?6.55:5.24)
camera.fov=p?74: 46;camera.lookAt(p?0:-2.43,p?1.88:1.29,p?0:1.35)
}else{
place(player,d,x,-heading)
player.rotation.x=pitch;player.rotation.z=roll
for(let b of bots)place(b,b.t,b.lane)
player.spokes.forEach((m,i)=>m.rotation.x=i*.628-d/.405)
for(let m of player.lamps)m.material.color.set(keys.B||keys.H?0xffddd0:0xff2541)
camera.position.set(road(d-7.1)+x*.77,3.48+shock*.13*S(elapsed*93),-d+7.1)
camera.lookAt(road(d+11)+x*.53,1.05,-d-11);camera.fov=(p?74:57)+v*.08+(boost?7:0)}
for(let m of world.children)if(m.isInstancedMesh){if(!m.boundingSphere)m.computeBoundingSphere();m.visible=Math.abs(m.boundingSphere.center.z-camera.position.z)<400}sky.position.copy(camera.position);camera.updateProjectionMatrix();renderer.render(scene,camera);effects()}
function showScreen(m){mode=m;$('nav').hidden=['grid','cup','garage','end','pause'].includes(m);$('weather').hidden=m!=='menu';for(let a of ['menu','hud','grid','pause','end','cup','garage'])$(a).hidden=a!==m
$('shade').hidden=m!=='menu';$('stopBtn').hidden=m!=='hud'
if(m!=='hud'){clearKeys();keys={};if(gain)gain.gain.value=0}}
function select(n){
round=-1;garageLabel();id=(n+13)%13;weatherButton();showScreen('menu');boost=false;bots.forEach(b=>b.visible=false);build()
$('district').innerHTML=names[id]+' '+medal(id)+'<span>'+String(id+1).padStart(2,'0')+' / 13　·　'+routes[id]+'　·　'+(len/1000).toFixed(1)+' กม.</span>';draw()}
$('prev').onclick=()=>select(id-1);$('next').onclick=()=>select(id+1)
$('district').onclick=()=>{showScreen('grid');$('list').replaceChildren()
names.forEach((name,i)=>{let el=document.createElement('button');el.innerHTML=name+'<span>'+((1800+i*100)/1000).toFixed(1)+' กม.　'+medal(i)+'</span>';if(i===id)el.className='yellow';el.onclick=()=>select(i);$('list').append(el)})}
$('back').onclick=()=>showScreen('menu')
function start(){
resetDynamics();peakSpeed=0;d=v=x=vx=0;elapsed=-3;boost=false;fuel=100;keys={}
bots.forEach((b,i)=>{b.speed=b.lateralSpeed=b.planAt=0;b.visible=true;b.t=5+Math.floor(i/2)*8;b.lane=i%2?4.6:-4.6;b.finish=0;place(b,b.t,b.lane)})
$('cupStage').textContent=round<0?'':'CUP　'+(round+1)+'/13'
$('earned').textContent=''
$('retry').hidden=round>=0
$('advance').textContent=round>=0?'ดูตารางคะแนน ❯':'สนามถัดไป ❯'
$('track').textContent=names[id]+(wet?' • ฝน':'');showScreen('hud');tick(0);instruments()}
$('start').onclick=()=>{round=-1;start()}
$('garageBtn').onclick=()=>openGarage(false)
$('tourBtn').onclick=openTour
$('cupCar').onclick=()=>openGarage(true)
$('cupGo').onclick=beginRound
$('exitGarage').onclick=()=>fromTour?openTour():select(id)
$('exitCup').onclick=()=>select(id)
document.querySelectorAll('.home').forEach(e=>e.onclick=()=>select(id))
document.querySelectorAll('.again').forEach(e=>e.onclick=start)
$('advance').onclick=()=>{if(round>=0)return openTour();select(id+1);start()}
function pause(){if(mode==='hud')showScreen('pause');clearKeys()}
$('stopBtn').onclick=pause;$('resume').onclick=()=>showScreen('hud')
window.onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();await window.screen.orientation.lock('landscape')}}catch{}}
function audioIcon(){$('audioBtn').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z '+(sound?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M15 9L22 16M15 16L22 9')+'"/></svg>'}
audioIcon()
$('audioBtn').onclick=()=>{
if(!ctx){ctx=new AudioContext;gain=ctx.createGain();gain.gain.value=0;osc=ctx.createOscillator();osc.type='triangle';osc.connect(gain).connect(ctx.destination);osc.start()}
ctx.resume();sound=!sound;audioIcon();if(!sound)gain.gain.value=0}
function press(k,on){if(!k)return;keys[k]=on;$(k).classList.toggle('held',on)}
function clearKeys(){for(let k of 'LRBNH')press(k,false)}
for(let k of 'LRBNH'){let b=$(k);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(k,true)}
b.onpointerup=b.onlostpointercapture=b.onpointercancel=()=>press(k,false)}
let map={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowDown:'B',KeyS:'B',Space:'N',ShiftLeft:'H',ShiftRight:'H',KeyH:'H'}
onkeydown=e=>{if(e.code==='Escape')pause();if(mode==='hud'&&map[e.code]){e.preventDefault();press(map[e.code],true)}}
onkeyup=e=>press(map[e.code],false)
oncontextmenu=()=>false
function tick(dt){
elapsed+=dt
let t=Math.max(0,elapsed)
if(elapsed>=0){
dynamics(dt);opponents(dt,t);peakSpeed=Math.max(peakSpeed,v)
}
}
function instruments(){
let t=Math.max(0,elapsed)
let advice=ahead(d,v,cars[carId])
$('feedback').textContent=drifting?'DRIFT  '+Math.floor(driftChain)+' m':elapsed<0&&wet?'ถนนเปียก • เบรกให้เร็วขึ้น':''

$('advice').textContent=elapsed<0?'เร่งอัตโนมัติ':advice.peak&&v>advice.limit+1?(advice.peak>0?'↱ ขวา':'↰ ซ้าย')+' • เบรก '+Math.round(advice.limit*3.6):slip>.24?'ยางลื่น':boost?'NITRO':''
$('grip').style.width=Math.round(100*gripUsed)+'%'
$('grip').style.background=slip>.15?'#ff5146':gripUsed>.89?'#ffd231':'#55f6dc'
let rank=1+bots.filter(b=>b.t>d||b.finish).length
$('rank').textContent=rank;$('km').textContent=Math.round(v*3.6);$('fuel').value=fuel;$('prog').value=d/len;$('clock').textContent=t.toFixed(2)+' s'
$('count').textContent=elapsed<0?Math.ceil(-elapsed):t<.75?'GO!':''
if(sound){gain.gain.value=.052;osc.frequency.value=52+v*1.6+(v%15)*3+(boost?60:0)}
if(d>=len&&mode==='hud'){
recordRound(rank)
showScreen('end');$('result').textContent=names[id]+'　อันดับ '+rank+' / 5'
let best=t,awardKey=(wet?'wet':'dry')+id
medals[awardKey]=Math.min(medals[awardKey]||5,rank)
$('details').innerHTML=cars[carId].name+' · '+(wet?'ถนนเปียก':'ถนนแห้ง')+' · สูงสุด '+Math.round(peakSpeed*3.6)+' กม./ชม.<br>ดริฟต์ '+Math.floor(driftMeters)+' ม.　ไนโตร +'+Math.round(driftBonus)+'%'
try{localStorage.rushAwards=JSON.stringify(medals);let k=recordKey();best=Math.min(t,+localStorage[k]||Infinity);localStorage[k]=best}catch{}
$('record').textContent='เวลา '+t.toFixed(2)+' วิ　ดีที่สุด '+best.toFixed(2)+' วิ'}}
let last=0
function frame(now){let dt=Math.min(.12,(now-last)/1000);last=now
if(mode==='hud'){accumulator+=dt;while(accumulator>=stepTime&&d<len){tick(stepTime);accumulator-=stepTime}draw();instruments()}
requestAnimationFrame(frame)}
onresize=size;overlay.width=innerWidth;overlay.height=innerHeight;select(0);size();requestAnimationFrame(frame)
