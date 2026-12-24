import {stages,chapters} from './rules.js'

export const perScene=chapters[0].length
export function restore(saved){
 const legacy=saved?.best?.length===chapters.length
 const read=(key,max)=>stages.map((_,i)=>{
  if(legacy&&i%perScene)return 0
  const n=saved?.[key]?.[legacy?i/perScene:i]
  return Number.isSafeInteger(n)&&n>=0&&n<=max?n:0
 })
 const best=read('best',3)
 // Existing players keep access to locations already reached in the five-stop game.
 let legacyScene=0
 if(legacy){
  while(legacyScene<chapters.length-1&&best[legacyScene*perScene])legacyScene++
 }else if(Number.isInteger(saved?.legacyScene)&&saved.legacyScene>=0&&saved.legacyScene<chapters.length){
  legacyScene=saved.legacyScene
 }
 return {best,records:read('records',Number.MAX_SAFE_INTEGER),leaves:read('leaves',1),legacyScene}
}
export function available({best,legacyScene},i){
 return !!stages[i]&&!!(best[i]||best[i-1]||(i%perScene===0&&stages[i].scene<=legacyScene))
}
