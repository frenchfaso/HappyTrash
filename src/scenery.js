import * as T from 'three'
import {indexBatch} from './geometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const up=new T.Vector3(0,1,0)
const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
export const cast=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x454451,shininess:27})
export const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})

// Cache primitive templates. A level contains hundreds of copies of the
// same stone, leaf, flower or pole. Only the transformed data is per scene.
const sphereShape=new T.SphereGeometry(1,16,12).toNonIndexed()
const pebbleShape=new T.IcosahedronGeometry(1,1)
const boxShape=new T.BoxGeometry(1,1,1).toNonIndexed()
const poleShape=new T.CylinderGeometry(1,1,1,7).toNonIndexed()
const identity=new T.Quaternion()
const unitScale=new T.Vector3(1,1,1)

export function batch(parent,mat=material){
 const parts=[]
 const pos=new T.Vector3(),scale=new T.Vector3(),angle=new T.Quaternion()
 const from=new T.Vector3(),to=new T.Vector3(),dir=new T.Vector3()
 const matrix=new T.Matrix4(),color=new T.Color()
 const smooth=mat===cast
 const unshaded=mat===unlit||mat.isShaderMaterial
 function add(template,col,x,y,z,rotation=identity,size=unitScale){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',template.attributes.position.clone())
   if(smooth&&template.attributes.normal)geo.setAttribute('normal',template.attributes.normal.clone())
   matrix.compose(pos.set(x,y,z),rotation,size)
   geo.applyMatrix4(matrix)
   if(smooth&&!geo.attributes.normal)geo.computeVertexNormals()
   const n=geo.attributes.position.count,cs=new Float32Array(3*n)
   // The ridge palette is already interpolated in linear space.
   color.set(col)
   for(let i=0;i<n;i++)color.toArray(cs,3*i)
   geo.setAttribute('color',new T.BufferAttribute(cs,3))
   parts.push(geo)
 }
 function put(shape,col,x,y,z,rx=0,ry=0,rz=0){
   angle.setFromEuler(new T.Euler(rx,ry,rz,'ZYX'))
   add(shape.index?shape.toNonIndexed():shape,col,x,y,z,angle)
 }
 function box(col,x,y,z,w,h,d,ry=0){
   add(boxShape,col,x,y,z,ry?angle.setFromAxisAngle(up,ry):identity,scale.set(w,h,d))
 }
 function ball(col,x,y,z,w,h,d){
   add(smooth?sphereShape:pebbleShape,col,x,y,z,identity,scale.set(w,h,d))
 }
 function pole(col,a,b,r){
   from.fromArray(a);to.fromArray(b);dir.subVectors(to,from)
   scale.set(r,dir.length(),r)
   angle.setFromUnitVectors(up,dir.normalize())
   from.lerp(to,.5)
   add(poleShape,col,from.x,from.y,from.z,angle,scale)
 }
 function face(col,...xyz){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   add(g,col,0,0,0)
 }
 function finish(){
   const geo=mergeGeometries(parts)
   parts.length=0
   if(!smooth&&!unshaded)geo.computeVertexNormals()
   const obj=new T.Mesh(indexBatch(geo),mat)
   parent.add(obj)
   return obj
 }
 return {box,ball,pole,face,put,finish}
}
