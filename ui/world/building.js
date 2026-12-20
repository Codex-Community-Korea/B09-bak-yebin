import {nightExterior} from './night.js'
import {doorway} from './door.js'
import * as T from 'three'
import {kit,V,PI} from '../shower/kit.js'
import {materials} from '../shower/materials.js'
import {optics} from '../shower/optics.js'

const specs=[
 null,[26,14.5,0x446b69,0x938e80],[7.2,5.6,0x819487,0xb08b61],[11,21.6,0x737b74,0x878172],
 [5.8,5.4,0x536665,0x7c817a],[5.9,7.6,0x96aaa4,0x827971],[4.4,5.6,0x687c7c,0x918e81],
 [5.4,5.6,0x9a8866,0xae9b81],[8,7.7,0x80aaa0,0xa2b3ac]]
export function building(room){
  const [W,D,lower,floor]=specs[room]
  const scene=new T.Scene(),k=kit(scene),m=materials(k,scene,W,D,room===3),root=k.group(scene)
  const {box,group,rod,ring,plane,mat,basic}=k
  const {dark,steel,ivory}=m
  const yard=room===3,windowBay=nightExterior(k,m,scene)
  const paint=m.arch(lower,room===5?.15:0),ground=m.arch(floor,[2,3,6].includes(room)?0:room===5?.24:.44,'floor')
  const trim=mat(0x253639,.48,.23),glow=basic(0xc3e6ff,5.6)
  const obstacles=[],bounds=[],anchors=new Map(),poses={},meta=new Map(),ports={},lamps=[],blades=[],hooks=new Map(),windows=[]
  const layout={poses,bounds,obstacles,speed:room===1||yard?4:2.6,visible:()=>true}
  scene.background=new T.Color(yard?0x203954:0x172d47)
  scene.fog=new T.FogExp2(yard?0x294358:0x263f50,yard?.023:.031)
  scene.environmentIntensity=yard?.25:.225
  const sun=new T.DirectionalLight(yard?0x9ecbfd:0x99d4ff,yard?1.28:room===1?2.55:room===5?3.25:5.8)
  const range=room===1?16:yard?14:6.5
  Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:.1,far:58})
  sun.position.set(W*.5-5,9,-9);sun.target.position.set(W*.5,0,D*.53)
  sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.normalBias=.004;sun.shadow.bias=-.00007
  k.keep(sun.shadow);scene.add(sun,sun.target,new T.HemisphereLight(0x9dc8eb,0xc09270,yard?.48:.31))
  function light(x,y,z,color,power,dist){
    const l=new T.PointLight(color,power,dist,2);l.position.set(x,y,z);scene.add(l);return l
  }
  function spot(pos,target,color,intensity,angle=1){
    const l=new T.SpotLight(color,intensity,18,angle,.8,2)
    l.position.set(...pos);l.target.position.set(...target)
    l.castShadow=true;l.shadow.mapSize.set(1536,1536);l.shadow.bias=-.00012;l.shadow.normalBias=.003
    l.shadow.camera.near=.13;scene.add(l,l.target);k.keep(l.shadow)
  }
  function block(x,z,w,d,angle=0){
    if(Math.abs(Math.sin(angle))>.7)[w,d]=[d,w]
    obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
  }
  function zone(x,z,w,d){
    bounds.push([x,z,x+w,z+d])
    plane(root,ground,x+w/2,0,z+d/2,w,d,-PI/2)
    if(!yard)box(root,m.ceiling,x+w/2,3.34,z+d/2,w,.12,d)
  }
  function lamp(x,z,warm=false,angle=0){
    const g=group(root,x,3.08,z,angle)
    // Lamp banks on separate circuits at 20:00. Keep the unlit tubes in their sockets.
    const levels=[[],[5.2,1.4,4.8,0,6.2,2.1,4.8,3.8,6.6,2.7,5.5],[3.2,1.6,3.6],[],
      [1.9,3.6],[4.1,2.4,1.1,3.2],[.65,1.8],[3.8,1.25],[2.3,1.6,3.6,5.1]]
    const power=levels[room][lamps.length]??5
    lamps.push({x,z,warm,angle,power})
    const tube=power?basic(warm?0xffd093:0xc8efff,.45+power*1.14):ivory
    box(g,trim,0,.041,0,1.46,.069,.266,.014)
    box(g,ivory,0,0,0,1.42,.026,.232,.007)
    for(const s of [-1,1]){
      rod(g,steel,[s*.56,.07,0],[s*.56,.206,0],.012)
      rod(g,tube,[-.64,-.047,s*.058],[.64,-.047,s*.058],.023)
      box(g,trim,s*.67,-.03,0,.06,.088,.202,.012)
    }
    if(power)return light(x,2.81,z,warm?0xffbe7a:0xb1e2f6,power,5.55)
  }
  // Each local wall runs along X, with the room on its +Z side.
  function wall(x,z,len,angle=0,openings=[]){
    const g=group(root,x,0,z,angle)
    function solid(start,end){
      const w=end-start,a=(start+end)/2
      if(w<.001)return
      box(g,paint,a,.68,-.09,w,1.36,.18)
      box(g,m.wall,a,2.32,-.09,w,1.92,.18)
      box(g,trim,a,.071,.005,w,.142,.026)
      box(g,trim,a,1.36,.012,w,.044,.028,.004)
      box(g,ivory,a,1.391,.009,w,.012,.018)
    }
    let end=0
    for(const [a,w,sill=1.7,head=2.89] of openings){
      solid(end,a-w/2);end=a+w/2
      box(g,paint,a,.68,-.09,w,1.36,.18)
      box(g,trim,a,.071,.005,w,.142,.026)
      box(g,trim,a,1.36,.012,w,.044,.028)
      box(g,ivory,a,1.391,.009,w,.012,.018)
      box(g,m.wall,a,(sill+1.36)/2,-.09,w,sill-1.36,.18)
      box(g,m.wall,a,(3.28+head)/2,-.09,w,3.28-head,.18)
      box(g,ivory,a,sill,.007,w+.18,.07,.29,.01)
      for(const side of [-1,1])box(g,trim,a+side*(w-.055)/2,(sill+head)/2,-.06,.06,head-sill,.13)
      for(let u=-w/2+.14;u<w/2-.06;u+=.165)rod(g,steel,[a+u,sill,.033],[a+u,head,.033],.014)
      for(const y of [sill+.10,head-.11,(head+sill)/2])box(g,trim,a,y,.028,w,.036,.064)
      windowBay(g,a,w,sill,head,room+windows.length)
      windows.push(g.localToWorld(V(a,head-.36,room===7?.82:.54)))
    }
    solid(end,len)
    for(const y of [2.99,3.126])rod(g,steel,[0,y,.08],[len,y,.08],.029)
    for(let a=.21;a<len;a+=1.18){
      box(g,trim,a,3.056,.04,.04,.219,.095)
      for(const y of [2.99,3.126])ring(g,dark,a,y,.08,.033,.006,0,PI/2,16)
    }
    return g
  }
  function shell(win=[],west=[],east=[],south=[]){
    zone(0,0,W,D)
    wall(0,0,W,0,win);wall(W,D,W,PI,south)
    wall(0,D,D,PI/2,west);wall(W,0,D,-PI/2,east)
    for(let j=.16;j<W;j+=1.24)box(root,ivory,j,3.269,D/2,.025,.025,D)
    // Trace the yard flood through the opening onto the bed, desk or stove.
    const incident={
      2:[3.35,2.62,0, .23,-.925,1],
      4:[W,2.41,2.15, -1,-.43,.55],
      5:[W,2.37,1.83, -1,-.48,.28],
      6:[1.58,2.32,0, .39,-.57,1],
      7:[2.32,2.28,0, -.43,-.53,1],
      8:[0,2.32,2.33, 1,-.58,.48]
    }[room]
    const [x,y,z,dx,dy,dz]=incident
    sun.target.position.set(x+3*dx,y+3*dy,z+3*dz)
    sun.position.set(x-8*dx,y-8*dy,z-8*dz)
  }
  function gate(x,z,a,name,to,barred=false){
    const id=to==null?'restricted':'go'+to
    const g=doorway(k,m,root,x,z,a,name,id,barred)
    if(to!=null){
      ports[to]=g.localToWorld(V(0,1.57,.69))
      poses['from'+to]=[ports[to].toArray(),g.localToWorld(V(.07,1.35,4.7)).toArray(),65]
    }
    return g
  }
  function prop(id,x,y,z,opts={}){
    const obj=k.action(group(opts.parent||root,x,y,z,opts.yaw||0),id)
    if(opts.flat)obj.rotation.x=-PI/2
    meta.set(id,opts)
    if(opts.pose)poses[id]=opts.pose
    return obj
  }
  function finish(){
    for(const v of windows.slice(0,2))light(v.x,v.y,v.z,0x9ad5ff,2.25,5.1)
    for(const [id,obj] of k.actions){
      if(typeof id!=='number'||id===90)continue
      k.batch(obj)
      anchors.set(id,new T.Box3().setFromObject(obj,true).getCenter(V()))
    }
    if(!yard)m.ceilingReflections(ground,lamps)
    k.batch(root)
    return {room,scene,actions:k.actions,joints:k.joints,flows:k.flows,layout,poses,meta,anchors,ports,blades,hooks,
      draw:optics(k,scene,sun,yard?.105:room===1?.94:.87),dispose:k.dispose}
  }
  return {room,k,m,scene,root,W,D,trim,paint,glow,ground,anchors,poses,meta,layout,sun,ports,blades,hooks,
    block,zone,shell,wall,gate,light,spot,lamp,prop,finish}
}
