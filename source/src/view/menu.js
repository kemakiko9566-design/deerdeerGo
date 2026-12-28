// The menu and race use one renderer. Only phase "race" advances quickRace.
let phase='init',afterFinish='race',previewId=0,preview=null,turn=.4,drag=null
let launchId=0,remain=0,menuTime=0,lastNumber='',activeRival=''
const gallery=new T.Scene(),lensHome=new T.OrthographicCamera(-1,1,1,-1,.1,30)
const turntable=group(gallery),previewRoot=group(gallery)
const biographies=[
 '吃饺子变身，满怒红温','吃饭蓄力，扑向对手','偷尝对手背包里的菜','打印板凳，没菜就减速',
 '定格前方同道对手','消耗饱食，召唤机器人','吹偏对手，强化后反向','拉回对手，也可能空军',
 '弹开对手，反制肩撞','有菜拒食，空包给差评','吸来对手，暴怒后排斥','伪装成对手，反转方向',
 '掀起沙浪，两根腊肉起飞','轮换出牌，干扰对手'
]
function podium(){
 const ring=(top,bottom,h,y,side,color)=>{
 const g=new T.CylinderGeometry(top,bottom,h,64)
 const m=new T.MeshBasicMaterial({color}),node=new T.Mesh(g,[side||m,m,m])
 node.position.y=y;turntable.add(node)
 }
 const stripes=new T.ShaderMaterial({
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;void main(){
 float s=step(.5,fract(12.*v.x-.16*v.y));
 gl_FragColor=vec4(mix(vec3(.071,.042,.054),vec3(1.,.49,.012),s)*(.47+.6*v.y),1.);
 #include <colorspace_fragment>
 }`})
 ring(.91,.94,.13,-.085,stripes,0xffbc31)
 ring(.83,.83,.018,-.014,null,0x554249)
 ring(.925,.92,.021,-.154,null,0x28191b)
 const spot=new T.Mesh(new T.CircleGeometry(.51,32),new T.MeshBasicMaterial({color:0x2d2024,transparent:true,opacity:.65}))
 spot.rotation.x=-Math.PI/2;spot.scale.y=.53;turntable.add(spot)
 gallery.add(new T.HemisphereLight(0xffefdf,0xd4857c,1.8))
 const lamp=new T.DirectionalLight(0xffddad,2.6);lamp.position.set(4,5,3);gallery.add(lamp)
}
function homeFit(){
 const h=renderer.domElement.clientHeight,w=renderer.domElement.clientWidth
 const size=Math.max(2.71,1.92*h/Math.max(1,w)),span=size*w/Math.max(1,h)
 lensHome.top=size*.5;lensHome.bottom=-size*.5;lensHome.left=-span*.5;lensHome.right=span*.5
 lensHome.position.set(0,2.22,9);lensHome.lookAt(0,1.015,0);lensHome.updateProjectionMatrix()
 turntable.scale.setScalar(Math.min(1.18,span*.35))
}
function releaseModel(model){
 model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.skeleton?.dispose();o.material.map?.dispose();o.material.dispose()}})
}
function disposePreview(){
 if(!preview)return
 previewRoot.remove(preview)
 releaseModel(preview)
 preview=null
}
async function selectCast(next){
 const seq=++previewId
 delete root.dataset.preview
 index=(next+roles.length)%roles.length
 $('#role').value=index
 $('#castName').textContent=roles[index][2];$('#castNo').textContent=String(index+1).padStart(2,'0')+' / '+roles.length
 $('#bio').innerHTML=emblem(index)+'<strong>'+actionLabels[index]+'</strong><span>'+biographies[index]+'</span>'
 if(preferred===String(index))preferred=''
 updateOpponents()
 $('#faces').replaceChildren()
 for(let i=-2;i<=2;i++){
 const k=(index+i+14)%14,button=document.createElement('button')
 button.setAttribute('aria-label',roles[k][2]);button.setAttribute('aria-pressed',String(i===0))
 button.innerHTML='<span style="background-position:'+k*100/13+'% 0"></span>'
 button.onclick=()=>selectCast(k);$('#faces').append(button)
 }
 if(!demo)updateTrack();turn=.38;disposePreview();$('#go').disabled=true;$('#turnHint').textContent='选手准备中…'
 try{
 const res=await loader.loadAsync(assets[roles[index][1]])
 if(seq!==previewId||phase!=='home'){releaseModel(res.scene);return}
 preview=res.scene
 preview.traverse(o=>{if(o.isMesh){o.frustumCulled=false;comic(o.material)}})
 for(const j of [-1,1]){
 const arm=preview.getObjectByName('Arm'+j),hand=preview.getObjectByName('Forearm'+j)
 if(arm){arm.rotation.z+=j*(j===1?.44:.19);arm.rotation.x+=j*.14}
 if(hand){hand.rotation.x-=j===1?.72:.37;hand.rotation.z-=j*(j===1?1.19:.22)}
 }
 const head=preview.getObjectByName('Head');if(head)head.rotation.y=-.21
 preview.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(preview,true),v=box.getSize(new T.Vector3())
 const factor=Math.min(1.87/v.y,1.5/v.x)
 preview.scale.multiplyScalar(factor)
 preview.position.sub(new T.Vector3((box.min.x+box.max.x)/2,box.min.y,(box.min.z+box.max.z)/2).multiplyScalar(factor))
 previewRoot.add(preview);$('#go').textContent='开始比赛'
 updateTrack();$('#go').disabled=false
 root.dataset.preview=roles[index][1]
 }catch(err){
 if(seq===previewId){$('#turnHint').textContent='加载失败 · 点头像重试';console.warn(err)}
 }
}
function updateOpponents(){
 for(const el of [$('#opponent'),$('#rival')]){
 el.value=preferred
 el.innerHTML=(preferred===''?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h3c6 0 8 12 14 12h3m-4-4 4 4-4 4M2 18h3c6 0 8-12 14-12h3m-4-4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>':'<i class="rivalFace" style="background-position:'+Number(preferred)*100/13+'% 0"></i>')+'<span>'+(preferred===''?'随机对手':roles[+preferred][2])+'</span>'
 }
 $('#nextRound').hidden=phase==='home'||activeRival===preferred
}
function enterHome(){
 ++launchId;phase='home';paused=true;acc=0;root.classList.add('homeMode');root.classList.remove('starting')
 $('#countdown').hidden=true;$('#msg').textContent=''
 renderer.setClearColor(0,0);fit();homeFit();selectCast(index)
}
function countdownLabel(text,style=''){
 const el=$('#countdown')
 if(lastNumber===text)return
 lastNumber=text;el.hidden=false;el.className=style
 const b=document.createElement('b');b.textContent=text;el.replaceChildren(b)
 if(!style||style==='run')beep(style?840:420,.15)
}
async function launch(){
 const key=++launchId
 ++previewId;disposePreview();drag=null;start=null
 activeRival=preferred;phase='loading';paused=true
 root.classList.remove('homeMode');root.classList.add('starting')
 lastNumber='';countdownLabel('选手就位中…','load')
 fit()
 try{
 await startRace()
 if(key!==launchId)return
 renderRace(0)
 phase='count';remain=3;prev=performance.now();countdownLabel('3')
 }catch(e){
 if(key===launchId){enterHome();$('#go').textContent='加载失败 · 重试';console.warn(e)}
 }
}
function drawMenu(dt){
 if(document.hidden)return
 if(phase==='home'){
 if(dialog.open||mapDialog.open||$('#challengers').open)return
 menuTime+=dt
 previewRoot.rotation.y=turn+(drag||reduced.matches?0:Math.sin(menuTime*1.12)*.045)
 previewRoot.scale.y=reduced.matches?1:1+.0035*Math.sin(menuTime*3)
 renderer.render(gallery,lensHome)
 }else if(phase==='count'){
 remain-=dt
 if(remain>0)countdownLabel(String(Math.ceil(remain)))
 else{
 phase='race';paused=false;acc=0;root.classList.remove('starting')
 countdownLabel('开跑！','run');$('#msg').textContent=''
 }
 }
}
function wireMenu(){
 root.append($('#startTemplate').content.cloneNode(true))
 podium()
 dialog.id='pause';dialog.setAttribute('aria-label','中场休息')
 dialog.replaceChildren($('#breakTemplate').content.cloneNode(true))
 const icons={
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a8 6 0 0 1 16 0v2Z',
 flags:'M3 21 16 3l6 5-5 6-6-5 M21 21 8 3 2 8l5 6 6-5',
 speaker:'M2 9h4l7-6v18l-7-6H2Z M17 8q3 4 0 8 M20 4q5 8 0 16',
 speed:'M8 4h14 M2 10h17 M7 16h9 M3 21h7',
 camera:'M2 8h13v12H2Z M15 12l7-4v12l-7-4Z M5 8V4h7v4',
 redo:'M4 11a8 8 0 1 1 2 7 M4 4v7h7',
 end:'M8 5H4v17h16V5h-4 M8 3h8v4H8Z M8 14l3 3 5-6'
 }
 for(const el of dialog.querySelectorAll('[data-glyph]'))el.innerHTML='<svg viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none" d="'+icons[el.dataset.glyph]+'"/></svg>'
 $('#opt').setAttribute('aria-label','暂停比赛')
 $('#prevCast').onclick=()=>selectCast(index-1)
 $('#nextCast').onclick=()=>selectCast(index+1)
 $('#opponent').onclick=$('#rival').onclick=chooseRival
 $('#go').onclick=launch
 function switches(){
 $('#sound').setAttribute('aria-checked',String(sound))
 $('#motion').setAttribute('aria-checked',String(streaks))
 $('#view').setAttribute('aria-pressed',String(front))
 $('#backView').setAttribute('aria-pressed',String(!front))
 }
 $('#sound').onclick=()=>{sound=!sound;switches();beep(500)}
 $('#motion').onclick=()=>{streaks=!streaks;switches()}
 $('#view').onclick=()=>{front=true;switches()}
 $('#backView').onclick=()=>{front=false;switches()}
 $('#gear').onclick=$('#opt').onclick=()=>{
 if(dialog.open||!['home','race'].includes(phase))return
 paused=true;dialog.classList.toggle('homeSettings',phase==='home')
 dialog.classList.remove('confirming');$('#confirmExit').hidden=true
 updateTrack()
 $('#resume').textContent=phase==='home'?'返回大厅':'继续比赛'
 switches();updateOpponents();dialog.showModal();dialog.scrollTop=0
 }
 $('#resume').onclick=$('#cancelBreak').onclick=()=>dialog.close()
 function confirmAction(question,fn){
 $('#confirmExit p').textContent=question;$('#confirmExit').hidden=false;dialog.classList.add('confirming')
 $('#keep').focus()
 $('#confirm').onclick=()=>{dialog.close();fn()}
 }
 $('#keep').onclick=()=>{dialog.classList.remove('confirming');$('#confirmExit').hidden=true;$('#resume').focus()}
 $('#reset').onclick=()=>confirmAction('放弃本局进度，按当前设置重新起跑？',launch)
 $('#stop').onclick=()=>confirmAction('按当前里程提前结算？',finishRace)
 $('#toHome').onclick=()=>confirmAction('结束本局，返回选人大厅？',enterHome)
 $('#devmode').onclick=()=>confirmAction('离开当前页面，进入开发者演示？',()=>location.search='?mode=demo&role='+roles[index][1])
 $('#finish').onclose=()=>{const home=afterFinish==='home';afterFinish='race';if(home)enterHome();else launch()}
 const canvas=renderer.domElement
 canvas.addEventListener('pointerdown',e=>{if(phase==='home')drag={x:e.clientX,angle:turn}})
 canvas.addEventListener('pointermove',e=>{if(drag)turn=drag.angle+(e.clientX-drag.x)*.014})
 canvas.addEventListener('lostpointercapture',()=>{drag=null})
 addEventListener('resize',homeFit)
 document.addEventListener('visibilitychange',()=>{
 prev=performance.now()
 if(document.hidden&&phase==='race'&&!paused)$('#opt').click()
 })
}
if(!demo)wireMenu()
