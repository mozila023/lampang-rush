// Coordinates are east and south, in metres. Render the course once for both laps.
function district(){
 for(const o of landmarks)scene.remove(o)
 landmarks.length=0
 const batches=new Map(),trees=[]
 const slate=0x30343a,ivory=0xf4e5cf
 function block(x,y,z,w,h,l,c,theta=0,tilt=0){
  const key=Math.floor(x/80)+':'+Math.floor(z/80)
  if(!batches.has(key))batches.set(key,[])
  const o=new T.Object3D()
  o.position.set(x,y,z);o.scale.set(w,h,l);o.rotation.set(tilt,theta,0,'YXZ');o.updateMatrix()
  batches.get(key).push([o.matrix,c])
 }
 function beam(a,b,y,w,h,c,rise=0){
  const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)
  block((a.x+b.x)/2,y+rise/2,(a.z+b.z)/2,w,h,Math.hypot(l,rise)+.03,c,Math.atan2(dx,dz),-Math.atan2(rise,l))
 }
 function strip(a,b,h,color,step=1,dash=step){
  const vertices=[],uv=[],ix=[]
  for(let t=0;t<lap;t+=step){
   const i=vertices.length/3
   for(const u of [t,t+dash])for(const offset of [a,b]){
    const p=cityPoint(u,offset);vertices.push(p.x,h,p.z);uv.push(offset,u)
   }
   ix.push(i,i+1,i+2,i+1,i+3,i+2)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(ix)
  if(a===-8&&maps.tarmac)asphalt(geo,uv)
  else world.add(new T.Mesh(geo,new T.MeshBasicMaterial({color})))
  world.children.at(-1).layers.set(1)
 }
 const floor=new T.PlaneGeometry(1600,1600).rotateX(-Math.PI/2).translate(470,-.35,50)
 if(maps.tarmac)terrain(floor,0x6e7545)
 else world.add(new T.Mesh(floor,new T.MeshBasicMaterial({color:0x596340})))
 world.children.at(-1).layers.set(1)
 const shape=new T.Shape(wangMap.river.map(([x,z])=>new T.Vector2(x,-z)))
 river(new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,-.19,0))
 world.children.at(-1).layers.set(1)
 for(const [[x,z],[u,v],w,bridge] of wangMap.streets){
  if(!bridge)beam({x,z},{x:u,z:v},-.265,2*w,.054,0x545254)
 }
 strip(-8.66,8.66,-.046,slate)
 strip(-8,8,0,0x393939)
 for(const s of [-1,1]){
  strip(7.51*s-.09,7.51*s+.09,.014,0xfef6da)
  strip(.17*s-.052,.17*s+.052,.012,0xffba4e)
  strip(3.8*s-.06,3.8*s+.06,.015,0xf7f5ea,9,3)
 }
 // Shop signs share one texture atlas and a single mesh.
 const board=document.createElement('canvas');board.width=1024;board.height=2048
 const ctx=board.getContext('2d')
 const labels=['กาแฟโบราณ','เซรามิกลำปาง','กาดกองต้า','ขนมปังเตาถ่าน','ข้าวซอย','ร้านผ้าฝ้าย','ของฝากเมืองรถม้า','น้ำสมุนไพร','ร้านตัดผม','ลำปางโฟโต้','ก๋วยเตี๋ยว','บ้านไม้ริมวัง','ชาลำปาง','ตลาดเช้า','เครื่องจักสาน','ไปรษณีย์']
 const palette=['#742826','#194d44','#914524','#233f59','#9c2721','#664e33']
 labels.forEach((label,i)=>{
  const x=i%2*512,y=Math.floor(i/2)*128
  ctx.fillStyle=palette[i%6];ctx.fillRect(x,y,512,128)
  ctx.strokeStyle='#edcb87';ctx.lineWidth=3;ctx.strokeRect(x+9,y+8,494,112)
  ctx.font='bold 61px Tahoma, sans-serif';ctx.textAlign='center'
  ctx.fillStyle='#ffedbd';ctx.fillText(label,x+256,y+84,460)
 })
 // Shaded shop interiors and timber shutters, packed below the sign atlas.
 let state=4173
 const noise=()=>{state=state*16807%2147483647;return state/2147483647}
 function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 for(let i=0;i<8;i++){
  ctx.save();ctx.translate(i%2*512,1024+Math.floor(i/2)*256)
  const g=ctx.createLinearGradient(0,0,0,256)
  g.addColorStop(0,'#100e0d');g.addColorStop(.42,i%2?'#6e4b31':'#44312a');g.addColorStop(1,'#141114')
  rect(g,0,0,512,256)
  for(let k=0;k<38;k++)rect('#140e0b42',k*14,0,1,256)
  if(i===4){
   for(let y=0;y<256;y+=6){rect('#868581',0,y,512,5);rect('#5b5754',0,y+4,512,1)}
  }else{
   for(let h=0;h<4;h++){
    let y=85+39*h
    rect('#130e0c',12,y,488,7);rect('#925d36',12,y,488,2)
    for(let x=18;x<483;x+=10+Math.floor(noise()*10)){
     if(noise()<.18)continue
     const ht=noise()*14+10
     const c=['#b68744','#ab3a1f','#ebc48a','#396354','#654d2e','#795c46'][Math.floor(noise()*6)]
     rect(c,x,y-ht,9,ht);rect('#fff3cc80',x+1,y-ht+3,7,3);rect('#fffbef34',x+1,y-ht,1,ht)
    }
   }
   for(let x=64;x<512;x+=128){
    const light=ctx.createRadialGradient(x,42,1,x,42,74)
    light.addColorStop(0,'#ffcb72ca');light.addColorStop(1,'#e8831f00');rect(light,x-76,0,152,119)
    rect('#ffa03e',x-24,33,48,7);rect('#fff8cb',x-22,34,44,3)
   }
   for(let x=0;x<512;x+=64){rect('#261a14',x,0,6,256);rect('#926b46',x,0,1,256)}
   rect('#241b16',0,172,512,8)
   for(let k=0;k<7;k++)rect('#4c3023',0,204+8*k,512,7)
  }
  for(let x=0;x<512;x+=494){
   rect('#643925',x,0,18,256)
   for(let k=0;k<24;k++)rect('#201c1855',x,11*k,18,2)
  }
  for(let k=0;k<4600;k++)rect(k%2?'#2d110942':'#ffdda522',noise()*511,noise()*255,1+noise()*3,1)
  ctx.restore()
 }


 const pos=[],uv=[],idx=[]
 function fascia(p,y,theta,w,h,i){
  const j=pos.length/3,u=i%2*.5,v=i<16?1-Math.floor(i/2)/16:.5-Math.floor((i-16)/2)/8
  for(const a of [-1,1])for(const b of [-1,1]){
   pos.push(p.x+b*w*.5*C(theta),y+a*h*.5,p.z-b*w*.5*S(theta))
   uv.push(u+(b+1)*.247+.003,v+(a-1)*(i<16?.029:.060)-.002)
  }
  idx.push(j,j+1,j+2,j+1,j+3,j+2)
 }
 function market(t,s,shop){
  const origin=cityPoint(t),angle=origin.theta-s*Math.PI/2
  function local(x,lane){
   return {x:origin.x+origin.rx*lane*s+x*C(angle),z:origin.z+origin.rz*lane*s-x*S(angle)}
  }
  function box(x,y,lane,w,h,l,c,tilt=0){
   const p=local(x,lane);block(p.x,y,p.z,w,h,l,c,angle,tilt)
  }
  const timber=0x513226,tile=0xa14123
  if(!shop){
   box(0,1.5,15.8,8,3,3.2,0x533325)
   for(let j=-3;j<=3;j++)box(j,1.32,14.1,.91,2.51,.12,0x231c1c)
   box(0,3.27,14.25,9,.18,3.85,tile,.22)
   box(0,3.02,12.39,9,.21,.16,timber)
   for(let x of [-4,4])box(x,1.55,12.65,.16,3.15,.16,timber)
   return
  }
  for(let j=-1;j<=1;j++){
   const x=j*5.08,choice=Math.floor(rand()*labels.length)
   const col=[0x99422d,0x355548,0xd7b16b,0x435567,0x96312b][choice%5]
   const h=3.46+rand()*.41
   box(x,1.59,12.26,4.78,3.18,.54,0x211c1e)
   for(let k=-2;k<=2;k++){
    box(x+k*.887,1.57,11.969,.83,2.8,.065,k%2?0x383636:0x363135)
    box(x+k*.887,2.57,11.928,.78,.07,.026,0xffc772)
   }
   fascia(local(x,11.86),1.55,angle,4.7,2.94,16+choice%8)
   box(x,h+.66,12.07,4.91,1.12,.28,timber)
   fascia(local(x,11.914),h+.66,angle,4.79,1.03,choice)
   for(let k=-4;k<=4;k++){
    const cloth=k%2&&choice%3===1?0xe4cea5:col
    box(x+k*.551,h-.26,11.24,.559,.12,2.08,cloth,.31)
    box(x+k*.551,h-.643,10.27,.559,.225,.078,cloth)
   }
   for(let k of [-1,1])box(x+k*2.32,1.5,10.58,.067,3.08,.067,0x493e36)
   if(choice%4===0){
    box(x,.49,10.98,2.92,.83,.82,timber)
    box(x,.91,10.98,3.14,.08,.95,0xe6bc7c)
    for(let k=-3;k<=3;k++){
     box(x+k*.389,1.036,10.89,.36,.17,.49,0x634530)
     for(let j=-1;j<=1;j++)box(x+k*.389+j*.103,1.16,10.89,.086,.115,.31,[0xecac43,0x83a444,0xbc4424][(k+3)%3])
    }
   }
  }
 }
 function finishSigns(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
  const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const material=new T.MeshBasicMaterial({map})
  material.addEventListener('dispose',()=>map.dispose())
  world.add(new T.Mesh(geo,material))
 }


 const crossings=[[54,126],[443,566]]
 const water=t=>crossings.some(([a,b])=>t>=a-3&&t<=b+3)
 const tooClose=(x,z,min)=>wang.some(p=>(p.x-x)**2+(p.z-z)**2<min*min)
 // Keep mapped building footprints outside the widened race corridor.
 for(const poly of wangMap.blocks){
  const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1])
  const w=Math.max(...xs)-Math.min(...xs),l=Math.max(...zs)-Math.min(...zs)
  const x=Math.min(...xs)+w/2,z=Math.min(...zs)+l/2
  if(w<2||l<2||tooClose(x,z,15+Math.hypot(w,l)/2))continue
  const h=5+rand()*6
  block(x,h/2-.25,z,w,h,l,rand()>.5?0xd6ae87:0xf2d6b8)
  block(x,h,z,w+.6,.6,l+.6,0x883d28)
  for(let y=2;y<h;y+=3)for(const s of [-1,1]){
   block(x,y,z+s*l/2,w*.84,1.48,.1,0x34404b)
   block(x+s*w/2,y,z,.1,1.48,l*.84,0x3e4448)
  }
 }
 function prop(asset,p,scale,theta,lift){
  if(!asset)return
  const o=new T.Mesh(asset.geometry,asset.material)
  o.position.set(p.x,lift*scale-.22,p.z);o.scale.setScalar(scale);o.rotation.y=theta
  landmarks.push(o);scene.add(o)
 }
 for(let t=0;t<lap;t+=3){
  for(const s of [-1,1]){
   const p=cityPoint(t,s*8.45),q=cityPoint(t+3,s*8.45)
   const bridge=water(t)
   beam(p,q,.15,.32,.46,bridge?ivory:slate)
   beam(p,q,.41,.29,.07,t%12<6?0xf6e7c6:0xb63321)
   if(bridge){
    block(p.x,.75,p.z,.2,1.23,.2,ivory,p.theta)
    for(const y of [.71,1.21])beam(p,q,y,.16,.13,ivory)
    for(let j=1;j<=5;j++){
     const a=cityPoint(t+j*.5,s*8.45)
     block(a.x,.79,a.z,.07,.9,.09,ivory,a.theta)
    }
    continue
   }
   const curb=cityPoint(t,s*10.84),next=cityPoint(t+3,s*10.84)
   beam(curb,next,-.115,4.51,.29,0x82776b)
   if(t%9===0&&Math.abs(cityBend(t+7))>.012&&s*cityBend(t+7)<0){
    const a=cityPoint(t,s*9)
    block(a.x,.64,a.z,.087,1.35,.087,slate,a.theta)
    block(a.x,1.57,a.z,1.44,1.32,.15,0x221e22,a.theta)
    for(let k of [-1,1]){
     const b=cityPoint(t-.1,s*9.28),c=cityPoint(t-.1,s*8.73)
     beam(b,c,1.57+k*.47,.06,.17,0xffcb15,-k*.47)
    }
   }
   if(t%24===12){
    const lamp=cityPoint(t,s*8.96)
    block(lamp.x,1.91,lamp.z,.102,4.12,.102,0x181c20)
    block(lamp.x,.38,lamp.z,.236,.8,.236,slate)
    block(lamp.x,4.2,lamp.z,.32,.5,.32,wet?0xffdaa2:0xffe9bc)
    for(const y of [3.91,4.48])block(lamp.x,y,lamp.z,.44,.093,.44,0x1b1a1c)
    block(lamp.x,4.59,lamp.z,.23,.16,.23,0x322924)
   }
   if(t%24===0){
    const a=cityPoint(t,s*9.8),b=cityPoint(t+24,s*9.8)
    block(a.x,3.98,a.z,.18,8.5,.18,0x6d6257)
    block(a.x,7.73,a.z,1.48,.12,.17,slate,a.theta)
    if(!water(t+24)&&Math.abs(cityBend(t+12))<.009){
     for(let j=0;j<3;j++){
      const mid=cityPoint(t+12,s*9.8)
      beam(a,mid,7.7-j*.33,.038,.038,0x1c1918,-.7)
      beam(mid,b,7-j*.33,.038,.038,0x1c1918,.7)
     }
    }
   }
   if(t%12===0&&t%36!==0){
    const point=cityPoint(t,s*9.38)
    if(!tooClose(point.x,point.z,9.15))trees.push([point.x,-point.z,5+rand()*6,(t/12)%4])
   }
   if(t%18===0){
    const shop=t===0||t===18||((t/18+(s>0?1:0))%4!==2&&(t>570||t%54===0))
    const a=cityPoint(t,s*(shop?18.7:20.3))
    if(tooClose(a.x,a.z,17.2))continue
    if(Math.abs(cityBend(t))<.011)market(t,s,shop)
    prop(shop?detail.shops:detail.house,a,shop?8.6:6.4,a.theta-s*Math.PI/2,shop?.666:.961)
    const b=cityPoint(t,s*29)
    trees.push([b.x,-b.z,11+rand()*7,t/18%4])
   }
  }
 }
 // Twin white arches of the old crossing. The second crossing has a straight railing.
 for(let s of [-1,1])for(let t=54;t<126;t+=2){
  const arch=u=>1.16+6.8*Math.sin((u-54)*Math.PI/72)
  const a=cityPoint(t,s*8.26),b=cityPoint(t+2,s*8.26),h=arch(t)
  block(a.x,h/2,a.z,.16,h,.17,ivory,a.theta)
  beam(a,b,h,.54,.59,ivory,arch(t+2)-h)
  if(t>=76&&t<=104&&t%8===0)beam(a,cityPoint(t,-s*8.26),h,.39,.38,ivory)
 }
 for(const s of [-1,1]){
  const p=cityPoint(0,s*8.49)
  block(p.x,3.38,p.z,.32,6.8,.32,slate,p.theta)
 }
 for(let i=-16;i<16;i++)for(let j=0;j<2;j++){
  const p=cityPoint(0,.5*i+.25)
  block(p.x,6.3+j*.5,p.z,.504,.5,.32,(i+j)%2?ivory:slate,p.theta)
 }
 finishSigns()
 // Riverbank plantings along both mapped banks, leaving the crossings open.
 for(let i=1;i<wangMap.river.length;i++){
  const [x,z]=wangMap.river[i-1],[u,v]=wangMap.river[i]
  const steps=Math.ceil(Math.hypot(u-x,v-z)/4)
  for(let j=0;j<steps;j++){
   const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps
   if(a<160||a>780||tooClose(a,b,13))continue
   trees.push([a,-b,4+rand()*11,j%4],[a+2,-b,2+rand()*2,j%4])
  }
 }
 plantTrees(trees)
 for(const items of batches.values()){
  const mesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),items.length)
  items.forEach(([mat,col],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,new T.Color(col))})
  world.add(mesh)
 }
}
