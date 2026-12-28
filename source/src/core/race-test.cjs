const fs=require('fs'),assert=require('node:assert/strict')
const {quickRace:engine,runSpeed,levelOf}=new Function(fs.readFileSync(__dirname+'/race.js','utf8')+';return {quickRace,runSpeed,levelOf}')()
const quickRace=(id,seed=31)=>engine(id,seed,[0,2,3,4].filter(x=>x!==id))
function advance(r,n){for(let i=0;i<n;i++)r.step()}
function test(name,fn){fn();console.log('PASS',name)}
test('发育和饥饿',()=>{
 const r=quickRace(0),p=r.players[0];r.players.slice(1).forEach(a=>a.cd=500);assert.equal(runSpeed(p),5.25);advance(r,40);assert.equal(p.xp,1);assert.equal(p.food,7120)
 for(const [xp,lv,v] of [[2,2,5.85],[16,5,7.55],[55,10,9.95]]){p.xp=xp;assert.equal(levelOf(p),lv);assert(Math.abs(runSpeed(p)-v)<1e-6)}
 p.food=0;assert.equal(runSpeed(p),9.95*.6)
})
test('抢同一份、入包与点吃去重',()=>{
 const r=quickRace(0),p=r.players[0],o=r.objects.find(x=>x.shop);o.d=.1;o.line=0;o.type='dumpling';r.step()
 assert.equal(r.players.filter(a=>a.bag===o).length,1);assert.equal(p.active,0);assert.equal(p.bag,o)
 assert(r.eat(p));assert(!r.eat(p));assert.equal(p.active,120);assert.equal(p.xp,2)
 r.players.slice(1).forEach(a=>a.cd=500);advance(r,120);assert.equal(p.active,0);assert.equal(p.lock,160)
})
test('打印扣费、冷却与三件完工',()=>{
 const r=quickRace(3),p=r.players[0];r.objects.find(o=>o.car).d=35; // keep the three printing sites clear of the crossing
 r.players.slice(1).forEach(a=>a.cd=500);p.bag={type:'dumpling'}
 assert(r.use(p));assert(!r.use(p));assert.equal(p.cost,40);assert(p.bag);advance(r,20);assert.equal(p.charge,1)
 p.bag={type:'pork'};p.cd=0;p.lane=1;assert(r.use(p));assert.equal(p.bag,null);advance(r,20);p.cd=0;p.lane=-1;assert(r.use(p));advance(r,20);assert.equal(p.active,160)
})
test('快门目标与连续点击',()=>{
 const r=quickRace(4),p=r.players[0];assert(r.use(p));assert(!r.use(p));assert.equal(p.charge,20);assert.equal(r.players[3].freeze,16)
})
test('试味不提前变身',()=>{
 const r=quickRace(2),p=r.players[0],a=r.players[1];a.bag={type:'dumpling',left:30};a.bagAt=90;assert(r.use(p));advance(r,8);assert.equal(a.bag.left,24);assert.equal(p.xp,0);assert.equal(a.charge,45)
})
test('肩撞与保护',()=>{
 const r=quickRace(0),p=r.players[0];assert(r.use(p));assert.equal(p.cd,60);assert(!r.use(p));assert(r.players.some(a=>a.guard))
})
test('摔倒、禁操作、起身保护',()=>{
 const r=quickRace(0),p=r.players[0],o=r.objects.find(a=>a.type==='barrier');o.d=.1;o.line=0;r.step();assert.equal(p.fall,32);assert(!r.use(p));r.move(p,1);assert.equal(p.lane,0);advance(r,32);assert.equal(p.guard,30)
})
test('三段覆盖十一家',()=>{
 const r=quickRace(0),s=r.objects.filter(a=>a.shop&&a.d<1500);assert.equal(new Set(s.map(a=>a.shop)).size,11);assert.deepEqual([0,1,2].map(k=>s.filter(a=>Math.floor(a.d/500)===k).length),[4,4,3])
})
test('四角色完整五分钟、同种子复现、终局停止',()=>{
 for(const id of [0,2,3,4]){
 const r=quickRace(id),b=quickRace(id)
 advance(r,6000);advance(b,6000);assert.deepEqual(r.rank(),b.rank());const d=r.players[0].d;r.step();assert.equal(r.tick,6000);assert.equal(r.players[0].d,d);assert(!r.use(r.players[0]))
 }
})


