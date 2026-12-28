// Run after npm run mobile, or pass a Pages URL / local standalone HTML.
const { chromium } = require('playwright-core')
const fs = require('node:fs'), path = require('node:path'), http = require('node:http')
const assert = require('node:assert/strict')
const dir = path.resolve(__dirname,'../dist')
const server = http.createServer((req,res)=>{
 const url = new URL(req.url,'http://localhost')
 if (!/^\/deerdeerGo\/(?:index\.html|models\/[\w-]+\.glb)?$/.test(url.pathname)) {
  res.writeHead(404);res.end();return
 }
 const file = path.join(dir,url.pathname.slice('/deerdeerGo/'.length)||'index.html')
 if (!fs.existsSync(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('.html')?'text/html;charset=utf-8':'model/gltf-binary')
 fs.createReadStream(file).pipe(res)
})
async function check(){
 let url = process.argv[2]
 if(!url){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  url='http://127.0.0.1:'+server.address().port+'/deerdeerGo/'
 }else if(!url.startsWith('https://'))url=require('node:url').pathToFileURL(path.resolve(url)).href
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const tap=s=>p.locator(s).tap()
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 p.setDefaultTimeout(20000)
 await p.goto(url,{timeout:60000})
 await p.waitForSelector('main[data-preview=stag]')
 const seen=new Set()
 for(let i=0;i<14;i++){
  await p.waitForFunction(n=>document.querySelector('#castNo').textContent.startsWith(n)&&!document.querySelector('#go').disabled,String(i+1).padStart(2,'0'))
  seen.add(await p.locator('main').getAttribute('data-preview'))
  await tap('#nextCast')
 }
 assert.equal(seen.size,14)
 await p.waitForSelector('main[data-preview=stag]')
 await p.selectOption('#opponent','3')
 await tap('#gear');await p.fill('#nick','测试鹿');await tap('#sound');await tap('#motion')
 await tap('#view');await tap('#resume')
 await tap('#go')
 await p.waitForFunction(()=>document.querySelector('#countdown').textContent==='3')
 assert.match(await p.textContent('#score'),/05:00\s+0 m/)
 await p.waitForFunction(()=>document.querySelector('#countdown').textContent==='1')
 assert.match(await p.textContent('#score'),/05:00\s+0 m/)
 await p.waitForSelector('main:not(.starting) #opt')
 await p.waitForFunction(()=>document.querySelector('#score').innerText.includes('04:'))
 await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowUp')
 await tap('#opt')
 const score=await p.textContent('#score')
 await p.setViewportSize({width:320,height:640})
 assert.equal(await p.getAttribute('#view','aria-pressed'),'true')
 await tap('#backView')
 await p.selectOption('#rival','6');await tap('#reset');await tap('#keep')
 assert.equal(await p.textContent('#score'),score)
 await tap('#resume')
 await p.waitForFunction(t=>document.querySelector('#score').textContent!==t,score)
 await tap('#opt');await tap('#stop');await tap('#confirm')
 await p.waitForSelector('#finish[open]')
 assert.match(await p.textContent('#report'),/测试鹿/)
 assert.match(await p.textContent('#report'),/打印龟/)
 await tap('#switchRole');await p.waitForSelector('#go:enabled')
 assert.equal(await p.inputValue('#opponent'),'6')
 assert(await p.evaluate(()=>document.querySelector('#go').getBoundingClientRect().bottom<=innerHeight))
 assert.deepEqual(errors,[])
 console.log('PASS',url,'14 models, countdown, pause, settings, results, lobby, 390×844 and 320×640')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{if(server.listening)server.close()})
