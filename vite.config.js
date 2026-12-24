import {defineConfig} from 'vite'
export default defineConfig({
 base:'./',
 assetsInclude:['**/*.mid','**/*.sf2'],
 build:{
  assetsInlineLimit:100000,
  rolldownOptions:{output:{codeSplitting:false}}
 }
})
