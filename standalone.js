import {readFileSync,writeFileSync} from 'node:fs'
const read=path=>readFileSync(path,'utf8')
let html=read('dist/index.html')
const packages=['three','@fontsource/nunito','@fontsource/lilita-one','spessasynth_core','stb-vorbis','fflate']
const licenses=packages.map(pkg=>pkg+'\n'+read('node_modules/'+pkg+'/LICENSE'))
licenses.push('Garda.sf2 — instrument subset of GeneralUser GS by S. Christian Collins\n'+read('midi/LICENSE.txt'))
html=html.replace(/<script [^>]+src="([^"]+)"[^>]*><\/script>/,(_,path)=>'<script type="module">'+read('dist/'+path).replaceAll('</script','<\\/script')+'</script>')
 .replace(/<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/,(_,path)=>'<style>'+read('dist/'+path)+'</style>')
 .replace('</html>',()=>'<!--\n'+licenses.join('\n')+'\n--></html>')
if(html.includes('./assets/'))throw Error('Asset esterno')
writeFileSync('HappyTrash.html',html)
