import * as T from 'three'
import {cloth} from '../physics/cloth.js'
import {V} from './kit.js'

// Sample the same continuous cloth for both the terry surface and its hems.
const nx=28,nz=13
function basis(t,n){
  const x=t*n,i=Math.min(n-1,Math.floor(x)),s=x-i
  return {at:[Math.max(0,i-1),i,i+1,Math.min(n,i+2)],
    w:[-.5*s*(1-s)**2,1-2.5*s*s+1.5*s**3,.5*s+2*s*s-1.5*s**3,-.5*s*s*(1-s)]}
}
function binding(u,v){
  const a=basis(u,nx),b=basis(v,nz)
  const indices=new Uint16Array(16),weights=new Float32Array(16)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    indices[i*4+j]=3*(a.at[i]+b.at[j]*(nx+1))
    weights[i*4+j]=a.w[i]*b.w[j]
  }
  return {indices,weights}
}
function sample(p,{indices,weights},out){
  let x=0,y=0,z=0
  for(let i=0;i<16;i++){
    const a=indices[i],w=weights[i]
    x+=w*p[a];y+=w*p[a+1];z+=w*p[a+2]
  }
  return out.set(x,y,z)
}

export function bindFabric(obj){
  const {sheet,width,depth,drape}=obj.userData.fabric
  const {widthSegments:w,heightSegments:h}=sheet.geometry.parameters
  const vertices=Array.from({length:(w+1)*(h+1)},(_,i)=>binding((i%(w+1))/w,Math.floor(i/(w+1))/h))
  const pieces=[sheet,...obj.children.filter(m=>m.userData.hem)].map(m=>{
    const geo=m.geometry,attr=geo.attributes.position
    attr.setUsage(T.DynamicDrawUsage)
    const item={geo,attr,original:attr.array.slice(),normals:geo.attributes.normal.array.slice()}
    if(m!==sheet){
      const {path,tubularSegments:n}=geo.parameters
      item.rings=Array.from({length:n+1},(_,i)=>binding(...m.userData.hem(path.getUtoTmapping(i/n))))
      item.centers=item.rings.map(()=>V())
    }
    return item
  })
  const initial=new Float32Array((nx+1)*(nz+1)*3)
  for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++)initial.set(drape(x/nx,z/nz),(x+z*(nx+1))*3)
  const v=V(),tangent=V(),normal=V(),binormal=V(),start=V()
  function skin(p,blend){
    for(const {geo,attr,original,rings,centers} of pieces){
      if(!rings){
        for(let i=0;i<vertices.length;i++){
          sample(p,vertices[i],v)
          attr.setXYZ(i,v.x,v.y,v.z)
        }
      }else{
        const {radialSegments:s,radius}=geo.parameters
        for(let i=0;i<rings.length;i++)sample(p,rings[i],centers[i])
        for(let i=0;i<rings.length;i++){
          tangent.subVectors(centers[Math.min(rings.length-1,i+1)],centers[Math.max(0,i-1)]).normalize()
          if(i===0)normal.set(0,Math.abs(tangent.y)<.9?1:0,Math.abs(tangent.y)<.9?0:1)
          binormal.crossVectors(tangent,normal).normalize()
          normal.crossVectors(binormal,tangent).normalize()
          for(let j=0;j<=s;j++){
            const a=j/s*Math.PI*2
            v.copy(centers[i]).addScaledVector(normal,-radius*Math.cos(a)).addScaledVector(binormal,radius*Math.sin(a))
            attr.setXYZ(i*(s+1)+j,v.x,v.y,v.z)
          }
        }
      }
      if(blend<1)for(let i=0;i<original.length;i++)attr.array[i]=original[i]+(attr.array[i]-original[i])*blend
      attr.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
      if(geo.boundingBox)geo.computeBoundingBox()
    }
  }
  function nearest(p,point){
    let index=0,best=Infinity
    for(let i=0;i<p.length;i+=3){
      const d=v.fromArray(p,i).distanceToSquared(point)
      if(d<best){best=d;index=i/3}
    }
    return index
  }
  function restore(){
    for(const {geo,attr,original,normals} of pieces){
      attr.copyArray(original);attr.needsUpdate=true
      geo.attributes.normal.copyArray(normals);geo.attributes.normal.needsUpdate=true
      geo.computeBoundingSphere()
      if(geo.boundingBox)geo.computeBoundingBox()
    }
  }
  return function hold(point){
    const shoulders=obj.userData.fabric.shoulders
    const pin=shoulders?6:nearest(initial,point||V(0,.12,0))
    const support=shoulders?nx-6:undefined
    const body=cloth({cols:nx+1,rows:nz+1,width:width*1.06,depth:depth*1.04,initial,pin,support})
    const {positions:p,grip,span}=body
    const anchor=V().fromArray(initial,grip)
    const offset=shoulders?V(-anchor.x,0,0):V()
    anchor.add(offset)
    let pulling=false,instant=false
    function target(world){
      return obj.worldToLocal(world.clone()).sub(v.fromArray(p,grip))
    }
    return {anchor,span,restore,
      grab(world){
        const t=target(world)
        const i=nearest(p,start.copy(t).add(v.fromArray(p,grip)))
        body.pull(i,t.x,t.y,t.z);pulling=true
      },
      drag(world){
        const t=target(world)
        body.move(t.x,t.y,t.z)
      },
      release(){if(pulling)body.release();pulling=false},
      kick(delta){
        delta.applyQuaternion(obj.parent.quaternion.clone().invert()).clampLength(0,.85)
        body.impulse(delta.x,delta.y,delta.z)
      },
      tick(dt,f,reduced){
        if(f===1&&body.sleeping)return false
        if(reduced&&!instant){
          for(let i=1;i<=22;i++)body.tick(.05,Math.min(1,i/10))
          instant=true
        }
        const active=body.tick(dt,f)
        skin(p,Math.min(1,3*f))
        obj.position.copy(anchor).lerp(v.fromArray(p,grip).add(offset),Math.min(1,3*f)).negate()
        return active
      }
    }
  }
}
