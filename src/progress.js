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
 // Keep the original collectible key so previous saves award the same cones.
 return {best,records:read('records',Number.MAX_SAFE_INTEGER),leaves:read('leaves',3),legacyScene}
}
export function available({best,legacyScene},i){
 return !!stages[i]&&!!(best[i]||best[i-1]||(i%perScene===0&&stages[i].scene<=legacyScene))
}

export const maxStars=stages.length*3
export function nextOpen(progress){
 return progress.best.indexOf(0)
}

export function recordResult(progress,level,stars,points,collected){
 const {best,records,leaves}=progress
 const firstGap=nextOpen(progress)
 const newLevel=stars>0&&level+1<stages.length&&!available(progress,level+1)
 const pb=stars>0&&points>records[level]
 if(stars>0){
  best[level]=Math.max(stars,best[level])
  records[level]=Math.max(points,records[level])
  leaves[level]=Math.max(leaves[level],Number(collected)||0)
 }
 const next=nextOpen(progress)
 const final=stars>0&&next<0&&(firstGap>=0||level===stages.length-1)
 // Skip an already completed stop when filling gaps in an imported save.
 const skipAhead=firstGap===level&&next>=0
 const nextLevel=level===stages.length-1||skipAhead?next:level+1
 return {pb,newLevel,final,nextLevel}
}
