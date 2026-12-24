import {studioPaint,finishFor} from './finish.js'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Bake rigid parts into a single coloured mesh and a silhouette, keeping
// moving children and textured labels independent of their parent's batch.
let paint
export function batchModel(root){
 const joints=root.children.filter(o=>o===root.userData.lid||o.userData.articulated||o.name==='port'||o.name==='starboard')
 for(const joint of joints){root.remove(joint);if(!joint.userData.ready)batchModel(joint)}
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert()
 const groups=new Map(),labels=[]
 root.traverseVisible(m=>{
  if(!m.isMesh)return
  const transform=new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld)
  let mat=m.material
  if(mat.map){labels.push([m,transform]);return}
  const geometry=m.geometry.index?m.geometry.toNonIndexed():m.geometry
  geometry.applyMatrix4(transform)
  geometry.deleteAttribute('uv')
  if(mat.isMeshToonMaterial){
   const n=geometry.attributes.position.count,colors=new Float32Array(3*n)
   for(let i=0;i<n;i++)mat.color.toArray(colors,3*i)
   geometry.setAttribute('color',new T.BufferAttribute(colors,3))
   const surface=m.userData.finish??finishFor(mat.color.getHex())
   geometry.setAttribute('finishId',new T.BufferAttribute(new Float32Array(n).fill(surface),1))
   paint??=studioPaint()
   mat=paint
  }
  if(!groups.has(mat))groups.set(mat,[])
  groups.get(mat).push(geometry)
 })
 root.clear()
 for(const [mat,parts] of groups)root.add(new T.Mesh(mergeGeometries(parts),mat))
 for(const [label,matrix] of labels){
  matrix.decompose(label.position,label.quaternion,label.scale)
  root.add(label)
 }
 if(joints.length)root.add(...joints)
 return root
}
