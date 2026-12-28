const hudInk='#301914',cream='#fff1ca',gold='#ffbf28'
const themes=[
 ['怒气','#fa412b','#a50810',75,'M27 26 15 16 13 5M15 16 6 13 4 6M37 26 49 16 51 5M49 16 58 13 60 6M22 36 10 39 7 26 13 24M42 36 54 39 57 26 51 24','M20 23 32 27 44 23 39 39 32 52 25 39Z'],
 ['发育','#ff9c19','#c24610',80,'','M16 43Q32 9 48 43Q52 55 32 50Q12 55 16 43'],
 ['好奇','#f7be2f','#aa6305',50,'M14 9 25 21 18 28 7 16M10 12 47 51M14 52 45 21','M39 27Q29 14 52 7Q58 29 39 27'],
 ['打印','#16be84','#005d4b',2,'M14 45H50M10 52H54M24 38H40','M12 9H52V20H44V28L32 35 20 28V20H12Z'],
 ['曝光','#ffc625','#ab6004',60,'',''],
 ['饱食','#ff8c25','#b72a0c',160,'M31 6V12M20 24V27M41 24V27','M10 16Q31 9 52 16V37H10Z'],
 ['制冷','#42ddff','#07549d',80,'M32 6V58M10 19 54 45M10 45 54 19M24 10 32 18 40 10M24 54 32 46 40 54M10 28 20 25 17 15M47 49 44 39 54 36M10 36 20 39 17 49M47 15 44 25 54 28',''],
 ['不甘心','#26b2ac','#023449',50,'M40 8V39A14 14 0 0 1 12 39V29L20 36M34 16H46M34 22H46',''],
 ['双口味','#21bcff','#03519e',1,'M6 47Q14 39 21 47T37 47T53 47','M17 41Q16 6 32 9Q48 6 47 41Q31 34 17 41'],
 ['嫌弃','#ad3140','#661022',60,'M11 49H36M30 26 54 42','M10 29 23 6 39 15 26 38Z'],
 ['红温','#a94cff','#420a8b',75,'','M11 15H24V34Q32 48 40 34V15H53V34A21 21 0 0 1 11 34Z'],
 ['欺骗','#ff85ac','#c72271',50,'','M22 23Q19 1 32 7Q43 7 42 23Q61 24 52 34H12Q3 24 22 23'],
 ['腊肉','#ff825e','#bb2914',1,'M25 33 4 21 10 35 24 39M39 33 60 21 54 35 40 39','M24 47Q1 14 32 14Q63 14 40 47Z'],
 ['权柄','#a35bc9','#3d106b',75,'','M7 18 28 10 42 46 21 54ZM34 10 55 16 46 50Z']
]
const sv=(html,w=64,h=64)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" stroke-linejoin="round" stroke-linecap="round">'+html+'</svg>'
const pathD=(p,c=cream,s=hudInk,n=2)=>'<path d="'+p+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+n+'"/>'
const dot=(x,y,r,c=cream,s=hudInk)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="2"/>'
const rect=(x,y,w,h,c,r=4,s=hudInk)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" stroke="'+s+'" stroke-width="2" fill="'+c+'"/>'
const repeat=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
function emblem(i){
 let [name,col,dark,val,line,solid]=themes[i]
 let a=pathD(solid)+pathD(line,'none',cream,4)
 if(i===1)a+=repeat(4,j=>dot(11+j*14,j===0||j===3?26:15,6))
 if(i===4)a=dot(32,32,25)+dot(32,32,10,dark)+repeat(6,j=>'<g transform="rotate('+60*j+' 32 32)">'+pathD('M22 32 36 8','none',dark,3)+'</g>')
 if(i===5)a+=rect(14,17,34,14,hudInk)+dot(23,24,3,'cyan')+dot(39,24,3,'cyan')+dot(33,44,13,'#ff9124')+pathD('M20 44H46M33 31V57M24 35Q34 44 24 53M42 35Q32 44 42 53','none')
 if(i===7)a+=dot(40,8,5,dark,cream)
 if(i===8)a+=dot(27,22,2,hudInk)+dot(37,22,2,hudInk)+pathD('M26 27H38L32 32Z',gold)
 if(i===10)a+=pathD('M35 4 24 21H32L29 32 42 15H34Z',gold)
 if(i===11)a+=dot(32,43,11,'none',cream)
 if(i===12)a+=pathD('M32 44V19M27 43 20 24M37 43 44 24','none','#cb552d')
 if(i===13)a+=pathD('M22 21 31 29 27 40 18 31Z',gold)
 return sv(a)
}
const bowl=pathD('M5 29H59Q55 57 32 57Q9 57 5 29','#12814c')+pathD('M7 36Q32 44 57 36','none',cream,3)+repeat(3,j=>pathD('M'+(5+j*16)+' 30q10 -32 22 0q-10 6 -22 0',cream))+dot(32,47,5,cream,'#148656')
const meter=document.createElement('button');meter.id='meter';meter.title='点按切换演示档位'
$('footer').append(meter);$('footer').insertAdjacentHTML('beforeend','<span id="hint2">单人试跑 · 滑动换道</span>')
let levels=themes.map(t=>t[3]),heat=30,hudKey='',topKey='',bagKey='',buttonKey=''
const maxFor=i=>({3:3,5:200,8:3,12:2}[i]||100)
meter.onclick=()=>{
 let i=index,step=[25,20,25,1,20,20,20,25,1,20,25,25,1,25][i]
 levels[i]=levels[i]>=maxFor(i)?0:Math.min(maxFor(i),levels[i]+step)
 if(i===10)heat=(heat+10)%110

 say('仪表演示 · '+themes[i][0])
}
function gauge(i,v){
 let [label,col,dark]=themes[i],max=maxFor(i),q=v/max,n=v+'/'+max
 let a='',bar=(x,y,w,h,p,c)=>rect(x,y,w,h,cream,h/2)+(p?rect(x+2,y+2,(w-4)*p,h-4,c,(h-4)/2,'none'):'')
 if(i===0)a=bar(11,16,118,17,q,col)+pathD('M17 32 2 15 3 3 9 14 16 5 13 19 21 25ZM123 32 138 15 137 3 131 14 124 5 127 19 119 25Z',col)
 if(i===1)a=bar(4,9,132,24,q,col)+repeat(3,j=>pathD('M'+(38+j*23)+' 2l-14 34 21 -29Z',cream))
 if(i===2)a=rect(1,5,138,31,gold,12)+repeat(4,j=>pathD('M'+(6+j*21)+' 29l10 -18 9 18Z',v>=25*(j+1)?'#ef7515':cream))+repeat(2,j=>rect(93+21*j,9,18,22,j&&!timer?'#b59b73':cream)+rect(97+21*j,14,9,11,'none',1))
 if(i===3)a=rect(4,4,132,32,cream)+rect(6,4,128,6,'#423936')+repeat(3,j=>rect(11+j*40,19,37,14,v>j?col:cream,2)+(v>j?pathD('M'+(14+40*j)+' 24h31m-31 4h31','none',cream,1):''))+pathD('M'+(18+Math.min(2,v)*40)+' 4h23v7h-6l-5 6 -6 -6h-6Z',gold)
 if(i===4)a=pathD('M14 4H3V15M126 4H137V15M3 24V35H14M126 35H137V24','none',hudInk,5)+repeat(5,j=>rect(10+j*24,9,22,18,j*20<v?gold:cream,2))+pathD('M'+(10+q*118)+' 23l-7 13h14Z',gold)
 if(i===5)a=dot(128,14,9)+dot(128,26,9)+bar(4,7,116,26,q,col)+pathD('M98 3h16l-8 11Z',gold)
 if(i===6)a=rect(4,3,132,33,'#adf5ff',9)+repeat(5,j=>rect(13+j*23,8,21,15,j*20<v?col:cream,2))+pathD('M19 29H121','none',hudInk,4)
 if(i===7)a=rect(7,5,123,30,dark,10)+rect(15,9,108,22,'#b6f9ff')+pathD('M16 22Q30 15 45 22T75 22T105 22L122 21V30H16Z',col,'none')+dot(21+95*q,19,6,'#ff5428')+rect(131,10,7,19,gold)
 if(i===8){n=['未点亮','螺蛳粉','铜锣烧','组合'][v];a=repeat(2,j=>'<g transform="translate('+(34+j*62)+' 20)" opacity="'+(v&(1<<j)?1:.65)+'">'+dot(0,0,18,v&(1<<j)?gold:'#ccc')+(j?rect(-12,-4,24,9,'#711e19')+rect(-13,-9,26,7,'#dc8539')+rect(-12,3,24,6,'#dc8539'):pathD('M-12 -2H12Q8 15 0 12Q-9 13 -12 -2Z','#d44322')+pathD('M-6 -6q-4 -4 0 -7M2 -6q-4 -4 0 -7','none'))+'</g>')}
 if(i===9)a=rect(2,4,136,32,dark,10)+repeat(5,j=>pathD('M'+(18+j*26)+' 8l4 8 8 1 -6 6 2 8 -8 -4 -8 4 2 -8 -6 -6 8 -1Z',v>=20*(j+1)?gold:cream))
 if(i===10){n=v+' · 过热 '+heat;a=bar(4,3,132,15,q,col)+bar(4,22,132,15,heat/100,'#f47c17')}
 if(i===11)a=rect(3,15,23,11,gold)+rect(15,9,16,23,col)+bar(25,5,111,30,q,col)+repeat(5,j=>rect(40+j*18,7,1,6,hudInk))
 if(i===12)a=rect(4,4,132,32,'#69e2ef',13)+repeat(2,j=>rect(22+j*55,12,41,18,j<v?'#da422b':'#c4efee')+pathD('M'+(24+j*55)+' 22q8 -6 18 0t18 0','none',cream,4)+dot(43+j*55,8,4,cream))
 if(i===13)a=bar(22,10,114,21,q,col)+dot(22,20,17,gold)+dot(22,20,13)+pathD('M22 20l'+Math.sin(q*6.283)*10+' '+(-Math.cos(q*6.283)*10),'none',hudInk,3)
 return '<b><small>演示</small> '+label+' <strong>'+n+'</strong></b>'+sv(a,140,40)
}
function hud(){
 let k=[index,levels[index],heat,!!timer].join()
 if(k!==hudKey){hudKey=k;meter.innerHTML=gauge(index,levels[index]);root.style.setProperty('--accent',themes[index][1]);root.style.setProperty('--dark',themes[index][2])}
 if(buttonKey!==index){buttonKey=index;$('#skill').innerHTML=emblem(index)+'<em></em>'}
 $('#skill em').textContent=timer?timer.toFixed(1)+' s':skills[index]
 $('#skill').style.setProperty('--turn',timer?timer/4*360+'deg':'0deg')
 if(bagKey!==bag||!$('#eat svg')){bagKey=bag;$('#eat').innerHTML=sv(!bag?rect(10,19,44,35,'none',8)+pathD('M20 19Q32 -3 44 19','none',hudInk,4):bag==='铜锣烧'?rect(5,23,54,20,'#762527')+rect(3,11,58,18,'#e78b29',9)+rect(3,39,58,14,'#e78b29',7):bowl)+(bag?'吃'+bag:'空包')}
 let cap=index===5?200:100,hunger=index===5?levels[5]:Math.min(100,70+score*15),m=Math.floor(distance),text=m+' m · 吃下 '+score+' 份'
 k=[hunger,cap,m,score,slow>0].join()
 if(demo&&k!==topKey){topKey=k;$('#score').innerHTML='<b>'+text+'</b> 饱食 <i style="--pct:'+hunger/cap*100+'%"></i>'+hunger+(slow>0?' 减速':'')}
}
