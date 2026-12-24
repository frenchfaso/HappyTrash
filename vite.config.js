import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'

export default defineConfig(({mode})=>{
 const offline=mode==='offline'
 const worker=fileURLToPath(new URL('./src/midi-worker.js',import.meta.url))
 return {
  base:'./',
  assetsInclude:['**/*.mid','**/*.sf3'],
  resolve:{alias:{'#audio-worker':worker+(offline?'?worker&inline':'?worker')}},
  worker:{format:'es'},
  build:{
   assetsInlineLimit:offline?Infinity:4096,
   rolldownOptions:{output:{codeSplitting:false}}
  }
 }
})
