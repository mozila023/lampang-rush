function liteRenderer(){
const cv=document.createElement('canvas'),c=cv.getContext('2d')
let w=innerWidth,h=innerHeight
function poly(col,...a){c.fillStyle=col;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function rect(col,...a){c.fillStyle=col;c.fillRect(...a)}
function vehicle(g,X,Y,W,side){
c.save();c.translate(X,Y);if(g===player&&['hud','pause','end'].includes(mode)){c.rotate(-roll);c.transform(1,0,heading*.9,1+pitch,0,0)}c.scale(W/220,W/220)
let col='#'+g.children[0].material.color.getHexString(),k='#111622',q=side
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
let grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#'+sky.material.uniforms.top.value.getHexString());grad.addColorStop(1,'#'+hue);rect(grad,0,0,w,h)
if(!wet){c.fillStyle='#fffadc';c.shadowColor='#ffd276';c.shadowBlur=55;c.beginPath();c.arc(w*.78,H*.58,h*.085,0,7);c.fill();c.shadowBlur=0}
for(let j=0;j<3;j++){let a=[];for(let i=-1;i<=101;i++)a.push(i*w/100,H*(.68+.11*j+.09*S(i*.24+j+id+D*.001)+.04*C(i*.7+j)+.018*S(i*3)));poly(['#807896','#535a77','#24455b'][j],0,H,...a,w,H)}
rect(['#347986','#828241','#a76a4d','#528370'][id%4],0,H,w,h)
function proj(t){
let z=t-D+7,r=F/z
return [mid+r*(road(t)-road(D)-(road(D+3)-road(D))*((t-D)/3)-X*.75),H+3.6*r,r]}
for(let t=Math.floor(D)+110;t>=D-6;t--){
let [a,y,r]=proj(t),[b,u,f]=proj(t+1)
function band(l,m,col){poly(col,a+l*r,y+1,a+m*r,y+1,b+m*f,u-1,b+l*f,u-1)}
band(-8.7,8.7,t%8<4?'#f2e9dc':'#da3b34');band(-8,8,wet?(t%6<3?'#243951':'#2b4058'):t%6<3?'#353948':'#393e4e')
for(let s of [-1,1]){
if(wet){band(s*.75,s*1.13,'#415771');band(s*4.03,s*4.42,'#415771');band(s*5.9,s*6.3,'#415771')}
if(t%9<4)band(s*2.5-.08,s*2.5+.08,'#fff')
band(s*7.6-.1,s*7.6+.1,'#ffca27')
if(t%6===0){
let p=a+s*r*11,j=5+3*S(t+id)
if(id===0&&s<0){rect('#704955',p-4*r,y-j*r*2,5*r,j*r*2);for(let i=1;i<j;i++)rect('#ffd28a',p-3*r,y-i*2*r,3*r,r)}
else if(t%72===30){for(let i=0;i<6;i++)poly('#ffbb34',p-(5-i*.6)*r,y-i*2*r,p+(5-i*.6)*r,y-i*2*r,p,y-(i*2+6)*r)}
else{rect('#492d29',p-r*.21,y-j*r,.42*r,j*r);for(let i=0;i<3;i++)poly(['#153737','#20534a','#317165'][i],p-2*r,y-(1+i)*r,p+2*r,y-(1+i)*r,p,y-(j+i)*r)}
rect('#25293e',a+s*8.55*r,y-r,.14*r,r)}
}
if(t===len)for(let i=-8;i<8;i++)for(let j=0;j<2;j++)rect((i+j)%2?'#fff':'#16192a',a+i*r,y-(7+j)*r,r+1,r+1)
if(!menu)for(let bot of bots)if(Math.floor(bot.t)===t&&bot.t>D-3)vehicle(bot,a+bot.lane*r,y,2.22*r,0)
}
if(menu)vehicle(player,mid,h*(portrait?.68:.82),Math.min(w*.61,h*.49),-104)
else vehicle(player,mid+X*.25*F/7,H+3.6*F/7,2.3*F/7,0)
}
return {domElement:cv,setPixelRatio(){},setSize(a,b){cv.width=w=a;cv.height=h=b},render}}
