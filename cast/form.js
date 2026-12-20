import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const {PI, sin, cos, pow, exp, abs, sqrt, max, min}=Math
export const mix=(a,b,t)=>a+(b-a)*t
export const clamp=x=>max(0,min(1,x))
export const bell=(x,r)=>exp(-x*x/(r*r))
export const v=(...p)=>new T.Vector3(...p)
export const tint=c=>new T.Color(c)
export function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group()
  g.name=name;g.position.set(x,y,z);parent.add(g)
  return g
}

// Cubic cross sections. Each row is height, half width, front, back.
export function sections(rows){
  return y=>{
    let i=1
    while(i<rows.length-1 && rows[i][0]<y)i++
    const a=rows[i-1],b=rows[i],p=rows[max(0,i-2)],q=rows[min(rows.length-1,i+1)]
    const d=b[0]-a[0],t=clamp((y-a[0])/d)
    return [1,2,3].map(j=>mix(a[j],b[j],t*t*(3-2*t))+
      t*(1-t)*d*((1-t)*(b[j]-p[j])/(b[0]-p[0])-t*(q[j]-a[j])/(q[0]-a[0])))
  }
}

export function sculpt(parent){
  const paints=new Map()
  function put(geo,paint){
    const key=paint?.isMaterial?paint:paint===null?'paint':paint
    if(!paints.has(key))paints.set(key,paint?.isMaterial?paint:
      new T.MeshStandardMaterial({color:paint??0xffffff,vertexColors:paint===null,roughness:.82,side:T.DoubleSide}))
    const obj=new T.Mesh(geo,paints.get(key))
    parent.add(obj)
    obj.castShadow=!obj.material.transparent;obj.receiveShadow=true
    return obj
  }
  // The final column can share its normals with the first, keeping a closed seam.
  function patch(nx,ny,fn,c,wrap=false){
    const pos=[],uv=[],idx=[],rgb=[]
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,w=j/ny,[x,y,z,color,s=u,t=w]=fn(u,w)
      pos.push(x,y,z);uv.push(s,t)
      if(color)rgb.push(color.r,color.g,color.b)
      if(i<nx&&j<ny){
        const a=i+j*(nx+1),b=a+nx+1
        idx.push(a,a+1,b,b,a+1,b+1)
      }
    }
    const g=new T.BufferGeometry()
    for(const [k,a,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
      if(a.length)g.setAttribute(k,new T.Float32BufferAttribute(a,n))
    g.setIndex(idx);g.computeVertexNormals()
    if(wrap){
      const n=g.attributes.normal
      for(let j=0;j<=ny;j++){
        const a=j*(nx+1),b=a+nx
        const p=v().fromBufferAttribute(n,a).add(v().fromBufferAttribute(n,b)).normalize()
        n.setXYZ(a,p.x,p.y,p.z);n.setXYZ(b,p.x,p.y,p.z)
      }
    }
    return put(g,rgb.length?null:c)
  }
  function oval(x,y,z,a,b,d,c,angle=0,detail=20){
    const obj=put(new T.SphereGeometry(1,detail,max(8,detail*.65|0)),c)
    obj.scale.set(a,b,d);obj.position.set(x,y,z);obj.rotation.z=angle
    return obj
  }
  function line(points,r,c,depth=1,steps=points.length*4,sides=9){
    const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)))
    const radii=typeof r==='number'?()=>r:r
    let side
    const rings=[]
    for(let i=0;i<=steps;i++){
      const t=i/steps,dir=curve.getTangent(t)
      if(!side)side=abs(dir.z)>.94?v(1,0,0):v(0,0,1).cross(dir).normalize()
      const out=v().crossVectors(dir,side).normalize()
      side=v().crossVectors(out,dir).normalize()
      rings.push([curve.getPoint(t),side,out,radii(t)])
    }
    return patch(sides,steps,(u,t)=>{
      const [p,a,b,R]=rings[Math.round(t*steps)]
      return p.clone().addScaledVector(a,R*cos(2*PI*u)).addScaledVector(b,R*depth*sin(2*PI*u)).toArray()
    },c,true)
  }
  function loft(rows,c,shape,around=64,high=40){
    const at=sections(rows)
    return patch(around,high,(u,t)=>{
      const y=mix(rows[0][0],rows.at(-1)[0],t),[w,f,b]=at(y),a=(u-.5)*2*PI
      const x=w*sin(a),z=mix(b,f,.5+.5*cos(a))
      return shape?shape(x,y,z,a,w,f,b):[x,y,z]
    },c,true)
  }
  return {put,patch,oval,line,loft}
}

// Collapse static parts inside each editable group, keeping the separate pivots.
export function compact(root){
  const bins=new Map()
  for(const o of root.children.slice()){
    if(o.isGroup){compact(o);continue}
    if(!o.isMesh||o.material.map||o.material.transparent)continue
    o.updateMatrix()
    const m=o.material
    const k=m.vertexColors?'rgb':m.metalness+'-'+m.roughness
    if(!bins.has(k))bins.set(k,[])
    const batch=bins.get(k)
    if(!m.vertexColors){
      const a=new Float32Array(o.geometry.attributes.position.count*3)
      for(let i=0;i<a.length;i+=3)m.color.toArray(a,i)
      o.geometry.setAttribute('color',new T.BufferAttribute(a,3))
    }
    batch.push(o.geometry.applyMatrix4(o.matrix))
    root.remove(o)
    if(!batch.mat){batch.mat=m.clone();batch.mat.vertexColors=true;batch.mat.color.set(0xffffff)}
    m.dispose()
  }
  for(const parts of bins.values()){
    const mesh=new T.Mesh(mergeGeometries(parts),parts.mat)
    mesh.castShadow=mesh.receiveShadow=true
    root.add(mesh)
    parts.forEach(p=>p.dispose())
  }
}
export function canvasMaterial(w,h,draw){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  draw(el.getContext('2d'),w,h)
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.78,side:T.DoubleSide})
}
