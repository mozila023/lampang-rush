// Run with node check.cjs. Use the game's route and dynamics directly.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8')
const race=read('race')
const declarations=read('wang-data')+read('wang')+read('tour').split('const tourRoute')[0]+read('physics')+
 race.slice(race.indexOf('function road('),race.indexOf('function build('))
const tests=()=>{
 function reset(){
  resetDynamics()
  keys={};d=v=x=vx=0;fuel=35;boost=false;bots=[]
 }
 function run(n){for(let i=0;i<n;i++)dynamics(stepTime)}
 for(let i=0;i<lap;i++){
  const p=cityPoint(i),q=cityPoint(i+1)
  assert.deepEqual(cityPoint(i+lap),p)
  assert(Math.abs(Math.hypot(q.x-p.x,q.z-p.z)-1)<.05)
  assert(Math.abs(cityBend(i))*8.66<1,'no inverted road at '+i)
 }
 reset();v=30;bots=[{t:20,lane:0,speed:30}];run(55)
 assert(draft>.8&&fuel>39,'draft')
 for(const late of [false,true]){
  reset();v=30;keys={H:true,R:true};run(84)
  assert(prime>0&&driftBonus>0,'slide charge')
  keys={};run(late?180:2);keys.N=true;run(3)
  assert.equal(!!surge,!late)
  keys.B=true;run(1);assert(!boost&&!surge)
 }
 reset();prime=1;x=6.86;vx=7;v=32;run(3);assert(!prime&&shock>0)
 reset();prime=1;fuel=12;keys.N=true;run(1);assert(!surge)
 let completed=0
 for(id=0;id<13;id++)for(wet of [false,true])for(carId=0;carId<3;carId++){
  reset();len=1800+100*id
  bots=rivals.map((_,i)=>({t:5+8*(i>>1),lane:i%2?4.6:-4.6,speed:0,lateralSpeed:0,planAt:0}))
  for(let i=0;i<180*120&&d<len;i++){
   if(i%12===0){
    const limit=ahead(d,v,cars[carId]).limit
    keys={B:v>limit+1,N:v<limit-6&&fuel>5,L:x>.85,R:x<-.85}
   }
   dynamics(stepTime);opponents(stepTime,i*stepTime)
   assert(Math.abs(x)<=6.87&&fuel>=0&&fuel<=100&&v>=0)
  }
  assert(d>=len);completed++
 }
 console.log(completed,'races passed, plus draft, overdrive, brake, wall and fuel tests')
}
require('node:vm').runInNewContext(`
 const S=Math.sin,C=Math.cos,clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
 let id=0,d,v,x,vx,keys,fuel,boost,bots,len,carId=0
 ${declarations}
 ;(${tests})()
`,{assert,console})
