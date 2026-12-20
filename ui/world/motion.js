import * as T from 'three'
import {passage,sillZ,entryZ} from './door.js'

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {lerp,clamp}=T.MathUtils
const smooth=t=>t*t*(3-2*t)
const phase=(t,a,b)=>smooth(clamp((t-a)/(b-a),0,1))
const point=(frame,x,y,z)=>frame.localToWorld(new T.Vector3(x,y,z))
const facing=(eye,at)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,at,new T.Vector3(0,1,0)))
const vfov=eye=>eye.getEffectiveFOV()
function lens(camera,degrees,x=0,y=0){
  camera.zoom=1;camera.fov=degrees
  camera.setViewOffset(innerWidth,innerHeight,x*innerWidth,y*innerHeight,innerWidth,innerHeight)
}

// Interpolate the angle and radius separately so a rear approach never cuts through a face.
export function conversation(camera,actor,enter){
  if(reduced.matches)return
  const start=camera.clone(),at=actor.clone()
  at.y+=.12
  const offset=start.position.clone().sub(at)
  const before=Math.atan2(offset.x,offset.z),radius=Math.hypot(offset.x,offset.z)
  const time=performance.now()
  return now=>{
    const t=clamp((now-time)/(enter?620:440),0,1)
    if(t>=1)return false
    const f=smooth(t)
    const dest=camera.position.clone().sub(at)
    const after=Math.atan2(dest.x,dest.z)
    const delta=Math.atan2(Math.sin(after-before),Math.cos(after-before))
    const angle=before+f*delta
    const r=lerp(radius,Math.hypot(dest.x,dest.z),f)+Math.sin(Math.PI*f)*Math.abs(delta)*.08
    camera.position.set(at.x+r*Math.sin(angle),lerp(start.position.y,camera.position.y,f),at.z+r*Math.cos(angle))
    const a=start.position.clone().add(new T.Vector3(0,0,-start.position.distanceTo(at)).applyQuaternion(start.quaternion)).sub(at)
    const b=dest.clone().add(new T.Vector3(0,0,-dest.length()).applyQuaternion(camera.quaternion))
    const look=at.clone().add(a.lerp(b,f))
    camera.quaternion.copy(facing(camera.position,look))
    lens(camera,lerp(vfov(start),vfov(camera),f),
      lerp(start.view.offsetX/start.view.width,camera.view.offsetX/innerWidth,f),
      lerp(start.view.offsetY/start.view.height,camera.view.offsetY/innerHeight,f))
    return true
  }
}

// A late frame must not jump past the swing or snap the view into the room.
function doorClock(){
  let last,elapsed=0
  return now=>{
    elapsed+=clamp(now-(last??now),0,48)
    last=now
    return elapsed
  }
}

export function crossing({camera,renderer,sound,source,destination,next,from,map}){
  const {hinge,lever}=source.userData.door
  let threshold
  const distance=source.worldToLocal(from.position.clone()).z
  // Leave room for the outward swing without pulling a nearby player
  // all the way back to the same mark on every click.
  const align=point(source,-.113,1.54,clamp(distance,1.32,1.55))
  const sill=point(source,0,1.568,sillZ)
  const axis=facing(align,point(source,-.113,1.54,0))
  const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.10)
  const approach=axis.clone().multiply(tilt)
  const gap=from.position.distanceTo(align)
  const turn=from.quaternion.angleTo(approach)
  const cut=map||gap>4.2||turn>1.95
  const reach=cut?330:clamp(245+Math.max(gap*108,turn*195),290,560)
  const canvas=renderer.domElement
  const push=innerWidth<innerHeight?74:64
  const elapsed=doorClock()
  let sounded=false,steps=0
  return now=>{
    const t=elapsed(now),open=t-reach
    if(reduced.matches||open>=770){
      canvas.style.opacity=''
      threshold?.dispose()
      hinge.rotation.y=lever.rotation.z=0
      return false
    }
    const line=phase(t,0,reach+30)
    const down=phase(open,-165,15)-phase(open,95,290)
    const swing=phase(open,0,520)
    const stride=phase(open,245,810)
    if(cut){
      canvas.style.opacity=1-phase(t,0,130)+phase(t,130,315)
      if(t<130)camera.copy(from)
    }
    if(!cut||t>=130){
      camera.position.copy(from.position).lerp(align,cut?1:line).lerp(sill,stride)
      camera.quaternion.slerpQuaternions(from.quaternion,approach,cut?1:line)
      camera.quaternion.slerp(axis,phase(open,-40,420))
      lens(camera,lerp(vfov(from),push,cut?1:line))
    }
    if(open>=-30&&!sounded){sounded=true;sound('latch')}
    if(steps<2&&stride>=(steps===0 ? .17 : .9)){
      sound('step')
      steps++
    }
    lever.rotation.z=-down*.56
    hinge.rotation.y=swing*1.616
    if(open>=-35){
      threshold??=passage(renderer,source,destination,next)
      threshold.draw(camera)
    }
    if(down||swing>0&&swing<1)renderer.shadowMap.needsUpdate=true
    return true
  }
}

export function arrival(frame){
  const start=point(frame,0,1.568,entryZ)
  const axis=facing(start,point(frame,0,1.568,1))
  const elapsed=doorClock()
  let duration
  return (camera,now)=>{
    // Give a turn into the room more time than a straight step forward.
    duration??=clamp(320+axis.angleTo(camera.quaternion)*150,330,465)
    const t=clamp(elapsed(now)/duration,0,1)
    if(t>=1||reduced.matches)return false
    const f=1-(1-t)**2
    camera.position.lerp(start,1-f)
    camera.quaternion.slerp(axis,1-smooth(t))
    lens(camera,lerp(innerWidth<innerHeight?74:64,vfov(camera),smooth(t)))
    return true
  }
}
