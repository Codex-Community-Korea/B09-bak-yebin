import {wornPrint} from '../markings.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const V=(...xyz)=>new T.Vector3(...xyz)
export const PI=Math.PI, {sin,cos,exp,pow,abs}=Math
let sharedMaps
export function kit(scene){
  const resources=new Set(),cache=new Map(),palette=new Map()
  const actions=new Map(),joints=new Map(),flows=[]
  function action(o,key){
    o.userData.action=key
    actions.set(key,o)
    return o
  }
  function joint(o,key,axis,open,closed=0){
    action(o,key)
    o.rotation[axis]=closed
    joints.set(key,{o,axis,open,closed,value:0})
    return o
  }
  let seed=1001
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function keep(o){resources.add(o);return o}
  function mat(color,roughness=.57,metalness=0,options={}){
    return keep(new T.MeshStandardMaterial({color,roughness,metalness,...options}))
  }
  function basic(color,intensity=1){
    return keep(new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity)}))
  }
  function texture(w,h,draw,linear=false){
    const c=document.createElement('canvas');c.width=w;c.height=h
    draw(c.getContext('2d'),w,h)
    const t=keep(new T.CanvasTexture(c))
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
    if(!linear)t.colorSpace=T.SRGBColorSpace
    return t
  }
  // Every room starts with the same maps. Resume the random sequence at
  // the same point so reusing them never changes the room's details.
  function surfaceMaps(create){
    if(!sharedMaps){
      const maps=create({rnd,texture})
      for(const map of Object.values(maps))resources.delete(map)
      sharedMaps={maps,seed}
    }
    seed=sharedMaps.seed
    return sharedMaps.maps
  }
  function stock(key,create){
    if(!cache.has(key))cache.set(key,keep(create()))
    return cache.get(key)
  }
  function mesh(p,g,m,x=0,y=0,z=0){
    if(!m.isMaterial){
      if(!palette.has(m))palette.set(m,mat(m))
      m=palette.get(m)
    }
    const o=new T.Mesh(keep(g),m)
    o.position.set(x,y,z);o.castShadow=!m.isMeshBasicMaterial&&!m.transparent;o.receiveShadow=!m.isMeshBasicMaterial
    p.add(o);return o
  }
  function group(p,x=0,y=0,z=0,angle=0){
    const o=new T.Group();o.position.set(x,y,z);o.rotation.y=angle;p.add(o);return o
  }
  function box(p,m,x,y,z,w,h,d,r=0,n=1){
    const geo=stock(['b',w,h,d,r,n].join(),()=>r?new RoundedBoxGeometry(w,h,d,n,r):new T.BoxGeometry(w,h,d))
    return mesh(p,geo,m,x,y,z)
  }
  function plane(p,m,x,y,z,w,h,rx=0,ry=0){
    const o=mesh(p,stock('p'+w+','+h,()=>new T.PlaneGeometry(w,h)),m,x,y,z)
    o.rotation.set(rx,ry,0);o.castShadow=false;return o
  }
  function ball(p,m,x,y,z,a,b=a,c=a,n=20){
    const o=mesh(p,stock('s'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.66))),m,x,y,z)
    o.scale.set(a,b,c);return o
  }
  function rod(p,m,a,b,r,end=r,n=16){
    const dir=V(...b).sub(V(...a)),l=dir.length()
    const g=stock(['c',r,end,n].join(),()=>new T.CylinderGeometry(end,r,1,n))
    const o=mesh(p,g,m,...a);o.position.addScaledVector(dir,.5)
    o.scale.y=l;o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return o
  }
  function curve(p,m,points,r,steps=24,sides=9){
    return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),steps,r,sides),m)
  }
  function ring(p,m,x,y,z,r,t,rx=0,ry=0,n=36){
    const g=stock(['r',r,t,n].join(),()=>new T.TorusGeometry(r,t,8,n))
    const o=mesh(p,g,m,x,y,z);o.rotation.set(rx,ry,0);return o
  }
  function surface(p,m,w,h,fn){
    const geo=new T.PlaneGeometry(1,1,w,h),a=geo.attributes.position
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)a.setXYZ(j*(w+1)+i,...fn(i/w,j/h))
    geo.computeVertexNormals()
    return mesh(p,geo,m)
  }
  const signs=new Map()
  function sign(p,x,y,z,w,h,lines,bg,fg,ry=0){
    const key=[w,h,lines[0],bg,fg].join(':')
    if(!signs.has(key)){
      const width=lines[0]==='공동 샤워실'&&w>.7?1536:896
      const map=texture(width,Math.round(width*h/w),(c,W,H)=>wornPrint(c,W,H,lines[0],bg,fg))
      map.wrapS=map.wrapT=T.ClampToEdgeWrapping
      signs.set(key,mat(0xffffff,.73,.025,{map,bumpMap:map,bumpScale:.00009}))
    }
    return plane(p,signs.get(key),x,y,z,w,h,0,ry)
  }
  function print(p,x,y,z,w,h,lines,bg='#e7e1ca',fg='#263331',ry=0,rx=0){
    const width=Math.min(768,Math.round(1152*w/h))
    const map=texture(width,Math.round(width*h/w),(c,W,H)=>{
      c.fillStyle=bg;c.fillRect(0,0,W,H)
      c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(10,10,W-20,H-20)
      c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
      const step=(H-32)/lines.length
      lines.forEach((line,i)=>{
        c.font=Math.round(step*(i?.66:.78))+'px ChosunGu,sans-serif'
        c.fillText(line,W/2,16+step*(i+.53),W-60)
      })
      for(let i=0;i<900;i++){c.fillStyle='rgba(77,60,30,.13)';c.fillRect(rnd()*W,rnd()*H,rnd()*5,1+rnd()*3)}
    })
    map.wrapS=map.wrapT=T.ClampToEdgeWrapping
    return plane(p,mat(0xffffff,.48,0,{map}),x,y,z,w,h,rx,ry)
  }
  const shadow=keep(new T.MeshBasicMaterial({map:texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#021117c9');g.addColorStop(.38,'#01090870');g.addColorStop(1,'#01090800')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  }),transparent:true,depthWrite:false}))
  function shade(p,x,z,w,d,y=.002){
    const o=plane(p,shadow,x,y,z,w,d,-PI/2);o.renderOrder=1;o.userData.contact=true;return o
  }
  // Batch immutable pieces per material within a fixture, retaining its local frame.
  function batch(root){
    const batches=new Map()
    root.updateWorldMatrix(true,true)
    const inv=root.matrixWorld.clone().invert()
    root.traverse(o=>{
      if(!o.isMesh||o.isReflector||o.material.transparent)return
      for(let a=o;a!==root;a=a.parent)if(a.userData.action)return
      if(!batches.has(o.material))batches.set(o.material,[])
      batches.get(o.material).push(o)
    })
    for(const [m,list] of batches){
      if(list.length<2)continue
      const shapes=list.map(o=>{
        const g=o.geometry.index?o.geometry.toNonIndexed():new T.BufferGeometry().copy(o.geometry)
        o.removeFromParent()
        return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
      })
      mesh(root,mergeGeometries(shapes),m).castShadow=list.some(o=>o.castShadow)
      shapes.forEach(g=>g.dispose())
    }
  }
  return {surfaceMaps,actions,joints,action,joint,flows,rnd,mat,basic,texture,mesh,box,group,ball,rod,curve,plane,ring,surface,print,sign,shade,batch,keep,
    dispose(){for(const item of resources)item.dispose();resources.clear()}}
}
