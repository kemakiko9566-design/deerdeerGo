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