test('并排切道肩撞记账与保护',()=>{
 const r=quickRace(2),[a,b]=r.players
 advance(r,42)
 r.players.slice(2).forEach(o=>o.d+=12);b.d=a.d;b.x=b.lane=1;b.guard=b.freeze=b.fall=0;a.lane=a.x=0
 r.move(a,1);assert.equal(a.hit,0);advance(r,3);assert(a.vx<0&&b.vx>0);assert.equal(a.hit,1);assert.equal(b.taken,1);assert(b.guard>0)
})
test('本地四人局互动与结算',()=>{
 for(const id of [0,2,3,4]){
 const r=quickRace(id),p=r.players[0]
 for(let j=0;j<6000;j++){if(j%20===0){r.use(p);r.eat(p)}r.step()}
 assert(p.hit+p.taken>0);assert.equal(r.players.reduce((s,a)=>s+a.hit-a.taken,0),0)
 console.log(id,p.hit,p.taken,r.rank().map(a=>a.d.toFixed(1)))
 }
})

test('普通变身保留怒气，满怒覆盖强化并锁怒',()=>{
 const r=quickRace(0),p=r.players[0];p.charge=84
 p.bag={type:'dumpling',left:30};r.eat(p)
 assert.equal(p.charge,94);assert.equal(p.active,120)
 assert(r.use(p));assert.equal(p.red,true);assert.equal(p.active,100);assert.equal(p.charge,0)
 p.bag={type:'dumpling',left:30};r.eat(p);assert.equal(p.charge,0)
})

test('14 位角色均可与三名不同对手完赛',()=>{
 for(let i=0;i<14;i++){
 const r=engine(i,31),p=r.players[0]
 assert.equal(new Set(r.players.map(a=>a.id)).size,4)
 for(let t=0;t<6000;t++){if(t%10===0){r.use(p);r.eat(p)}r.step()}
 assert.equal(r.tick,6000)
 for(const a of r.players)assert(Number.isFinite(a.d)&&a.d>0&&a.food>=0&&a.charge>=0)
 }
})

test('近身技能和反制',()=>{
 for(let i=0;i<14;i++){
 const r=engine(i,31),[p,a,b,c]=r.players
 a.d=.6;a.x=a.lane=0;b.d=c.d=30
 a.bag={type:'rice',left:20};p.missHook=2
 assert.equal(r.use(p),true,'角色 '+i)
 assert(!r.use(p))
 if(i===3){assert(r.objects.some(o=>o.owner===p));continue}
 if(i===2)advance(r,8)
 assert(p.hit&&a.taken,'角色 '+i)
 if(i===1)assert(runSpeed(p)>6)
 }
})

test('三人交错时只命中实际接触者，跳跃避让',()=>{
 for(const jump of [0,10]){
 const r=engine(2,31,[0,3,4]),[p,a,b,c]=r.players
 advance(r,42)
 for(const q of r.players)Object.assign(q,{guard:0,cd:100,freeze:0,fall:0,steer:0,shove:0,jump:0,pushLock:0})
 c.d=p.d+15;p.x=p.lane=0
 a.x=a.lane=b.x=b.lane=1;a.d=p.d+1.35;b.d=p.d;b.jump=jump
 const hits=p.hit
 r.move(p,1);advance(r,3)
 assert.equal(p.hit-hits,jump?0:1)
 assert.equal(a.taken,0)
 }
})

