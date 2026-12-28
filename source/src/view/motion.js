const pickups=group(scene)
let blurAmount=0,post=null
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let streaks=!reduced.matches
const toggleBlur=document.createElement('button')
function blurLabel(){toggleBlur.textContent='街景动感 · '+(streaks?'开':'关')}
toggleBlur.onclick=()=>{streaks=!streaks;blurLabel()}
blurLabel();if(!demo)dialog.append(toggleBlur)
function makePass(){
 const target=new T.WebGLRenderTarget(1,1),quad=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const mat=new T.ShaderMaterial({uniforms:{frame:{value:target.texture},amount:{value:0}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 uv0;
 uniform sampler2D frame;uniform float amount;
 void main(){
 vec2 d=uv0-vec2(.5,.66);
 float w=smoothstep(.18,.5,abs(d.x))*amount;
 vec3 c=texture2D(frame,uv0).rgb;
 if(w>0.001){
 vec2 delta=d*w*.023;
 for(int i=1;i<=5;i++){c+=texture2D(frame,clamp(uv0-delta*float(i),.001,.999)).rgb;}
 c/=6.;
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 return {target,quad,cam,mat}
}
function streetFrame(dt){
 const amt=streaks&&!me.fall&&!me.freeze?T.MathUtils.smoothstep(runSpeed(me),6.5,10.2):0
 blurAmount+=(amt-blurAmount)*(1-Math.exp(-dt*9))
 if(!streaks||blurAmount<.015)return renderer.render(scene,camera)
 const {target,quad,cam,mat}=post??=makePass(),c=renderer.domElement
 target.setSize(Math.ceil(c.width*.85),Math.ceil(c.height*.85))
 mat.uniforms.amount.value=blurAmount
 const hidden=scene.children.filter(o=>o!==street&&!o.isLight&&o.visible)
 for(const o of hidden)o.visible=false
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
 for(const o of hidden)o.visible=true
 renderer.render(quad,cam)
 const sky=scene.background;scene.background=null;street.visible=false;renderer.autoClear=false
 renderer.render(scene,camera)
 renderer.autoClear=true;street.visible=true;scene.background=sky
}
const pulseGeo=new T.TorusGeometry(.48,.026,4,24)
const rigCache=new WeakMap()
function animateRunner(p,g,obj){
 if(!obj)return
 let rig=rigCache.get(obj)
 if(!rig){
 const nodes={}
 obj.traverse(o=>{if(o.isBone)nodes[o.name]=o})
 const cue=group(g)
 const burst=group(cue)
 for(let j=0;j<8;j++){
 const t=j*Math.PI/4
 const ray=shape(burst,j%2?0xffb10a:0xfff6cf,.68*Math.cos(t),.68*Math.sin(t),0,.34,.085,.07)
 ray.rotation.z=t
 }
 const frame=group(cue)
 for(let a of [-1,1])for(let b of [-1,1]){
 shape(frame,0x78faff,a*.49,b*.66,0,.32,.055,.06)
 shape(frame,0x78faff,a*.62,b*.54,0,.055,.3,.06)
 }
 const pulse=shape(cue,0xffdc38,0,0,0,1,1,1,pulseGeo)
 rig={nodes,cue,burst,frame,pulse};rigCache.set(obj,rig)
 }
 const {nodes,cue,burst,frame,pulse}=rig
 const a=p.action,t=a?(race.tick-a.at+acc*20)/a.frames:2
 cue.visible=false
 if(p.fall)return
 const lean=p.lane-p.x
 g.rotation.z-=.29*lean
 if(t>=1||t<0)return
 const k=Math.sin(t*Math.PI),d=a.dir
 function bendJoint(name,x,y,z){
 const joint=nodes[name]
 if(joint)joint.quaternion.slerp(pose.setFromEuler(angles.set(x,y,z)),k)
 }
 const hit=a.kind==='hit',ram=a.kind==='ram',lock=a.kind==='locked'
 if(hit||ram||lock||a.kind==='snap'||a.kind==='eat'){
 cue.visible=true;cue.position.set(0,1.05,-.45)
 burst.visible=hit;frame.visible=lock||a.kind==='snap';pulse.visible=ram||a.kind==='eat'
 burst.scale.setScalar(.6+t*.78);frame.scale.setScalar(1+.12*Math.sin(t*6.28))
 pulse.scale.setScalar(.3+t*1.35)
 }
 if(lock)return
 if(hit||ram){
 g.rotation.z+=(hit?-.48:.34)*d*k;g.rotation.x-=k*(ram?.48:.18)
 g.position.y+=hit?k*.21:0
 bendJoint('Chest',.2,d*.75,0)
 for(const j of [-1,1])bendJoint('Arm'+j,hit?-.5:1.4,0,j*(hit?1.43:.71))
 }else if(a.kind==='jump'){
 bendJoint('Thigh1',-1.25,0,.12);bendJoint('Shin1',1.54,0,0)
 bendJoint('Thigh-1',.26,0,0);bendJoint('Shin-1',1.02,0,0)
 for(const j of [-1,1])bendJoint('Arm'+j,.24,0,j*1.24)
 }else if(a.kind==='reach'){
 g.rotation.z+=d*.39*k;bendJoint('Chest',.23,d*.65,0)
 bendJoint('Arm'+(-d),-.85,0,-d*1.42);bendJoint('Forearm'+(-d),-.42,0,0)
 }else{
 g.rotation.x-=k*.21
 for(const j of [-1,1]){
 bendJoint('Arm'+j,a.kind==='print'?-1.45:-1.02,0,j*.25)
 bendJoint('Forearm'+j,a.kind==='print'?-.18:-1.73,0,0)
 }
 }
}
