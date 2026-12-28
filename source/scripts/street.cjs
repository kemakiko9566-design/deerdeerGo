const fs=require('fs');process.chdir(require('path').join(__dirname,'../dist'))
let s=fs.readFileSync('index.html','utf8')
const start=s.indexOf('const $=s=>document.querySelector(s),root=')
if(start<0)throw Error('source')
let js=s.slice(start).replace('mapColor[theme],14,48','mapColor[theme],wide?21:14,wide?58:48')
js=`const wide=!location.search.includes('original'),laneW=wide?2.38:2,pace=wide?1.25:1
`+js.replace('PerspectiveCamera(56','PerspectiveCamera(wide?59:56').replace('camera.position.set(0,3.1,6);camera.lookAt(0,1,-5.7)','camera.position.set(0,wide?3.65:3.1,wide?7.1:6);camera.lookAt(0,wide?.68:1,-5.7)').replace('6.4,.2,64','laneW*3+.4,.2,64').replace('0xffedb2,a,.006','0xffedb2,a*laneW/2,.006').replace('a*3.08','a*(1.5*laneW+.08)').replace('const q=a*4.65','const q=a*(wide?6.295:4.65)').replace('if(theme===0){',`if(theme===0&&wide){
const floorH=[4.8,6.2,4.4,5.7,4.3,4.9][i%6]
shape(path,i%2?0xf7b078:0xf9cd98,a*8.295,floorH/2,z,2.6,floorH,5)
shape(path,i%3?0xc35a35:0x278880,a*8.295,floorH,z,2.99,.28,5)
shape(path,0x98534b,a*6.935,floorH-.89,z,.16,1.13,3.56)
shape(path,0xeca778,a*5.895,-.02,z,4.38,.07,5)
if(i%2===(a<0?1:0)){
 const label=['如意饭庄','袁记云饺','哆啦铜锣烧','馄饨王','肥姨妈螺蛳粉','鸡公煲','鸡柳大人','钟应亮炒饭','草鸡蛋蛋糕','蜜雪冰城','榆林炸鸡'][i%12%11]
 if(i%12===0){const id='sign'+label
 if(!mats[id]){
 const el=document.createElement('canvas');el.width=512;el.height=128;const c=el.getContext('2d')
 c.fillStyle=i%3?'#94281a':'#116557';c.fillRect(0,0,512,128);c.strokeStyle=c.fillStyle='#ffebae';c.lineWidth=5;c.strokeRect(8,8,496,112);c.font='bold 78px Microsoft YaHei';c.textAlign='center';c.fillText(label,256,91,462)
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;mats[id]=new T.MeshBasicMaterial({map:tex})
 }
 shape(path,0x54372a,a*4.025,3.58,z,.09,2.27,.09)
 const panel=new T.Mesh(cube,mats[id]);panel.position.set(a*3.995,4.48,z);panel.scale.set(3.25,.86,.16);path.add(panel)}
 prop(path,'shop-'+shops[(i%12)%11],q,.01,z,4.91,-a*.69)}
}else if(theme===0){`).replace('(i%3-1)*2','(i%3-1)*laneW').replaceAll('2*lane-x','laneW*lane-x').replace('Math.min(.5,Math.abs','Math.min(laneW/4,Math.abs').replace('body.position.x*.48','body.position.x*(wide?.73:.48)').replace('Math.min(a,b)-.82','Math.min(a,b)-laneW*.41').replace('Math.max(a,b)+.82','Math.max(a,b)+laneW*.41')
js=js.replace('reset();requestAnimationFrame(draw)',`if(demo)document.querySelector('#hint2').remove()
const swap=document.createElement('button');swap.style.cssText='position:absolute;left:12px;bottom:105px;font-size:12px;min-height:38px';swap.textContent=wide?'B 宽街 → 看原版':'A 原版 → 看宽街';swap.onclick=()=>location.search=wide?'?mode=demo&original':'?mode=demo&wide';if(demo)root.append(swap)
reset();requestAnimationFrame(draw)`)
js=js.replace("root.append(swap)","root.append(swap);const nextShop=document.createElement('span');nextShop.style.cssText='position:absolute;top:max(104px,calc(env(safe-area-inset-top) + 92px));left:12px;padding:3px 9px;background:#fff1cc;color:#381c14;border:2px solid;border-radius:9px;font-size:12px;pointer-events:none';if(wide)if(demo)root.append(nextShop)").replace('renderer.render(scene,camera)',"if(wide){nextShop.hidden=!demo||theme!==0;const n=Math.floor((distance+10)/5)+1,shop=n%12;nextShop.textContent=(shop%2?'← ':'→ ')+['如意饭庄','袁记云饺','哆啦铜锣烧','馄饨王','肥姨妈螺蛳粉','鸡公煲','鸡柳大人','钟应亮炒饭','草鸡蛋蛋糕','蜜雪冰城','榆林炸鸡','如意饭庄'][shop]+' · '+Math.ceil(n*5-5-distance)+' m'}renderer.render(scene,camera)")
js=js.replaceAll('slow>0?4.8:timer&&index===10?8:6','pace*(slow>0?4.8:timer&&index===10?8:6)').replace('mixer?.update(dt*','mixer?.update(dt*pace*').replace('old+.28','old+.28*pace')
fs.writeFileSync('street.html',s.slice(0,start)+js)
