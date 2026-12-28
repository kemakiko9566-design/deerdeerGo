const fs=require('fs'),quick=new Function(fs.readFileSync(process.argv[2]||__dirname+'/race.js','utf8')+';return quickRace')()
let counts=[],first=[]
for(let seed=31;seed<43;seed++){
 const r=quick(0,seed,[2,3,4]),p=r.players[0];let n=0,last=false
 for(let t=0;t<6000;t++){
 if(t%20===0){r.use(p);r.eat(p)}
 if(t%63===0){
 const next=r.objects.filter(o=>(o.personal===p||o.shop||o.bonus)&&o.d>p.d&&o.d-p.d<23).sort((a,b)=>a.d-b.d)[0]
 if(next&&next.line!==p.lane)r.move(p,Math.sign(next.line-p.lane))
 }
 r.step()
 if(!last&&p.red){if(!n)first.push(t/20);n++}last=p.red
 }
 counts.push(n)
}
console.log({counts,avg:counts.reduce((s,x)=>s+x,0)/counts.length,first})