test('外卖车同种子可重放，两端起步、匀速穿行并离场',()=>{
 const cars=seed=>quickRace(0,seed).objects.filter(o=>o.car).map(o=>[o.d,o.car.dir,o.car.frames,o.car.lead])
 assert.deepEqual(cars(71),cars(71));assert.notDeepEqual(cars(71),cars(72))
 assert.equal(new Set(cars(71).map(c=>c[1])).size,2)
 const r=quickRace(0),o=r.objects.find(o=>o.car),c=o.car
 for(let i=0;i<130&&!c.age;i++)r.step()
 assert.equal(c.age,1);assert(c.x*c.dir< -1.5)
 for(let i=1;i<c.frames;i++){
 const x=c.x;r.step();assert((c.x-x)*c.dir>0)
 }
 assert(c.x*c.dir>1.5);assert(!r.objects.includes(o))
})
test('横穿击中玩家和 AI，跳跃与错开位置安全，停住的角色也能被撞',()=>{
 for(const mode of ['hit','jump','miss','frozen','ai']){
 const r=quickRace(2),o=r.objects.find(o=>o.car),p=r.players[mode==='ai'?1:0]
 Object.assign(o.car,{age:30,frames:62,x:-3.9/62,dir:1})
 o.d=10
 for(const q of r.players)q.d=2
 p.d=9.8;p.x=p.lane=mode==='miss'?1:0
 if(mode==='jump')p.jump=8
 if(mode==='frozen')p.freeze=3
 r.step()
 assert.equal(p.falls,['hit','ai','frozen'].includes(mode)?1:0,mode)
 assert(!o.used);advance(r,4);assert(p.falls<=1)
 }
})

test('打印不占用即将横穿的路口，车经过后恢复',()=>{
 const r=quickRace(3),p=r.players[0],o=r.objects.find(o=>o.car)
 o.d=12
 assert(!r.use(p));assert.equal(p.cd,0);assert.equal(p.cost,0)
 o.used=true;assert(r.use(p))
})

