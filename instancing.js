import * as T from 'three'

// One draw for the contact shadows, one for the sling and release streaks.
// Keep depth, blending and colour identical to the separate meshes.
export function makeInstances(scene,tilt){
  const transform=new T.Object3D(),tint=new T.Color()
  const bands=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,12),new T.MeshBasicMaterial(),17)
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
    varying vec2 v;
    void main(){
      v=uv*2.-1.;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    varying vec2 v;
    void main(){
      float r=dot(v,v);
      float a=.31*exp(-3.9*r)+.39*exp(-11.*r);
      gl_FragColor=vec4(.065,.027,.099,a);
    }`
  }),20)
  for(const mesh of [bands,shadows]){
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
  }
  bands.setColorAt(0,tint)
  bands.instanceColor.setUsage(T.DynamicDrawUsage)
  function reset(){
    bands.count=shadows.count=0
    bands.instanceMatrix.needsUpdate=shadows.instanceMatrix.needsUpdate=true
    bands.instanceColor.needsUpdate=true
  }
  function shadow(x,y,w){
    transform.position.set(x,1-y,0)
    transform.rotation.set(-Math.PI/2+tilt,0,0)
    transform.scale.set(w*1.48,w*1.12,1)
    transform.updateMatrix()
    shadows.setMatrixAt(shadows.count++,transform.matrix)
  }
  function band(x1,y1,x2,y2,r,color,z){
    transform.position.set((x1+x2)*.5,-(y1+y2)*.5,z)
    transform.rotation.set(0,0,Math.atan2(x2-x1,y2-y1))
    transform.scale.set(r,Math.hypot(x2-x1,y2-y1),r)
    transform.updateMatrix()
    bands.setColorAt(bands.count,tint.setHex(color))
    bands.setMatrixAt(bands.count++,transform.matrix)
  }
  return {reset,shadow,band}
}
