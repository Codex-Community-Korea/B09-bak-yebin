import {hatch} from './steelwork.js'
import * as T from 'three'
import {PI} from '../shower/kit.js'

// Door-local +Z faces the player. Only the leaf and the latch turn.
export function doorway(k,m,parent,x,z,yaw,label,action,barred=false){
  const {box,group,rod,ball,sign,batch}=k
  const {steel,chrome,dark}=m
  const frame=k.action(group(parent,x,0,z,yaw),action)
  const hinge=group(frame,.557,0,.117)
  const panel=group(hinge,-.557,0,-.031)
  const lever=group(panel,-.438,1.045,barred?.207:.131)
  // Keep each moving part out of the static geometry batch.
  hinge.userData.action=lever.userData.action=action
  for(const s of [-1,1]){
    box(frame,steel,s*.606,1.17,.064,.08,2.34,.158,.006)
    box(frame,dark,s*.572,1.14,.045,.029,2.28,.058,.006)
    for(let y of [.22,1.13,2.036])ball(frame,chrome,s*.613,y,.146,.008)
  }
  for(const y of [.27,1.12,2.02]){
    rod(frame,chrome,[.557,y-.097,.117],[.557,y+.097,.117],.021)
    box(panel,steel,.515,y,.034,.086,.093,.012,.003)
    for(const s of [-1,1]){
      const yy=y+s*.029
      rod(panel,steel,[.493,yy,.04],[.493,yy,.042],.006,.005,24)
      box(panel,dark,.493,yy,.042,.008,.0013,.0005).rotation.z=yy*7
      k.ring(frame,m.rubber,.557,y+s*.05,.117,.021,.0016,PI/2)
    }
  }
  box(frame,steel,0,2.31,.06,1.29,.079,.147,.006)
  box(frame,steel,0,.009,.071,1.2,.018,.19,.004)
  box(panel,m.panel,0,1.142,0,1.117,2.25,.057,.009)
  box(panel,steel,0,.136,.035,1.08,.207,.014,.003)
  for(const side of [-1,1])for(const y of [.063,.21])ball(panel,chrome,.48*side,y,.045,.008)
  box(panel,dark,0,1.61,.044,.83,.4,.045)
  hatch(k,m,panel,barred,label)
  for(let j=-3;j<4;j++)box(panel,dark,j*.104,1.61,.083,.018,.36,.025)
  if(barred)for(let j=-5;j<=5;j++)rod(panel,steel,[j*.099,.04,.114],[j*.099,2.26,.114],.017)
  const face=barred?.14:.034
  box(panel,dark,0,2.049,face-.003,.724,.171,.0055,.002)
  sign(panel,0,2.049,face,.72,.167,[label],'#193a38','#e7d8b9')
  for(const x of [-.337,.337]){
    rod(panel,steel,[x,2.049,face],[x,2.049,face+.0025],.006,.005,18)
    box(panel,dark,x,2.049,face+.0026,.007,.0011,.0004).rotation.z=x>0?.57:-.34
  }
  box(panel,steel,-.438,1.012,.046,.097,.225,.028,.009)
  rod(panel,chrome,[-.438,1.045,.057],[-.438,1.045,lever.position.z],.023)
  rod(lever,chrome,[0,0,0],[.201,0,0],.019)
  ball(lever,chrome,.2,0,0,.019)
  rod(panel,dark,[-.438,.965,.059],[-.438,.965,.066],.014)
  batch(lever);batch(hinge);batch(frame)
  frame.userData.door={hinge,lever}
  return frame
}

// Upload the entrance geometry, lights and materials offscreen before the
// latch moves. Use a wider lens to cover the full approach and first step.
export async function warmEntrance(renderer,world,frame){
  const eye=new T.PerspectiveCamera(86,2,.04,55)
  eye.position.copy(frame.localToWorld(new T.Vector3(0,1.57,.23)))
  eye.lookAt(frame.localToWorld(new T.Vector3(0,1.48,1)))
  const target=new T.WebGLRenderTarget(32,16,{type:T.HalfFloatType})
  // Compile for the same linear output used by the door and room passes.
  // Restore the canvas before yielding to gameplay.
  renderer.setRenderTarget(target)
  const ready=renderer.compileAsync(world.scene,eye)
  renderer.setRenderTarget(null)
  await ready
  const dirty=renderer.shadowMap.needsUpdate
  try{
    renderer.shadowMap.needsUpdate=true
    renderer.setRenderTarget(target)
    renderer.render(world.scene,eye)
  }finally{
    renderer.setRenderTarget(null)
    renderer.shadowMap.needsUpdate=dirty
    target.dispose()
  }
}

export const sillZ=.086,entryZ=.212

// Draw the actual location beyond the threshold from the corresponding eye.
// Its own entrance is behind the near clip plane, so the two doors never overlap.
export function passage(renderer,source,destination,next){
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType})
  const size=new T.Vector2(),eye=new T.PerspectiveCamera()
  const material=new T.ShaderMaterial({
    uniforms:{viewMap:{value:target.texture},size:{value:size}},
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D viewMap;uniform vec2 size;void main(){gl_FragColor=texture2D(viewMap,gl_FragCoord.xy/size);}'
  })
  const opening=new T.Mesh(new T.PlaneGeometry(1.134,2.28),material)
  opening.position.set(0,1.149,.051)
  source.add(opening)
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),PI)
  const rotation=destination.getWorldQuaternion(new T.Quaternion()).multiply(q)
    .multiply(source.getWorldQuaternion(new T.Quaternion()).invert())
  let first=true
  return {
    draw(camera){
      renderer.getDrawingBufferSize(size)
      target.setSize(size.x,size.y)
      eye.copy(camera)
      source.worldToLocal(eye.position)
      // Match the arrival eye when the source camera reaches the sill.
      eye.position.z-=sillZ+entryZ
      eye.near=Math.max(.04,eye.position.z+.215)
      eye.position.applyQuaternion(q)
      destination.localToWorld(eye.position)
      eye.quaternion.premultiply(rotation)
      eye.updateProjectionMatrix()
      renderer.shadowMap.needsUpdate=first;first=false
      renderer.setRenderTarget(target)
      renderer.render(next.scene,eye)
      renderer.setRenderTarget(null)
    },
    dispose(){
      opening.removeFromParent();material.dispose();opening.geometry.dispose();target.dispose()
    }
  }
}
