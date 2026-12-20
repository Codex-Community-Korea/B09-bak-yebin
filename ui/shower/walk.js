import * as T from 'three'
import {shots} from './index.js'
import {screens,fixtures} from './room.js'

const obstacles=[...screens,...fixtures,[0,4.13,.34,5.19]]
const partitions=screens.map(([x,z,X,Z])=>new T.Box3(new T.Vector3(x,0,z),new T.Vector3(X,2.16,Z)))
const ray=new T.Ray(),hit=new T.Vector3()

export function walk(start,blocked,layout,step){
  const poses=layout?.poses||shots
  const bounds=layout?.bounds||[[0,0,9,5.6]]
  const solids=layout?.obstacles||obstacles
  const keys=new Set()
  const eye=new T.PerspectiveCamera()
  let last=0
  function reset(name='entry'){
    const [point,target,fov]=poses[name]
    eye.position.set(...point)
    eye.rotation.order='YXZ'
    eye.lookAt(...target)
    eye.fov=fov;eye.zoom=1;keys.clear()
  }
  reset(start)
  function move(now){
    if(!keys.size)return false
    const speed=T.MathUtils.clamp((now-last)*.001,0,.05)*(layout?.speed||2.3)
    last=now
    const right=keys.has('ArrowRight')-keys.has('ArrowLeft')
    const ahead=keys.has('ArrowUp')-keys.has('ArrowDown')
    const pos=eye.position,y=eye.rotation.y
    const s=speed/Math.max(1,Math.hypot(right,ahead))
    const dx=(right*Math.cos(y)-ahead*Math.sin(y))*s,dz=(-ahead*Math.cos(y)-right*Math.sin(y))*s
    const clear=(a,b)=>bounds.some(([x,z,X,Z])=>a>x+.17&&b>z+.17&&a<X-.17&&b<Z-.17)&&!blocked(a,b)&&!solids.some(([x,z,X,Z])=>
      a>x-.19&&a<X+.19&&b>z-.19&&b<Z+.19)
    const x=pos.x,z=pos.z
    if(clear(pos.x+dx,pos.z))pos.x+=dx
    if(clear(pos.x,pos.z+dz))pos.z+=dz
    step?.(Math.hypot(pos.x-x,pos.z-z),now,pos,ahead)
    eye.position.y=Math.min(1.62,eye.position.y+speed*.34)
    return true
  }
  function visible(p){
    if(layout)return layout.visible(p,eye.position)
    ray.origin.copy(eye.position)
    ray.direction.subVectors(p,eye.position).normalize()
    return !partitions.some(b=>ray.intersectBox(b,hit)&&hit.distanceTo(eye.position)+.046<p.distanceTo(eye.position))
  }
  function aim(camera,id,step,photo){
    const ratio=innerWidth/innerHeight,portrait=innerWidth<740&&ratio<1
    if(id){
      const [pos,target,fov]=poses[id===2&&step?'corner':id]
      camera.position.set(...pos);camera.lookAt(...target)
      camera.fov=fov
      camera.zoom=photo?Math.min(1,ratio*1.1):portrait?Math.min(.47,ratio*.79):Math.min(.93,ratio*.596)
    }else{
      camera.position.copy(eye.position);camera.quaternion.copy(eye.quaternion)
      camera.fov=eye.fov;camera.zoom=eye.zoom*(portrait?.82:1)
    }
  }
  return {reset,aim,visible,move,
    key(code){if(!keys.size)last=performance.now()-12;keys.add(code)},
    release(code){if(code)keys.delete(code);else keys.clear()},
    look(dx,dy){
      eye.rotation.y-=dx
      eye.rotation.x=T.MathUtils.clamp(eye.rotation.x-dy,-1.51,1.47)
    },
    zoom(value){eye.zoom=value}
  }
}
