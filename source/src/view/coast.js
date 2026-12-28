// Shared coast and skyline art. The foreground road, shore, buildings and racers are 3D.
const landscapes=new Map()
let skylineTexture
let waterPlane=null,wakes=[]
const palette=[0xffdab5,0xbde6ff,0xffdc9c,0x85d1ed,0x4b477a]
function landscape(id){
 if(landscapes.has(id))return landscapes.get(id)
 const url=getComputedStyle(document.documentElement).getPropertyValue('--atlas').trim().match(/data:image[^"')]+/)[0]
 const tex=skylineTexture??=new T.TextureLoader().load(url)
 tex.colorSpace=T.SRGBColorSpace
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{origin:{value:new T.Vector2(id%2?0:.5,id<3?.5:0)},photo:{value:tex},mist:{value:new T.Color(palette[id])}},
 vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,.9999,1.);}',
 fragmentShader:`uniform vec2 origin;uniform sampler2D photo;uniform vec3 mist;varying vec2 q;
 void main(){
 vec3 col=texture2D(photo,origin+vec2(.015+.47*q.x,clamp(.493-(1.-q.y)*(origin.y>.25?1.17:.91),.008,.492))).rgb;
 gl_FragColor=vec4(mix(mist,col,smoothstep(.665,.738,q.y)),1.);
 #include <colorspace_fragment>
 }`,depthTest:false,depthWrite:false}))
 sky.frustumCulled=false;sky.renderOrder=-80
 const sea=new T.Mesh(new T.PlaneGeometry(108,110),new T.ShaderMaterial({
 uniforms:{t:{value:0},dist:{value:0},night:{value:id===4?1:0},fogTint:{value:new T.Color(palette[id])}},
 vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`varying vec3 w;uniform float t,dist,night;uniform vec3 fogTint;
 void main(){
 vec2 p=vec2(w.x,w.z-dist);
 float swell=sin(p.x*3.+t+p.y*2.)*.25+sin(p.y*9.+p.x*.7+t*1.5)*.23;
 float curve=p.y*18.+2.*sin(p.x*4.+t)+sin(p.x*7.-t)+swell;
 float light=sin(curve+t)+cos(curve*.64-t+p.x*8.);
 vec3 base=mix(vec3(.005,.245,.55),vec3(.009,.042,.145),night);
 vec3 shallow=mix(vec3(.025,.68,.79),vec3(.02,.14,.34),night);
 vec3 col=mix(base,shallow,clamp(.45+swell*.65+sin(p.x*1.2)*.15,0.,1.));
 col+=vec3(.33,.6,.76)*smoothstep(1.51,1.98,light)+.055*light;
 col+=night*pow(max(0.,sin(p.x*2.+swell)),6.)*vec3(.22,.047,.14);
 gl_FragColor=vec4(mix(max(col,vec3(.004)),fogTint,smoothstep(15.,52.,-w.z)),1.);
 #include <colorspace_fragment>
 }`}))
 sea.rotation.x=-Math.PI/2
 // Bake the road finish and soft shadows once per destination.
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=1536
 const ctx=canvas.getContext('2d'),light=ctx.createLinearGradient(0,0,384,0)
 const tone=[null,['#625e73','#89878f'],['#a17d50','#dfb98c'],['#e6ad77','#ffe0a0'],['#15233a','#354669']][id]
 light.addColorStop(0,tone[0]);light.addColorStop(.34,tone[1]);light.addColorStop(.74,tone[1]);light.addColorStop(1,tone[0]);ctx.fillStyle=light;ctx.fillRect(0,0,384,1536)
 let seed=17
 function rand(){seed=Math.imul(48271,seed)>>>0;return seed/4294967296}
 for(let k=0;k<12;k++){
 const y=128*k
 if(id===3){
 for(let j=0;j<9;j++){ctx.fillStyle='#b0793e22';ctx.beginPath();ctx.ellipse(rand()*384,y+rand()*128,26*rand(),2*rand(),.03,0,Math.PI*2);ctx.fill()}
 }else{
 ctx.fillStyle=id===4?'#131f39a6':'#51351b36';ctx.fillRect(0,y,384,2);ctx.fillRect(192,y,1.2,128)
 if(id===4){
 for(let j=0;j<7;j++){
 ctx.fillStyle=k%2?'#ffc65738':'#4995dc30'
 ctx.fillRect((k%2?12:286)+rand()*44,y+rand()*118,rand()*34,2+rand()*6)
 }
 }
 }
 if(id!==4&&k%2){
 ctx.fillStyle='#36254124'
 ctx.beginPath();ctx.moveTo(0,y+8);ctx.lineTo(75+rand()*66,y+38);ctx.lineTo(100,y+89);ctx.lineTo(0,y+77);ctx.fill()
 }
 }
 const data=ctx.getImageData(0,0,384,1536)
 for(let j=0;j<data.data.length;j+=4){
 const noise=(rand()-.5)*(id===3?23:12)
 for(let n=0;n<3;n++)data.data[j+n]+=noise
 }
 ctx.putImageData(data,0,0)
 const roadTex=new T.CanvasTexture(canvas);roadTex.colorSpace=T.SRGBColorSpace;roadTex.wrapT=T.RepeatWrapping;roadTex.repeat.y=1.2;roadTex.anisotropy=4
 const asphalt=new T.MeshBasicMaterial({map:roadTex})
 const result={sky,sea,asphalt}
 landscapes.set(id,result);return result
}
function coastalTree(x,z,palm=false){
 shape(path,0x754229,x,1.42,z,.18,2.84,.2).rotation.z=.06
 for(let i=0;i<5;i++){
 const phi=i*1.257
 if(palm)shape(path,i%2?0x5a9c37:0x2b793e,x+Math.cos(phi)*.77,2.8,z+Math.sin(phi)*.77,2,.19,.65,sphere).rotation.set(.15,-phi,-.23)
 else shape(path,i%2?0x829b32:0x537f29,x+Math.cos(phi)*.51,2.5+.28*(i%2),z+Math.sin(phi)*.51,1.13,1.21,1.2,sphere)
 }
}
function buildCoast(base){
 marketArt??=bakeMarket()
 const swim=race.swimming,id=theme,edge=laneSize*1.5
 const {sky,sea,asphalt}=landscape(id)
 scene.fog=new T.Fog(palette[id],14,48)
 street.add(sky);waterPlane=null
 if(swim||id>=3){
 waterPlane=sea;sea.position.set(0,swim?.025:-.28,-32);street.add(sea)
 }
 base.visible=!swim;base.material=asphalt;base.scale.x=edge*2+.48;base.scale.z=72
 wakes=[]
 for(let i=0;i<24;i++){
 const z=5-i*5,k=i%12
 for(const a of [-1,1]){
 const x=a*(edge+.12)
 if(swim){
 for(const lane of [.5,1.5]){
 shape(path,0xfff4c4,a*lane*laneSize,.064,z,.042,.045,5.05)
 for(let j=0;j<5;j++)shape(path,j%2===k%2?0xff5624:0xfff1d9,a*lane*laneSize,.1,z+j-2,.155,.16,.64,sphere)
 }
 }else{
 shape(path,id===4?0x6ef5ff:0xfff3cc,a*laneSize/2,.008,z,.09,.02,2.1)
 shape(path,id===4?0xf5bb69:0xfff1cf,x,.008,z,.09,.02,5)
 }
 if(id===1){
 shape(path,0xd2c8bc,x+a*2,-.04,z,4.1,.12,5)
 const h=5+(k%4)*1.9
 shape(path,k%2?0x426080:0x6384a0,x+a*4,h/2,z,3.2,h,4.9)
 for(let j=1;j<h;j+=1.4)shape(path,0xa6c4cf,x+a*2.35,j,z,.15,.15,4.95)
 if(k%4===1){
 for(let n=0;n<3;n++){
 const cx=x+a*(3.3+n%2)
 shape(path,0x456c8a,cx,4+n*4,z,4.5,3.9,5.6)
 for(const p of [-1,1])shape(path,0xd1dfeb,cx+p*2.04,4+n*4,z+2.84,.22,4,.21)
 shape(path,0xbacbd9,cx,4+n*4,z+2.87,.21,5.5,.18).rotation.z=a*(n%2?-.8:.8)
 }
 if(a===1){shape(path,0xa1afb8,0,6,z,13,.44,1.05);shape(path,0x476883,0,6.45,z,13,.55,.89)}
 }
 if(k%2===0)coastalTree(x+a*.93,z,true)
 shape(path,0xff6032,x+a*.36,.39,z,.36,.78,.36)
 shape(path,0xfff5d6,x+a*.36,.5,z,.38,.18,.38)
 }else if(id===2){
 shape(path,0x95ab31,x+a*6,-.16,z,12,.25,5)
 shape(path,0x865935,x,.37,z,.12,.76,.13)
 shape(path,0xd3994f,x,.56,z,.11,.12,5.1)
 for(let n=0;n<5;n++)shape(path,n%2?0xd2bc39:0xefce5c,x+a*(1+n*.67),.36,z,.53,.83,5,sphere)
 if(k%4===0){
 shape(path,0xffefd3,x+a*3,1.77,z,4,3.54,3.5)
 for(const side of [-1,1]){
 shape(path,0x564341,x+a*(3+side*1.07),4,z,2.86,.27,4.35).rotation.z=-a*side*.45
 shape(path,0x5e4142,x+a*.97,2.37,z+side,.1,1,.86)
 }
 shape(path,0xc13513,x+a*.6,2.95,z+1.43,.52,.64,.5,sphere)
 }else if(k%3===1)coastalTree(x+a*1.34,z)
 }else if(id===3){
 if(a===-1){
 shape(path,0xf2c078,x-3.4,-.06,z,6.9,.14,5.05)
 if(k%3===0)coastalTree(x-2,z,true)
 else if(k%3===2){
 shape(path,0x866346,x-1.55,1.07,z,.09,2.15,.09)
 shape(path,k%2?0xf54034:0xffb318,x-1.55,2.12,z,3.1,.75,3.1,cone)
 shape(path,0xfff2dc,x-1.55,.33,z,1.22,.19,2.01)
 }
 if(k%6===1){
 shape(path,0xffedda,x-2.5,1.33,z,1.87,2.66,1.9)
 shape(path,0x1e7991,x-2.5,2.15,z,1.93,.66,1.94)
 shape(path,0xf34225,x-2.5,2.94,z,2.51,.55,2.6,cone)
 }
 }else if(k%3===0){
 shape(path,0xf28820,x+4.1,.05,z,1.23,.6,3.3,sphere)
 shape(path,0x633f1a,x+4.1,1.18,z,.07,2.6,.07)
 shape(path,0xfff4d8,x+4.45,1.47,z,.93,1.85,.1,cone)
 }
 }else if(id===4){
 if(!swim||a===-1){
 shape(path,0x87624b,x,.53,z,.12,1.12,.13)
 shape(path,0xfbb760,x,.9,z,.09,.09,5)
 if(a===-1&&k%2===1){
 shape(path,0x2d3541,x-.18,1.76,z,.11,3.53,.11)
 shape(path,0xffc43e,x-.18,3.5,z,.48,.72,.48,sphere)
 shape(path,0xffecb7,x-.18,3.5,z,.26,.51,.51)
 }
 }
 const h=3+(k*7+3*a+12)%10,dx=x+a*(a===1?10:4.5)
 shape(path,0x1b233f,dx,h*.5,z,3,h,3.7)
 for(let j=1;j<h;j+=1.3){
 const tint=[0xffc058,0xff558a,0x4bcafa,0x9372f9][k%4]
 shape(path,tint,dx-a*1.51,j,z,.04,.13,3.5)
 shape(path,tint,dx,j,z+1.86,2.76,.13,.04)
 }
 if(a===1&&k%4===0){
 shape(path,0x431912,x+3,.12,z,1,.6,3.1,sphere)
 shape(path,0xff3430,x+3,1.52,z,1.8,2.63,.19,cone)
 }
 }
 }
 }
 batchScenery()
 if(swim)for(let i=0;i<4;i++){
 const wake=group(pickups)
 for(let k=0;k<20;k++)shape(wake,k%3?0xffffff:0x74e3ff,0,0,0,.08,.06,.16,sphere)
 wakes.push(wake)
 }
}
function coastFrame(z){
 if(!theme)return
 if(!race.swimming)landscape(theme).asphalt.map.offset.y=z%60/60
 if(!waterPlane)return
 waterPlane.material.uniforms.t.value=clock
 waterPlane.material.uniforms.dist.value=z
}
function swimPose(p,g,obj){
 if(!obj)return
 const wake=wakes[p.n]
 const flight=p.id===12&&p.active
 wake.visible=!flight&&!p.freeze&&!p.fall&&!reduced.matches
 if(flight)return
 const time=clock+acc,angle=(p.freeze?(g.userData.strokeTime??time):time)*7.8+p.n
 if(!p.freeze)g.userData.strokeTime=time
 if(!p.fall){
 g.rotation.order='YXZ'
 g.rotation.x=1.39+Math.sin(angle*2)*.038
 g.rotation.z=.22*Math.cos(angle)
 g.position.y+=.07+.04*Math.sin(angle*2)
 g.position.z+=front&&!p.n?-1:1.42
 const rig=rigCache.get(obj)
 if(rig){
 const nodes=rig.nodes
 if(nodes.Head)nodes.Head.rotation.x=-1.03
 for(const s of [-1,1]){
 const t=angle+(s===1?0:Math.PI)
 const arm=nodes['Arm'+s],fore=nodes['Forearm'+s],leg=nodes['Thigh'+s],shin=nodes['Shin'+s]
 if(arm)arm.rotation.set(-t,0,s*(.32+.14*Math.sin(t)),'ZXY')
 if(fore)fore.rotation.x=-.54-.42*Math.cos(t)
 if(leg)leg.rotation.x=.28*Math.sin(t*3)
 if(shin)shin.rotation.x=.3+.26*Math.sin(t*3+.77)
 }
 }
 }
 wake.position.set(g.position.x,.07,g.position.z-.8)
 wake.children.forEach((o,j)=>{
 const t=(time*1.7+j/20)%1
 o.position.set((j%2?1:-1)*(.22+t*.58),Math.sin(t*Math.PI)*.13,t*2.22-.31)
 o.scale.set(.12*(1-t),.08,.18+.19*t)
 })
}
function routeNodes(o){
 if(o.event==='wet'){
 const node=group(pickups)
 node.position.x=o.line*laneSize
 shape(node,race.swimming?0x235590:0x9b704a,0,.052,-10,laneSize*.96,.03,20)
 for(let k=0;k<10;k++)for(const s of [-1,1])shape(node,0xffdc70,s*.21,.079,-k*2,.54,.025,.1).rotation.y=s*.46
 return [node]
 }
 if(o.event==='light')return [-1,0,1].map((line,i)=>{
 const node=group(pickups)
 node.position.x=line*laneSize
 shape(node,[0xffbe00,0x37ee82,0x47baff][i],0,.78,0,.94,1.12,.94,sphere)
 for(const y of [.26,1.32])shape(node,0x421e14,0,y,0,.61,.14,.62)
 shape(node,0xffda49,0,.08,0,.09,.38,.09)
 return node
 })
 if(o.event==='drone'){
 const node=prop(pickups,'drone',0,0,0,1.7)
 prop(node,'rice',0,-1.91,0,.96)
 return [node]
 }
 if(o.rare)return [prop(pickups,'bacon',o.line*laneSize,.36,0,1.43)]
 if(race.swimming&&o.type==='barrier'){
 const node=group(pickups)
 node.position.x=o.line*laneSize
 for(let i=-2;i<=2;i++)shape(node,i%2?0xffffff:0xf53615,.34*i,.23,0,.36,.5,.58)
 for(const i of [-1,1])shape(node,0xffbf21,.86*i,.48,0,.19,.97,.19)
 return [node]
 }
 return null
}
function animateGate(o,nodes){
 if(o.event==='drone')nodes[0].position.y=2.18+Math.sin(clock*5)*.12
 if(o.rare){nodes[0].position.y=.34+Math.sin(clock*6)*.13;nodes[0].rotation.y=clock*1.8}
}
