const $=s=>document.querySelector(s),root=$('main'),scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.05,105),renderer=new T.WebGLRenderer({antialias:true,alpha:true})
root.prepend(renderer.domElement)
function fit(){let w=root.clientWidth,h=renderer.domElement.clientHeight||root.clientHeight;renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
fit();window.onresize=fit
camera.position.set(0,3.1,6);camera.lookAt(0,1,-5.7)
const sun=new T.DirectionalLight(0xffecd5,2.2);sun.position.set(-5,10,3);scene.add(sun,new T.HemisphereLight(0xfffaff,0xf3dabb,1.82))
const group=p=>{let g=new T.Group;p.add(g);return g}
const street=group(scene),body=group(scene),fx=group(body)
const field=new T.TorusGeometry(.61,.023,4,24)
let path=group(street),events=[],theme=0,index=0,runner,mixer,token=0,front=false,clock=0,distance=0,lane=0,x=0,y=0,vy=0,slow=0,bump=0,timer=0,bag='',rings=[],paused=false,sound=false,audio,lastMsg=0,score=0
const mats={},cube=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(.5),cone=new T.ConeGeometry(.5,1,6)
function comic(m){
 if(!m?.isMeshStandardMaterial||m.userData.ink)return m
 m.userData.ink=true
 m.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 Nink=normalize(normal);
 float keyInk=dot(Nink,normalize(vec3(-.54,.76,.48)));
 float bandInk=.66+.28*smoothstep(-.14,.08,keyInk)+.23*smoothstep(.48,.72,keyInk);
 float edgeInk=.32+.68*smoothstep(.014,.085,abs(dot(Nink,normalize(vViewPosition))));
 vec3 hueInk=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,1.06);
 vec2 cellInk=mod(gl_FragCoord.xy,5.)-2.5;
 float dotInk=(1.-smoothstep(.7,1.4,length(cellInk)))*(1.-step(.0,keyInk));
 outgoingLight=mix(vec3(.021,.011,.028),max(vec3(.0),hueInk)*bandInk*mix(vec3(.91,.90,1.06),vec3(1.14,1.01,.88),smoothstep(-.25,.62,keyInk))*(1.-.13*dotInk)+vec3(.015,.008,.019)*(1.-step(.0,keyInk)),edgeInk);
 #include <opaque_fragment>
 `)
 }
 return m
}
function shape(p,c,x,y,z,w,h,d,geo=cube){let m=new T.Mesh(geo,mats[c]??=comic(new T.MeshStandardMaterial({color:c,flatShading:true})));m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m}
let pendingProps=[]
const cache={},loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
async function source(id){return cache[id]??=loader.loadAsync(assets[id]).catch(e=>{delete cache[id];throw e})}
function prep(obj,size){
 obj.traverse(o=>{if(o.isMesh)comic(o.material)})
 const g=new T.Group(),b=new T.Box3().setFromObject(obj),v=b.getSize(new T.Vector3())
 obj.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.add(obj);g.scale.setScalar(size/Math.max(v.x,v.y,v.z));return g
}
function prop(p,id,a,b,c,s,r=0){
 const g=group(p);g.position.set(a,b,c);g.rotation.y=r
 const task=source(id).then(res=>g.add(prep(res.scene.clone(),s)))
 if(p===path&&phase==='loading')pendingProps.push(task)
 return g
}
function beep(freq,dur=.09,end=freq*.6){if(!sound)return
 let ac=audio??=new AudioContext(),o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,t+dur);v.gain.value=.07;v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v).connect(ac.destination);o.start();o.stop(t+dur)}
function say(s){$('#msg').textContent=s;lastMsg=clock+1.35}
const maps=['红旗市场','深圳天空之城','长沙麻田村','西贡沙滩','维多利亚港'],skills=['肌肉鹿','猛虎连扑','百味','打印农场','全景快门','双机','中央空调','六竿','弹力气带','审判官','超频','伪装','飞翔','钟楼夜幕']
maps.forEach((s,i)=>$('#map').add(new Option(s,i)))
roles.forEach((r,i)=>$('#role').add(new Option(r[2],i)))
const shops=['ruyi','yuanji','duola','wonton','feiyi','pot','jiliu','zhong','cake','mixue','yulin']
const mapColor=[0xffdfb1,0xd2ecbf,0xb4def7,0x9ae4ff,0x333465]
const road=[0x77736c,0xb29e79,0x637484,0xebc680,0x343452]
function build(){
 for(const m of path.children)if(m.isInstancedMesh)m.dispose()
 pendingProps=[];street.clear();events=[];scene.background=new T.Color(mapColor[theme]);scene.fog=new T.Fog(mapColor[theme],14,48)
 const asphaltBase=shape(street,road[theme],0,-.11,-20,6.4,.2,64)
 if(theme===0)marketStart(asphaltBase)
 if(!demo&&theme!==0){path=group(street);buildCoast(asphaltBase);return}
 shape(street,[0xc6b395,0x9bb34e,0x86a6ad,0x44bec7,0x225282][theme],0,-.24,-20,120,.25,80)
 path=group(street)
 for(let i=0;i<24;i++){
 const z=5-i*5
 for(let a of [-1,1]){
 shape(path,0xffedb2,a,.006,z,.065,.012,2.6)
 shape(path,theme===4?0xffbe62:0xf7e6c3,a*3.08,.03,z,.14,.06,5)
 if(!theme&&laneSize>2)marketDetails(path,i,a,z)
 const q=a*4.65
 if(theme===0){
 shape(path,i%2?0xc87c54:0xf2c28c,q,2.7,z,2.5,5.4,4.96)
 shape(path,0x4d5d55,a*3.35,4.13,z,.13,1.06,2.86)
 prop(path,'shop-'+shops[(i%12+(a<0?5:0))%11],q,.01,z,4.6,-a*1.1)
 }else if(theme===1){
 if(i%3===1){shape(path,0xffedd1,q,1,z,2.3,2,3);shape(path,0x4d5659,q,2.42,z,4,1.26,4.6,cone)}
 else{for(let k=0;k<3;k++)shape(path,0xdabe43,q+a*k*1.7,.19,z,1.55,.48,4.7)
 shape(path,0x537534,q,2,z,2.4,3,2,sphere);shape(path,0x845937,q,.85,z,.32,1.7,.32)}
 }else if(theme===3){
 if(a===1){shape(path,0x7e502c,q,1.6,z,.31,3.3,.29).rotation.z=.21;for(let k=0;k<5;k++)shape(path,0x2c995b,q-.31,3.2,z,2.85,.35,.71,sphere).rotation.y=k*1.23}
 else{shape(path,0xe3fffe,-4,.035,z,.5,.08,3.7);shape(path,0xf9fff9,-8,.91,z,1.53,2.4,1.1,cone)}
 }else{
 const h=5+(((i%12)*5+a+7)%7)*1.55,night=theme===4,X=night?a*10:q
 shape(path,night?0x232845:0x688b9f,X,h/2,z,2.66,h,3.7)
 for(let k=1;k<h;k+=1.6)shape(path,night?(i%2?0xffc764:0x89efea):0xe2f3ff,X-a*1.34,k,z,.04,.29,2.73)
 if(!night&&a===1&&i%4===1)shape(path,0xbed3d6,0,6.2,z,9.5,.8,1.6)
 if(night&&i%3===0)prop(path,'lantern',a*3.44,0,z,2.8)
 }
 }
 if(!demo||i>=12)continue;const kind=i%4===0?['scooter','banquet','drone','wet','lantern'][theme]:i%4===2?'barrier':i%4===1?'dumpling':'dorayaki'
 let line=(i%3-1)*2;if(kind==="drone")line=0
 const node=prop(path,kind,line,kind==='drone'?2.4:0,z,kind==='scooter'?1.62:kind==='wet'?1.93:kind==='barrier'?1.34:kind==='banquet'?1.56:1.05)
 if(kind==='drone')prop(node,'box',0,-2.2,0,.82);if(kind==='scooter')node.visible=false;events.push({kind,node,line,car:kind==='scooter'?planScooter(Math.random):null,z:i===0?-60:z-5})
 }
 if(!demo)batchScenery()
}
async function character(id){
 const n=++token,res=await loader.loadAsync(assets[id])
 if(n!==token)return
 if(runner){if(rigCache.has(runner))body.remove(rigCache.get(runner).cue);body.remove(runner);runner.traverse(o=>{if(o.isSkinnedMesh){o.geometry.dispose();o.skeleton.dispose();o.material.map?.dispose();o.material.dispose()}})}
 const obj=res.scene
 obj.position.set(0,0,0);obj.updateMatrixWorld(true)
 obj.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false}})
 runner=prep(obj,1.77);if(id==="stag"||id==="PowerStag"){obj.position.set(0,0,0);runner.scale.setScalar(1)}body.add(runner);mixer=new T.AnimationMixer(obj)
 if(res.animations[0])mixer.clipAction(res.animations[0]).play()
 root.dataset.loaded=id;if(id==='tiger'){
 for(let a of [-1,1]){
 let arm=obj.getObjectByName('Arm'+a),hand=obj.getObjectByName('Forearm'+a)
 shape(arm,0xf7a025,a*.04,0,0,.37,.36,.48,sphere)
 shape(arm,0x472311,a*.043,-.07,0,.36,.085,.456,sphere).rotation.z=a*.41
 for(let k=-1;k<=1;k++)shape(hand,0xfff1da,a*.04,-.36,k*.057,.055,.121,.055,cone).rotation.x=Math.PI
 shape(obj.getObjectByName('Head'),0xffefd2,a*.227,.124,.07,.19,.32,.21,cone).rotation.z=-a*1.1
 }}
}
function clearSkill(){scene.background.set(mapColor[theme]);deal.replaceChildren();fx.clear();fx.rotation.y=0;rings=[];timer=0;return character(roles[index][1])}
function skill(auto=false){if(fall&&!auto)return;
 if(timer>0)return;root.dataset.effect=String(index)
 timer=4;beep(240,.21,710);say(skills[index]+(demo?' · 演示':''))
 const put=(id,x,y,z,h)=>prop(fx,id,x,y,z,h)
 switch(index){
 case 0:character('PowerStag');break
 case 1:character('tiger');break
 case 2:put('backpack',0,.61,-.33,1.07);break
 case 3:put('printer',-.94,.21,0,1.04);put('stool',.93,.04,.13,.78);put('ramp',1.1,0,1.4,1.04);break
 case 4:put('camera',.76,.23,.16,1.15);scene.background.set(0xffffff);break
 case 5:for(let a of [-1,1])put('robot',a,0,0,1.31);put('ball',1.35,.48,.38,.47);break
 case 6:put('ac',.93,0,0,1.16);put('ice',-.97,.02,.2,1);break
 case 7:for(let i=0;i<6;i++){let a=i*Math.PI/3;put('rod',Math.sin(a)*.8,.54,Math.cos(a)*.74,1.05).rotation.y=1.57-a}break
 case 8:case 10:for(let i=0;i<3;i++){let o=shape(fx,index===8?0x92d848:0x49e2ff,0,.3,0,1,1,1,field);o.rotation.x=1.57;rings.push(o)}break
 case 9:put('gavel',.75,1,0,.83);break
 case 11:if(!demo)break;character('stag');say('宝宝 · 伪装成鹿');break
 case 12:for(let a of [-1,1])shape(fx,0xffffdd,a*.69,1.18,0,1.44,.32,.58,sphere).rotation.z=a*.49;break
 case 13:deal.innerHTML=[0,5,7].map(i=>'<img src="card'+i+'.svg">').join('');for(let a=-1;a<2;a++){const card=shape(fx,0xffc859,a*.75,1.96-Math.abs(a)*.16,.13,.42,.62,.04);card.rotation.z=-a*.28;shape(card,0x492b66,0,0,0,.88,.9,1.4);shape(card,0xffc859,0,0,0,.42,.48,1.7,sphere)}put('tower',-.95,.04,.27,1.67);say('钟楼夜幕 · 重新发牌');scene.background.set(0x302447);break
 }
}

let fall=0,guard=0
const fallTag=document.createElement('div')
fallTag.id='fallTag';root.append(fallTag)
const dust=group(scene)
for(let j=0;j<10;j++)shape(dust,0xffe6b7,0,0,0,.2,.2,.2,sphere)
const pose=new T.Quaternion(),angles=new T.Euler()
function trip(e){
 if(guard||fall)return
 fall=32;vy=y=bump=0;e.node.visible=false
 say('摔了！');lastMsg=clock+1.55;beep(164,.25,39)
}
function ratio(){return !fall?1:fall>26?.45:fall>10?0:(10-fall)/10}
function tumble(){
 const t=(32-fall)*.05+acc
 dust.visible=!!fall&&t>.22&&t<.92
 fx.visible=!fall
 for(let id of ['eat','skill','meter'])$('#'+id).disabled=!!fall
 if(!fall){fallTag.hidden=true;return}
 const w=Math.min(1,t/.31,(1.6-t)/.51),up=Math.max(0,(t-1.09)/.51)
 const f=w*w*(3-2*w)
 body.rotation.x=-1.535*f
 body.rotation.z=0
 body.position.y=.29*f+.28*Math.sin(Math.min(1,t/.38)*Math.PI)
 body.position.z=.48*f
 function bend(name,x,y,z){
 const b=runner?.getObjectByName(name)
 if(b)b.quaternion.slerp(pose.setFromEuler(angles.set(x,y,z)),f)
 }
 bend('Hips',0,0,0);bend('Chest',.03,0,0);bend('Head',-.38,.27,0)
 for(let a of [-1,1]){
 bend('Arm'+a,-2.89+up*1.8,0,-a*.95)
 bend('Forearm'+a,-.12-up,0,0)
 bend('Thigh'+a,-up*(a===1?1.6:.54),0,a*.25)
 bend('Shin'+a,.14+up*1.5+Math.max(0,1-t)*.62,0,0)
 }
 if(dust.visible)dust.children.forEach((o,i)=>{
 const k=(t-.22)/.7
 o.position.set(x+(i%2?1:-1)*(.45+.12*Math.sin(i*4)+k*(.85+i*.055)),.1+Math.sin(k*Math.PI)*(.12+i*.028),-.8+i*.17+k*.4)
 o.scale.setScalar((1-k)*(.22+.065*(i%3)))
 })
 fallTag.hidden=false;fallTag.style.setProperty('--done',Math.min(100,t/1.6*100)+'%')
 fallTag.textContent=(!demo&&race.swimming?'失速':t<.34?'绊倒':t<1.09?'倒地':'起身')+' · '+(fall*.05).toFixed(1)+' 秒'
}
function reset(){if(!demo)return phase==='init'?enterHome():launch();fall=guard=0;clock=distance=x=y=vy=slow=bump=lane=score=0;bag='';build();clearSkill();say(maps[theme])}
$('#map').onchange=e=>{theme=+e.target.value;reset()}
$('#role').onchange=e=>{index=+e.target.value;clearSkill();say(roles[index][2])}
function input(d){if(!demo){if(!paused&&phase==="race")race.move(me,d);return}if(paused||fall)return;if(!d){if(y===0&&vy===0){vy=6.8;beep(290,.12,550)}}else lane=Math.max(-1,Math.min(1,lane+d))}
$('#left').onclick=()=>input(-1);$('#right').onclick=()=>input(1);$('#up').onclick=()=>input(0);$('#skill').onclick=skill
$('#eat').onclick=()=>{if(!bag)return say('先捡食物');let f=bag;bag='';score++;if(index===5)levels[5]=Math.min(200,levels[5]+(f==="饺子"?30:12));if(index===8&&f==="铜锣烧")levels[8]|=2;beep(540,.1,945);say('吃下 '+f);if(index===0&&f==='饺子'||index===2&&f==='铜锣烧'||index===8&&f==='铜锣烧')skill()}
onkeydown=e=>{if(e.target.tagName==='SELECT'||paused)return;if(e.key==='ArrowLeft')input(-1);if(e.key==='ArrowRight')input(1);if(e.key==='ArrowUp')input(0)}
let start
renderer.domElement.onpointerdown=e=>{start=e;renderer.domElement.setPointerCapture(e.pointerId)}
renderer.domElement.onpointerup=e=>{if(!start||!demo&&phase!=="race")return;const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>24)input(Math.sign(dx));else if(dy< -24)input(0);start=null}
const deal=document.createElement('div');deal.id='deal';root.append(deal)
const dialog=$('dialog')
dialog.insertAdjacentHTML('afterbegin','<label>临时昵称<input id="nick" maxlength="10" placeholder="访客"></label>')
dialog.insertAdjacentHTML('beforeend','<button id="stop">结算本轮</button> <a href="cards.html">身份图鉴</a>')
$('#stop').onclick=()=>{dialog.close();$('#finish').showModal();paused=true;$('#report').textContent=($('#nick').value.trim()||'访客')+' · '+maps[theme]+' · '+roles[index][2]+' · '+Math.floor(distance)+' 米 · 吃下 '+score+' 份';beep(640,.27,920)}
$('#again').onclick=()=>$('#finish').close()
$('#finish').onclose=()=>{reset();paused=false}
$('#opt').onclick=()=>{paused=true;dialog.showModal()};dialog.onclose=()=>paused=$('#finish').open
$('#resume').onclick=()=>dialog.close();$('#reset').onclick=()=>{reset();dialog.close()}
$('#view').onclick=()=>{front=!front;dialog.close()}
$('#sound').onclick=()=>{sound=!sound;$('#sound').textContent=sound?'音效开':'音效关';beep(420)}
function step(){
 const dt=.05;clock+=dt;if(sound&&Math.floor(clock*20)%80===1)beep([119,173,240,103,143][theme],.55,68)
 if(guard)guard--;if(slow>0)slow-=dt
 if(bump>0)bump-=dt
 const wasDown=fall;const old=distance;if(!fall&&!y&&Math.floor(old*1.5)!==Math.floor((old+.28)*1.5)&&Math.floor(old*1.5)%3===0)beep(81,.035,44);distance+=dt*ratio()*(slow>0?4.8:timer&&index===10?8:6)
 const ox=x;x+=Math.sign(2*lane-x)*Math.min(.5,Math.abs(2*lane-x))
 if(vy||y){y+=vy*dt-10*dt*dt;vy-=20*dt;if(y<=0){y=vy=0;bump=.13;beep(135)}}
 for(let e of events){
 let z=e.z+distance
 if(z>8){e.z-=60;e.contact=false;e.node.visible=!e.car;z-=60;if(e.car)e.car=planScooter(Math.random);e.broken=false}
 if(e.car){
 const c=e.car
 rideScooter(c,-z/Math.max(.01,distance-old))
 if(c.age===1){say(trafficSign(c));beep(920,.21,440)}
 if(!c.age||c.age>=c.frames||e.contact||fall||y>.85||timer&&index===12)continue
 if(scooterImpact(c,ox/laneSize,x/laneSize,e.z+old,z)!==null){
 e.contact=true
 if(timer&&index===0){e.broken=true;say('撞碎障碍')}else trip(e)
 }
 continue
 }
 const k=e.kind,food=['dumpling','dorayaki','banquet','drone'].includes(k)
 const reach=food ? .68:0,from=e.z+old
 if(fall||!e.node.visible||e.contact||z< -reach||from>reach||y>.85||timer&&index===12)continue
 const dx=(x-ox)/(distance-old),a=ox+dx*Math.max(0,-reach-from),b=ox+dx*Math.min(distance-old,reach-from)
 if(e.line<Math.min(a,b)-.82||e.line>Math.max(a,b)+.82)continue
 e.contact=true
 if(['scooter','barrier','wet'].includes(k)){
 if(k==='wet'){slow=1;say('湿沙减速')}else if(timer&&index===0){e.node.visible=false;say('撞碎障碍')}else trip(e)
 }else if(k==='lantern')say(['金灯 · 加速','绿灯 · 节食','蓝灯 · 冷却'][lane+1])
 else if(!bag){bag=k==='dumpling'?'饺子':k==='dorayaki'?'铜锣烧':'餐食';e.node.visible=false;say('入包 · '+bag);beep(750)}
 else say('背包已满 · 点左下角进食')
 }
 if(wasDown&&--fall===0){guard=30;say("起身保护 · 1.5 秒")}
 if(timer){timer=Math.max(0,timer-dt);if(!timer){clearSkill();scene.background.set(mapColor[theme])}}
}
let prev=performance.now(),acc=0
function draw(now){
 requestAnimationFrame(draw)
 const dt=Math.min(.2,(now-prev)/1000);prev=now
 if(!demo&&phase!=='race'){drawMenu(dt);return}
 if(paused)return
 acc+=dt;while(acc>=.05&&!paused){if(demo)step();else raceStep();acc-=.05}
 if(!demo){if(race.tick>=13)$('#countdown').hidden=true;renderRace(dt);return}
 const z=(distance+acc*ratio()*(slow>0?4.8:timer&&index===10?8:6))
 path.position.z=z%60;marketFrame(z)
 for(let e of events){e.node.position.z=e.z+z-path.position.z;if(e.car&&!e.broken)showScooter(e.node,e.car)}
 body.position.x+= (x-body.position.x)*(1-Math.exp(-24*dt))
 body.position.z=0;body.position.y=y+(timer&&index===12?1+Math.sin(clock*4)*.12:timer&&index===1?Math.abs(Math.sin(timer*Math.PI*.75))*.53:0)
 body.rotation.y=front?0:Math.PI
 body.rotation.z=(body.position.x-x)*.18
 body.rotation.x=timer&&index===1?-.33:bump>0?-.14:0
 body.scale.y=1-Math.max(0,bump)*.53
 mixer?.update(dt*(slow>0?.76:1))
 if(timer){
 rings.forEach((o,i)=>{let t=(clock+i/3)%1;o.position.y=.12+t*1.2;o.scale.setScalar(.72+t)})
 if(index===3)fx.children[1].scale.y=Math.min(1,(4-timer)*1.8)
 if(index===7)fx.rotation.y+=dt*1.42
 if(index===9)fx.children[0].rotation.z=.54*Math.sin(clock*8)
 if(index===2)fx.children[0].rotation.z=Math.sin(clock*4)*.085
 if(index===6)fx.children[1].scale.setScalar(.8+.21*Math.sin(clock*5))
 if(index===5)fx.children[2].position.y=.13+Math.abs(Math.sin(clock*6))*.8
 if(index===4&&timer<3.85)scene.background.set(mapColor[theme])
 }
 tumble();camera.position.x=body.position.x*.48
 if(clock>lastMsg)$('#msg').textContent=''
 hud()
 renderer.render(scene,camera)
}
const qs=new URLSearchParams(location.search)
index=Math.max(0,roles.findIndex(r=>r[1]===qs.get('role')))
theme=Math.max(0,['Hongqi','Shenzhen','Matian','SaiKung','Victoria'].indexOf(qs.get('map')))
$('#map').value=theme;$('#role').value=index
reset();requestAnimationFrame(draw)


dialog.insertAdjacentHTML('beforeend','<button id="room">房间预演</button><button id="drop">断线预演</button><button id="write">沙滩书写</button>')
if(!demo)for(const id of ['room','drop','write'])$('#'+id).hidden=true
const lobby=$('#lobby'),sand=$('#sand'),reconnect=$('#reconnect'),ink=$('#ink'),ctx=ink.getContext('2d')
let counting=false
function pauseSync(){paused=(!demo&&phase!=='race')||counting||!!document.querySelector('dialog[open]')}
for(let d of [dialog,lobby,sand,reconnect])d.onclose=pauseSync
function modal(d){dialog.close();paused=true;d.showModal()}
$('#ban').add(new Option('不禁选','-1'));roles.forEach((r,i)=>$('#ban').add(new Option(r[2],i)))
$('#room').onclick=()=>{$('#seats').textContent=($('#nick').value.trim()||'访客')+' · '+roles[index][2]+'　｜　3 个空席';$('#warn').textContent='';modal(lobby)}
$('#back').onclick=()=>lobby.close()
$('#ready').onclick=()=>{
 if(+$('#ban').value===index){$('#warn').textContent='当前角色被禁，请换人';return}
 counting=true;lobby.close();reset();let n=3;$('#msg').textContent=n
 const id=setInterval(()=>{n--;$('#msg').textContent=n||'跑！';beep(n?340:760);if(!n){clearInterval(id);counting=false;pauseSync()}},1000)
}
$('#drop').onclick=()=>modal(reconnect);$('#retry').onclick=()=>reconnect.close()
let pen=false,marks=0
function wipe(){ctx.clearRect(0,0,600,220);ctx.fillStyle='#87664677';ctx.font='bold 170px sans-serif';ctx.fillText('糖福林',42,167);ctx.lineWidth=11;ctx.lineCap='round';ctx.strokeStyle='#854321';marks=0}
function point(e){let b=ink.getBoundingClientRect();return [(e.clientX-b.left)*600/b.width,(e.clientY-b.top)*220/b.height]}
ink.onpointerdown=e=>{ink.setPointerCapture(e.pointerId);pen=true;ctx.beginPath();ctx.moveTo(...point(e))}
ink.onpointermove=e=>{if(pen){ctx.lineTo(...point(e));ctx.stroke();marks++}}
ink.onpointerup=ink.onpointercancel=()=>pen=false
$('#write').onclick=()=>{wipe();modal(sand)}
$('#clear').onclick=wipe;$('#skip').onclick=()=>sand.close()
$('#done').onclick=()=>{if(!marks)return;sand.close();theme=3;index=12;$('#map').value=theme;$('#role').value=index;reset();skill();say('糖福林 · 飞行演示')}
