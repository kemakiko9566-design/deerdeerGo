const http=require('node:http'),fs=require('node:fs'),z=require('node:zlib')
const host=process.argv[2],url='http://'+host+':8137/'
require('qrcode').toFile('../deerdeerGo-phone.png',url,{width:360})
http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(!['GET','HEAD'].includes(req.method)||!/^\/(?:index\.html|models\/[a-zA-Z0-9_-]+\.glb|card\d+\.svg)?$/.test(path)){res.writeHead(404);return res.end()}
 const file='dist'+(path==='/'?'/index.html':path)
 if(!fs.existsSync(file)){res.writeHead(404);return res.end()}
 const headers={'Content-Type':file.endsWith('html')?'text/html;charset=utf-8':file.endsWith('svg')?'image/svg+xml':'model/gltf-binary','Cache-Control':'no-cache'}
 let b=fs.readFileSync(file)
 if(/gzip/.test(req.headers['accept-encoding'])){headers['Content-Encoding']='gzip';b=z.gzipSync(b)}
 res.writeHead(200,headers);res.end(b)
}).listen(8137,host,()=>console.log(url))
