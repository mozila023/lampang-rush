const T=THREE,$=id=>document.getElementById(id),S=Math.sin,C=Math.cos,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const names='เมืองลำปาง|เกาะคา|แม่เมาะ|แจ้ห่ม|งาว|แม่ทะ|เถิน|วังเหนือ|ห้างฉัตร|เสริมงาม|แม่พริก|สบปราบ|เมืองปาน'.split('|')
const routes='โค้งริมวัง|ทางทองพระธาตุ|เนินเหมือง|ยอดเขาในหมอก|ทางตรงกลางป่า|ทุ่งยามเย็น|ช่องเขาใต้|สายน้ำเหนือ|ป่าสน|หุบเขาสีทอง|ทางใต้สุด|ทุ่งกลางดอย|โค้งแจ้ซ้อน'.split('|')
let renderer;try{
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl',{antialias:true,alpha:false})
 if(!context||!context.getParameter)throw Error('Canvas mode')
 renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false})
}catch{renderer=liteRenderer()}
let scene=new T.Scene,camera=new T.PerspectiveCamera(60,1,.08,540)
document.body.prepend(renderer.domElement)
let sun=new T.DirectionalLight(0xffdfaf,2.65);sun.position.set(45,50,-30)
scene.add(sun,new T.HemisphereLight(0xfffaff,0x918699,1.75))
const sky=new T.Mesh(new T.SphereGeometry(490,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{scenery:{value:null},ready:{value:0},daylight:{value:1},top:{value:new T.Color()},edge:{value:new T.Color()}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 top,edge;uniform float daylight,ready;uniform sampler2D scenery;
void main(){vec3 d=normalize(p);float r=distance(d,normalize(vec3(.09,.185,-1.)));
vec3 a=mix(edge,top,pow(smoothstep(.01,.62,d.y),.45));
a+=daylight*(vec3(1.,.55,.19)*(.027/(r+.016))+vec3(1.,.94,.73)*(1.-smoothstep(.054,.057,r)));
if(ready>.5){
 float yawAngle=atan(d.x,-d.z);
 vec2 uvSky=vec2(.50+.262*yawAngle,.136+.98*asin(clamp(d.y,-1.,1.)));
 a=pow(texture2D(scenery,clamp(uvSky,vec2(.001),vec2(.999))).rgb,vec3(2.2));
}
gl_FragColor=vec4(a,1.);
#include <colorspace_fragment>
}`}))
scene.add(sky);camera.layers.enable(1)
let cube=new T.BoxGeometry,cone=new T.CylinderGeometry(.02,.5,1,9),tube=new T.CylinderGeometry(.5,.5,1,20)
function chooseCar(i){
 if(i!==carId){
  scene.remove(player)
  player.traverse(part=>{
   if(part.material&&part.material!==player.coat)part.material.dispose()
   if(part.isMesh&&!part.geometry.userData.shared)part.geometry.dispose()
  })
  player.coat.dispose()
  carId=i;player=car(cars[i].paint,i);fitConcept(player)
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
paving=false;seed=137+id*79;len=1800+100*id
for(let m of [...world.children]){if(m.isInstancedMesh)m.dispose();else m.geometry.dispose();m.material.dispose();world.remove(m)}
let theme=[0,1,2,3,4,0,2,3,4,1,0,1,3][id],haze=[0xffb790,0xffdcad,0xffab83,0xc7e2ed,0xffeabd][theme]
if(wet)haze=0xadc4d6
sky.material.uniforms.daylight.value=wet?0:1;sun.intensity=wet?1.55:2.65
scene.fog=new T.FogExp2(haze,wet?.0105:.0068)
sky.material.uniforms.edge.value.set(haze);sky.material.uniforms.top.value.set(wet?0x1a3353:[0x2864ac,0x197daa,0x694287,0x27649a,0x247db9][theme])
landscape();let batches={},trees=[]
function put(x,y,z,w,h,l,c,geo=cube,angle=0,roll=0){
let key=geo.id+"_"+Math.floor(z/150), o=new T.Object3D;o.position.set(x,y,-z);o.scale.set(w,h,l);o.rotation.set(0,angle,roll);o.updateMatrix()
;(batches[key]??={geo,items:[]}).items.push([o.matrix,c])}
function strip(a,b,y,c,step=3,dash=0){
let v=[],ix=[],coords=[]
for(let t=-120;t<len+300;t+=step){let e=t+(dash||step),n=v.length/3
v.push(road(t)+a,y,-t,road(t)+b,y,-t,road(e)+a,y,-e,road(e)+b,y,-e);ix.push(n,n+1,n+2,n+1,n+3,n+2);if(a===-8)coords.push(a,t,b,t,a,e,b,e)}
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix)
if(a===-450&&maps.tarmac&&renderer.isWebGLRenderer)terrain(geo,c);else if(a===10&&renderer.isWebGLRenderer)river(geo);else if(a===-8&&maps.tarmac)asphalt(geo,coords);else world.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:c})));world.children.at(-1).layers.set(1)}
strip(-450,450,-.23,[0x29343b,0x9b9944,0xa26440,0x4c8564,0x708533][theme])
strip(-9,9,-.04,0x30394a);strip(-8,8,0,wet?0x273a50:0x363849)
if(wet&&!maps.tarmac){
 for(let lane of [-5.12,0,5.12]){
  for(let j of [-1,1])strip(lane+j*.9-.19,lane+j*.9+.19,.005,0x30485f)
 }
}
for(let s of [-1,1]){
strip(s*7.43-.08,s*7.43+.08,.014,0xfff4df)
strip(s*2.57-.07,s*2.57+.07,.013,0xe4dfcf,9,3)
strip(s*7.9-.11,s*7.9+.11,.013,0xffb328)
if(theme==0&&s==1)strip(10,75,0,0x5796ac)
}
for(let t=-60;t<len+240;t+=6){
let x=road(t)
for(let s of [-1,1]){
let p=x+s*8.6
put(p,.36,t,.15,.8,.16,0x434255)
put((road(t+6)+x)/2+s*8.6,.68,t+3,.16,.37,Math.hypot(6,road(t+6)-x)+.1,t%12?0x202536:0x30415a,cube,yaw(t+3))
const mid=(road(t+6)+x)/2+s*8.6,rail=Math.hypot(6,road(t+6)-x)
put(mid,.25,t+3,.32,.52,rail+.04,0x252834,cube,yaw(t+3))
put(mid,.9,t+3,.2,.063,rail+.04,wet?0x44edff:0xffb244,cube,yaw(t+3))
put(p-s*.11,.67,t,.045,.21,.24,0xff6534)
if(t%12===0&&Math.abs(curvature(t+15))>.003&&s*curvature(t+15)<0){
 put(p+s*.5,1.73,t,1.75,1.46,.14,0x101c30)
 for(let k of [-1,1])for(let j of [-1,1])
  put(p+s*(.48+k*.36+.11),1.73+j*.24,t-.09,.21,.77,.07,0xffcf31,cube,0,-s*j*.78)
}
if(theme===0&&s===-1&&t%12===0){
 trees.push([x-11.65,t,6.2+1.8*C(t),1])
 const runX=road(t+12)-x
 const stripLength=Math.hypot(12,runX)
 put(x-12+runX*.5,.03,t+6,6,.18,stripLength+.25,0x584742,cube,-Math.atan2(runX,12))
 put(x-12,2.57,t,.074,5.2,.074,0x362736)
 for(let j=0;j<3;j++){
  put(x-12+runX*.5,4.48+j*.28,t+6,.046,.042,stripLength+.03,0x221830,cube,-Math.atan2(runX,12))
  put(x-12+runX*j*1.47/12,3.85,t+j*1.47,.63,.86,.63,j===1?0xffbd4c:0xe53920,tube)
  put(x-12+runX*j*1.47/12,4.32,t+j*1.47,.17,.55,.17,0x292134)
 }
}
if(!(t%36)){put(p,4,t,.13,8,.13,0x273144);put(p-s*.74,8,t,1.6,.16,.42,0xfff3b8);put(p+s*.56,5.87,t,1.04,3,.08,0x112438);for(let j=0;j<3;j++)put(p+s*.56,5.5+j*.39,t-.064,.81,.2,.03,j===2?0xffffff:0x32e7fc,cube,0,.27)}
let a=x+s*(12+rand()*20),h=3+rand()*9
if(theme===0&&s===1)a+=70
if(detail.temple&&Math.abs(t-36-470*Math.round((t-36)/470))<14&&Math.sign(templeLane(36+470*Math.round((t-36)/470)))===s)a+=s*30
if(theme===0&&s===-1&&rand()<.72){
a=x-(detail.shops?31:14)-rand()*4;h+=3
put(a,h*1.3+.14,t,7.4,.32,5.5,0xe1b992)
put(a+3.49,h*.64,t,.2,h*1.3,.17,0xa87968)
put(a,h*.65,t,7,h*1.3,5,rand()<.5?0x594654:0x996958)
for(let j=1.85;j<h*1.3;j+=2.8){
 put(a+3.51,j,t,.08,1.94,4.9,0x172840)
 put(a,j,t-2.52,6.8,1.93,.09,0x23364a)
 put(a,j-.94,t,7.8,.19,5.82,0xb59b89)
 for(let k=-2;k<=2;k++){
  put(a+k*1.34,j,t-2.59,.09,2,.1,0x544857)
  if(rand()<.28)put(a+k*1.34+.5,j,t-2.58,.83,1.58,.07,0xffcb82)
 }
 put(a+3.64,j+.79,t,.12,.09,4.96,0xffba65)
}
put(a+3.99,3.22,t,1.64,.19,5.24,0xd74533,cube,0,-.23)
put(a,h*1.3+.69,t,3,1.1,2,0x56475a)
}else{
if(maps.grove){
 if(theme!==0||s===-1){
 for(let j=0;j<4;j++){
  const u=t+j*1.5
  trees.push([road(u)+s*(10.6+2*C(u*1.6)),u,2.5+1.4*S(u*2.17),Math.abs(t/6+j)%4])
 }
}
 trees.push([a,t,h+4,Math.abs(t/6)%4],[a+s*9,t+2,h+9,Math.abs(t/6+1)%4])
}else{
put(a,h*.27,t,.43,h*.54,.43,0x543633)
for(let j=0;j<3;j++)put(a,h*(.51+.18*j),t,h*(.6-.12*j),h*.49,h*(.6-.12*j),[0x174742,0x286153,0x61933f][j],cone)}
}
if(!maps.grove&&t%24===0)put(x+s*(88+rand()*70),-6,t,95,55+rand()*125,103,theme==2?0x633d57:0x324860,cone)
}}
if(theme===0){
 for(let s of [-1,1])for(let t=52;t<=124;t+=3){
  const y=1.2+7*Math.sin((t-52)*Math.PI/72),base=road(t)+s*8.25
  put(base,y/2,t,.16,y,.16,0xe1cbbc)
  if(y>6&&t%12===1){
   put(road(t),y,t,16.6,.34,.55,0xefe7cf)
   put(road(t),y-.2,t,16,.08,.21,0x86fcff)
  }
  if(t===124)continue
  const dy=7*Math.sin((t-49)*Math.PI/72)+1.2-y,dx=road(t+3)-road(t)
  const run=Math.hypot(3,dx)
  let bar=new T.Object3D
  bar.position.set(base+dx/2,y+dy/2,-t-1.5)
  bar.scale.set(.44,.53,Math.hypot(run,dy)+.08)
  bar.rotation.set(Math.atan2(dy,run),-Math.atan2(dx,3),0,'YXZ')
  bar.updateMatrix()
  batches[cube.id+'_0'].items.push([bar.matrix,0xffecd0])
 }
}
// Cabled gateway with illuminated ribs.
for(let t=20;t<len-100;t+=390){
 const center=road(t)
 for(let s of [-1,1]){
  put(center+s*9.45,4.1,t,.84,9.2,1.25,0x192138,cube,0,s*.22)
  put(center+s*9.45,4.1,t-.65,.18,9.1,.04,0x52f6ff,cube,0,s*.22)
  for(let i=0;i<3;i++)put(center+s*(7-i*.62),8.32,t-.7,.32,.85,.09,0xffc419,cube,0,-.28)
 }
 put(center,8.35,t,17.8,1.1,1.32,0x101829)
 put(center,7.74,t,17.2,.12,1.23,0x74faff)
 for(let i=-4;i<=4;i++)put(center+i*.88,8.34,t-.68,.62,.17,.12,0xedffff)
}
plantTrees(trees);streetscape()
for(let t=36;t<len+100;t+=470){
let x=road(t)+(t===36?1:t%940===36?1:-1)*(theme===0?24:19)
if(detail.temple){
 const bank=road(t)+templeLane(t)
 for(let k=0;k<5;k++)put(bank,.15+k*.3,t,25-k*.48,.35,25-k*.48,k%2?0xbd8246:0x4e3430)
 for(let s of [-1,1]){
  put(bank+s*10.7,2.05,t-10.54,.58,1.72,.58,0xdfc49b)
  put(bank+s*10.7,3.42,t-10.54,.81,1.21,.81,0xffb63a,cone)
  trees.push([bank+s*10.7,t+6,13,1])
 }
 continue
}
put(x,0,t,16,2.8,15,0x402732)
for(let k=0;k<4;k++)put(x,1.35+k*.21,t,16-k*.7,.19,15-k*.7,k%2?0x905335:0xffdaad)
for(let s of [-1,1])for(let f of [-1,1]){
 put(x+s*6.3,2.81,t+f*5.9,1.8,1.74,1.8,0xf9d9b8)
 put(x+s*6.3,4.73,t+f*5.9,2.21,2.68,2.21,0xd79732,cone)
}
for(let j=0;j<6;j++)put(x,2.24+j*.85,t,11.6-j,.14,11.6-j,0xffdb77,tube)
for(let j=0;j<6;j++)put(x,1.8+j*.85,t,11-j,.93,11-j,j%2?0xffba26:0xc17818,tube)
put(x,8.5,t,7,6,7,0xc68019,cone)
for(let j=0;j<11;j++)put(x,10+j*.37,t,2.72-j*.21,.285,2.72-j*.21,0xeaa52a,tube)
put(x,15,t,.77,4,.77,0xffcf38,cone)
}
for(let s of [-1,1])put(road(len)+s*8,4,len,.5,8,.5,0x132030)
for(let i=0;i<32;i++)for(let j=0;j<3;j++)put(road(len)-7.75+i*.5,7+j*.5,len,.5,.5,.46,(i+j)%2?0xffffff:0x111111)
for(let {geo,items} of Object.values(batches)){
let m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),items.length)
items.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,new T.Color(col))});world.add(m)}
}
const overlay=$('fx'),fx=overlay.getContext('2d'),mapCtx=$('map').getContext('2d')
let medals={},peakSpeed=0,recordKey=()=> 'rush52-v6-'+(wet?'wet-':'dry-')+id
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
function jetTrails(w,h,t){
 fx.save()
 fx.globalCompositeOperation='lighter'
 for(const s of [-1,1]){
  const project=z=>new T.Vector3((player.detailed?.72:.77)*s,player.detailed?.29:.34,z).applyMatrix4(player.matrixWorld).project(camera)
  const a=project(player.detailed?1.94:2.27),b=project(3.14+.13*S(t*55)+thrust*.47)
  const X=(a.x+1)*w/2,Y=(1-a.y)*h/2,U=(b.x+1)*w/2,V=(1-b.y)*h/2
  const span=Math.min(w,h)*.026
  const grad=fx.createLinearGradient(X,Y,U,V)
  grad.addColorStop(0,'#ffffff');grad.addColorStop(.26,surge?'#ff88ff':'#49eaff')
  grad.addColorStop(1,surge?'#bf18ff00':'#006aff00')
  fx.fillStyle=grad;fx.shadowBlur=16;fx.shadowColor=surge?'#fa17ff':'#00caff'
  for(let j of [-1,1]){
   const a=X+j*span*.41,b=U+j*span*.19
   fx.beginPath();fx.moveTo(a-span*.46,Y)
   fx.quadraticCurveTo(a,Y-span*.65,a+span*.46,Y)
   fx.quadraticCurveTo(a+span*.48+(b-a)*.42,Y+(V-Y)*.42,b,V)
   fx.quadraticCurveTo(a-span*.48+(b-a)*.42,Y+(V-Y)*.42,a-span*.46,Y);fx.fill()
  }
 }
 fx.restore()
}
function effects(){
 const w=overlay.width,h=overlay.height,racing=mode==='hud',t=racing?elapsed:0
 fx.clearRect(0,0,w,h)
 if(racing)radar()
 if(renderer.isWebGLRenderer){
  const shade=fx.createRadialGradient(w*.5,h*.45,h*.28,w*.5,h*.46,Math.hypot(w,h)*.57)
  shade.addColorStop(0,'#06132b00');shade.addColorStop(1,'#060d25a3')
  fx.fillStyle=shade;fx.fillRect(0,0,w,h)
  if(!wet){
   const spot=camera.position.clone().add(new T.Vector3(.293,.245,-1)).project(camera)
   const a=(1+spot.x)*.5*w,b=(1-spot.y)*.5*h
   const glow=fx.createRadialGradient(a,b,0,a,b,h*.59)
   glow.addColorStop(0,'#ffeeadce');glow.addColorStop(.16,'#ffb95762')
   glow.addColorStop(.47,'#ff963529');glow.addColorStop(1,'#ff772000')
   fx.globalCompositeOperation='screen';fx.fillStyle=glow;fx.fillRect(0,0,w,h);fx.globalCompositeOperation='source-over'
  }
 }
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
  if(renderer.isWebGLRenderer)jetTrails(w,h,t)
  fx.strokeStyle=surge?'#ff97ffad':'#a2faff77';fx.beginPath()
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
g.coat.uniforms.rain.value=+wet
g.coat.uniforms.panorama.value=maps[wet?"monsoon":"dusk"]||null
g.coat.uniforms.loaded.value=+!!g.coat.uniforms.panorama.value
g.coat.uniforms.mist.value.copy(fogRGB())
g.coat.uniforms.brakeLight.value=g===player&&mode==='hud'&&(keys.B||keys.H)?1:0
g.rotation.y=yaw(t)+angle
if(g.shadow){
 g.shadow.quaternion.copy(g.quaternion).invert()
 g.shadow.rotateY(yaw(t)+angle);g.shadow.rotateX(-Math.PI/2)
}
g.position.set(road(t)+offset,0, -t);g.fire.forEach(f=>f.visible=g===player&&boost)}
function draw(){
let p=portrait
camera.clearViewOffset()
if(!['hud','pause','end'].includes(mode)){
player.rotation.set(0,0,0);place(player,0,0)
camera.position.set(p?3.94:4.08,p?2.42:1.54,p?5.48:5.06)
camera.fov=p?86:Math.max(40,63/camera.aspect);camera.lookAt(0,p?.85:.81,0)
if(!p)camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.196,0,innerWidth,innerHeight)
}else{
player.rotation.x=pitch;player.rotation.z=roll
place(player,d,x,-heading)
for(let b of bots)place(b,b.t,b.lane)
for(let g of [player,...bots])for(let wheel of g.wheels){
 wheel.rotation.order='YXZ';wheel.rotation.x=-(g===player?d:g.t)/.405
 wheel.rotation.y=wheel.position.z<0&&g===player?-steering*.21:0
}
for(let m of player.lamps)m.material.opacity=keys.B||keys.H?1:.53
camera.position.set(road(d-6.88)+x*.83+driftAngle*.95,2.69-.4*thrust+shock*.13*S(elapsed*93),-d+6.88)
camera.lookAt(road(d+11)+x*.53,.86,-d-11);camera.rotateZ(-roll*.44-driftAngle*.048);camera.fov=(p?74:56)+v*.093+thrust*6.4}
for(const o of landmarks)o.visible=Math.abs(o.position.z-camera.position.z)<(portrait?70:100)
for(let m of world.children)if(m.isInstancedMesh){if(!m.boundingSphere)m.computeBoundingSphere();m.visible=Math.abs(m.boundingSphere.center.z-camera.position.z)<260}sky.position.copy(camera.position);camera.updateProjectionMatrix();renderMirror();renderer.render(scene,camera);effects()}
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
$('feedback').textContent=surge?'OVERDRIVE':prime&&!keys.H&&fuel>=15?'NITRO  •  กดเลย!':draft>.55&&!boost?'SLIPSTREAM  +13%/s':drifting?'DRIFT  '+Math.floor(driftChain)+' m':elapsed<0&&wet?'ถนนเปียก • เบรกให้เร็วขึ้น':''

$('advice').textContent=elapsed<0?'เร่งอัตโนมัติ':advice.peak&&v>advice.limit+1?(advice.peak>0?'↱ ขวา':'↰ ซ้าย')+' • เบรก '+Math.round(advice.limit*3.6):slip>.24?'ยางลื่น':boost?'NITRO':''
$('feedback').style.color=surge?'#ffc1ff':prime?'#fff38a':'#93edff'
$('N').classList.toggle('primed',prime>0&&fuel>=15||surge>0)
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
onresize=size;overlay.width=innerWidth;overlay.height=innerHeight;select(0);size();if(typeof Image!=="undefined"&&Image.prototype.decode)preloadArt();loadDetails();requestAnimationFrame(frame)
