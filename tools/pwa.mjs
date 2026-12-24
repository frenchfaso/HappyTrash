// Run after standalone.js so the single-file game stays independent of HTTPS.
import {readFile,writeFile,appendFile} from 'node:fs/promises'
import {Resvg} from '@resvg/resvg-js'
import {generateSW} from 'workbox-build'
import {bin} from '../src/art.js'

const icons=[]
const mascot=decodeURIComponent(bin(2).split(',')[1]).replace(/<svg [^>]+>/,'<g transform="translate(-80 -97)" stroke="#103352" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">').replace('</svg>','</g>')
for(const size of [180,192,512]){
 const file='icon-'+size+'.png'
 const source=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-128 -128 256 256">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#35e4ff"/><stop offset="1" stop-color="#0371d7"/></linearGradient></defs>
  <rect x="-128" y="-128" width="256" height="256" fill="url(#sky)"/>
  <g transform="rotate(-7) scale(.91)">${mascot}</g></svg>`
 await writeFile('dist/'+file,new Resvg(source).render().asPng())
 if(size!==180)icons.push({src:file,sizes:size+'x'+size,type:'image/png',purpose:'any maskable'})
}
const manifest={
 id:'./',name:'Happy Trash',short_name:'Happy Trash',start_url:'./',scope:'./',
 display:'standalone',orientation:'landscape',theme_color:'#38c9ff',background_color:'#082740',
 categories:['games','education'],icons
}
await writeFile('dist/manifest.webmanifest',JSON.stringify(manifest,null,2))
const html=await readFile('dist/index.html','utf8')
const version=html.match(/data-version="(v[^"]+)"/)?.[1]
if(!version||process.env.PAGES_BUILD&&!version.endsWith('+'+process.env.PAGES_BUILD)){
 throw Error('Missing or incorrect build number in dist/index.html')
}
if(process.env.GITHUB_STEP_SUMMARY){
 await appendFile(process.env.GITHUB_STEP_SUMMARY,`Happy Trash **${version}**\n`)
}
await writeFile('dist/index.html',html.replace('</head>',`<link rel="manifest" href="./manifest.webmanifest">
<link rel="apple-touch-icon" href="./icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
</head>`))

const {count,size,warnings}=await generateSW({
 globDirectory:'dist',globPatterns:['index.html','manifest.webmanifest','icon-*.png','assets/**/*'],
 swDest:'dist/sw.js',inlineWorkboxRuntime:true,sourcemap:false,
 ignoreURLParametersMatching:[/.*/],clientsClaim:true,skipWaiting:false,
 directoryIndex:'index.html',cleanupOutdatedCaches:true
})
if(warnings.length||!count)throw Error('Workbox: '+warnings.join('; '))
await appendFile('dist/sw.js','\n'+await readFile('tools/sw-activation.js','utf8'))
console.log('Workbox',count,'files,',size,'bytes')
