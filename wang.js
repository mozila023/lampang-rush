// A closed, arc-length sampled circuit. Round junctions to clear a 16 m racing surface.
const lap=900
const wang=(()=>{
 function resample(points,count){
  const distance=[0]
  points.forEach(([x,z],i)=>{
   const [a,b]=points[(i+1)%points.length]
   distance.push(distance[i]+Math.hypot(a-x,b-z))
  })
  let j=0
  return Array.from({length:count},(_,i)=>{
   const t=i*distance.at(-1)/count
   while(distance[j+1]<t)j++
   const k=(t-distance[j])/(distance[j+1]-distance[j])
   return points[j].map((v,h)=>v+(points[(j+1)%points.length][h]-v)*k)
  })
 }
 let points=resample(wangMap.route,lap)
 for(let pass=0;pass<3;pass++)points=points.map((_,i)=>{
  let x=0,z=0
  for(let j=-17;j<=17;j++){
   const p=points[(i+j+lap)%lap];x+=p[0];z+=p[1]
  }
  return [x/35,z/35]
 })
 const path=resample(points,lap)
 return path.map(([x,z],i)=>{
  const [a,b]=path[(i+lap-1)%lap],[c,d]=path[(i+1)%lap]
  const theta=Math.atan2(a-c,b-d)
  return {x,z,theta,rx:Math.cos(theta),rz:-Math.sin(theta)}
 })
})()
function cityPoint(t,offset=0){
 const i=(Math.floor(t)%lap+lap)%lap,u=t-Math.floor(t)
 const a=wang[i],b=wang[(i+1)%lap]
 const rx=a.rx+(b.rx-a.rx)*u,rz=a.rz+(b.rz-a.rz)*u
 return {x:a.x+(b.x-a.x)*u+offset*rx,z:a.z+(b.z-a.z)*u+offset*rz,rx,rz,theta:Math.atan2(-rz,rx)}
}
function cityBend(t){
 const a=cityPoint(t-2),b=cityPoint(t+2)
 return (b.rz*a.rx-a.rz*b.rx)/4
}
function cityRelative(d,t,lane=0){
 const a=cityPoint(d),b=cityPoint(t,lane)
 return [(b.x-a.x)*a.rx+(b.z-a.z)*a.rz,(b.x-a.x)*a.rz-(b.z-a.z)*a.rx]
}
