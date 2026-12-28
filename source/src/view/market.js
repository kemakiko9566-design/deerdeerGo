// Static art is generated once. Reuse the same textures on restart.
let marketArt=null
function bakeMarket(){
 let state=74
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 function surface(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h
 return el.getContext('2d')
 }
 function mapped(ctx){
 const t=new T.CanvasTexture(ctx.canvas);t.colorSpace=T.SRGBColorSpace
 return t
 }
 const sky=surface(768,1280)
 const g=sky.createLinearGradient(0,0,0,495)
 g.addColorStop(0,'#d49db5');g.addColorStop(.32,'#fdaead');g.addColorStop(.7,'#ffd3a5');g.addColorStop(1,'#ffdab5')
 sky.fillStyle=g;sky.fillRect(0,0,768,1280)
 function poly(c,fill,pts){
 c.fillStyle=fill;c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath();c.fill()
 }
 function cloud(x,y,w){
 sky.save();sky.translate(x,y);sky.scale(w,w)
 poly(sky,'#ffe2b9',[[0,0],[28,-19],[83,-22],[134,-56],[184,-46],[218,-23],[257,-18],[281,0],[196,9],[91,3]])
 poly(sky,'#ffc49a',[[0,0],[83,-22],[134,-56],[114,-15],[161,2],[91,3]])
 poly(sky,'#ffd09f',[[184,-46],[218,-23],[257,-18],[185,-6]])
 sky.restore()
 }
 cloud(-49,148,1.23);cloud(338,92,.83);cloud(574,207,1.16);cloud(180,260,.46);cloud(468,281,.35)
 for(let i=0;i<27;i++){
 const x=rand()*768,w=18+rand()*40,h=35+rand()*121+Math.abs(x-390)*.21
 sky.fillStyle=i%3?'#d6abad':'#e9b19e';sky.fillRect(x,476-h,w,h)
 sky.fillStyle='#f7c2a9';sky.fillRect(x,476-h,w*.35,h)
 sky.fillStyle='#bf979e';sky.fillRect(x-1,473-h,w+2,5)
 for(let j=0;j<h-8;j+=13){sky.fillStyle='#ffffff42';sky.fillRect(x+5,484-h+j,w-10,5)}
 }
 const haze=sky.createLinearGradient(0,305,0,475)
 haze.addColorStop(0,'#ffd5af22');haze.addColorStop(1,'#ffdab5')
 sky.fillStyle=haze;sky.fillRect(0,305,768,195)
 const skyMat=new T.ShaderMaterial({uniforms:{image:{value:mapped(sky)}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 t;void main(){t=uv;gl_Position=vec4(position.xy,0.9999,1.);}',
 fragmentShader:`varying vec2 t;uniform sampler2D image;void main(){gl_FragColor=texture2D(image,t);
 #include <colorspace_fragment>
 }`})
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),skyMat)
 backdrop.frustumCulled=false;backdrop.renderOrder=-50
 const road=surface(512,2048)
 const light=road.createLinearGradient(0,0,512,0)
 for(const [t,c] of [[0,'#6d5662'],[.08,'#937672'],[.46,'#a38174'],[.82,'#8b706d'],[1,'#655462']])light.addColorStop(t,c)
 road.fillStyle=light;road.fillRect(0,0,512,2048)
 for(let j=0;j<12;j++){
 const v=2048-(12+5*j)*2048/60
 for(const y of [v,v+2048,v-2048]){
 if(j%2)poly(road,'#312a483e',[[512,y-70],[512,y+54],[315,y+15],[289,y-33],[350,y-62]])
 else poly(road,'#4b385322',[[0,y-63],[0,y+27],[146,y+50],[157,y+10]])
 if(j%3===1){
 const shape=new Path2D()
 for(let i=0;i<18;i++){
 const x=374+Math.sin(j*2+i*13.76)*102,cy=y-50+Math.cos(i*3.71)*45
 shape.moveTo(x+60,cy);shape.ellipse(x,cy,37+(i%5)*7,23+i%3*7,.21,0,Math.PI*2)
 }
 road.fillStyle='#352c4c4c';road.fill(shape)
 }
 }
 }
 const data=road.getImageData(0,0,512,2048)
 for(let i=0;i<data.data.length;i+=4){
 const grit=(rand()+rand()-1)*20
 for(let k=0;k<3;k++)data.data[i+k]+=grit
 }
 road.putImageData(data,0,0)
 const asphalt=mapped(road);asphalt.wrapT=T.RepeatWrapping;asphalt.anisotropy=4
 const pavement=new T.MeshBasicMaterial({map:asphalt})
 const shadow=surface(128,128),soft=shadow.createRadialGradient(64,64,2,64,64,63)
 soft.addColorStop(0,'#301b32c9');soft.addColorStop(.6,'#34193388');soft.addColorStop(1,'#36193100')
 shadow.fillStyle=soft;shadow.fillRect(0,0,128,128)
 const shade=new T.MeshBasicMaterial({map:mapped(shadow),depthWrite:false,transparent:true})
 return {backdrop,asphalt,pavement,shade,plane:new T.PlaneGeometry(1,1)}
}
function addShade(parent,x,z,w,h){
 const o=new T.Mesh(marketArt.plane,marketArt.shade)
 o.rotation.x=-Math.PI/2;o.position.set(x,.025,z);o.scale.set(w,h,1);parent.add(o)
 return o
}
function marketStart(surface){
 marketArt??=bakeMarket()
 street.add(marketArt.backdrop)
 scene.fog=new T.Fog(0xffdab5,9,46)
 surface.material=marketArt.pavement
 surface.scale.z=60
}
function marketDetails(parent,i,a,z){
 const k=i%12
 const side=laneSize*1.5
 const x=(side+1.08)*a
 if(k%2===(a<0?0:1)){
 const h=3.05+.26*((k+2)%3)
 shape(parent,0x925136,x,h/2,z,.24,h,.25)
 for(const [dx,y,dz,r,color] of [[0,h+.26,0,1.16,0x688337],[-.44,h+1.15,-.35,1.12,0x90a62a],[.3,h+1.32,.57,1.05,0xb4bd34],[-.18,h+1.97,.17,.86,0xd3cc3f]]){
 shape(parent,color,x+dx,y,z+dz,1.14*r,r,1.22*r,sphere).rotation.y=i*.45
 }
 shape(parent,0xa75027,x,.24,z,.69,.46,.69)
 shape(parent,0xec9754,x,.5,z,.82,.13,.82)
 }else{
 const tint=k%3===0?0x19877c:k%3===1?0xee5540:0xffac1d
 for(let j=0;j<8;j++){
 const col=j%2?0xffe8b2:tint
 shape(parent,col,a*(side+2.05),2.89,z+(j-3.5)*.49,1.66,.12,.492).rotation.z=a*.31
 shape(parent,col,a*(side+1.27),2.54,z+(j-3.5)*.49,.1,.25,.49)
 }
 }
}
function batchScenery(){
 // Collapse repeated facade, tree and stripe draws. Leave animated / textured nodes alone.
 for(const geometry of [cube,sphere]){
 const meshes=path.children.filter(o=>o.geometry===geometry&&o.material.isMeshStandardMaterial)
 if(!meshes.length)continue
 const group=new T.InstancedMesh(geometry,mats[0xffffff]??=comic(new T.MeshStandardMaterial({color:0xffffff,flatShading:true})),meshes.length)
 meshes.forEach((m,i)=>{m.updateMatrix();group.setMatrixAt(i,m.matrix);group.setColorAt(i,m.material.color);path.remove(m)})
 path.add(group)
 }
}
function marketFrame(z){
 if(theme!==0||!marketArt)return
 marketArt.asphalt.offset.y=z%60/60
}
