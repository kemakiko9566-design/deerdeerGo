const fs=require('node:fs')
fs.copyFileSync('dist/street.html','dist/index.html')
for(let file of ['index.html','street.html']){
 const path='dist/'+file
 fs.writeFileSync(path,fs.readFileSync(path,'utf8').replace('../README.md','./README.md'))
}
fs.copyFileSync('README.md','dist/README.md')
fs.writeFileSync('dist/.nojekyll','')
