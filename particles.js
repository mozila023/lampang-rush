// Trails stay in world space after the car moves away. One dynamic draw per blend mode.
let spray,embers,fxTime=-1,tracks
function particlePool(limit,additive){
 const geo=new T.BufferGeometry(),xyz=new Float32Array(limit*3),rgba=new Float32Array(limit*4),sizes=new Float32Array(limit)
 for(const [key,a,dim] of [['position',xyz,3],['tint',rgba,4],['diameter',sizes,1]])geo.setAttribute(key,new T.BufferAttribute(a,dim).setUsage(T.DynamicDrawUsage))
 const mat=new T.ShaderMaterial({
  blending:additive?T.AdditiveBlending:T.NormalBlending,transparent:true,depthWrite:false,
  uniforms:{lens:{value:1}},
  vertexShader:`attribute vec4 tint;attribute float diameter;varying vec4 c;uniform float lens;
   void main(){vec4 v=modelViewMatrix*vec4(position,1.);c=tint;
   gl_PointSize=clamp(diameter*lens/max(.1,-v.z),1.,180.);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec4 c;void main(){
   vec2 q=gl_PointCoord*2.-1.;float s=max(0.,1.-dot(q,q));
   gl_FragColor=vec4(c.rgb,c.a*s*s*s);
  }`
 })
 const points=new T.Points(geo,mat);points.frustumCulled=false;points.renderOrder=additive?5:4
 points.layers.set(1);scene.add(points)
 let n=0
 return {
  reset(){n=0},
  add(p,size,r,g,b,a){
   if(n>=limit||a<=0)return
   xyz.set([p.x,p.y,p.z],n*3);rgba.set([r,g,b,a],n*4);sizes[n++]=size
  },
  flush(){
   mat.uniforms.lens.value=renderer.domElement.height*.5*camera.projectionMatrix.elements[5]
   geo.setDrawRange(0,n)
   for(const attr of Object.values(geo.attributes))attr.needsUpdate=true
  }
 }
}
const clouds=[],sparks=[],rubber=[],source=[null,null]
function clearTrails(){
 fxTime=-1;source.fill(null);clouds.length=sparks.length=rubber.length=0
}
function updateTrails(){
 if(!renderer.isWebGLRenderer)return
 if(!spray){
  spray=particlePool(320,false);embers=particlePool(230,true)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(6*3*180),3).setUsage(T.DynamicDrawUsage))
  tracks=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x100f18,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}))
  tracks.frustumCulled=false;tracks.layers.set(1);scene.add(tracks)
 }
 spray.reset();embers.reset()
 const active=['hud','end','pause'].includes(mode)
 if(!active)clearTrails()
 const now=active?elapsed:0,fresh=active&&now>fxTime+.012
 if(active){
  for(const car of [player,...bots]){
   const main=car===player,speed=main?v:car.speed
   if(!car.visible||speed<3||(!main&&Math.abs(car.t-d)>35))continue
   car.updateMatrixWorld()
   const pos=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(car.matrixWorld)
   for(const side of [-1,1]){
    if(main&&boost){
     const nozzle=car.nozzles?.[side>0?1:0]
     const z=nozzle?.z??(car.chassis?1.97:2.22)
     const jet=surge?[.56,.18,1]:[.035,.48,1]
     const reach=(.53+.39*thrust)*(.88+.12*S(now*84+side))
     for(let j=0;j<36;j++){
      const t=j/36,amp=(1-t)**1.5
      const p=pos((nozzle?.x??side*.716)+.022*S(10*t+now*28)*t,(nozzle?.y??.295)+.024*t*S(20*t+now*31),z+t*reach)
      embers.add(p,.36+.26*t,...jet,.41*amp)
      embers.add(p,.177*(1-t)+.024,.65,.89,1,.85*amp)
     }
     embers.add(pos(side*.716,.09,z+.25),1.14,...jet,.27)
    }
    if(!fresh)continue
    const rear=car.wheels.find(w=>w.position.x*side>0&&w.position.z>0)
    if(!rear)continue
    const p=pos(rear.position.x,.055,rear.position.z+.08)
    if((main&&drifting)||wet&&speed>11){
     const count=main?7:1
     const prev=source[side>0?1:0]
     for(let i=0;i<count;i++)clouds.push({p:main&&prev&&prev.distanceTo(p)<5?p.clone().lerp(prev,i/count):p.clone(),birth:now,life:(wet?.37:.72)*(.58+Math.random()*.53),vx:(Math.random()-.5)*2.6,vz:(Math.random()-.5)*2.6,vy:Math.random()*1.38,smoke:main&&drifting})
    }
    if(main){
     source[side>0?1:0]=p
     const left=pos(rear.position.x-.11,.028,rear.position.z),right=pos(rear.position.x+.11,.028,rear.position.z)
     const old=rubber.at(-2)
     rubber.push({left,right,side,draw:drifting&&old?.sliding&&old.side===side&&old.left.distanceTo(left)<5,sliding:drifting,birth:now})
     if(shock>.21&&side*x>0)for(let k=0;k<6;k++)sparks.push({p:pos(side*1.05,.43,.62),birth:now,velocity:new T.Vector3(-side*1.6,Math.random()*3,Math.random()*6).applyQuaternion(car.quaternion)})
    }
   }
  }
 }
 if(fresh)fxTime=now
 for(let i=clouds.length-1;i>=0;i--){
  const o=clouds[i],age=now-o.birth,t=age/o.life
  if(t>=1){clouds.splice(i,1);continue}
  const p=o.p.clone().add(new T.Vector3(o.vx*age,o.vy*age,o.vz*age))
  const size=o.smoke?3.2:1.17
  p.y+=.08+t*.45
  spray.add(p,(o.smoke?.53:.25)+t*size,.84,.88,.94,(o.smoke?.136:.135)*(1-t))
  if(wet)spray.add(p,.033,.75,.86,1,.8*(1-t))
 }
 for(let i=sparks.length-1;i>=0;i--){
  const o=sparks[i],t=now-o.birth
  if(t>.36){sparks.splice(i,1);continue}
  for(let k=0;k<4;k++){
   const p=o.p.clone().addScaledVector(o.velocity,t-k*.007)
   p.y-=5*t*t;embers.add(p,.036,1,.55,.09,1-k*.24)
  }
 }
 while(rubber.length>174||rubber.length&&now-rubber[0].birth>3)rubber.shift()
 const attr=tracks.geometry.attributes.position
 let n=0
 for(let i=2;i<rubber.length;i++){
  const a=rubber[i-2],b=rubber[i]
  if(b.draw)for(const p of [a.left,a.right,b.left,a.right,b.left,b.right])attr.setXYZ(n++,p.x,p.y,p.z)
 }
 attr.needsUpdate=true;tracks.geometry.setDrawRange(0,n)
 spray.flush();embers.flush()
}
