const racers=Array.from({length:14},(_,id)=>id)
const rosterNames=['鹿','猛虎','黎','打印龟','摄影蛙','鸟鸟','困困','钓鱼佬','企鹅','Tango','Beyond','宝宝','飞行员','牌师']
const activeNames=['肌肉鹿','猛虎','百味','打印农场','移动相机','双机','中央空调','六竿','双口味','审判官','超频','全员宝宝','西贡飞行','钟楼夜幕']
const durations=[5,10,8,8,6,8,7,6,6,8,7,5,12,10]
const recovery=[8,15,10,12,12,12,12,10,8,10,10,15,0,20]
const menuRace={dumpling:['饺子',30],dorayaki:['铜锣烧',12],pork:['一碗香',40],frog:['紫苏牛蛙',25],eggplant:['蛋黄茄子',20],conch:['海螺肉',20],mushroom:['炸蘑菇',15]}
const stepsXP=[0,2,7,12,16,24,32,40,48,55]
function levelOf(p){return stepsXP.filter(x=>x<=p.xp).length}
const waterCast=[3,4,8]
const sandCode=[-1,0,1]
function terrainFactor(p){
 return (p.swimming?.82:1)*(p.aquatic?1.05:1)*(p.wet?.85:1)*(p.gold?1.1:1)
}
function runSpeed(p){
 const l=levelOf(p),base=l===1?5.25:l<=5?5.85+(l-2)*1.7/3:7.55+(l-5)*2.4/5
 const f=p.food
 return base*terrainFactor(p)*(p.immune?1.8:1)*(f>=9000?1.05:f>=6000?1:f>=3000?.95:f>=1000?.85:f>=100?.7:.6)*(p.cost?.75:1)*(p.slow?.8:1)*(p.dash&&!p.immune?1.32:1)*(p.active&&p.id===12&&!p.immune?1.45:p.active&&[1,10].includes(p.id)?1.18:p.id===5&&p.food>6000?1.06:1)*(p.id===0&&p.active?(p.red?1.35:1.2):1)
}
// Distances use metres along the road and lanes across it. One tick is 50 ms.
function planScooter(rand){
 const dir=rand()<.5?1:-1,frames=49+Math.floor(rand()*16)
 return {dir,frames,lead:Math.round(frames*(.39+rand()*.30)),age:0,x:-1.95*dir}
}
function rideScooter(car,etaTicks){
 if(car.age>=car.frames||(!car.age&&etaTicks>car.lead))return
 car.prev=car.x
 car.x=car.dir*3.9*(++car.age/car.frames-.5)
}
// Sweep both moving centres through one tick, including a stopped or frozen runner.
function scooterImpact(car,x0,x1,z0,z1){
 const dx=x0-car.prev,vx=x1-car.x-dx,vz=z1-z0
 let enter=0,exit=1
 if(vz){
 const a=(-.45-z0)/vz,b=(.45-z0)/vz
 enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b))
 }else if(Math.abs(z0)>.45)return null
 if(vx){
 const a=(-.46-dx)/vx,b=(.46-dx)/vx
 enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b))
 }else if(Math.abs(dx)>.46)return null
 return enter<=exit?enter:null
}
function quickRace(id,seed=31,lineup=null,course=0,swimming=false){
 if(![0,1,2,3,4].includes(course)||swimming&&course<3)throw Error('无效赛道')
 const origin=course
 let transfer=false,switchedAt=-1
 const pool=racers.filter(i=>i!==id)
 const rivals=lineup||[0,1,2].map((_,i)=>pool.splice(((seed+id*13+i*19)*7)%pool.length,1)[0])
 if(rivals.length!==3||new Set([id,...rivals]).size!==4||![id,...rivals].every(a=>racers.includes(a)))throw Error('四个不同角色')
 const players=[id,...rivals].map((id,n)=>({id,n,swimming,aquatic:swimming&&waterCast.includes(id),gold:0,green:0,wet:false,immune:0,awakened:false,written:0,drainPart:0,hit:0,taken:0,falls:0,vx:0,vz:0,shove:0,flash:0,d:0,x:[0,-1,1,0][n],lane:[0,-1,1,0][n],last:0,food:id===5?12000:7000,reserve:[],dash:0,reverse:0,reflect:0,heat:0,shield:0,mask:0,boosts:0,xp:0,items:0,bag:null,charge:0,active:0,cd:0,lock:0,freeze:0,fall:0,guard:0,jump:0,cost:0,slow:0,miss:0,seen:new Set(),red:false}))
 let tick=0,uid=0,objects=[],message='',rng=seed>>>0
 const rand=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296)
 function add(type,d,line,extra={}){const o={type,d,line,uid:++uid,...extra};objects.push(o);return o}
 Object.assign(menuRace,{rice:['蛋炒饭',45],pot:['鸡公煲',40],noodles:['螺蛳粉',30],wonton:['馄饨',25],chicken:['炸鸡',20],strips:['鸡柳',15],cake:['蛋糕',15],icecream:['冰淇淋',8],lemonade:['柠檬水',5]})
 const restaurant=[['袁记云饺','dumpling'],['哆啦铜锣烧','dorayaki'],['如意饭庄','pork','frog','eggplant','conch','mushroom'],['钟应亮','rice'],['鸡公煲','pot'],['肥姨妈','noodles'],['馄饨王','wonton'],['榆林炸鸡','chicken'],['鸡柳大人','strips'],['草鸡蛋蛋糕','cake'],['蜜雪冰城','icecream','lemonade']]
 let deck=[]
 for(let seg=0;seg<9;seg++){
 if(seg%3===0){
 deck=restaurant.slice()
 for(let i=10;i>0;i--){const j=Math.floor(rand()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 }
 const total=seg%3===2?3:4
 for(let n=1;n<=total;n++){
 const [shop,...foods]=deck.pop(),d=seg*500+n*500/(total+1)
 add(foods[Math.floor(rand()*foods.length)],d,Math.floor(rand()*3)-1,{shop})
 add(['dumpling','dorayaki','rice','cake','wonton'][(seg*4+n-1)%5],d-62,Math.floor(rand()*3)-1,{bonus:true})
 if(shop==='如意饭庄')foods.forEach((type,k)=>add(type,d+20+k*8,k%3-1,{feast:true}))
 }
 }
 const crossings=[]
 let nextCar=0
 for(let i=0;i<187;i++){
  const d=23+i*24+(course===0&&i>=nextCar?Math.floor(rand()*9)-4:0)
  if(objects.some(o=>(o.shop||o.bonus||o.feast)&&Math.abs(o.d-d)<4))continue
  if(i>=nextCar&&course===0){
   crossings.push(add('scooter',d,null,{car:planScooter(rand)}))
   nextCar=i+2+Math.floor(rand()*3)
  }else add('barrier',d,Math.floor(rand()*3)-1)
 }
 function routeEvents(start){
 if(!course)return
 // Keep the first encounter in easy reach. Further encounters use segment midpoints.
 for(const d of [68,...Array.from({length:9},(_,i)=>250+i*500)]){
 if(d<=start)continue
 const line=(Math.imul(seed+d,17)>>>0)%3-1
 for(const o of objects)if(o.type==='barrier'&&Math.abs(o.d-d)<6)o.used=true
 if(course===1)add('rice',d,0,{event:'drone'})
 if(course===2)add('banquet',d,0,{event:'feast',all:true})
 if(course===3)add('wet',d,line,{event:'wet',end:d+20})
 if(course===4)add('lantern',d,0,{event:'light',all:true})
 }
 }
 routeEvents(0)
 function changeBeach(){
 transfer=false
 if(course===3)return
 course=3;switchedAt=tick
 const lead=Math.max(...players.map(p=>p.d))
 for(const o of objects){
 if(o.car||o.event||o.owner||o.type==='barrier'&&players.some(p=>Math.abs(p.d-o.d)<runSpeed(p)*2))o.used=true
 }
 for(const p of players){
 const next=objects.find(o=>o.personal===p&&!o.used&&!o.rare&&o.d>p.d)
 if(next)next.used=true
 p.resupply=tick
 add('snack',p.d+runSpeed(p)*1.75,p.lane,{personal:p,all:true,expiry:tick+159})
 }
 routeEvents(lead+runSpeed(flyer)*2)
 }
 function handleGate(p,o){
 const gate=o.event
 if(gate==='feast'){
 let family=p.id===2
 if(p.id===11&&p.mask&&p.disguise===2){
 family=((Math.imul(seed^o.uid,1103515245)+p.n)>>>8)%2===0
 if(!family)p.mask=0
 }
 p.food=Math.min(p.id===5?20000:10000,p.food+(family?2200:1200))
 tell(p,family?'黎家宴 · 亲戚多送 10 饱食':'村宴 · 饱食 +12')
 }else if(gate==='light'){
 const lane=Math.round(p.x)
 if(lane<0){p.gold=100;tell(p,'金灯 · 加速 5 秒')}
 else if(lane>0){p.cd=Math.max(0,p.cd-40);tell(p,'蓝灯 · 冷却减 2 秒')}
 else {p.green=100;tell(p,'绿灯 · 节食 5 秒')}
 }
 }
 const tell=(p,s)=>{if(!p.n)message=s}
 const rank=()=>players.slice().sort((a,b)=>b.d-a.d||a.last-b.last)
 const place=p=>1+players.filter(a=>a.d>p.d||a.d===p.d&&a.last<p.last).length
 const live=p=>tick<6000&&!p.freeze&&!p.fall
 const you=players[0],names=rosterNames
 function act(p,kind,frames=10,dir=1){p.action={kind,at:tick,frames,dir}}
 function rage(p,amount,cause){
 if(p.id!==0||p.red)return
 const gain=Math.min(100-p.charge,amount)
 charge(p,gain)
 p.rageNote=p.red?'deerdeerGo！！红温':cause+' +'+gain
 p.rageUntil=tick+25
 }
 function interact(p,a,verb){
 if(verb==='撞开了')rage(p,6,'肩撞')
 const penalty={'撞开了':9,'定格了':10,'绊倒了':8}[verb]
 if(a.id===0&&verb!=='试吃了')rage(a,penalty||6,'受击')
 const side=a.x>=p.x?1:-1
 if(verb==='撞开了')act(p,'ram',10,side)
 if(verb==='定格了')act(p,'snap',12,side)
 act(a,verb==='定格了'?'locked':'hit',verb==='定格了'?a.freeze:11,side)
 if(a.id===10)charge(a,25)
 if(a.id===1)charge(a,5)
 p.hit++;a.taken++;a.flash=9
 if(!p.n||!a.n){you.news=(p.n?names[p.id]:'你')+verb+(a.n?names[a.id]:'你');you.newsEnd=tick+27}
 }
 function contact(p,a){
 return !p.jump&&!a.jump&&live(p)&&live(a)&&Math.hypot((a.x-p.x)*2.38,a.d-p.d)<=.96
 }
 function shoulder(p,a){
 if(!contact(p,a))return
 const dx=(a.x-p.x)*2.38,dz=a.d-p.d
 const norm=Math.hypot(dx,dz)||1
 const side=dx/norm,forward=dz/norm
 const power=Math.min(5,1.6+Math.abs((a.x-a.prevX||0)-(p.x-p.prevX||0))*9+Math.abs(runSpeed(p)-runSpeed(a))*.35)
 const recoil=a.reflect||a.shield?1.2:.32
 p.vx-=side*power*recoil;p.vz-=forward*power*recoil
 if(!a.reflect&&!a.shield){a.vx+=side*power;a.vz+=forward*power}

 if((a.reflect||a.shield)&&!p.immune){
 a.reflect=a.shield=0;p.slow=22;p.guard=30;p.shove=60;if(!p.id)p.cd=60
 interact(a,p,'反弹了');return
 }
 const dir=a.x>p.x?1:-1
 if(Math.abs(side)>.3)a.lane=Math.max(-1,Math.min(1,a.lane+dir))
 a.slow=20;a.guard=50;a.pushLock=5;p.shove=60
 if(!p.id)p.cd=60
 interact(p,a,'撞开了')
 }
 function boost(p,secs,red=false){p.boosts++;p.started=tick;if(p.id===4||p.id===3)p.cd=0;p.active=secs*20;if(p.id!==0||red)p.charge=0;p.red=red;tell(p,red?'我的饺饺！红温':activeNames[p.id])}
 function charge(p,value){
 if(p.red||p.id!==0&&(p.active||p.lock))return
 p.charge=Math.min(100,p.charge+value);if(p.id===1)return
 if(p.charge>=(p.id===3?3:100))boost(p,durations[p.id],p.id===0)
 }
 function feed(p,v,xp){p.food=Math.min(p.id===5?20000:10000,p.food+Math.round(v*(p.id===5?130:100)));p.xp+=xp;p.items++;if(p.id===1)charge(p,xp===2?10:5);if(p.id===6&&xp===1)charge(p,5)}
 function eat(p){
 if(!live(p)||!p.bag)return false
 const o=p.bag;p.bag=p.reserve.shift()||null
 if(p.id===8&&!p.lock&&['noodles','dorayaki'].includes(o.type)){
 const flag=o.type==='noodles'?1:2
 if(!p.active){boost(p,6);p.charge=flag}
 else if(!(p.charge&flag)){p.active=60;p.charge=3}
 if(flag===2)p.reflect=120
 }
 act(p,'eat');feed(p,o.left,2);tell(p,'吃下 '+menuRace[o.type][0])
 if(p.id===0&&o.type==='dumpling'){rage(p,10,'吃饺');if(!p.lock&&!p.active)boost(p,6)}
 if(p.id===2){
 if(o.type==='dorayaki')charge(p,100)
 else if(!p.seen.has(o.type))charge(p,25)
 p.seen.add(o.type)
 }
 return true
 }
 function angry(o,v){if(o.angry)return;o.angry=true;const deer=players.find(a=>!a.id);rage(deer,v,'护饺')}
 function move(p,dir){
 if(!live(p)||p.pushLock)return
 if(p.id===12&&p.active&&!p.immune){
 if(dir===sandCode[p.written]){
 if(++p.written===3){
 p.active=160;p.immune=160;p.guard=160;p.started=tick;p.dash=p.slow=p.reverse=p.pushLock=0
 tell(p,'糖福林 · 无敌冲刺 8 秒')
 }
 }else tell(p,'方向不对 · 跟着箭头滑')
 return
 }
 if(p.reverse)dir=-dir
 if(!dir){if(!p.jump){p.jump=14;act(p,'jump',16)}return}
 const dest=Math.max(-1,Math.min(1,p.lane+dir))
 if(dest!==p.lane)p.steer=6
 p.lane=dest
 }
 function target(p){return players.filter(a=>p!==a&&!a.immune&&Math.abs(a.x-p.x)<=1.05).sort((a,b)=>Math.abs(a.d-p.d)-Math.abs(b.d-p.d))}
 function use(p){
 if(!live(p)||p.cd||p.pushLock)return false
 const near=target(p)
 if(p.id===9&&p.bag){
 p.bag=null;p.cd=30;charge(p,20);tell(p,'拒食 · 嫌弃 +20');return true
 }
 if(![0,2,3,4].includes(p.id))return special(p)
 if(p.id===0){
 const a=near.find(a=>contact(p,a)&&!a.guard&&!a.freeze)
 if(!a){tell(p,'贴近对手再肩撞');return false}
 shoulder(p,a);tell(p,'肩撞！')
 }else if(p.id===2){
 const a=near.find(a=>Math.abs(a.d-p.d)<=3&&a.bag&&!a.bag.tasted)
 if(!a){tell(p,'靠近持餐对手至 3 米');return false}
 act(p,'reach',12,a.x>=p.x?1:-1);p.taste={a,o:a.bag,due:tick+8};p.cd=120;tell(p,'试味中')
 }else if(p.id===3){
 const spot=p.d+12
 if(objects.some(o=>(o.car||o.line===p.lane)&&Math.abs(o.d-spot)<2&&!o.used)){tell(p,'位置被占用');return false}
 const pay=p.bag&&!['dumpling','dorayaki'].includes(p.bag.type)
 if(pay)p.bag=null;else p.cost+=40
 act(p,'print',15);add('stool',spot,p.lane,{owner:p,ready:tick+20,until:tick+180,credit:!p.active})
 p.cd=p.active?60:120;tell(p,pay?'打印 · 消耗普通餐食':'打印 · 减速 25% 两秒')
 }else{
 const hit=near.filter(a=>a.d>=p.d&&a.d-p.d<=10&&!a.guard&&!a.freeze&&(p.active||Math.abs(a.x-p.x)<.55))
 if(!hit.length){tell(p,'瞄准前方 10 米内对手');return false}
 for(const a of hit){a.freeze=p.active?20:16;a.guard=65;interact(p,a,"定格了");tell(a,'被定格！')}
 p.cd=120;tell(p,'定格 '+hit.length+' 人');charge(p,Math.min(40,20*hit.length))
 }
 return true
 }
 function special(p){
 const candidates=target(p).filter(a=>live(a)&&!a.guard&&Math.abs(a.d-p.d)<=12)
 const a=candidates[0]
 if(!a&&![8,11,13,5].includes(p.id)){tell(p,'靠近同道或邻道对手');return false}
 function strike(q,label,slow=20){q.slow=slow;q.guard=36;interact(p,q,label)}
 act(p,'reach',10,a&&a.x<p.x?-1:1)
 p.cd=120
 switch(p.id){
 case 1:
 if(p.charge>=100&&!p.lock)boost(p,10)
 p.dash=p.active?46:17;act(p,'ram',11);strike(a,'扑中了',p.active?36:16);break
 case 5:{
 const double=p.food>=18000&&!p.active&&!p.lock
 const fee=double?4000:1500
 if(p.food<fee){p.cd=0;tell(p,'召唤需要 15 饱食');return false}
 p.food-=fee;p.bot=160
 if(double)boost(p,8)
 if(a){strike(a,'挡拆了',30);if(p.active&&a.bag&&!p.bag){p.bag=a.bag;a.bag=a.reserve.shift()||null}}
 break}
 case 6:
 a.reverse=p.active?24:0;strike(a,'吹偏了');a.lane=a.lane===0?1:0;charge(p,20);break
 case 7:
 if(p.missHook!==2&&rand()<.2){p.missHook=(p.missHook||0)+1;charge(p,50);tell(p,'空军！');break}
 p.missHook=0
 for(const q of p.active?candidates:[a]){
 if(q.d>p.d)q.d=Math.max(0,q.d-Math.min(4,q.d-p.d))
 else p.dash=24
 strike(q,'钓住了',16)
 }
 charge(p,15);break
 case 8:
 p.reflect=48;if(a){a.lane=a.lane===0?1:0;strike(a,'弹开了',p.charge&1?32:16)}
 break
 case 9:strike(a,'给了差评',p.active?40:20);break
 case 10:
 a.lane=p.active?(a.lane===0?-1:0):p.lane
 a.d=Math.max(0,a.d-Math.min(2,Math.max(0,a.d-p.d)))
 strike(a,p.active?'排斥了':'吸住了')
 if(p.active){p.cd=60;p.heat+=1500}else charge(p,15)
 break
 case 11:
 p.mask=65;p.disguise=a?.id??0;p.shield=40;charge(p,25)
 if(a){a.reverse=18;strike(a,'骗过了',8)}
 break
 case 12:
 p.dash=18;strike(a,'掀起沙浪挡住了',15);break
 case 13:
 p.shield=50;p.card=((p.card||0)+1)%3
 if(a){if(p.card===1)a.reverse=18;else if(p.card===2)p.dash=25;strike(a,'出牌干扰了',p.card===0?30:12)}
 charge(p,20);break
 }
 return true
 }
 const flyer=players.find(a=>a.id===12)
 const strips=[1200+Math.floor(rand()*1200),3300+Math.floor(rand()*1500)]
 function step(){
 if(tick>=6000)return
 tick++
 if(transfer)changeBeach()
 if(flyer&&!flyer.awakened&&strips.includes(tick)){
 add('bacon',flyer.d+runSpeed(flyer)*3,flyer.lane,{personal:flyer,rare:true})
 tell(flyer,'稀有腊肉 · '+['左','中','右'][flyer.lane+1]+'道')
 }
 const hits=[]
 let lead=0
 for(const p of players){p.prevX=p.x;p.prevD=p.d;lead=Math.max(lead,p.d)}
 for(const o of crossings){
 if(o.d>lead+45)break
 if(o.used)continue
 const c=o.car
 if(!c.age){
 const eta=Math.min(...players.map(p=>(o.d-p.d)*20/runSpeed(p)))
 rideScooter(c,eta)
 }else rideScooter(c,0)
 if(c.age===c.frames)o.used=true
 }
 const floor=Math.min(...players.map(p=>p.d))-2
 for(const o of objects){
 if(o.used)continue
 if(o.ready===tick&&o.credit)charge(o.owner,1)
 if(o.event==='drone'&&!o.expiry&&o.d-lead<=22)o.expiry=tick+160
 }
 for(let p of players){
 for(const k of ['gold','green','immune'])if(p[k])p[k]--
 p.wet=course===3&&objects.some(o=>!o.used&&o.event==='wet'&&p.d>=o.d&&p.d<o.end&&Math.abs(p.x-o.line)<.48)
 if((tick-1)%50===0&&!(p.resupply&&tick-p.resupply<48)){
 const line=tick===1?p.lane:Math.floor(rand()*3)-1
 add('snack',p.d+runSpeed(p)*1.95,line,{personal:p,all:p.miss>=3,expiry:tick+159})
 }
 if(p.taste&&tick>=p.taste.due){
 const {a,o}=p.taste;p.taste=null
 if(!p.freeze&&!a.immune&&a.bag===o&&!o.tasted&&Math.abs(a.d-p.d)<=3&&Math.abs(a.x-p.x)<=1.05){
 interact(p,a,"试吃了");o.tasted=true;p.food=Math.min(10000,p.food+Math.round(o.left*20));o.left*=.8
 if(!a.id&&o.type==='dumpling')angry(o,45)
 tell(p,'试味成功')
 }else tell(p,'试味落空')
 }
 const drain=p.id===5?8+(p.bot?(p.active?10:5):0):2
 p.drainPart+=drain*(p.aquatic?85:100)*(p.green?1:2)
 p.food=Math.max(0,p.food-Math.floor(p.drainPart/200));p.drainPart%=200
 if(p.id===13&&tick%200===0)charge(p,5)
 if(p.id===10){if(p.active){p.heat+=50;if(p.heat>=10000){p.active=1;p.slow=30}}else p.heat=0}
 if(p.id===5&&!p.food)p.bot=0
 if(p.id===8&&p.active&&(p.charge&1))for(const q of players)if(q!==p&&!q.immune&&p.d>q.d&&p.d-q.d<4&&q.lane===p.lane)q.slow=Math.max(q.slow,8)
 for(const key of ['dash','shield','reverse','reflect','mask','bot'])if(p[key])p[key]--
 for(const k of ['guard','cost','slow','flash','shove'])if(p[k])p[k]--
 if(p.pushLock)p.pushLock--;if(p.freeze){p.freeze--;continue}
 for(const k of ['cd','lock'])if(p[k])p[k]--
 if(p.active&&p.started!==tick&&!--p.active){p.lock=p.red?0:recovery[p.id]*20;if(p.id===8)p.charge=0;p.red=false}
 if(p.n&&p.id===12&&p.active&&!p.immune&&240-p.active>=28*(p.written+1))move(p,sandCode[p.written])
 if(p.n&&tick>40&&tick%6===0&&live(p)&&!(p.id===12&&p.active&&!p.immune)){
 if(p.bag&&tick>=p.bagAt){if(p.id===9&&!p.cd&&p.food>4500)use(p);else eat(p)}
 const next=objects.find(o=>o.rare&&o.personal===p&&!o.used&&o.d>p.d)||objects.filter(o=>!o.used&&o.d>p.d&&o.d-p.d<10&&(!o.personal||o.personal===p)).sort((a,b)=>a.d-b.d)[0]
 if(next){
 if(next.rare||next.event==='drone'){if(next.line!==p.lane)move(p,Math.sign(next.line-p.lane))}
 else if(next.event==='wet'){if(next.line===p.lane)move(p,p.lane===1?-1:1)}
 else if(next.event==='light'||next.event==='feast'){}
 else if(menuRace[next.type]||next.personal){if(next.aiChoice==null&&next.personal)next.aiChoice=rand()<.62;if(next.line!==p.lane&&(!next.personal||next.aiChoice))move(p,Math.sign(next.line-p.lane))}
 else {
 const eta=(next.d-p.d)/runSpeed(p),c=next.car
 const crossing=c?c.x+c.dir*3.9*eta*20/c.frames:next.line
 if(eta<.48&&Math.abs(crossing-p.lane)<.46&&rand()<.58)move(p,0)
 }
 }
 const gap=you.d-p.d
 if(tick%60===p.n*12&&!p.jump&&Math.abs(gap)<(p.id===4?9:2.8)&&!you.guard&&Math.abs(p.lane-you.lane)>0)move(p,Math.sign(you.lane-p.lane))
 if(!p.cd&&tick%30===0)use(p)
 }
 const before=p.d
 if(p.jump)p.jump--
 const r=!p.fall?1:p.fall>26?.45:p.fall>10?0:(10-p.fall)/10
 let speed=runSpeed(p)
 if(p.n&&tick>60){
 // Training AI follows the field at bounded speed without changing anyone's position.
 const spread=p.d-you.d,aim=3*Math.sin(tick/115+p.n*2.1)
 const pull=Math.min(1,Math.abs(spread)/9)*Math.max(0,Math.min(1,(5600-tick)/300))
 const targetSpeed=runSpeed({...you,slow:0,cost:0,active:0})+(aim-spread)*.22
 speed=Math.max(speed*.54,Math.min(speed*1.55,speed+(targetSpeed-speed)*pull))
 }
 p.d=Math.round((p.d+Math.max(0,speed+p.vz)*r/20)*1e6)/1e6
 if(p.d>before)p.last=tick
 p.vz*=.75;p.vx*=.78
 p.x=Math.max(-1.16,Math.min(1.16,p.x+p.vx/47.6))
 if(!p.pushLock&&Math.abs(p.vx)<.55)p.x+=Math.sign(p.lane-p.x)*Math.min(.25,Math.abs(p.lane-p.x))
 if(p.fall){if(!--p.fall)p.guard=30;continue}
 for(let o of objects){
 if(o.event==='wet'||o.car||o.used||o.expiry<=tick||o.personal&&o.personal!==p||o.owner===p||o.ready>tick||o.until<=tick||o.d<=before||o.d>p.d)continue
 if((!o.all&&Math.abs(p.x-o.line)>.46)||p.jump>=3&&p.jump<=11){if(o.personal){p.miss++;o.used=true}continue}
 hits.push({time:(o.d-before)/(p.d-before),p,o})
 }
 }
 for(const p of players){
 if(!p.steer)continue
 p.steer--
 if(tick<=40||p.shove||!p.id&&p.cd||p.pushLock)continue
 const a=target(p).filter(a=>!a.guard&&contact(p,a)&&((p.x-p.prevX)*(a.x-p.prevX)>0)).sort((a,b)=>Math.hypot((a.x-p.x)*2.38,a.d-p.d)-Math.hypot((b.x-p.x)*2.38,b.d-p.d))[0]
 if(a){shoulder(p,a);p.steer=0}
 }
 // Project overlapping bodies sideways without creating race distance.
 for(let i=0;i<3;i++)for(let j=i+1;j<4;j++){
 const a=players[i],b=players[j]
 if(!contact(a,b))continue
 const dz=b.d-a.d,dx=b.x-a.x
 const overlap=Math.sqrt(Math.max(0,.74*.74-dz*dz))/2.38-Math.abs(dx)
 if(overlap<=0)continue
 const sign=Math.sign(dx)||Math.sign(b.lane-a.lane)||1
 const share=a.pushLock?.8:b.pushLock?.2:.5
 a.x=Math.max(-1.18,Math.min(1.18,a.x-sign*overlap*share))
 b.x=Math.max(-1.18,Math.min(1.18,b.x+sign*overlap*(1-share)))
 }
 for(const o of crossings){
 if(o.d>lead+45)break
 if(o.used||!o.car.age)continue
 for(const p of players){
 if(p.fall||p.jump>=3&&p.jump<=11)continue
 const time=scooterImpact(o.car,p.prevX,p.x,p.prevD-o.d,p.d-o.d)
 if(time!==null)hits.push({time,p,o})
 }
 }
 hits.sort((a,b)=>a.time-b.time||(a.p.n+seed+tick)%4-(b.p.n+seed+tick)%4)
 for(const {p,o} of hits){
 if(o.used||p.fall)continue
 if(o.rare){
 o.used=true
 if(p.id===12&&!p.awakened&&++p.charge===2){
 p.awakened=true;boost(p,12);transfer=true;tell(p,'腊肉集齐 · 西贡飞行')
 }else tell(p,'腊肉 1/2 · 再找一根')
 continue
 }
 if(o.event==='feast'||o.event==='light'){
 const bit=1<<p.n
 if(!(o.claimed&bit)){o.claimed=(o.claimed||0)|bit;handleGate(p,o)}
 continue
 }
 if(o.personal){feed(p,2+(p.food<3000?8:0),1);p.miss=0;o.used=true}
 else if(menuRace[o.type]){
 if(p.bag&&!(p.id===5&&p.reserve.length<2)){tell(p,'背包满 · 点左下角进食');continue}
 o.used=true;o.left=menuRace[o.type][1];if(p.bag)p.reserve.push(o);else p.bag=o;p.bagAt=tick+38;tell(p,'入包 · '+menuRace[o.type][0])
 const deer=players.find(a=>!a.id),gap=o.d-(deer?.d??Infinity)
 if(deer&&o.type==='dumpling'&&p.id&&gap>=-.5&&gap<=14&&Math.abs(deer.x-o.line)<=1.15)angry(o,gap<=3?60:35)
 }else if(!p.id&&p.active){o.used=true;tell(p,'撞碎障碍！')}
 else if(!p.guard&&!(p.id===12&&p.active)){if(o.owner)interact(o.owner,p,"绊倒了");if(o.car){p.vx=o.car.dir*3.5;p.pushLock=6;act(p,'hit',9,o.car.dir)}p.falls++;p.fall=32;p.jump=0;tell(p,swimming?'撞到浮障！':'摔了！')}
 }
 objects=objects.filter(o=>!o.used&&!(o.until<=tick)&&!(o.expiry<=tick)&&(o.end??o.d)>floor)
 }
 return {players,origin,swimming,get course(){return course},get switchedAt(){return switchedAt},step,use,eat,move,rank,place,get tick(){return tick},get objects(){return objects},notice(){const s=message;message='';return s}}
}
