import {bakeShops} from './bake-shops.mjs'
import fs from 'node:fs'
import {NodeIO,Logger} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {meshopt,textureCompress} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import sharp from 'sharp'
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
for(const group of ['cast','shops','props']){
 const out='mobile/'+group
 fs.mkdirSync(out,{recursive:true})
 for(const file of fs.readdirSync('assets/'+group)){
 const fileIn='assets/'+group+'/'+file
 const doc=await io.read(fileIn)
 doc.setLogger(new Logger(Logger.Verbosity.ERROR))
 if(group==='shops')bakeShops(doc)
 const side=group==='cast'?768:512
 await doc.transform(textureCompress({encoder:sharp,targetFormat:'webp',quality:82,resize:[side,side]}),meshopt({encoder:MeshoptEncoder,level:'medium'}))
 const data=await io.writeBinary(doc)
 fs.writeFileSync(out+'/'+file,data.length<fs.statSync(fileIn).size?data:fs.readFileSync(fileIn))
 }
}
