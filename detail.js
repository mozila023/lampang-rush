// Packed exterior meshes. Keep the lightweight models until each download finishes.
const detail={}
async function binary(url){
 const res=await fetch(url+'.bin')
 if(!res.ok)throw Error(url+' '+res.status)
 return new DataView(await res.arrayBuffer())
}
function unpackCar(data){
 let offset=0,parts=[]
 const f=()=>{const v=data.getFloat32(offset,true);offset+=4;return v}
 while(offset<data.byteLength){
  const center=new T.Vector3(f(),f(),f()),count=f(),size=f()
  const geo=new T.BufferGeometry(),pos=[],norm=[],color=[],style=[]
  const colors=[0x242935,0x061121,0x0e1320,0x151723,0x111111,0xaabbcc,0x151719,0x333333,0x222222,0x151925,0x202634,0xffad05,0xff4608,0xff051e,0xeaffff,0x95abc0,0xff3810,0x555560,0x17191e,0x13161d,0x181c24,0xabbaca]
  for(let i=0;i<count;i++,offset+=10){
   for(let k=0;k<3;k++){
    pos.push(data.getInt16(offset+k*2,true)*.0001)
    norm.push(data.getInt8(offset+k+6)/127)
   }
   const id=data.getUint8(offset+9),c=colors[id]??0x222631
   color.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
   style.push(id===11?0:id===1?1:id===15||id===21?3:id===13||id===14?4:id===10?5:2)
  }
  const Index=count>65535?Uint32Array:Uint16Array
  const indices=new Index(data.buffer.slice(offset,offset+size*Index.BYTES_PER_ELEMENT))
  offset+=indices.byteLength
  geo.setIndex(new T.BufferAttribute(indices,1))
  for(const [key,a] of Object.entries({position:pos,normal:norm,pigment:color,finish:style}))
   geo.setAttribute(key,new T.Float32BufferAttribute(a,key==='finish'?1:3))
  // The source concept was posed with both front tyres steered 30 degrees.
  // Undo that in axle space before applying spin. Keep left/right pivots mirrored.
  if(center.y>0){
   const front=center.z<0
   if(front)geo.rotateY(Math.PI/6)
   geo.computeBoundingBox()
   const box=geo.boundingBox,mid=box.getCenter(new T.Vector3())
   geo.translate(-mid.x,-mid.y,-mid.z)
   const radius=(box.max.y-box.min.y)/2
   geo.scale(1,.366/radius,.366/radius)
   center.set(Math.sign(center.x)*(front?.904:.919),.366,front?-1.418:1.255)
  }
  geo.userData.shared=true
  parts.push({geo,center})
 }
 parts.push(aeroKit())
 return parts
}
function fitConcept(g){
 if(!detail.concept||g.model!==0||g.detailed)return
 for(const part of [...g.children]){
  if(part===g.shadow||part.isSprite)continue
  part.traverse(o=>o.geometry?.dispose())
  g.remove(part)
 }
 g.wheels=[]
 for(const {geo,center} of detail.concept){
  const part=new T.Mesh(geo,g.coat)
  part.position.copy(center)
  g.add(part)
  if(center.y)g.wheels.push(part)
 }
 g.lamps.forEach((l,i)=>l.position.set(i?.57:-.57,.818,1.902))
 g.fire.forEach((l,i)=>l.position.set(i?.726:-.726,.29,2.12))
 g.detailed=true
}
async function loadLandmark(name){
 const [data,texture]=await Promise.all([binary(name),new T.TextureLoader().loadAsync(name+'.jpg')])
 const count=data.getUint32(0,true),size=data.getUint32(4,true)
 const geometry=new T.BufferGeometry(),pos=[],norm=[],uv=[]
 for(let i=0;i<count;i++){
  const o=8+i*16
  for(let k=0;k<3;k++){
   pos.push(data.getInt16(o+2*k,true)*.0001)
   norm.push(data.getInt16(o+6+k*2,true)/32767)
  }
  uv.push(data.getUint16(o+12,true)/65535,data.getUint16(o+14,true)/65535)
 }
 geometry.setIndex(new T.BufferAttribute(new Uint16Array(data.buffer,8+count*16,size),1))
 for(const [key,a] of Object.entries({position:pos,normal:norm,uv}))geometry.setAttribute(key,new T.Float32BufferAttribute(a,key==='uv'?2:3))
 texture.flipY=false;texture.colorSpace=T.SRGBColorSpace
 const material=new T.MeshStandardMaterial({map:texture,roughness:.78})
 if(name==='shops'||name==='house'){
  const a=geometry.attributes.position,colors=[]
  for(let i=0;i<a.count;i++){
   const h=a.getY(i),ao=.55+.45*Math.min(1,Math.max(0,(h+.7)*1.8))
   colors.push(ao,ao,ao)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  material.vertexColors=true
 }
 return {geometry,material}
}
const landmarks=[]
function templeLane(t){
 return ([0,5,10].includes(id)||t%940===36?1:-1)*(27+Math.abs(Math.sin(yaw(t)))*10)
}
function streetscape(){
 for(const o of landmarks)scene.remove(o)
 landmarks.length=0
 function add(asset,t,lane,scale,angle){
  const o=new T.Mesh(asset.geometry,asset.material)
  o.rotation.y=angle+yaw(t)
  o.scale.setScalar(scale)
  o.position.set(road(t)+lane,asset===detail.shops ? .666*scale-.16:asset===detail.house ? .961*scale-.22:.875*scale+1.5,-t)
  landmarks.push(o);scene.add(o)
 }
 if(detail.shops&&[0,5,10].includes(id)){
  for(let t=-6;t<len;t+=23){
   if(t>30&&Math.cos(t*.051)<-.25)continue
   add(detail.shops,t,-21-1.4*Math.cos(t*.05),8.4+.95*Math.sin(t*.16),Math.PI/2)
  }
 }
 if(detail.house&&![5,10].includes(id)){
  for(let t=8+id*3;t<len;t+=118+id*2){
   const side=Math.sin(t*.02)>0?1:-1
   if(Math.abs(t-36-Math.round((t-36)/470)*470)<27)continue
   add(detail.house,t,side*17,5.2+.7*Math.sin(t),-side*Math.PI/2)
   add(detail.house,t+14,side*20,6.3,-side*Math.PI/2+.2)
  }
 }
 if(detail.temple){
  for(let t=36;t<len+100;t+=470)add(detail.temple,t,templeLane(t),9.5,templeLane(t)>0?-.55:.55)
 }
}
async function loadDetails(){
 if(!renderer.isWebGLRenderer)return
 try{
  detail.concept=unpackCar(await binary('concept'))
  installVehicle(player);draw()
 }catch(e){console.warn('Using standard car',e)}
 loadFleet()
 await Promise.all(['shops','temple','house'].map(async name=>{
  try{detail[name]=await loadLandmark(name)}
  catch(e){console.warn('Using basic scenery',e)}
 }))
 build();draw()
}

// Bake the custom aero kit into one draw call with the same material as the body.
function aeroKit(){
 const position=[],normal=[],pigment=[],finish=[]
 function part(geo,x,y,z,c,kind=2,rx=0,ry=0,rz=0){
  geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z)
  const mesh=geo.toNonIndexed()
  position.push(...mesh.attributes.position.array)
  normal.push(...mesh.attributes.normal.array)
  for(let i=0;i<mesh.attributes.position.count;i++){
   pigment.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
   finish.push(kind)
  }
  mesh.dispose();geo.dispose()
 }
 const carbon=0x11131b,matte=0x080c13,amber=0xffb20a
 const box=(x,y,z,w,h,l,c=carbon,k=2,...r)=>part(new T.BoxGeometry(w,h,l),x,y,z,c,k,...r)
 const tube=(pts,r,c,k)=>part(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),32,r,6),0,0,0,c,k)
 for(const s of [-1,1]){
  box(.55*s,1.046,1.676,.04,.35,.094,matte,2,.42,0,-s*.22)
  box(.956*s,1.202,1.726,.026,.14,.336,carbon,5,.1)
  box(.968*s,1.244,1.726,.008,.018,.308,amber,0,.1)
  for(const a of [.638,.807]){
   part(new T.CylinderGeometry(.084,.079,.213,32),s*a,.29,1.836,0xbcc7d5,3,Math.PI/2)
   part(new T.CylinderGeometry(.068,.068,.22,32),s*a,.29,1.837,0x030408,2,Math.PI/2)
  }
  tube([[0,.394,1.862],[s*.35,.384,1.858],[s*.58,.43,1.83],[s*.88,.45,1.773],[s*.983,.38,1.748]],.026,carbon,2)
  tube([[0,.144,1.854],[s*.55,.143,1.846],[s*.935,.17,1.788]],.017,amber,0)
  tube([[0,.815,1.809],[s*.38,.816,1.81],[s*.735,.838,1.731],[s*.95,.879,1.565]],.057,matte,2)
  tube([[0,.817,1.864],[s*.38,.817,1.865],[s*.735,.841,1.786],[s*.941,.881,1.612]],.012,0xff0624,4)
  for(let i=0;i<7;i++)box(s*(.417+i*.043),.821,1.864-i*.01,.019,.062,.012,0xff1927,4,0,0,-s*.38)
  box(s*1.018,.162,-.031,.082,.084,1.91,carbon,5)
  box(s*1.063,.186,-.031,.009,.018,1.88,amber,0)
 }
 box(0,1.204,1.727,1.93,.049,.255,carbon,5,.08)
 box(0,1.193,1.854,1.89,.014,.012,amber,0)
 box(0,.247,1.76,1.81,.208,.18,matte)
 for(let i=-4;i<=4;i++)box(i*.121,.205,1.817,.023,.172,.245,carbon,2,-.26)
 box(0,.564,1.855,.534,.166,.044,carbon)
 box(0,.56,1.879,.49,.119,.008,matte)
 for(let i=-3;i<=3;i++)box(i*.048,.56,1.889,.026,.069,.008,i===3?amber:0xffffff,3,0,0,-.28)
 const geo=new T.BufferGeometry()
 for(const [key,a] of Object.entries({position,normal,pigment,finish}))geo.setAttribute(key,new T.Float32BufferAttribute(a,key==='finish'?1:3))
 geo.userData.shared=true
 return {center:new T.Vector3(),geo}
}
