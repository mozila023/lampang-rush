function liteRenderer(){
const cv=document.createElement('canvas'),c=cv.getContext('2d')
let w=innerWidth,h=innerHeight
function poly(col,...a){c.fillStyle=col;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function rect(col,...a){c.fillStyle=col;c.fillRect(...a)}
function vehicle(g,X,Y,W,side){
c.save();c.translate(X,Y);if(g===player&&['hud','pause','end'].includes(mode)){c.rotate(-roll);c.transform(1,0,heading*.9,1+pitch,0,0)}c.scale(W/220,W/220)
if(art.fleet){
 const main=g===player,tilt=main?heading:0,sideView=!!side
 const frame=sideView?1:tilt<-.2?2:tilt>.2?3:0
 const width=sideView?384:frame?401:474
 const bottom=sideView?155:frame?185:202
 c.save();c.translate(sideView?-36:0,sideView?-34:-13);c.rotate(sideView?-.176:0);c.scale(sideView?154:134,sideView?34:21)
 const shadow=c.createRadialGradient(0,0,.22,0,0,1)
 shadow.addColorStop(0,'#030412ef');shadow.addColorStop(.72,'#040719aa');shadow.addColorStop(1,'#05051800')
 c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore()
 if(!main)c.filter=['hue-rotate(-8deg)','hue-rotate(37deg)','grayscale(1) brightness(1.4)','hue-rotate(226deg)'][bots.indexOf(g)]
 c.drawImage(art.fleet,640*frame,g.model*320,640,320,-width/2-(sideView?32:0),-bottom,width,width/2)
 c.filter='none'
 if(main&&!sideView){
  c.globalCompositeOperation='lighter'
  for(let s of [-1,1]){
   const a=70*s
   const jet=boost,blue=jet?'#17aaff':'#ff1535',y=jet?-15:-50
   const glow=c.createRadialGradient(a,y,0,a,y,42)
   glow.addColorStop(0,blue+(jet||keys.B||keys.H?'ee':'75'));glow.addColorStop(1,blue+'00')
   c.fillStyle=glow;c.fillRect(a-42,y-42,84,84)
   if(jet)poly('#61faff',a-9,-15,a+9,-15,a,14+Math.random()*22)
  }
 }
 c.restore();return
}
let col='#'+g.paint.toString(16).padStart(6,'0'),k='#111622',q=side
c.shadowBlur=0;c.shadowColor='#000'
poly('#0b1025cc',-128,2,-96+q,-94,95+q,-93,124,2)
c.shadowBlur=0
for(let s of [-1,1]){rect('#10111a',s*88-19,-49,38,48)}
if(q){poly(col,-105,-18,-106,-84,q-70,-111,q+64,-104,88,-32)
c.fillStyle=k;c.beginPath();c.ellipse(q-54,-60,18,32,0,0,7);c.fill();c.fillStyle='#6c798b';c.beginPath();c.ellipse(q-54,-60,12,22,0,0,7);c.fill()}
poly(col,-108,-30,-110,-85,-75+q*.45,-128,65+q*.45,-128,109,-87,104,-29,74,-14,-74,-14)
poly('#19263e',-85,-89,-65+q*.45,-123,59+q*.45,-123,80,-89)
poly('#496688',-85,-89,-65+q*.45,-123,59+q*.45,-123,-25,-92)
poly('#ffffff70',-110,-85,-85,-94,84,-94,109,-85)
poly('#0003',-110,-83,109,-83,104,-29,74,-14,-74,-14,-108,-30)
poly(k,-106,-74,106,-74,89,-50,-89,-50)
rect('#ec1642',-97,-69,194,4)
const lamp=g===player&&(keys.B||keys.H)?'#fff':'#ff4651'
if(g.model===1){
 poly(col,-102,-85,-81+q*.43,-145,72+q*.43,-145,102,-85)
 poly(k,-86,-92,-74+q*.43,-136,67+q*.43,-136,84,-92)
 poly('#476781',-81,-96,-72+q*.43,-135,62+q*.43,-135,-20,-96)
 rect(k,-92+q*.43,-149,177,8)
 for(let s of [-1,1]){rect(lamp,s*92-6,-91,12,36);rect(k,s*96-10,-20,20,19)}
}else if(g.model===2){
 for(let s of [-1,1]){
  rect(k,14*s-9,-90,17,42)
  for(let p of [54,82]){c.fillStyle=lamp;c.beginPath();c.arc(p*s,-62,10,0,7);c.fill()}
 }
 rect(k,-107,-91,214,6)
}else{
for(let s of [-1,1]){
for(let i=0;i<3;i++)rect(g===player&&(keys.B||keys.H)?'#ffddd0':'#ff4651',s*(60+14*i)-4,-70,8,16)
rect(k,62*s-3,-104,6,19)}
rect(k,-115,-106,230,7)}
poly(k,-88,-36,88,-36,97,-12,-97,-12)
rect('#f4f4ee',-20,-43,40,15)
for(let i of [-82,-64,64,82]){
c.fillStyle='#687483';c.beginPath();c.arc(i,-24,8,0,7);c.fill();c.fillStyle='#090b14';c.beginPath();c.arc(i,-24,6,0,7);c.fill()
if(boost&&g===player)poly('#64efff',i-7,-24,i+7,-24,i,30+Math.random()*25)}
c.restore()}
function render(){
let menu=!['hud','pause','end'].includes(mode),D=menu?0:d,X=menu?0:x,H=h*(menu?.53:.37),mid=menu&&!portrait?w*.7:w*.5,F=Math.min(w*.92,h*.94),hue=scene.fog.color.getHexString()
const panorama=wet?art.monsoon:art.dusk
if(panorama){
 const pw=Math.max(H*3.66,w*.99),ph=pw/3.2
 c.drawImage(panorama,(w-pw)*.5+(menu?0:Math.sin(yaw(D))*w*.29),H-ph*.855,pw,ph)
}else{
let grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#'+sky.material.uniforms.top.value.getHexString());grad.addColorStop(1,'#'+hue);rect(grad,0,0,w,h)
if(!wet){c.fillStyle='#fffadc';c.shadowColor='#ffd276';c.shadowBlur=55;c.beginPath();c.arc(w*.78,H*.58,h*.085,0,7);c.fill();c.shadowBlur=0}
for(let j=0;j<3;j++){let a=[];for(let i=-1;i<=101;i++)a.push(i*w/100,H*(.68+.11*j+.09*S(i*.24+j+id+D*.001)+.04*C(i*.7+j)+.018*S(i*3)));poly(['#807896','#535a77','#24455b'][j],0,H,...a,w,H)}
}
rect(['#347986','#828241','#a76a4d','#528370'][id%4],0,H,w,h)
function proj(t){
let z=t-D+7,r=F/z
if(id===0)return [mid+r*(cityRelative(D,t)[0]-X*.75),H+3.6*r,r]
return [mid+r*(road(t)-road(D)-(road(D+3)-road(D))*((t-D)/3)-X*.75),H+3.6*r,r]}
const verge=c.createLinearGradient(0,H,0,h*.87)
verge.addColorStop(0,wet?'#72858b':'#d39a77');verge.addColorStop(.23,'#525a42');verge.addColorStop(1,'#151e24')
const river=c.createLinearGradient(0,H,0,h*.79)
river.addColorStop(0,wet?'#98b0c9':'#efb98d');river.addColorStop(.57,'#566976');river.addColorStop(1,'#203e55')
if(art.tarmac){
 rect('#454754',0,H,w,h-H)
 let stride=Math.max(2,Math.round(h/210))
 for(let y=Math.ceil(H);y<h;y+=stride){
  let dist=3.6*F/(y-H+.01),u=dist/5*512
  let size=5*F/dist,src=(Math.floor((-D-dist+7)*102.4)%512+512)%512
  if(size<28)continue
  let origin=(mid-X*.75*F/dist)%size
  for(let j=origin-size;j<w;j+=size)c.drawImage(art.tarmac,0,src,512,Math.min(512-src,Math.max(1,u*stride/(y-H+.01))),j,y,size+1,stride)
 }
 let light=c.createLinearGradient(0,H,0,h)
 light.addColorStop(0,wet?'#afd3ecdd':'#ffc593ce');light.addColorStop(.4,wet?'#304f6c83':'#382f4110');light.addColorStop(1,'#0a152474')
 c.fillStyle=light;c.fillRect(0,H,w,h-H)
}
for(let t=Math.floor(D)+110;t>=D-6;t--){
let [a,y,r]=proj(t),[b,u,f]=proj(t+1)
function band(l,m,col){poly(col,a+l*r,y+1,a+m*r,y+1,b+m*f,u-1,b+l*f,u-1)}
for(let side of [-1,1]){
 band(side*8,side*8.7,t%8<4?'#f2e9dc':'#be3a32')
 band(side*8.7,side*550,side>0&&id===0?river:verge)
}
if(!art.tarmac)band(-8,8,wet?(t%6<3?'#243951':'#2b4058'):t%6<3?'#353948':'#393e4e')
for(let s of [-1,1]){
if(wet){band(s*.75,s*1.13,'#415771');band(s*4.03,s*4.42,'#415771');band(s*5.9,s*6.3,'#415771')}
if(t%9<4)band(s*2.5-.08,s*2.5+.08,'#fff')
band(s*7.6-.1,s*7.6+.1,'#ffca27')
if(t%6===0){
let p=a+s*r*(12+2*S(t)),j=5+3*S(t+id)
if(art.grove&&t%180!==30){
 if(s>0&&id===0&&t%36!==0)continue
 const n=Math.abs(t/6)%4,size=(7+j)*r
 c.globalAlpha=Math.min(1,Math.max(.06,1-(t-D)/120))
 c.drawImage(art.grove,n%2*512,Math.floor(n/2)*512,512,512,p+(s*2)*r-size*.5,y-size,size,size)
 if(t%12===0){
 c.drawImage(art.grove,0,0,512,512,p-size*.36,y-size*.41,size*.52,size*.46)
}
 c.globalAlpha=1
}else if(id===0&&s<0){rect('#704955',p-4*r,y-j*r*2,5*r,j*r*2);for(let i=1;i<j;i++)rect('#ffd28a',p-3*r,y-i*2*r,3*r,r)}
else if(t%180===30){
 p+=s*7*r;c.save();c.translate(p,y);c.scale(r*.81,r*.81)
 let gold=c.createLinearGradient(-3,0,3,0)
 for(let [u,col] of [[0,'#7d4330'],[.25,'#c38744'],[.52,'#ffdf7b'],[.7,'#f2ac38'],[1,'#694828']])gold.addColorStop(u,col)
 poly('#4e5439',-11,1,-8,-.5,9,-.5,12,1)
 rect('#704639',-7,-1,14,1)
 for(let i=0;i<5;i++){rect(gold,-5+i*.48,-1.8-i*.7,10-i*.96,.68);rect('#ffe297',-5+i*.48,-1.8-i*.7,10-i*.96,.12)}
 poly(gold,-2.9,-4.6,-1.4,-7.4,-.87,-9,.87,-9,1.4,-7.4,2.9,-4.6)
 for(let i=0;i<10;i++)rect(gold,-1.24+i*.11,-9.4-i*.4,2.48-i*.22,.35)
 poly('#edb853',-.34,-13,.34,-13,0,-16)
 c.restore()
}
else{rect('#492d29',p-r*.21,y-j*r,.42*r,j*r);for(let i=0;i<3;i++)poly(['#153737','#20534a','#317165'][i],p-2*r,y-(1+i)*r,p+2*r,y-(1+i)*r,p,y-(j+i)*r)}
rect('#25293e',a+s*8.55*r,y-r,.14*r,r)
if(t%30===0){
 rect('#293345',a+s*8.5*r,y-7*r,.105*r,7*r)
 rect('#ffe2a0',a+s*8.5*r,y-7*r,-s*1.5*r,.12*r)
}}
}
for(let s of [-1,1])poly(t%8<4?'#d4c0ac':'#b84738',a+s*8.55*r,y-.79*r,b+s*8.55*f,u-.79*f,b+s*8.55*f,u-.48*f,a+s*8.55*r,y-.48*r)
if(id===0&&t%lap>=52&&t%lap<=124&&t%4===0){
 for(let s of [-1,1]){
 let prev=proj(t+4),height=1.2+7*Math.sin((t%lap-52)*Math.PI/72),far=1.2+7*Math.sin((t%lap-48)*Math.PI/72)
 let xx=a+s*8.3*r,yy=y-height*r
 rect('#c4b4a6',xx-.09*r,yy,.18*r,height*r)
 if(t%lap<124){
 let tx=prev[0]+s*8.3*prev[2],ty=prev[1]-far*prev[2]
 poly('#fff1d9',xx,yy,tx,ty,tx,ty+.55*prev[2],xx,yy+.55*r)
 }
 }
}
if(t===len)for(let i=-8;i<8;i++)for(let j=0;j<2;j++)rect((i+j)%2?'#fff':'#16192a',a+i*r,y-(7+j)*r,r+1,r+1)
if(!menu)for(let bot of bots)if(Math.floor(bot.t)===t&&bot.t>D-3)vehicle(bot,a+bot.lane*r,y,2.22*r,0)
}
if(!wet&&art.dusk){
 c.save();c.globalCompositeOperation='screen'
 let light=c.createRadialGradient(w*.58,H*.68,0,w*.58,H*.68,h*.52)
 light.addColorStop(0,'#ffbf6f65');light.addColorStop(.34,'#ffb76024');light.addColorStop(1,'#ff984800')
 c.fillStyle=light;c.fillRect(0,0,w,h);c.restore()
}
if(menu)vehicle(player,mid+w*.038,h*(portrait?.65:.81),Math.min(w*(portrait?.66:.374),h*.57),-104)
else vehicle(player,mid+X*.25*F/7,H+3.6*F/7,2.3*F/7,0)
}
return {domElement:cv,setPixelRatio(){},setSize(a,b){cv.width=w=a;cv.height=h=b},render}}
