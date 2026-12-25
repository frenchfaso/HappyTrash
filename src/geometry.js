import * as T from 'three/webgpu'

// Merge only identical vertex records, including normals. UVs have already
// been removed from these batches. Do not weld seams on textured meshes.
export function indexBatch(geo){
  const attributes=Object.values(geo.attributes)
  const count=geo.attributes.position.count
  if(geo.index || count<48)return geo
  const p=geo.attributes.position.array
  const bits=new Uint32Array(p.buffer,p.byteOffset,p.length)
  const mask=2**Math.ceil(Math.log2(count*1.5))-1
  const table=new Int32Array(mask+1)
  const index=new Uint32Array(count)
  let used=0
  for(let i=0;i<count;i++){
    const k=3*i
    let h=Math.imul(bits[k],73856093)^Math.imul(bits[k+1],19349663)^Math.imul(bits[k+2],83492791)
    h=(h^(h>>>16)) & mask
    while(table[h]){
      const j=table[h]-1
      if(equal(attributes,i,j))break
      h=(h+1)&mask
    }
    if(!table[h]){
      table[h]=++used
      if(used-1!==i){
        for(const a of attributes){
          const n=a.itemSize,src=i*n,dst=(used-1)*n
          for(let offset=0;offset<n;offset++)a.array[dst+offset]=a.array[src+offset]
        }
      }
    }
    index[i]=table[h]-1
  }
  if(used===count)return geo
  for(const [key,a] of Object.entries(geo.attributes)){
    const packed=a.array.slice(0,used*a.itemSize)
    geo.setAttribute(key,new T.BufferAttribute(packed,a.itemSize,a.normalized))
  }
  geo.setIndex(new T.BufferAttribute(used<65535?new Uint16Array(index):index,1))
  return geo
}
function equal(attrs,i,j){
  for(const a of attrs){
    const n=a.itemSize
    for(let k=0;k<n;k++)if(a.array[i*n+k]!==a.array[j*n+k])return false
  }
  return true
}
