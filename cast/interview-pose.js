import * as T from 'three'
import {sculpt,group} from './form.js'

// Hip and hands stay planted. Blend the sleeve down to a fixed elbow so the
// head and shoulders can rise without dragging a palm over the desk.
const postures={
  //              lean, bow, turn, roll, delay, duration (ms)
  cha:[.257,.58,-.14, .035, 85,640],
  bae:[.192,.51, .25,-.064, 25,510],
  yun:[.218,.52,-.31, .102,120,675],
  mun:[.165,.56,-.22,-.038,  0,480]
}
export function interviewPose(root,id,top){
  const [lean,bow,turn,roll,delay,duration]=postures[id]
  const head=root.getObjectByName('Head'),coat=root.getObjectByName('Jacket')
  const socket=new T.Group()
  socket.position.set(0,head.position.y-13,1)
  head.position.sub(socket.position)
  coat.add(socket);socket.add(head)
  head.rotation.set(0,0,0)
  const sleeves=[]
  for(const side of ['ArmL','ArmR']){
    for(const o of root.getObjectByName(side).children){
      if(!o.isMesh)continue
      const {position:p,normal:n}=o.geometry.attributes
      const weights=Float32Array.from({length:p.count},(_,i)=>
        T.MathUtils.smoothstep(p.getY(i),top-24,top-8))
      sleeves.push({p,n,weights,rest:p.clone(),norm:n.clone()})
    }
  }
  const pack=id==='yun'?compress(root):null
  const eyes=new Set()
  head.traverse(o=>{if(o.material?.map?.userData.gaze)eyes.add(o.material.map)})
  const smooth=t=>T.MathUtils.smoothstep(t,0,1)
  const face=head.userData.bindFace()
  let value=0,target=0,previous=0
  function pose(){
    const gaze=smooth(value*1.9),raise=smooth(value*1.2),straight=smooth((value-.16)/.84)
    for(const map of eyes)map.offset.set(.048*turn*(1-gaze),.19*(1-gaze)+face.down*gaze)
    coat.rotation.x=T.MathUtils.lerp(lean,id==='cha'?.115:.065,straight)
    socket.rotation.set(bow*(1-raise)-coat.rotation.x*raise-.035*raise,
      turn*(1-raise)+.035*raise,roll*(1-.67*raise),'YXZ')
    pack?.(smooth((value-.12)/.88))
    for(const {p,n,weights,rest,norm} of sleeves){
      for(let i=0;i<p.count;i++){
        const a=weights[i]*coat.rotation.x,c=Math.cos(a),s=Math.sin(a)
        p.setY(i,rest.getY(i)*c-rest.getZ(i)*s)
        p.setZ(i,rest.getZ(i)*c+rest.getY(i)*s)
        n.setY(i,norm.getY(i)*c-norm.getZ(i)*s)
        n.setZ(i,norm.getZ(i)*c+norm.getY(i)*s)
      }
      p.needsUpdate=n.needsUpdate=true
    }
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let lastLid
  function blink(amount){
    const closed=face.lid+(1-face.lid)*amount
    if(closed===lastLid)return
    head.userData.lids.forEach(set=>set(closed))
    lastLid=closed
  }
  let nextBlink=0,lookingAway=false
  pose();blink(0)
  return (talk,now,expression)=>{
    const changing=face.update(talk?expression:null,now,reduced.matches)
    if(target!==Number(talk)){
      target=Number(talk);previous=now+(talk&&!value?delay:0)
      nextBlink=now+duration+1760+delay*8
      lookingAway=false
    }
    if(value!==target){
      if(!reduced.matches&&now<previous)return 0
      const step=reduced.matches?1:Math.min(now-previous,65)/(talk?duration:525)
      value=T.MathUtils.clamp(value+(talk?step:-step),0,1)
      previous=now;pose()
      blink(reduced.matches?0:smooth(1-Math.abs(value-.32)/.19))
      return 0
    }
    if(!talk){blink(0);return changing?0:undefined}
    if(reduced.matches){blink(0);pose();return}
    // A short glance away during a pause. Sleep between blinks.
    const elapsed=now-nextBlink
    if(elapsed<0){
      blink(0)
      for(const map of eyes)map.offset.y=face.down+(lookingAway?.082:0)
      return changing?0:-elapsed
    }
    const durationMs=id==='yun'?247:195
    if(elapsed<durationMs){
      blink(smooth(Math.min(elapsed/71,(durationMs-elapsed)/110)))
      return 0
    }
    blink(0)
    const t=smooth((elapsed-durationMs)/230)
    const f=lookingAway?1-t:t
    for(const map of eyes)map.offset.set(turn*.33*f,.082*f+face.down)
    socket.rotation.x=-coat.rotation.x-.035+.053*f
    socket.rotation.y=.035+turn*.39*f
    if(t<1)return 0
    lookingAway=!lookingAway
    const pause=lookingAway?920+delay*6:3450+duration
    nextBlink=now+pause
    return changing?0:pause
  }
}

// Yun supports the cold pack against his left cheek. The cuff, hand and
// compress share a wrist; solve the elbow outwards as the hand lowers.
function compress(root){
  const arm=root.getObjectByName('ArmL'),hand=arm.getObjectByName('Hand')
  const upper=group(arm,'Upper sleeve'),lower=group(arm,'Forearm')
  const a=sculpt(upper),f=sculpt(lower),p=sculpt(hand)
  const cloth='#506e82'
  a.line([[0,0,0],[0,0,15],[0,0,29]],t=>7.7+.7*Math.sin(t*18),cloth,1,26,24)
  for(const z of [0,29])a.oval(0,0,z,7.5,7.5,7.5,cloth)
  f.line([[0,0,0],[0,0,13],[0,0,29]],t=>7.45-2.2*t+.48*Math.cos(t*29),cloth,1,26,24)
  f.line([[0,0,24],[0,0,26],[0,0,29]],5.7,'#607e93')
  f.line([[0,0,28],[0,0,29.2]],5.45,'#354955')
  p.oval(0,-4.6,7,8.3,2.45,10.5,'#c0d4d0')
  p.oval(0,-4.9,7,7.4,2.62,9.6,'#deede1')
  for(const x of [-7,7])p.line([[x,-4,1],[x*1.14,-4.4,7],[x,-4,13]],.26,'#83acae')
  const z=new T.Vector3(0,0,1),elbow=new T.Vector3()
  function point(bone,start,end){
    const axis=end.clone().sub(start)
    bone.position.copy(start);bone.scale.z=axis.length()/29
    bone.quaternion.setFromUnitVectors(z,axis.normalize())
  }
  return t=>{
    const shoulder=new T.Vector3(19,37,7-4*t),wrist=hand.position
    wrist.set(17-5*t+6*Math.sin(t*Math.PI),48-30*t,39-7*t+6*Math.sin(t*Math.PI))
    hand.rotation.set(-1.37+1.52*t,-.28,-.99+.99*t,'YXZ')
    const axis=wrist.clone().sub(shoulder),len=axis.length()
    axis.normalize()
    const bend=new T.Vector3(.47,-1,0)
    bend.addScaledVector(axis,-axis.dot(bend)).normalize()
    elbow.lerpVectors(shoulder,wrist,.5).addScaledVector(bend,Math.sqrt(Math.max(0,29**2-len**2/4)))
    point(upper,shoulder,elbow);point(lower,elbow,wrist)
  }
}
