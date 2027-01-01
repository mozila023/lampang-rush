// Road frame: metres, seconds, positive right. Assisted steering aims for a
// lateral velocity. Tyre forces remain limited even with assistance active.
const mass=1410,gravity=9.81,stepTime=1/120
let steering,roll,pitch,rollRate,pitchRate,shock,slip,heading,gripUsed,accumulator=0
function resetDynamics(){
 steering=roll=pitch=rollRate=pitchRate=shock=slip=heading=gripUsed=accumulator=0
}
function curvature(s){
 const a=road(s-2),b=road(s+2)
 return (a+b-2*road(s))/(4*Math.pow(1+((b-a)/4)**2,1.5))
}
function ahead(s,speed){
 let peak=0,limit=62
 for(let i=0;i<=120;i+=10){
  let k=curvature(s+i)
  let safe=Math.sqrt(8.9/(Math.abs(k)+.00001)+2*7*Math.max(0,i-8))
  if(safe<limit){limit=safe;peak=k}
 }
 return {limit,peak}
}
function dynamics(dt){
 let input=Number(!!keys.R)-Number(!!keys.L)
 steering+=(input-steering)*(1-Math.exp(-dt*(input?6:9)))
 boost=!!keys.N&&fuel>0&&!keys.B
 fuel=clamp(fuel+dt*(boost?-25:keys.N?0:5),0,100)
 const k=curvature(d),bend=v*v*k
 const tyre=(Math.abs(x)>6.1?.72:1.1)*(gravity+.00039*v*v)
 const drag=(.43*v*v+mass*.014*gravity)/mass
 const drive=Math.min(8.6,229000/(mass*Math.max(1,v)))+(boost?6.2:0)
 const demand=bend+(steering*Math.min(v*.52,6.7)-vx)*3.7
 // Combined braking/traction and cornering force, with lateral priority under power.
 const brake=keys.B?Math.min(10.2,tyre*.86):0
 const latMax=Math.sqrt(Math.max(0,tyre*tyre-brake*brake))
 const lateral=clamp(demand,-latMax,latMax)
 const traction=Math.sqrt(Math.max(0,tyre*tyre-lateral*lateral))
 let longitudinal=keys.B?-brake:Math.min(traction,drive)
 const scrub=Math.max(0,Math.abs(demand)-latMax)
 let ax=longitudinal-drag-Math.min(2.3,scrub*.17)
 gripUsed=Math.hypot(lateral,longitudinal)/tyre
 slip+=(clamp(scrub/10,0,1)-slip)*dt*7
 let old=v
 v=clamp(v+dt*ax,0,81)
 vx=clamp(vx+(lateral-bend)*dt,-v*.55,v*.55)
 x+=vx*dt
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
 heading+=(Math.atan2(vx,Math.max(v,7))+steering*.055+slip*steering*.09-heading)*dt*9
}
function opponents(dt,t){
 for(let i=0;i<bots.length;i++){
  let b=bots[i];if(b.finish)continue
  if(t>=b.planAt){
   b.target=Math.min(47+i*5+id*.15,ahead(b.t,b.speed).limit*(.88+i*.067))
   b.planAt=t+.12
  }
  b.speed+=clamp(b.target-b.speed,-8.3*dt,Math.min(6.4+i*.72,(145+i*9)/(b.speed+1))*dt)
  b.t+=b.speed*dt/Math.hypot(1,(road(b.t+1)-road(b.t-1))*.5)
  const target=(i%2?1:-1)*(3.3+1.55*S(t*.39+i*2))
  b.lateralSpeed+=((target-b.lane)*4-b.lateralSpeed*4)*dt
  b.lane=clamp(b.lane+b.lateralSpeed*dt,-6.8,6.8)
  let dz=b.t-d,dx=x-b.lane
  if(Math.abs(dz)<4.48&&Math.abs(dx)<2.16){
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
