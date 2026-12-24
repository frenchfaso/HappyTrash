import {readFileSync,writeFileSync} from 'node:fs'
const read=path=>readFileSync(path,'utf8')
let html=read('dist/index.html')
const license=['three','@fontsource/nunito','@fontsource/lilita-one'].map(pkg=>read('node_modules/'+pkg+'/LICENSE')).join('\n')
html=html.replace(/<script [^>]+src="([^"]+)"[^>]*><\/script>/,(_,path)=>'<script type="module">'+read('dist/'+path).replaceAll('</script','<\\/script')+'</script>')
 .replace(/<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/,(_,path)=>'<style>'+read('dist/'+path)+'</style>')
 .replace('</html>','<!--\n'+license+'\n--></html>')
if(html.includes('./assets/'))throw Error('Asset esterno')
writeFileSync('HappyTrash.html',html)
