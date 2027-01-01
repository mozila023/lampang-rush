// Only completed rounds are persisted. A single round contains each driver's place.
const cars=[
 {name:'KHELÂNG GT',type:'สปอร์ต',paint:0xffb600,mass:1410,power:229000,launch:8.6,top:81,grip:1,rain:.71,steer:1,desc:'สมดุลทั้งทางตรงและทางโค้ง'},
 {name:'WANG R',type:'แรลลี',paint:0x00e1be,mass:1240,power:192000,launch:9.3,top:73,grip:1.08,rain:.86,steer:1.19,desc:'ออกตัวไว เกาะถนนดีในฝน'},
 {name:'THOEN V8',type:'มัสเซิล',paint:0xff522f,mass:1660,power:354000,launch:7.8,top:87,grip:.94,rain:.67,steer:.87,desc:'แรงปลายสูง ต้องเผื่อระยะเบรก'}
]
const tourRoute=[0,1,8,5,2,11,6,10,4,7,3,9,12]
const rainStages=[2,4,7,10,12]
const drivers=['คุณ','แดง','ฟ้า','ขาว','ม่วง']
const colors=['#ffdf24','#ff5365','#48baff','#fff','#bd84ff']
const points=[10,7,5,3,1]
const tourKey='lampangCup-1'
let carId=0,season=[],round=-1,storageOK=true
function validRound(row){
 return Array.isArray(row)&&row.length===5&&new Set(row).size===5&&row.every(n=>Number.isInteger(n)&&n>=0&&n<5)
}
function restoreTour(){
 try{
  const data=JSON.parse(localStorage.getItem(tourKey)||'[]')
  if(Array.isArray(data)&&data.length<=13&&data.every(validRound))season=data
  const saved=Number(localStorage.getItem('lampangCar'))
  if(Number.isInteger(saved)&&cars[saved])carId=saved
 }catch{storageOK=false}
}
restoreTour()
function saveTour(){
 try{
  localStorage.setItem(tourKey,JSON.stringify(season))
  storageOK=true
 }catch{storageOK=false}
}
function leaderboard(){
 const rows=drivers.map((name,i)=>({name,i,total:0,places:[0,0,0,0,0]}))
 for(const result of season)result.forEach((driver,pos)=>{
  rows[driver].total+=points[pos];rows[driver].places[pos]++
 })
 return rows.sort((a,b)=>{
  if(a.total!==b.total)return b.total-a.total
  for(let k=0;k<5;k++)if(a.places[k]!==b.places[k])return b.places[k]-a.places[k]
  for(let k=season.length-1;k>=0;k--)if(a.i!==b.i)return season[k].indexOf(a.i)-season[k].indexOf(b.i)
  return a.i-b.i
 })
}
function recordRound(rank){
 if(round<0||round!==season.length||round>=13)return
 // Run the remaining opponents to the line without collisions with the parked player.
 for(let time=elapsed;bots.some(b=>!b.finish)&&time<elapsed+150;time+=.05)opponents(.05,time+.05,false)
 const order=bots.map((_,i)=>i+1).sort((a,b)=>
  (bots[a-1].finish||Infinity)-(bots[b-1].finish||Infinity)||bots[b-1].t-bots[a-1].t)
 order.splice(rank-1,0,0)
 season.push(order)
 saveTour()
 const rows=leaderboard(),position=rows.findIndex(row=>!row.i)
 $('earned').textContent='+'+points[rank-1]+' คะแนน　•　รวม '+rows[position].total+'　•　อันดับรวม '+(position+1)
 if(!storageOK)$('earned').textContent+=' (บันทึกได้เฉพาะหน้านี้)'
}
function garageLabel(){
 const car=cars[carId]
 $('garageBtn').innerHTML='<i style="background:#'+car.paint.toString(16).padStart(6,'0')+'"></i>'+car.name+' ▾'
 $('tourBtn').textContent=season.length===13?'ผลชิงแชมป์  13/13':season.length?'ชิงแชมป์ต่อ  '+(season.length+1)+'/13':'ชิงแชมป์  13 สนาม'
}
function silhouette(i){
 const line=['M14 54L28 41 88 32 130 12 182 12 224 34 259 39 268 58 257 66H17Z','M12 54L22 37 70 30 104 6 210 6 239 22 251 37 262 40 264 64H13Z','M8 44L21 35 109 29 144 12 196 12 236 30 267 32 270 61 252 66H10Z'][i]
 const glass=['M102 33L134 16H180L211 33Z','M85 30L108 10H204L232 30Z','M121 30L147 16H194L222 30Z'][i]
 return '<svg class="profile" viewBox="0 0 280 90" aria-hidden="true"><ellipse cx="140" cy="73" rx="129" ry="7" fill="#0008"/><path fill="currentColor" d="'+line+'"/><path fill="#101f34" d="'+glass+'"/><path fill="#ffffff47" d="M95 38H252L92 52 25 42Z"/><path fill="#101928" d="M78 62H199L187 54Z"/><path fill="#fff" d="M16 45H46L33 51H14Z"/><path fill="#ff244a" d="M242 42H263V48H252Z"/>'+[55,221].map(x=>'<g transform="translate('+x+' 60)"><circle r="23" fill="#0a0c15"/><circle r="15" fill="#8995a9"/><circle r="11" fill="#242e44"/><path stroke="#d9e9ff" stroke-width="3" d="M0 -12V12M-11 -6L11 6M-11 6L11 -6"/></g>').join('')+'</svg>'
}
let fromTour=false
function openGarage(inTour){
 fromTour=inTour
 $('fleet').replaceChildren()
 cars.forEach((car,i)=>{
  let tile=document.createElement('button')
  tile.className='vehicle'+(carId===i?' chosen':'')
  tile.style.setProperty('--paint','#'+car.paint.toString(16).padStart(6,'0'))
  tile.innerHTML='<b>'+car.name+'</b>'+silhouette(i)+'<span>'+car.type+' · '+car.mass.toLocaleString('en-US')+' กก.</span><p>'+car.desc+'</p>'+
  [['ความเร็วสูงสุด',Math.round(car.top*3.6)+' กม./ชม.',car.top/87],['กำลัง',car.power/1000+' kW',car.power/354000],['เกาะถนนเปียก',Math.round(car.rain*car.grip*100)+'%',car.rain*car.grip]].map(([title,value,r])=>'<div class="spec">'+title+'<em>'+value+'</em></div><div class="gauge"><div style="width:'+100*r+'%"></div></div>').join('')+'<span class="use">'+(carId===i?'✓ ใช้อยู่':'เลือกรถ')+'</span>'
  tile.onclick=()=>{
   chooseCar(i)
   if(fromTour)openTour()
   else select(id)
  }
  $('fleet').append(tile)
 })
 showScreen('garage')
 $('garage').scrollTop=0
}
function openTour(){
 round=-1
 const n=season.length,rows=leaderboard(),pos=rows.findIndex(r=>!r.i)+1
 $('cupTitle').textContent=n===13?(pos===1?'คุณคว้าแชมป์ลำปาง!':'จบฤดูกาล • อันดับ '+pos):'ชิงแชมป์ลำปาง'
 $('cupNext').textContent=n===13?'แข่งครบ 13 สนาม':(n+1)+'/13　'+names[tourRoute[n]]+'　·　'+(rainStages.includes(n)?'ฝนตก':'แดดออก')
 $('standings').innerHTML=rows.map((r,i)=>'<div class="'+(r.i?'':'mine')+'"><span>'+(n?i+1:'–')+'</span><i style="background:'+colors[r.i]+'"></i><b>'+r.name+'</b><em>'+r.places[0]+' ชัยชนะ</em><b>'+r.total+' แต้ม</b></div>').join('')
 $('stages').innerHTML=tourRoute.map((track,i)=>'<li class="'+(i===n?'nextRound':'')+'"><span>'+(i+1)+'</span><b>'+names[track]+'</b><em>'+(rainStages.includes(i)?'ฝนตก':'แดดออก')+'</em><strong>'+(season[i]?'ที่ '+(season[i].indexOf(0)+1):i===n?'ถัดไป':'–')+'</strong></li>').join('')
 $('cupSave').textContent=storageOK?'บันทึกอัตโนมัติเมื่อจบแต่ละสนามในเบราว์เซอร์นี้':'ปิดหน้านี้แล้วคะแนนจะหาย เพราะเบราว์เซอร์ไม่ให้บันทึก'
 $('cupCar').textContent=cars[carId].name+' ⇄'
 $('cupGo').textContent=n===13?'เริ่มฤดูกาลใหม่':n?'แข่งสนามถัดไป ❯':'เริ่มชิงแชมป์ ❯'
 $('stages').parentElement.open=false
 showScreen('cup')
 $('cup').scrollTop=0
}
function beginRound(){
 if(season.length===13){
  if(!confirm('เริ่มฤดูกาลใหม่และล้างคะแนนชิงแชมป์เดิม? สถิติเวลาและเหรียญจะยังอยู่'))return
  season=[];saveTour();openTour();return
 }
 const n=season.length
 wet=rainStages.includes(n)
 select(tourRoute[n])
 round=n
 start()
}
