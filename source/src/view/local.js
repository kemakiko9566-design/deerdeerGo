let heroShade,preferred='',demo=qs.get('mode')==='demo',race,me,others=[],tracks=new Map(),roundNo=0,freezePose=false
const signRace=document.createElement('div')
signRace.style.cssText='position:absolute;top:max(104px,calc(env(safe-area-inset-top) + 92px));left:12px;padding:3px 9px;background:#fff1cc;color:#381c14;border:2px solid;border-radius:9px;font-size:12px;pointer-events:none'
if(!demo)root.append(signRace)
const laneSize=typeof laneW==='number'?laneW:2
const actionLabels='肩撞 虎扑 试味 打印 快门 挡拆 冷风 甩竿 反弹 差评 磁吸 伪装 沙浪 发牌'.split(' ')
const countTime=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
dialog.insertAdjacentHTML('beforeend','<button id="devmode"></button>')
$('#devmode').onclick=()=>{location.search=demo?'':'?mode=demo&role='+roles[index][1]}
$('#devmode').textContent=demo?'退出开发者演示':'开发者 · 进入演示'
function startRace(){
 root.dataset.hud='';$('#news').textContent=''
 const seed=31+(roundNo++)+Math.floor(Math.random()*9999)
 let lineup
 if(preferred!==''&&+preferred!==index){
 const pool=racers.filter(i=>i!==index&&i!==+preferred)
 lineup=[+preferred,pool.splice(seed%12,1)[0],pool[seed%11]]
 }
 theme=chosenMap;shownLevel=1;peekUntil=0;race=quickRace(index,seed,lineup,theme,chosenSwim);me=race.players[0];clock=acc=timer=score=distance=fall=guard=lane=x=y=vy=slow=bump=0;bag='';tracks.clear();pickups.clear();blurAmount=0
 for(let a of others){scene.remove(a.g);a.obj?.traverse(o=>{if(o.isSkinnedMesh){o.geometry.dispose();o.skeleton.dispose();o.material.map?.dispose();o.material.dispose()}})}
 others=[];build();heroShade=addShade(pickups,0,0,1.52,.85);const ready=[clearSkill(),...pendingProps];root.dataset.hud="";hudKey=bagKey=topKey='';say(modeTitle(theme,race.swimming))
 for(const a of race.players.slice(1)){
 const bot={g:group(scene),a,shadow:addShade(pickups,0,0,1.4,.79)};others.push(bot)
 bot.show=id=>{
 bot.skin=id
 return loader.loadAsync(assets[id]).then(res=>{
 if(bot.skin!==id)return
 if(bot.model){bot.g.remove(bot.model);bot.obj.traverse(o=>{if(o.isSkinnedMesh){o.geometry.dispose();o.skeleton.dispose();o.material.map?.dispose();o.material.dispose()}})}
 if(!others.includes(bot))return
 bot.obj=res.scene;bot.obj.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false})
 const mesh=prep(bot.obj,1.64);if(!a.id){bot.obj.position.set(0,0,0);mesh.scale.setScalar(.94)}
 bot.model=mesh;bot.g.add(mesh);bot.mix=new T.AnimationMixer(bot.obj);bot.mix.clipAction(res.animations[0]).play()
 })}
 ready.push(bot.show(roles[a.id][1]))
 }
 return Promise.all(ready)
}
function finishRace(){
 if($('#finish').open)return
 paused=true
 showResults()
 $('#finish').showModal();beep(640,.27,920)
}
function announce(){let text=race.notice();if(text)say(text)}
function raceStep(){
 const was=me.items,held=me.bag
 race.step()
 if(theme!==race.course){
 theme=race.course
 tracks.clear();pickups.clear();build()
 heroShade=addShade(pickups,0,0,1.52,.85)
 for(const bot of others)bot.shadow=addShade(pickups,0,0,1.4,.79)
 say('全员转场 · 西贡沙滩');beep(540,.18,845)
 }
 clock=race.tick/20;distance=me.d;x=me.x*laneSize;lane=me.lane;fall=me.fall;guard=me.guard;score=me.items;slow=me.slow/20
 y=me.jump?me.jump*(14-me.jump)*.025:0
 if(me.active&&!timer)skill(true)
 if(!me.active&&timer)clearSkill()
 timer=me.active/20
 if(index===11&&!!me.mask!==!!me.maskShown){me.maskShown=!!me.mask;character(roles[me.mask?me.disguise:11][1])}
 if(index===12&&timer)y+=1
 if(fall===32)beep(164,.25,39)
 if(was!==me.items||held!==me.bag)beep(750)
 announce()
 if(race.tick===6000)finishRace()
}