test('跑酷五站、两条泳道固定种子完整完赛，只有市场有外卖车',()=>{
 assert.throws(()=>engine(0,33,null,1,true))
 for(const [course,swim] of [[0,false],[1,false],[2,false],[3,false],[4,false],[3,true],[4,true]]){
 const r=engine(4,33,[3,8,0],course,swim)
 assert.equal(r.objects.some(o=>o.car),course===0)
 for(let t=0;t<6000;t++){if(t%15===0){r.use(r.players[0]);r.eat(r.players[0])}r.step()}
 assert.equal(r.course,course)
 assert.equal(r.swimming,swim)
 for(const a of r.players)assert(Number.isFinite(a.d)&&a.d>300&&a.food>=0)
 const order=r.rank().map(p=>p.d);r.step();assert.equal(r.tick,6000);assert.deepEqual(order,r.rank().map(p=>p.d))
 }
})
test('水生选手仅在水中获得速度和节食，AI 同样生效',()=>{
 for(const id of [3,4,8]){
 const r=engine(id,9,[0,1,2],3,true),[p,a]=r.players
 assert(Math.abs(runSpeed(p)/runSpeed(a)-1.05)<1e-6)
 advance(r,20);assert.equal(p.food,6966);assert.equal(a.food,6960)
 const land=engine(id,9,[0,1,2],3)
 assert.equal(runSpeed(land.players[0]),runSpeed(land.players[1]))
 const ai=engine(0,9,[id,1,2],4,true)
 advance(ai,20);assert.equal(ai.players[1].food,6966)
 }
})
test('深圳无人机仅投一份，麻田亲戚和宴席独立结算，湿沙随换道解除',()=>{
 for(const course of [1,2,3]){
 const r=engine(2,9,[4,8,0],course),o=r.objects.find(o=>o.event),[p,q]=r.players
 o.d=.1
 if(course===1){
 p.x=q.x=p.lane=q.lane=0;r.step()
 assert.equal(r.players.filter(a=>a.bag===o).length,1);assert(o.used)
 }else if(course===2){
 r.step();assert.equal(p.food-q.food,1000);assert.equal(p.xp,0)
 p.d=0;r.step();assert.equal(p.food,9196)
 }else{
 p.x=p.lane=o.line;advance(r,2);assert(p.wet)
 p.lane=p.x=o.line===0?1:0;r.step();assert(!p.wet)
 }
 }
})
test('维港三种灯只对各人结算一次，蓝灯不影响变身',()=>{
 const r=engine(0,19,[3,4,8],4),[p,a,b]=r.players
 r.objects.find(o=>o.event).d=.1
 b.cd=90;r.step()
 assert.equal(p.green,100);assert.equal(a.gold,100);assert.equal(b.cd,49)
 assert.equal(b.active,0)
 b.d=0;r.step();assert.equal(b.cd,48)
 advance(r,99);assert.equal(p.green,0);assert.equal(a.gold,0)
})
function makeBacon(athlete){
 return {type:'bacon',personal:athlete,rare:true,line:athlete.lane,d:athlete.d+.03}
}
test('两根腊肉只有飞行员能拿，转场保留里程背包，正确滑动触发糖福林',()=>{
 for(const [origin,swim] of [[0,false],[3,false],[4,true]]){
 const r=engine(12,29,[11,3,4],origin,swim),[p,baby]=r.players
 const held={type:'rice',left:30}
 baby.disguise=12;baby.mask=66;baby.x=baby.lane=0
 p.xp=17;p.bag=held
 r.objects.push(makeBacon(p));r.step();assert.equal(p.charge,1);assert(!baby.charge)
 r.objects.push(makeBacon(p));r.step();assert(p.awakened);assert.equal(p.charge,0);assert.equal(p.active,240)
 assert.equal(r.course,origin)
 const d=p.d;r.step();assert.equal(r.course,3);assert.equal(r.swimming,swim)
 assert.equal(r.switchedAt,origin===3?-1:3)
 assert(p.d>d&&p.d-d<1);assert.equal(p.bag,held);assert.equal(p.xp,17);assert.equal(p.food,6994)
 assert(!r.objects.some(o=>o.car||o.type==='lantern'))
 r.move(p,1);assert.equal(p.written,0)
 r.move(p,-1);r.move(p,0);r.move(p,1)
 assert.equal(p.immune,160)
 assert(Math.abs(runSpeed(p)/runSpeed({...p,immune:0,active:0})-1.8)<1e-6)
 advance(r,160);assert.equal(p.active,0);assert.equal(p.immune,0)
 }
})
test('AI 飞行员也能触发转场，未完成书写会落地',()=>{
 const r=engine(0,4,[12,2,4],2),p=r.players[1]
 r.objects.push(makeBacon(p));r.step();r.objects.push(makeBacon(p));advance(r,88)
 assert.equal(r.course,3);assert(p.immune>0)
 const q=engine(12,17,[0,1,4],1),f=q.players[0]
 q.players[3].cd=400
 q.objects.push(makeBacon(f));q.step();q.objects.push(makeBacon(f));q.step()
 f.freeze=16;advance(q,16);assert.equal(f.active,240)
 advance(q,240)
 assert.equal(f.active,0);assert.equal(f.written,0);assert(!f.immune)
})
test('真实比赛中两个生成窗口独立且无第三份，缺席则不刷',()=>{
 for(const id of [12,0]){
 const r=engine(id,34,[1,2,3],4),seen=new Set(),at=[]
 for(let t=0;t<6000;t++){
 r.step()
 for(const o of r.objects)if(o.rare&&!seen.has(o.uid)){seen.add(o.uid);at.push(t+1);o.used=true}
 }
 if(id===12)assert(at.length===2&&at[0]>=1200&&at[0]<2400&&at[1]>=3300&&at[1]<4800)
 else assert.equal(at.length,0)
 }
})
