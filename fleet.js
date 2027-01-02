// Wheel centres measured in the source meshes, front first. Sizes in metres after scaling.
const fitment={
 rally:{length:4.12,width:1.94,front:-.566,rear:.625,r:.367,track:.844,lights:.888,spokes:8},
 coupe:{length:4.53,width:2.03,front:-.547,rear:.535,r:.364,track:.872,lights:.911,spokes:5},
 gt:{length:4.58,width:2.02,front:-.541,rear:.605,r:.365,track:.866,lights:.806,spokes:7},
 wide:{length:4.62,width:2.12,front:-.531,rear:.555,r:.36,track:.868,lights:.737,spokes:6}
}
function modelKey(g){
 return g===player?['concept','rally','coupe'][g.model]:['coupe','rally','gt','wide'][bots.indexOf(g)]
}
function prepareBody(asset,spec){
 const geo=asset.geometry
 geo.computeBoundingBox()
 const bounds=geo.boundingBox,size=bounds.getSize(new T.Vector3())
 const scale=spec.length/size.z
 geo.rotateY(Math.PI)
 geo.scale(spec.width/size.x,scale,scale)
 geo.computeBoundingBox()
 geo.translate(0,-geo.boundingBox.min.y,0)
 spec.axles=[spec.front*scale,spec.rear*scale]
 // Remove the wheel faces baked into the one-piece scan. Retain the surrounding fenders.
 const a=geo.attributes.position,idx=geo.index.array,keep=[]
 for(let i=0;i<idx.length;i+=3){
  let x=0,y=0,z=0
  for(let j=i;j<i+3;j++){
   x+=a.getX(idx[j])/3;y+=a.getY(idx[j])/3;z+=a.getZ(idx[j])/3
  }
  if(Math.abs(x)>spec.track-.207&&spec.axles.some(c=>Math.hypot(y-spec.r,z-c)<spec.r*1.016))continue
  keep.push(idx[i],idx[i+1],idx[i+2])
 }
 geo.setIndex(keep);geo.computeBoundingSphere();geo.userData.shared=true
}
// All parts per wheel share a single indexed draw and rotate on local X.
function wheelMesh(radius,count,side){
 const positions=[],normals=[],colors=[],finish=[],indices=[]
 function add(geom,color,k,x=0,y=0,z=0,rx=0,rz=0){
  geom.rotateZ(rz);geom.rotateX(rx);geom.translate(x*side,y,z)
  const n=positions.length/3
  positions.push(...geom.attributes.position.array);normals.push(...geom.attributes.normal.array)
  for(const i of geom.index.array)indices.push(n+i)
  for(let i=0;i<geom.attributes.position.count;i++){
   colors.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255);finish.push(k)
  }
  geom.dispose()
 }
 const lathe=(profile,c,k)=>add(new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r*radius,x)),48),c,k,0,0,0,0,-Math.PI/2)
 lathe([[.67,-.133],[.83,-.134],[.938,-.121],[.993,-.094],[1,-.066],[1,.066],[.993,.094],[.938,.121],[.83,.134],[.67,.133]],0x17181d,2)
 lathe([[.69,-.13],[.716,-.131],[.716,.131],[.688,.134],[.688,-.13]],0xadb6c5,3)
 for(const x of [-.064,0,.064])lathe([[.999,x-.005],[1.002,x],[.999,x+.005]],0x05060a,2)
 const disc=(r,l,x,c,k)=>add(new T.CylinderGeometry(r,r,l,36),c,k,x,0,0,0,Math.PI/2)
 disc(.678*radius,.172,0,0x090a0d,2)
 disc(radius*.567,.014,.091,0x666979,2)
 for(let i=0;i<count;i++){
  const q=2*Math.PI*i/count
  for(const sign of [-1,1]){
   const theta=q+sign*.094,rot=q+sign*.18
   add(new T.BoxGeometry(.032,radius*.598,.031),0x323644,2,.122,radius*.398*C(theta),radius*.398*S(theta),rot)
   add(new T.BoxGeometry(.006,radius*.594,.011),0x9baabc,3,.14,radius*.398*C(theta),radius*.398*S(theta),rot)
  }
 }
 disc(.069,.063,.119,0x242633,2);disc(.042,.007,.153,0x9ea3ab,3);disc(.03,.008,.157,0x111118,2)
 const geo=new T.BufferGeometry()
 for(const [key,a] of Object.entries({position:positions,normal:normals,pigment:colors,finish}))geo.setAttribute(key,new T.Float32BufferAttribute(a,key==='finish'?1:3))
 geo.setIndex(indices)
 return geo
}
function installVehicle(g){
 const name=modelKey(g)
 if(g.detailed||!detail[name])return
 if(name==='concept')fitConcept(g)
 else{
  for(const part of [...g.children]){
   if(part===g.shadow||part.isSprite)continue
   part.traverse(o=>o.geometry?.dispose());g.remove(part)
  }
  const spec=fitment[name],asset=detail[name]
  const shader=new T.ShaderMaterial({uniforms:{...g.coat.uniforms,albedo:{value:asset.material.map},paint:{value:new T.Color(g.paint).convertLinearToSRGB()}},
   vertexShader:`varying vec2 tex; varying vec3 wp,wn;
   void main(){tex=uv; vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;wn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:`varying vec2 tex; varying vec3 wp,wn;
   uniform vec3 paint,mist; uniform sampler2D albedo,panorama; uniform float rain;
   void main(){
    vec3 n=normalize(wn),v=normalize(cameraPosition-wp),r=reflect(-v,n);
    vec3 c=pow(texture2D(albedo,tex).rgb,vec3(.4545));
    float bright=max(max(c.r,c.g),c.b);
    float mask=smoothstep(.07,.27,bright-min(min(c.r,c.g),c.b))*smoothstep(.17,.5,bright);
    c=mix(c,paint*(.22+.91*bright),mask);
    vec2 q=vec2(.5+.262*atan(r.x,-r.z),.136+.85*asin(clamp(r.y,-1.,1.)));
    vec3 env=texture2D(panorama,clamp(q,.001,.999)).rgb;
    float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
    float coat=smoothstep(.08,.6,wp.y)*smoothstep(-.15,.07,r.y);
    c*=.78+.23*n.y+.18*dot(n,normalize(vec3(.7,.45,-.6)));
    c+=env*coat*(.18+.49*edge);
    c+=vec3(1.,.87,.69)*pow(max(dot(r,normalize(vec3(.4,.55,-.7))),0.),98.)*(1.-rain*.8);
    gl_FragColor=vec4(mix(c,mist,smoothstep(28.,138.,length(cameraPosition-wp))),1.);
   }`})
  g.add(new T.Mesh(asset.geometry,shader))
  g.wheels=[]
  for(const z of spec.axles)for(const side of [-1,1]){
   const wheel=new T.Mesh(wheelMesh(spec.r,spec.spokes,side),g.coat)
   wheel.position.set(side*spec.track,spec.r,z)
   g.wheels.push(wheel);g.add(wheel)
  }
  // Follow the actual rear contour, avoiding a floating planar light bar.
  const ray=new T.Raycaster(),body=g.children.find(o=>o.geometry===asset.geometry)
  const lens=new T.MeshBasicMaterial({color:0xff1429})
  for(const side of [-1,1]){
   const points=[]
   for(let i=0;i<=14;i++){
    const x=side*(.33+i*.037),y=spec.lights+.052*(i/14)**2
    ray.set(new T.Vector3(x,y,3),new T.Vector3(0,0,-1))
    const hit=ray.intersectObject(body)[0]
    if(hit&&hit.point.z>1.43)points.push(hit.point.add(new T.Vector3(0,0,.017)))
   }
   if(points.length>2){
    const curve=new T.CatmullRomCurve3(points)
    g.add(new T.Mesh(new T.TubeGeometry(curve,18,.026,6),lens))
    g.lamps[side>0?1:0].position.copy(curve.getPoint(.57)).z+=.06
   }
  }
  const rearPoint=(x,y)=>{
   ray.set(new T.Vector3(x,y,3),new T.Vector3(0,0,-1))
   return ray.intersectObject(body)[0]?.point.z||spec.length*.45
  }
  const trim=new T.MeshBasicMaterial({color:0x141a23}),silver=new T.MeshBasicMaterial({color:0xa4b0bc})
  const z=rearPoint(0,.56)
  function kit(geo,mat,x,y,z){
   const o=new T.Mesh(geo,mat);o.position.set(x,y,z);g.add(o)
  }
  kit(new T.BoxGeometry(.5,.158,.073),trim,0,.56,z+.017)
  for(let i=-2;i<=2;i++)kit(new T.BoxGeometry(.032,.076,.008).rotateZ(-.25),silver,i*.062,.56,z+.056)
  g.nozzles=[]
  for(const s of [-1,1]){
   const y=name==='rally'?.26:.282,x=s*.667,tip=rearPoint(x,y)+.083
   kit(new T.CylinderGeometry(.068,.068,.188,20).rotateX(1.571),silver,x,y,tip-.094)
   kit(new T.CylinderGeometry(.056,.056,.191,20).rotateX(1.571),trim,x,y,tip-.093)
   g.nozzles.push(new T.Vector3(x,y,tip))
  }
  g.detailed=true
 }
 g.chassis=new T.Group()
 for(const part of [...g.children])if(part!==g.shadow&&!g.wheels.includes(part))g.chassis.add(part)
 g.add(g.chassis)
 g.rotation.set(0,0,0)
}
function suspension(g,lean,dive){
 if(!g.chassis){g.rotation.x=dive;g.rotation.z=lean;return}
 g.chassis.rotation.set(dive*.48,0,lean*.48)
}
async function loadFleet(){
 await Promise.all(Object.entries(fitment).map(async ([name,spec])=>{
  try{
   const asset=await loadLandmark(name)
   prepareBody(asset,spec);detail[name]=asset
   for(const g of [player,...bots])if(modelKey(g)===name)installVehicle(g)
   draw()
  }catch(e){console.warn('Standard vehicle fallback',name,e)}
 }))
}
