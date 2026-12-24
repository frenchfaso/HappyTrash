// A single adjustment per tablet viewport avoids reallocating WebGL buffers
// repeatedly. Ignore startup, rotations and long gaps from background tabs.
export function tabletScale(width,height,ratio,touch){
 if(!touch||Math.min(width,height)<600||ratio<=1.63)return null
 let frames=0,slow=0
 return function sample(ms){
  if(ms<=0||ms>100){frames=slow=0;return false}
  if(++frames<=24)return false
  if(ms>22)slow++
  if(frames<84)return false
  const reduce=slow>=45
  frames=24
  slow=0
  return reduce
 }
}