function showScooter(node,c){
 node.visible=c.age>0&&c.age<c.frames
 if(!node.visible)return
 if(!node.userData.hasShade&&marketArt){addShade(node,0,0,2,.71);node.userData.hasShade=true}
 node.rotation.y=c.dir===1?0:Math.PI
 node.position.x=(c.prev+(c.x-c.prev)*Math.min(1,acc*20))*laneSize
}
function trafficSign(c){return c.dir>0?'左侧来车 →':'← 右侧来车'}
function renderRace(dt){
 rings.forEach((o,i)=>{let t=(clock+i/3)%1;o.position.y=.12+t*1.2;o.scale.setScalar(.72+t)})

 const z=me.d
 // The opening camera pulls away to show the whole grid. No collisions before tick 41.
 const grid=1-T.MathUtils.smoothstep(race.tick,0,18)
 camera.position.z=(race.swimming?6:laneSize>2?7.1:6)+grid*3.3
 camera.position.y=(race.swimming?3.1:laneSize>2?3.65:3.1)+grid*.9
 const next=race.objects.find(o=>o.shop&&o.d>z)
 signRace.hidden=!next
 signRace.style.background='#fff1cc'
 if(next)signRace.textContent=['左','中','右'][next.line+1]+' · '+(theme===0?next.shop:race.swimming?'浮动补给':'补给站')+' '+Math.ceil(next.d-z)+' m'
 path.position.z=z%60;marketFrame(z)
 for(const [o,nodes] of tracks)if(o.used||(o.end??o.d)<z-.72||o.until<=race.tick||o.expiry<=race.tick){for(const n of nodes)pickups.remove(n);tracks.delete(o)}
 for(const o of race.objects){
 if(o.personal&&o.personal!==me||(o.end??o.d)<z-.72||o.d>z+43||o.used)continue
 let nodes=tracks.get(o)
 if(!nodes){const size=o.car?1.62:o.personal?.58:menuRace[o.type]?.82:1.28
 nodes=routeNodes(o)|| (o.all?[-1,0,1]:[o.line]).map(line=>prop(pickups,o.type,line*laneSize,o.personal?.25:0,0,size))
 tracks.set(o,nodes)}
 for(const n of nodes){n.position.z=z-o.d;n.scale.y=o.ready>race.tick?Math.max(.06,1-(o.ready-race.tick)/20):1}
 if(o.event||o.rare)animateGate(o,nodes)
 if(o.car){
 showScooter(nodes[0],o.car)
 if(nodes[0].visible&&o.d>=z){
 signRace.hidden=false;signRace.style.background='#ffcc36'
 signRace.textContent=trafficSign(o.car)+' · '+Math.ceil(o.d-z)+' m'
 if(!o.warned){o.warned=true;beep(920,.21,440)}
 }
 }
 }
 hintRoute();coastFrame(z)
 for(const b of others){
 const a=b.a,d=a.d-z+(a.n===3?3.25:1.25)*grid
 const skin=a.id===0&&a.active?'PowerStag':roles[a.mask?a.disguise:a.id][1]
 if(b.skin!==skin)b.show(skin)
 b.g.visible=d> -1.6&&d<42
 const bx=a.x*laneSize*(1-.3*grid)+(a.n===3?.64*grid:0)
 b.shadow.visible=b.g.visible;b.shadow.position.set(bx+.13,.029,-d+.04)
 b.g.position.set(bx,a.fall?.23:a.id===12&&a.active?1:a.jump*(14-a.jump)*.025,-d)
 b.g.rotation.set(a.fall?-1.39:0,Math.PI,a.flash?.25:0)
 if(!a.freeze&&!a.fall)b.mix?.update(dt*Math.min(1.65,runSpeed(a)/5))
 if(b.g.visible){animateRunner(a,b.g,b.obj);if(race.swimming)swimPose(a,b.g,b.obj)}
 if(race.swimming)b.shadow.visible=false
 }
 heroShade.position.x=x+.13;heroShade.scale.x=me.fall?2.1:1.52-.27*y
 body.position.set(x,y,0);body.rotation.set(0,front?0:Math.PI,me.flash?.18:0);body.scale.y=1
 if(!me.freeze)mixer?.update(dt*Math.min(1.65,runSpeed(me)/5))
 if(timer&&index===4&&timer<5.85)scene.background.set(mapColor[0])
 tumble();animateRunner(me,body,runner);if(race.swimming){heroShade.visible=false;swimPose(me,body,runner)}camera.position.x=x*.58
 if(clock>lastMsg)$('#msg').textContent=''
 raceHud()
 streetFrame(dt)
}
function raceHud(){
 raceInfo()
 const p=me,cd=p.cd/20,blocked=!!(p.freeze||p.fall||p.pushLock||paused)
 bag=p.bag?menuRace[p.bag.type][0]:''
 levels[index]=p.awakened?2:index===5?Math.floor(p.food/100):p.charge;heat=Math.floor(p.heat/100)
 const state=[bag,index,peekUntil>race.tick,p.gold,p.green,p.wet,p.charge,p.food/100|0,Math.floor(p.d),p.items,p.xp,Math.ceil((6000-race.tick)/20),Math.ceil(cd*10),Math.ceil(timer*10),p.reverse,p.freeze,p.cost,p.lock,race.place(p)].join()
 if(state!==root.dataset.hud){
 root.dataset.hud=state;hud()
 rankPanel(p)
 meter.innerHTML=gauge(index,levels[index]).replace('<small>演示</small>',timer?'<small>'+(p.red?'红温 ':'强化 ')+timer.toFixed(1)+'s</small>':p.lock?'<small>恢复 '+Math.ceil(p.lock/20)+'s</small>':'')
 if(p.awakened)meter.querySelector('b').textContent=p.immune?'糖福林 · 无敌中':p.active?'飞行中 · 按提示滑动':'腊肉已集齐 · 已觉醒'
 $('#skill em').textContent=cd?cd.toFixed(1)+'s':index===9&&p.bag?'拒食':actionLabels[index]
 $('#skill').style.setProperty('--turn',360*cd/(index===0?3:6)+'deg')
 $('#hint2').classList.toggle('important',!!(p.reverse||p.freeze||p.cost||p.aquatic))
 $('#hint2').textContent=p.reverse?'左右反转 '+(p.reverse/20).toFixed(1)+'s':p.freeze?'定格 '+(p.freeze/20).toFixed(1)+'s':p.cost?'打印减速 '+Math.ceil(p.cost/20)+'s':(p.aquatic?'水中加成 · ':'')+'吃下 '+p.items+' 份'
 }
 $('#skill').disabled=blocked||cd>0;$('#eat').disabled=blocked||!bag;meter.disabled=true
}
if(!demo){
 if(!racers.includes(index))index=0
 theme=0
 $('#map').innerHTML='<option>红旗 · 3 AI</option>';$('#map').disabled=true
 $('#role').replaceChildren(...racers.map(i=>new Option(roles[i][2],i)));$('#role').value=index
 $('#role').disabled=true;$('#role').setAttribute('aria-label','当前角色')
 $('#eat').onclick=()=>{if(phase==="race"&&!paused&&race.eat(me)){announce();beep(510)}}
 $('#skill').onclick=()=>{if(phase==="race"&&!paused){if(race.use(me))beep(460);announce();raceHud()}}
 meter.onclick=null;meter.title='进食或互动积累';meter.style.filter='none';meter.style.opacity=1
}
const shortName=[...'鹿虎黎龟蛙鸟困钩企唐磁宝飞牌'],badge=themes.map(t=>t[1])
function raceInfo(){
 const pos=race.place(me)
 if($('#place b').textContent!==String(pos)){
 $('#place b').textContent=pos
 if(!reduced.matches)$('#place').animate([{transform:'rotate(-6deg) scale(1.18)'},{transform:'rotate(-3deg) scale(1)'}],{duration:260})
 }
 const sorted=race.rank(),gap=pos===1?me.d-sorted[1].d:sorted[0].d-me.d
 $('#radar small').textContent=gap===0?'并列第 '+pos:(pos===1?'领先 ':'距首 ')+(gap<.05?'<0.1':gap.toFixed(1))+' m'
 const dots=$('#radar').children
 for(const lane of [-1,0,1]){
 const column=sorted.filter(a=>Math.round(a.x)===lane)
 const ys=column.map(a=>60-Math.max(-50,Math.min(50,(a.d-me.d)*3.3)))
 for(let j=1;j<ys.length;j++)ys[j]=Math.max(ys[j],ys[j-1]+18)
 for(let j=ys.length-1;j>=0;j--)ys[j]=Math.min(ys[j],j===ys.length-1?110:ys[j+1]-18)
 column.forEach((a,j)=>{
 const i=a.n,marker=dots[i],left=31+21*lane,top=ys[j]
 marker.style.left=left+'px';marker.style.top=top+'px';marker.style.background=i?badge[a.id]:'#fff'
 marker.textContent=i?shortName[a.id]:'我'
 })}
 const gain=me.rageUntil>race.tick?me.rageNote:''
 $('#news').hidden=me.id===12&&me.active&&!me.immune
 $('#news').textContent=[me.newsEnd>race.tick?me.news:'',gain].filter(Boolean).join(' · ')
 $('#news').style.fontSize=gain?'13px':''
 meter.style.boxShadow=me.red?'0 0 16px #ff3a19':'none'
}
function portrait(){
 if(!runner)return
 const canvas=document.createElement('canvas');canvas.className='bust';canvas.width=320;canvas.height=270
 const temp=new T.Scene(),lens=new T.OrthographicCamera(-.73,.73,.82,-.82,.01,30)
 const light=new T.DirectionalLight(0xffefd2,2.3);light.position.set(-2,4,6)
 temp.add(light,new T.HemisphereLight(0xffffff,0xffeed1,1.8))
 const old=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),dim=renderer.getSize(new T.Vector2()),scale=renderer.getPixelRatio()
 const saved=runner.rotation.clone(),bones=[]
 if(race.swimming)runner.traverse(o=>{
 if(!o.isBone)return
 bones.push([o,o.quaternion.clone()])
 if(/^(Head|Arm|Forearm|Chest)/.test(o.name))o.quaternion.identity()
 })
 try{
 temp.add(runner);runner.rotation.y=-.28
 const box=new T.Box3().setFromObject(runner,true),h=box.max.y-box.min.y
 lens.top=h*.4;lens.bottom=-h*.4;lens.left=-h*.475;lens.right=h*.475;lens.updateProjectionMatrix()
 lens.position.set(0,box.max.y-h*.36,5)
 renderer.setPixelRatio(1);renderer.setSize(320,270,false);renderer.setClearColor(0xffefc4,1);renderer.render(temp,lens)
 canvas.getContext('2d').drawImage(renderer.domElement,0,0)
 $('#finish h2').after(canvas)
 }finally{
 for(const [bone,q] of bones)bone.quaternion.copy(q)
 body.add(runner);runner.rotation.copy(saved);renderer.setClearColor(old,alpha);renderer.setPixelRatio(scale);renderer.setSize(dim.x,dim.y,false);renderer.render(scene,camera)
 }
}
function showResults(){
 const end=$('#finish'),place=race.place(me)
 end.classList.add('ticket');end.querySelector('.bust')?.remove();portrait()
 end.querySelector('h2').textContent=modeTitle(race.course,race.swimming)+' · '+(race.tick===6000?'快速赛完赛':'提前结算')+'　'+countTime(Math.floor(race.tick/20))
 const report=$('#report')
 report.style.whiteSpace='normal'
 report.innerHTML='<div class="win"><i class="flag"></i>第<b>'+place+'</b>名<i class="flag"></i></div>'+race.rank().map(a=>'<div style="--badge:'+badge[a.id]+'" class="rowR '+(!a.n?'mine':'')+'"><b>'+race.place(a)+'</b>'+emblem(a.id)+'<span></span><strong>'+a.d.toFixed(1)+' m</strong></div>').join('')+'<div class="stats">'+['进食','命中','受击','摔倒'].map((t,i)=>'<div>'+t+'<b>'+[me.items,me.hit,me.taken,me.falls][i]+'</b></div>').join('')+'</div>'
 race.rank().forEach((a,i)=>report.querySelectorAll('.rowR span')[i].textContent=(a.n?'AI · ':($('#nick').value.trim()||'我')+' · ')+roles[a.id][2])
 $('#again').textContent='再跑一局'
 $('#pickAgain')?.remove();$('#switchRole')?.remove()
 const change=document.createElement('button');change.id='switchRole';end.append(change)
 change.textContent='返回大厅'
 change.onclick=()=>{afterFinish='home';end.close()}
}
if(!demo){
 root.classList.add('live')
 $('nav').insertAdjacentHTML('afterbegin','<div id="place" aria-label="当前排名"><i></i><b></b>/4</div>')
 root.insertAdjacentHTML('beforeend','<div id="radar" aria-label="三道相对位置"><span></span><span></span><span></span><span></span><small></small></div><div id="news"></div>')
}
