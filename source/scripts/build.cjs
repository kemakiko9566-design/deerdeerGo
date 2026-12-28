const fs=require('node:fs'),esbuild=require('esbuild')
process.chdir(require('node:path').join(__dirname,'..'))
const read=p=>fs.readFileSync(p,'utf8')
const lib=esbuild.buildSync({stdin:{contents:"import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';export {T, GLTFLoader,MeshoptDecoder}",resolveDir:process.cwd()},format:'iife',globalName:'engine',bundle:true,minify:true,write:false}).outputFiles[0].text
fs.mkdirSync('dist',{recursive:true})
const online=process.argv.includes('--pages');if(online)fs.mkdirSync('dist/models',{recursive:true});const assets={}
for(const group of ['cast','props','shops'])for(const f of fs.readdirSync('assets/'+group)){
 const key=group+'/'+f,packed='mobile/'+key,original='assets/'+key
 const b=fs.readFileSync(fs.existsSync(packed)&&fs.statSync(packed).mtimeMs>=fs.statSync(original).mtimeMs?packed:original)
 if(!f.endsWith('.glb')||b.readUInt32LE(8)!==b.length)throw Error(f)
 const id=(group==='shops'?'shop-':'')+f.slice(0,-4)
 if(Object.hasOwn(assets,id))throw Error('Duplicate asset '+id)
 if(online)fs.writeFileSync('dist/models/'+id+'.glb',b)
 assets[id]=online?'./models/'+id+'.glb':'data:model/gltf-binary;base64,'+b.toString('base64')
}
for(const f of fs.readdirSync('assets/cards'))fs.copyFileSync('assets/cards/'+f,'dist/'+f)
const scripts=['ui/hud','core/race','view/local','view/motion','view/market','view/menu','view/routes','view/coast'].map(id=>read('src/'+id+'.js')).join('\n')
const icons=Object.fromEntries(fs.readdirSync('assets/cards').map(f=>[f,'data:image/svg+xml;base64,'+fs.readFileSync('assets/cards/'+f).toString('base64')]))
const entry=read('src/view/play.js').replace(/<a href="cards.html">.*?<\/a>/,'').replace("card'+i+'.svg",()=>"'+"+JSON.stringify(icons)+"['card'+i+'.svg']+'").replace('reset();requestAnimationFrame(draw)',()=>scripts+'\nreset();requestAnimationFrame(draw)')
const ui=(read('src/ui/menu.html')+read('src/ui/routes.html')).replace(/@(\w+)\.webp/g,(_,name)=>'data:image/webp;base64,'+fs.readFileSync('assets/ui/'+name+'.webp').toString('base64'))
fs.writeFileSync('dist/index.html',read('src/ui/shell.html').replace(/<a [^>]*href="..\/README.md"[^>]*>.*?<\/a>/,'')+read('src/ui/hud.html')+ui+'<script type="module">'+lib.replaceAll('</script','<\\/script')+'\nconst {T,GLTFLoader,MeshoptDecoder}=engine;const assets='+JSON.stringify(assets)+',roles='+read('src/roles.json')+';\n'+entry+'</script>')
fs.copyFileSync('node_modules/three/LICENSE','dist/THREE-LICENSE.txt')
