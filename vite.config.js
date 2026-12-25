import {defineConfig} from 'vite'
import pkg from './package.json' with {type:'json'}
import {fileURLToPath} from 'node:url'

export default defineConfig(({mode})=>{
 const offline=mode==='offline'
 const build=process.env.PAGES_BUILD??(offline?'file':mode==='development'?'dev':'local')
 const worker=fileURLToPath(new URL('./src/midi-worker.js',import.meta.url))
 return {
  base:'./',
  // Keep the deploy number in HTML so a redeploy can reuse the same JS.
  define:{'import.meta.env.VITE_GAME_VERSION':JSON.stringify(`v${pkg.version}+${build}`)},
  assetsInclude:['**/*.mid','**/*.sf3'],
  resolve:{alias:{'#audio-worker':worker+(offline?'?worker&inline':'?worker')}},
  worker:{format:'es'},
  build:{
   assetsInlineLimit:offline?Infinity:4096,
   // Keep the GPU engine cacheable across gameplay-only releases.
   rolldownOptions:{output:{codeSplitting:offline?false:{
    groups:[{name:'three',test:/node_modules\/three\//}]
   }}}
  }
 }
})
