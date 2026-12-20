import {examination} from './examination.js'
import {optics} from './optics.js'
import * as T from 'three'
import {kit,V} from './kit.js'
import {materials} from './materials.js'
import {room,door,turn,seat} from './room.js'
import {chair,basket} from './evidence.js'
import {showers,sink} from './plumbing.js'

export const shots={
  entry:[[door[0],1.62,door[1]-.2],[6,1.20,2],60],
  sill:[[6,1.56,5.35],[4.76,.88,3.23],68],
  corner:[[turn[0],1.57,turn[1]-.14],[seat[0],.45,3.2],56],
  survey:[[6.25,3.02,2.35],[4.62,.08,3.87],67],
  main:[[3.91,1.29,5.39],[2.57,.628,2.93],64],
  reverse:[[.6,1.59,1.62],[5.69,1.28,4.61],59],
  wash:[[3.35,1.52,2.87],[1.74,1.32,.26],59],
  bench:[[6.12,1.52,2.19],[8,1.17,4.32],60],
  1:[[3.54,1.18,4.97],[2.7,.31,3.55],53],
  2:[[6.04,1.62,5.48],[5.62,1.14,3.58],63],
  3:[[2.389,.386,3.151],[2.431,.048,3.262],56],
  4:[[3.43,1.62,4.31],[4.36,1.16,4.59],49],
  5:[[5.88,1.16,.791],[5.955,.895,.385],33],
  6:[[1.72,.75,1.88],[2.4,.44,3.2],43],
  7:[[1.84,1.23,1.046],[1.60,1.028,.204],41],
  104:[[2.78,1.59,4.32],[1.43,.04,3.62],54],
  8:[[1.18,.37,1.14],[1.09,.02,.69],40]
}
export function buildShower(){
  const scene=new T.Scene(), k=kit(scene),m=materials(k,scene)
  scene.background=new T.Color(0x273745)
  scene.fog=new T.FogExp2(0x325263,.036)
  room(k,m,scene);showers(k,m,scene);chair(k,m,scene);sink(k,m,scene);basket(k,m,scene)
  examination(k,m,scene)
  const flood=new T.DirectionalLight(0x9fd8ff,6.25)
  flood.target.position.set(4.5,0,3.7)
  flood.position.set(2.23,6.42,-6.3)
  Object.assign(flood.shadow.camera,{left:-5.65,right:5.65,bottom:-4.8,top:4.8,near:.5,far:22})
  flood.castShadow=true;flood.shadow.mapSize.set(3072,3072);flood.shadow.normalBias=.003;flood.shadow.bias=-.00008
  k.keep(flood.shadow)
  scene.add(flood,flood.target,new T.HemisphereLight(0xa8d3f5,0xbba18e,.21))
  const lamp=new T.SpotLight(0xffc784,14,6,1.1,.91,2)
  lamp.position.set(1.75,2.855,3.82);lamp.target.position.set(2.69,0,3.38)
  lamp.castShadow=true;lamp.shadow.mapSize.set(2048,2048);lamp.shadow.normalBias=.002
  lamp.shadow.camera.near=.27;lamp.shadow.bias=-.00008
  scene.add(lamp,lamp.target);k.keep(lamp.shadow)
  for(let [x,y,z,color,power,range] of [
    [5.48,1.882,.44,0xbde4ff,.87,2.52],[6.16,2.76,1.1,0xc3e1ff,3.7,5.5],[7.12,2.72,3.84,0xffc883,4.3,4.8],
    [1.81,2.53,.68,0x90d8ff,2.9,4.5],[1.73,2.55,3.70,0xffddac,3.4,4.5],
    [2.94,.56,3.71,0xffdfb3,.51,2.9],[6,1.44,5.37,0xffd69a,1.12,2.6]
  ]){
    const light=new T.PointLight(color,power,range,2)
    light.position.set(x,y,z);scene.add(light)
  }
  // Secondary cameras cannot resolve screw heads, hems, contact decals or
  // individual droplets. Keep only the visible silhouettes in both mirrors.
  scene.traverse(o=>{
    if(o.isLight)o.layers.enable(1)
    if(!o.isMesh||o.isReflector||o.isInstancedMesh||o.userData.contact||o.userData.hem)return
    const geo=o.geometry
    if(!geo.boundingSphere)geo.computeBoundingSphere()
    if(geo.boundingSphere.radius*o.scale.length()>.094)o.layers.enable(1)
  })
  const anchors=new Map([[104,V(1.43,.22,3.62)],[49,V(1.43,.01,3.62)],[1,V(2.94,.1,3.83)],[2,V(5.76,1.39,3.52)],[3,V(2.45,.076,3.34)],
    [4,V(4.36,1.23,4.62)],[5,V(5.97,.94,.38)],[6,V(2.29,.76,2.99)],[7,V(1.6,1.02,.258)],[8,V(1.09,.05,.704)]])
  return {actions:k.actions,joints:k.joints,flows:k.flows,scene,anchors,draw:optics(k,scene,flood),dispose:k.dispose}
}
