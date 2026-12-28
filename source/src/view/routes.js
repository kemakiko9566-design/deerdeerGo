let chosenMap=theme,chosenSwim=false,draftMap=theme,draftSwim=false,peekUntil=0,shownLevel=1
const mapDialog=$('#tracksMenu')
const trackNames=['红旗市场','深圳天空之城','长沙麻田村','西贡沙滩','维多利亚港']
const trackTips=['抢菜，躲外卖车','抢无人机空投','赴一场黎家宴','避开湿沙带','选灯获取加成']
const modeTitle=(c,water)=>trackNames[c]+' · '+(water?'游泳':'跑酷')
function updateTrack(){
 if(demo)return
 const home=phase==='home'||phase==='init'
 const id=home?chosenMap:race.course
 $('#pickTrack').textContent=trackNames[chosenMap]+(chosenSwim?' · 游泳':'')
 $('#pickTrack').setAttribute('aria-label','选择赛道，当前'+modeTitle(chosenMap,chosenSwim))
 root.dataset.map=chosenMap
 root.style.setProperty('--atlasPos',(chosenMap%2?1:99)+'% '+(chosenMap<3?1:99)+'%')
 $('#pause strong').textContent=modeTitle(id,chosenSwim)+' · 5 分钟'
 const tip=chosenSwim&&waterCast.includes(index)
 $('#turnHint').textContent=tip?'水中加成 · 拖动旋转':'拖动旋转'
 $('#turnHint').style.background=tip?'#8ff1e7':''
}
function populateTracks(){
 $('#landTab').setAttribute('aria-pressed',String(!draftSwim))
 $('#seaTab').setAttribute('aria-pressed',String(draftSwim))
 $('#waterGuide').hidden=!draftSwim
 mapDialog.classList.toggle('poolGuide',draftSwim)
 const holder=$('#tickets')
 holder.replaceChildren()
 for(const i of draftSwim?[3,4]:[0,1,2,3,4]){
 const item=document.createElement('button')
 item.className='track';item.dataset.track=i
 item.setAttribute('aria-pressed',String(i===draftMap))
 const tip=draftSwim?(i===3?'避开逆流带':'夜渡维港选灯'):trackTips[i]
 item.innerHTML='<i class="art" style="background-image:var(--map'+i+')"></i><span><strong>'+trackNames[i]+'</strong><small>'+tip+'</small></span>'
 item.onclick=()=>{
 draftMap=i
 for(const node of holder.children)node.setAttribute('aria-pressed',String(item===node))
 beep(510,.07,680)
 }
 holder.append(item)
 }
}
function initRoutes(){
 $('#pickTrack').onclick=()=>{
 draftSwim=chosenSwim;draftMap=chosenMap;populateTracks();mapDialog.showModal();mapDialog.scrollTop=0
 }
 $('#landTab').onclick=()=>{draftSwim=false;populateTracks()}
 $('#seaTab').onclick=()=>{draftSwim=true;if(draftMap<3)draftMap=3;populateTracks()}
 $('.closeTrack').onclick=()=>mapDialog.close()
 $('#confirmTrack').onclick=()=>{
 chosenMap=draftMap;chosenSwim=draftSwim;updateTrack();mapDialog.close();beep(485,.1,820)
 }
 $('#place').remove()
 root.insertAdjacentHTML('beforeend','<div id="calligraphy" hidden></div>')
 $('nav').prepend($('#liveArt').content.cloneNode(true))
 $('#rankSheet').onclick=()=>{
 if(phase!=='race'||paused)return
 peekUntil=race.tick<peekUntil?0:race.tick+80
 }
 $('#opt').textContent='暂停'
 signRace.removeAttribute('style');signRace.id='routeHint'
}
function rankPanel(p){
 const lv=levelOf(p),xp=stepsXP[lv],prev=stepsXP[lv-1]
 const fill=xp?(p.xp-prev)/(xp-prev):1
 const label='Lv.'+lv
 $('#myLevel').textContent=label
 $('#xpFill').style.width=fill*100+'%'
 $('#faceBadge').style.backgroundPosition=p.id*100/13+'% 0'
 const place=race.place(p)
 $('#rankSheet').setAttribute('aria-label','当前第'+place+'名，等级'+lv+'，点按查看排名')
 if(lv>shownLevel){
 if(!reduced.matches)$('#myLevel').animate([{transform:'scale(1)'},{transform:'scale(1.25) rotate(-6deg)'},{transform:'scale(1)'}],{duration:470})
 if(clock>lastMsg&&!p.active)say('升级！ '+label)
 beep(635,.14,835)
 }
 shownLevel=lv
 const cap=p.id===5?200:100,hunger=Math.floor(p.food/100)
 $('#score').innerHTML='<b>'+countTime(Math.ceil((6000-race.tick)/20))+'</b> <span>'+Math.floor(p.d)+' m</span> <small>饱食 <i style="--pct:'+Math.min(100,hunger*100/cap)+'%"></i>'+hunger+'</small>'
 const panel=$('#boardPeek')
 panel.hidden=race.tick>=peekUntil;$('#rankSheet').setAttribute('aria-expanded',String(!panel.hidden))
 if(!panel.hidden){
 panel.innerHTML='<b>'+modeTitle(race.course,race.swimming)+'</b>'+race.rank().map(a=>'<div>'+race.place(a)+'　'+(a===p?'我 · ':'')+roles[a.id][2]+'<span>Lv.'+levelOf(a)+'　'+Math.floor(a.d)+' m</span></div>').join('')+'<small>'+(xp?'距下一级还差 '+(xp-p.xp)+' 点成长':'已满级')+(p.aquatic?' · 水中加成生效':'')+'</small>'
 }
}
function hintRoute(){
 const p=me
 let text=''
 const near=race.objects.find(o=>!o.used&&o.rare&&o.personal===p&&o.d>=p.d)
 const event=race.objects.find(o=>o.event&&!o.used&&o.d>=p.d&&o.d-p.d<=Math.max(16,runSpeed(p)*2.5))
 if(event){
 const d=Math.ceil(event.d-p.d)
 text=({wet:['左','中','右'][event.line+1]+'道'+(race.swimming?'逆流':'湿沙'),feast:'黎家宴 · 回饱食',drone:'空投 · 中道',light:'左加速 · 中节食 · 右减冷却'})[event.event]+' '+d+' m'
 }
 if(p.wet)text=(race.swimming?'逆流':'湿沙')+' · 减速 15%'
 if(p.gold)text='金灯加速 '+Math.ceil(p.gold/20)+' 秒'
 if(p.green)text='绿灯节食 '+Math.ceil(p.green/20)+' 秒'
 if(near)text='腊肉 · '+['左','中','右'][near.line+1]+'道 '+Math.ceil(near.d-p.d)+' m'
 const script=$('#calligraphy')
 script.hidden=!(p.id===12&&p.active&&!p.immune)
 if(!script.hidden&&script.dataset.state!==String(p.written)){
 script.dataset.state=p.written
 script.innerHTML=[...'糖福林'].map((char,j)=>'<b class="'+(j<p.written?'done':j===p.written?'writing':'')+'">'+char+'</b>').join('')
 }
 if(p.id===12&&p.active){
 text=p.immune?'无敌加速 · '+Math.ceil(p.immune/20)+' 秒':'写'+('糖福林'[p.written])+' · '+['向左滑','向上滑','向右滑'][p.written]+' · '+Math.ceil(p.active/20)+' 秒'
 }
 if(text){signRace.hidden=false;signRace.textContent=text;signRace.style.background='#ffde63'}
}
if(!demo)initRoutes()

function chooseRival(){
 const menu=$('#challengers'),grid=$('#rivalGrid')
 let choice=preferred
 const highlight=()=>{
 for(const b of grid.children)b.setAttribute('aria-pressed',String(b.dataset.rival===choice))
 $('#rivalSkill').textContent=choice===''?'随机匹配三名不同的对手':actionLabels[+choice]+' · '+biographies[+choice]
 }
 grid.replaceChildren()
 for(const k of [-1,...racers]){
 const button=document.createElement('button')
 button.dataset.rival=k===-1?'':String(k)
 button.disabled=k===index
 button.innerHTML=k===-1?'<strong>?</strong><span>随机对手</span>':'<i class="rivalFace" style="background-position:'+k*100/13+'% 0"></i><span>'+(k===index?'我':roles[k][2])+'</span>'
 button.onclick=()=>{choice=button.dataset.rival;highlight();beep(380,.055,550)}
 grid.append(button)
 }
 highlight()
 $('#rivalOK').onclick=()=>{preferred=choice;updateOpponents();menu.close();beep(480,.12,830)}
 $('#rivalCancel').onclick=()=>menu.close()
 menu.showModal()
 menu.scrollTop=0
}
