import {readFileSync,writeFileSync} from 'node:fs'
import {deflateRawSync,inflateRawSync} from 'node:zlib'
import {build} from 'vite'

const read=path=>readFileSync(path,'utf8')
const packages=['three','@fontsource/nunito','@fontsource/lilita-one','spessasynth_core','stb-vorbis','fflate']
const licenses=packages.map(pkg=>pkg+'\n'+read('node_modules/'+pkg+'/LICENSE'))
licenses.push('Garda.sf3 — instrument subset of GeneralUser GS by S. Christian Collins\n'+read('assets/midi/LICENSE.txt'))
const notices=licenses.join('\n')
writeFileSync('dist/LICENSES.txt',notices)

// Build the portable variant in memory. All graphics, fonts and sounds must
// be local even on file://, while the hosted build can load them on demand.
const {output}=await build({mode:'offline',logLevel:'error',build:{write:false}})
const files=new Map(output.map(asset=>[asset.fileName,asset.code??asset.source]))
if(files.size!==3)throw Error('Unexpected portable assets: '+[...files.keys()])
const unpack=await build({configFile:false,logLevel:'error',build:{
 write:false,rolldownOptions:{input:'tools/unpack.js'}
}})
const loader=unpack.output[0].code
let html=files.get('index.html')
html=html.replace(/<script [^>]+src="\.\/([^"]+)"[^>]*><\/script>/,(_,path)=>{
 const source=files.get(path)
 if(source.includes('./assets/'))throw Error('External script asset')
 const data=deflateRawSync(source,{level:9}).toString('base64')
 if(inflateRawSync(Buffer.from(data,'base64')).toString()!==source)throw Error('Invalid standalone script')
 return '<script type="application/octet-stream" id="payload">'+data+'</script><script type="module">'+loader+'</script>'
}).replace(/<link rel="stylesheet" [^>]*href="\.\/([^"]+)"[^>]*>/,(_,path)=>'<style>'+files.get(path)+'</style>')
 .replace('</html>',()=>'<!--\n'+notices+'\n--></html>')
if(html.includes('./assets/')||!html.includes('id="payload"')||!html.includes('<style>'))throw Error('Missing inline asset')
writeFileSync('HappyTrash.html',html)
console.log('HappyTrash.html',Buffer.byteLength(html),'bytes')
