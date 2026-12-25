import {normalView,positionViewDirection,mix,vec3,vec4,diffuseColor,output,smoothstep} from 'three/tsl'
import {keyView} from './finish.js'
import * as T from 'three/webgpu'
import {indexBatch} from './geometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const up=new T.Vector3(0,1,0)
const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
export const cast=new T.MeshPhongNodeMaterial({vertexColors:true,side:T.DoubleSide,specular:0x262533,shininess:33})
// Keep a soft key on the characters, with cool reflected sky on their
// silhouettes and warm bounce from the paving under their chins.
const edge=normalView.dot(positionViewDirection).saturate().oneMinus()
const bounce=mix(vec3(.77,.8,1),vec3(1.09,1.04,.97),smoothstep(-.32,.42,normalView.dot(keyView)))
const reflected=diffuseColor.rgb.mul(vec3(.18,.075,.035)).mul(normalView.y.negate().max(0))
const rim=mix(vec3(.035,.06,.12),vec3(.37,.34,.23),smoothstep(-.5,.9,normalView.y)).mul(edge).mul(edge)
cast.outputNode=vec4(output.rgb.mul(bounce).add(reflected).add(rim),1)
export const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})

// Cache primitive templates. A level contains hundreds of copies of the
// same stone, leaf, flower or pole. Only the transformed data is per scene.
const sphereShape=new T.SphereGeometry(1,16,12).toNonIndexed()
const detailShape=new T.SphereGeometry(1,9,6).toNonIndexed()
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
 const unshaded=mat===unlit||mat.fragmentNode!=null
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
   add(smooth?(Math.max(w,h,d)<5?detailShape:sphereShape):pebbleShape,col,x,y,z,identity,scale.set(w,h,d))
 }
 // Smooth elliptical sections [height, x radius, z radius, optional x offset].
 // The first and last rings tuck into adjacent parts or close at zero.
 function loft(col,sections,x=0,y=0,z=0,rz=0){
   const pts=[],indices=[],n=14
   for(const [h,w,d,c=0] of sections){
    const row=pts.length/3
    for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n
     pts.push(c+w*Math.cos(a),h,d*Math.sin(a))
     if(row){
      const u=row+i,v=row+(i+1)%n
      indices.push(u-n,u,v,v,v-n,u-n)
     }
    }
   }
   const shape=new T.BufferGeometry()
   shape.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   shape.setIndex(indices)
   shape.computeVertexNormals()
   put(shape,col,x,y,z,0,0,rz)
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
 return {box,ball,pole,face,put,loft,finish}
}
