// Road frame: metres, seconds, positive right. Assisted steering aims for a
// lateral velocity. Tyre forces remain limited even with assistance active.
const gravity=9.81,stepTime=1/120
let wet=false,driftAngle=0,drifting=false,driftMeters=0,driftChain=0,driftBonus=0
let steering,roll,pitch,rollRate,pitchRate,shock,slip,heading,gripUsed,accumulator=0
let draft=0,prime=0,surge=0,thrust=0
function resetDynamics(){
 draft=prime=surge=thrust=0
 driftAngle=driftMeters=driftChain=driftBonus=0;drifting=false
 steering=roll=pitch=rollRate=pitchRate=shock=slip=heading=gripUsed=accumulator=0
}
function curvature(s){
 if(id===0)return cityBend(s)
 const a=road(s-2),b=road(s+2)
 return (a+b-2*road(s))/(4*Math.pow(1+((b-a)/4)**2,1.5))
}
function ahead(s,speed,car){
 const factor=car?car.grip*(wet?car.rain/.71:1):1
 let peak=0,limit=car?car.top:81
 for(let i=0;i<=120;i+=10){
  let k=curvature(s+i)
  let safe=Math.sqrt(factor*(wet?6.1:8.9)/(Math.abs(k)+.00001)+2*(wet?5:7)*Math.max(0,i-8))
  if(safe<limit){limit=safe;peak=k}
 }
 return {limit,peak}
}
function dynamics(dt){
 const car=cars[carId],mass=car.mass
 let input=Number(!!keys.R)-Number(!!keys.L)
 steering+=(input-steering)*(1-Math.exp(-dt*(input?6*car.steer:9)))
 const hand=keys.H&&!keys.B&&v>4
 const yawTarget=hand?steering*clamp((v-5)/20,0,1)*(wet?.51:.40):0
 driftAngle+=(yawTarget-driftAngle)*(1-Math.exp(-dt*(hand?5:wet?2.9:4.6)))
 // Follow a moving rival to charge. A clean drift exit arms the next ignition.
 const towing=v>14&&!hand&&!keys.B&&shock<.08&&bots.some(b=>
  !b.finish&&b.speed>12&&b.t-d>5&&b.t-d<27&&Math.abs(b.lane-x)<1.48)
 draft=clamp(draft+(towing?dt*2:-dt*4),0,1)
 prime=Math.max(0,prime-dt)
 if(hand&&driftChain>=8&&shock<.1)prime=1.45
 if(keys.B||shock>.12||Math.abs(x)>6.7)prime=0
 const ignite=keys.N&&!boost&&prime>0&&fuel>=15&&!hand&&!keys.B
 if(ignite){surge=1.12;prime=0}
 boost=!!keys.N&&fuel>0&&!keys.B&&!keys.H
 surge=boost?Math.max(0,surge-dt):0
 thrust+=((surge?1.45:boost?1:0)-thrust)*(1-Math.exp(-dt*8))
 fuel=clamp(fuel+dt*(boost?(surge?-32:-24):keys.N?0:5+draft*13),0,100)
 const k=curvature(d),bend=v*v*k
 const tyre=car.grip*(wet?car.rain:1)*(hand?.94:1)*(surge?1.26:boost?1.12:1)*(Math.abs(x)>6.1?.72:1.1)*(gravity+.00039*v*v)
 const drag=(.43*v*v+mass*.014*gravity)/mass
 const drive=Math.min(car.launch,car.power/(mass*Math.max(1,v)))+(surge?11:boost?7.4:draft*1.35)
 const demand=bend+(steering*Math.min(v*.52,6.7*car.steer)-vx)*(wet?2.95:3.7)+driftAngle*v*.33
 // Combined braking/traction and cornering force, with lateral priority under power.
 const brake=keys.B?Math.min(10.2*car.grip,tyre*.86):hand?tyre*.25:0
 const latMax=Math.sqrt(Math.max(0,tyre*tyre-brake*brake))
 const lateral=clamp(demand,-latMax,latMax)
 const traction=Math.sqrt(Math.max(0,tyre*tyre-lateral*lateral))
 let longitudinal=brake?-brake:Math.min(traction,drive)
 const scrub=Math.max(0,Math.abs(demand)-latMax)
 let ax=longitudinal-drag-Math.min(2.3,scrub*.17)
 gripUsed=Math.hypot(lateral,longitudinal)/tyre
 slip+=(clamp(scrub/10,0,1)-slip)*dt*7
 let old=v
 v=clamp(v+dt*ax,0,Math.max(v-dt*4,car.top+(boost?8:0)))
 vx=clamp(vx+(lateral-bend)*dt,-v*.55,v*.55)
 x+=vx*dt
 // Earn boost for a sustained slide. Wall contact breaks the chain.
 drifting=Math.abs(driftAngle)>.12&&v>12&&Math.abs(x)<6.5&&shock<.12&&Math.abs(vx)>1
 if(drifting){
  driftMeters+=v*dt;driftChain+=v*dt
  let bonus=driftChain>4&&!boost?Math.min(100-fuel,dt*19):0
  fuel+=bonus;driftBonus+=bonus
 }else driftChain=0
 d+=dt*Math.sqrt(Math.max(0,v*v-vx*vx))/Math.hypot(1,(road(d+1)-road(d-1))*.5)
 shock*=Math.exp(-9*dt)
 if(Math.abs(x)>6.87){
  let sign=Math.sign(x),impact=Math.max(0,sign*vx)
  x=sign*6.86;vx=-sign*.27*impact
  v=Math.max(0,v-impact*.53-v*.32*dt)
  shock=Math.max(shock,Math.min(1,impact*.13))
 }
 // Damped suspension response. Load transfer at CG height 0.50 m.
 rollRate+=dt*(115*(lateral*.006-roll)-15*rollRate)
 pitchRate+=dt*(135*(clamp((v-old)/dt,-12,9)*.005-pitch)-17*pitchRate)
 roll+=dt*rollRate;pitch+=dt*pitchRate
 heading+=(Math.atan2(vx,Math.max(v,7))+driftAngle+steering*.055+slip*steering*.09-heading)*dt*9
}
// Red is a power car, blue runs rain tyres, white carries corner speed,
// purple uses a balanced setup. All four use the same road preview.
const rivals=[
 {launch:7.9,power:216,max:73,corner:.99,rain:.78},
 {launch:8.6,power:176,max:60,corner:1.06,rain:.98},
 {launch:8.1,power:187,max:62,corner:1.16,rain:.85},
 {launch:7.7,power:204,max:67,corner:1.07,rain:.87}
]
function opponents(dt,t,contact=true){
 for(let i=0;i<bots.length;i++){
  let b=bots[i],spec=rivals[i];if(b.finish)continue
  if(t>=b.planAt){
   const routeFit=1+.045*S(1.7*id+1.6*i)+.012*C(.72*t+i)
   const target=spec.max*(wet?spec.rain:1)
   const corner=spec.corner*(wet?spec.rain/.88:1)
   b.target=routeFit*Math.min(target,ahead(b.t,b.speed).limit*corner)
   b.planAt=t+.12
  }
  b.speed+=clamp(b.target-b.speed,-(wet?6.1:8.3)*dt,Math.min(spec.launch*(wet?spec.rain:1),spec.power/(b.speed+1))*dt)
  b.t+=b.speed*dt/Math.hypot(1,(road(b.t+1)-road(b.t-1))*.5)
  let target=(i%2?1:-1)*(3.3+1.55*S(t*.39+i*2))
  // Stagger cars on the same side and leave room for a faster car to pass.
  for(let other of bots)if(other!==b&&!other.finish&&other.t>b.t&&other.t-b.t<22&&Math.abs(other.lane-target)<2.4){
   target=other.lane+(Math.abs(other.lane)>3?-1:1)*Math.sign(other.lane||1)*2.65
  }
  b.lateralSpeed+=((target-b.lane)*4-b.lateralSpeed*4)*dt
  b.lane=clamp(b.lane+b.lateralSpeed*dt,-6.8,6.8)
  let dz=b.t-d,dx=x-b.lane
  if(contact&&Math.abs(dz)<4.48&&Math.abs(dx)<2.16){
   if(4.48-Math.abs(dz)<2.16-Math.abs(dx)){
    let sign=dz>=0?1:-1,hit=Math.max(0,(v-b.speed)*sign)
    v=Math.max(0,v-sign*.57*hit);b.speed=Math.max(0,b.speed+sign*.57*hit)
    b.t=d+4.483*sign;shock=Math.max(shock,Math.min(1,hit*.075))
   }else{
    let sign=dx>=0?1:-1,hit=Math.max(0,(b.lateralSpeed-vx)*sign)
    vx+=sign*.61*hit;b.lateralSpeed-=sign*.61*hit
    x=clamp(x+sign*(2.16-Math.abs(dx))*.5,-6.85,6.85)
    b.lane=clamp(x-sign*2.162,-6.85,6.85)
    v=Math.max(0,v-hit*.09);shock=Math.max(shock,Math.min(1,hit*.13))
   }
  }
  if(b.t>=len)b.finish=t
 }
}
