// Bake local occlusion from each shop's own geometry into linear vertex RGB.
// The source meshes are left intact. Voxel probes only run during the mobile build.
export function bakeShops(doc){
 const side=96,grid=new Uint8Array(side**3)
 const point=(x,y,z)=>Math.floor(x)+side*(Math.floor(y)+side*Math.floor(z))
 for(const mesh of doc.getRoot().listMeshes())for(const p of mesh.listPrimitives()){
 const pos=p.getAttribute('POSITION'),norm=p.getAttribute('NORMAL'),col=p.getAttribute('COLOR_0')
 if(!col||!norm)continue
 const low=pos.getMin([]),high=pos.getMax([])
 const scale=(side-24)/Math.max(...high.map((v,i)=>v-low[i]))
 const pts=Array.from({length:pos.getCount()},(_,i)=>pos.getElement(i,[]).map((v,j)=>(v-low[j])*scale+12))
 const ids=p.getIndices()?.getArray()||pts.map((_,i)=>i)
 grid.fill(0)
 for(let i=0;i<ids.length;i+=3){
 const a=pts[ids[i]],b=pts[ids[i+1]],c=pts[ids[i+2]]
 const n=Math.ceil(Math.max(...a.map((v,j)=>Math.max(Math.abs(v-b[j]),Math.abs(v-c[j]))))*1.5)||1
 for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){
 const w=n-u-v
 grid[point((a[0]*w+b[0]*u+c[0]*v)/n,(a[1]*w+b[1]*u+c[1]*v)/n,(a[2]*w+b[2]*u+c[2]*v)/n)]=1
 }
 }
 const rays=Array.from({length:18},(_,k)=>{
 const a=k*2.39996,y=(k+.5)/9-1,r=Math.sqrt(1-y*y)
 return [r*Math.cos(a),y,r*Math.sin(a)]
 })
 for(let i=0;i<pts.length;i++){
 const [x,y,z]=pts[i],[nx,ny,nz]=norm.getElement(i,[])
 let total=.001,blocked=0
 for(const [dx,dy,dz] of rays){
 const w=nx*dx+ny*dy+nz*dz
 if(w<=0)continue
 total+=w
 for(let t=1;t<=9;t++){
 if(grid[point(x+nx*1.1+dx*t,y+ny*1.1+dy*t,z+nz*1.1+dz*t)]){
 blocked+=w*(1-t/13);break
 }
 }
 }
 const shade=1-.54*blocked/total
 const rgba=col.getElement(i,[])
 for(let j=0;j<3;j++)rgba[j]*=shade
 col.setElement(i,rgba)
 }
 }
}
