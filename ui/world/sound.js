import {gameOutput,paperMuted} from '../../intro/paper.js'
import {between,take,spaces,reflections,ambience,runningWater} from './foley.js'

const isTap=name=>/^(sink|shower)/.test(name)
const isCabinet=name=>/^(cab|locker|rack)/.test(name)
const running=state=>Object.keys(state||{}).some(k=>isTap(k)&&/(Hot|Cold)$/.test(k)&&state[k])
const material={
  1:'cloth',left:'rubber',right:'rubber',4:'plastic',5:'plastic',6:'wood',14:'wood',
  24:'bowl',bowl1:'bowl',bowl2:'bowl',bowl3:'bowl',25:'wood',27:'rubber',29:'wood',
  31:'wood',36:'nib',41:'ladle',seasoning:'ladle',returns:'wood',42:'wood'
}

// Original weather jingle, with rests between phrases. The same playhead
// continues through the door, including when the set is switched off.
function broadcast(ctx){
  const notes=[62,66,69,73,71,69,66,0,64,67,71,74,73,69,62,0,
    66,0,64,62,0,0,69,0,67,66,64,0,62,0,0,0]
  const rate=24000,buffer=ctx.createBuffer(1,rate*12,rate)
  const a=buffer.getChannelData(0)
  const bass=[146.83,123.47,98,110,146.83,123.47,110,146.83]
  for(let i=0;i<a.length;i++){
    const t=i/rate,j=Math.floor(t/.375),u=t-j*.375
    const note=notes[j]
    if(!note)continue
    const phase=2*Math.PI*440*2**((note-69)/12)*u
    const env=Math.min(1,u*85,(.375-u)*24)*Math.exp(-u*5)
    a[i]=env*(.46*Math.sin(phase)+.19*Math.sin(2*phase)+.16*Math.sin(phase*.75))
  }
  // A quiet sustained accompaniment keeps the set audible between notes.
  for(let i=0;i<a.length;i++){
    const t=i/rate,u=t%1.5
    const f=bass[Math.floor(t/1.5)]
    const phase=2*Math.PI*f*u
    a[i]+=Math.min(1,u*9,(1.5-u)*4)*(.07*Math.sin(phase)+.061*Math.sin(1.5*phase)+.046*Math.sin(2.005*phase))
  }
  return buffer
}

export function roomSound(signal,fixtures){
  let room,set,ctx,world,echo,environment,tv,clockTimer,eventTimer
  let dimmed=false
  let tvLevel=0,listener,side=1,remaining=0,lastStep=-Infinity,lastMotion=-Infinity
  const streams=new Map(),voices=new Set(),buffers=new Map()
  const enabled=()=>ctx&&!paperMuted()&&!document.hidden
  function buffer(key,create){
    if(!buffers.has(key))buffers.set(key,create())
    return buffers.get(key)
  }
  function unlock(){
    if(paperMuted()||document.hidden)return
    const bus=gameOutput()
    if(!bus||ctx)return
    ctx=bus.context
    world=ctx.createGain()
    world.gain.value=dimmed?.025:1
    world.connect(bus)
    tv=loop(broadcast(ctx),true)
    if(room!=null)startRoom()
    for(const key of ['pointerdown','keydown'])window.removeEventListener(key,unlock,true)
  }
  for(const key of ['pointerdown','keydown'])window.addEventListener(key,unlock,true)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)for(const v of voices)v.stop()
    else if(ctx)unlock()
  })
  function adjust(param,value,speed=.045){
    param.setTargetAtTime(value,ctx.currentTime,speed)
  }
  function loop(data,filtered=false){
    const src=ctx.createBufferSource(),volume=ctx.createGain(),pan=ctx.createStereoPanner()
    src.buffer=data;src.loop=true;volume.gain.value=0
    const filter=filtered?ctx.createBiquadFilter():null
    if(filter)src.connect(filter).connect(volume)
    else src.connect(volume)
    volume.connect(pan).connect(world)
    src.onended=()=>{src.disconnect();filter?.disconnect();volume.disconnect();pan.disconnect()}
    src.start(0,filtered?0:between(0,data.duration))
    return {gain:volume.gain,pan:pan.pan,filter,stop(){
      adjust(volume.gain,0,.07)
      src.stop(ctx.currentTime+.52)
    }}
  }
  function point(key){
    const obj=set.actions.get(key)
    return obj?.getWorldPosition(obj.position.clone())
  }
  function locate(p){
    if(!p||!listener)return {pan:0,distance:2}
    const dx=p.x-listener.position.x,dz=p.z-listener.position.z
    const distance=Math.hypot(dx,dz)
    const {x,y,z,w}=listener.quaternion
    const right=dx*(1-2*(y*y+z*z))+dz*2*(x*z-y*w)
    return {pan:.77*right/Math.max(1,distance),distance}
  }
  function play(kind,level=1,pan=0,rate=1){
    if(!enabled())return
    const data=take(ctx,kind)
    if(!data)return
    const src=ctx.createBufferSource(),volume=ctx.createGain(),panner=ctx.createStereoPanner()
    src.buffer=data
    src.playbackRate.value=rate*between(.953,1.047)
    volume.gain.value=level*between(.88,1.07)
    panner.pan.value=pan
    src.connect(volume).connect(panner)
    panner.connect(world);panner.connect(echo)
    src.onended=()=>{voices.delete(src);src.disconnect();volume.disconnect();panner.disconnect()}
    if(voices.size>=14){
      const first=voices.values().next().value
      first.stop();voices.delete(first)
    }
    voices.add(src);src.start()
  }
  function step(){
    side=-side
    play(spaces[room][5],between(.76,.97),side*.105,side===1?.972:1.026)
  }
  function walk(distance,now){
    if(!distance||!enabled())return
    if(now-lastMotion>220)remaining=.13
    lastMotion=now
    remaining-=distance
    if(remaining>0||now-lastStep<244)return
    step()
    lastStep=now
    remaining=(room===1||room===3?1.38:.974)*between(.92,1.12)
  }
  function clock(){
    const {distance,pan}=locate(set.scene.userData.clock)
    if(distance<6.5)play('tick',(room===7?.31:.19)/(1+.14*distance*distance),pan)
    clockTimer=setTimeout(clock,1000)
  }
  function background(){
    const pan=between(-.78,.78)
    switch(room){
      case 0:if(!streams.size)play('drip',.55,pan);break
      case 1:play(Math.random()<.55?'keys':'slam',.27,pan,.83);break
      case 2:case 6:play('pipe',.18,pan,.82);break
      case 3:play('chain',.31,pan,.86);break
      case 4:play('keys',.2,pan);break
      case 5:play('pot',.17,pan,.84);break
      case 7:play('cloth',.18,pan);break
      case 8:play('pipe',.13,pan);break
    }
    eventTimer=setTimeout(background,room===0?between(2210,7090):between(8200,21200))
  }
  function startRoom(){
    clearTimeout(clockTimer);clearTimeout(eventTimer)
    for(const stream of streams.values())stream.stop()
    streams.clear()
    environment?.stop()
    // Old impulses remain connected only until the previous footsteps decay.
    if(echo){
      const old=echo
      setTimeout(()=>old.disconnect(),2500)
    }
    echo=ctx.createConvolver();echo.normalize=false
    echo.buffer=buffer('ir'+room,()=>reflections(ctx,room))
    const wet=ctx.createGain()
    wet.gain.value=spaces[room][1]
    echo.connect(wet).connect(world)
    environment=loop(buffer('air'+room,()=>ambience(room)))
    adjust(environment.gain,spaces[room][4],.13)
    if(set.scene.userData.clock)clockTimer=setTimeout(clock,840)
    eventTimer=setTimeout(background,between(1700,4500))
    mix()
  }
  function mix(){
    const state=fixtures[room]
    const active=new Set(Object.keys(state).filter(k=>isTap(k)&&state[k]).map(k=>k.replace(/(Hot|Cold)$/,'')))
    for(const [key,stream] of streams){
      if(!active.has(key)){stream.stop();streams.delete(key)}
    }
    for(const key of active){
      if(streams.has(key))continue
      const shower=key.startsWith('shower')
      const stream=loop(buffer(shower?'spray':'sink',()=>runningWater(ctx,shower)))
      stream.point=point(key)
      streams.set(key,stream)
    }
    if(room===1){
      for(const id of [0,2]){
        if(!running(fixtures[id]))continue
        const spray=Object.keys(fixtures[id]).some(key=>key.startsWith('shower')&&fixtures[id][key])
        const stream=loop(buffer(spray?'spray':'sink',()=>runningWater(ctx,spray)),true)
        stream.point=point('go'+id)
        stream.filter.frequency.value=820
        streams.set('door'+id,stream)
      }
    }
    tvLevel=fixtures[2]?.tv?0:running(fixtures[2])?.045:1
    tv.point=point(room===1?'go2':'tv')
    adjust(tv.filter.frequency,room===1?510:3800)
    spatial()
  }
  function spatial(){
    const {distance,pan}=locate(tv.point)
    const wall=room===1
    const level=wall?.03/(1+.39*distance*distance):room===2?.106/(1+.115*distance):0
    adjust(tv.gain,level*tvLevel,.073)
    if(set.scene.userData.fan){
      const fan=locate(set.scene.userData.fan)
      adjust(environment.pan,fan.pan*.37)
      adjust(environment.gain,spaces[room][4]*(.76+1.58/(1+fan.distance)),.12)
    }
    adjust(tv.pan,pan)
    for(const stream of streams.values()){
      const pos=locate(stream.point)
      adjust(stream.pan,pos.pan)
      const amount=wall?.022/(1+.46*pos.distance**2):.073/((1+.123*pos.distance)*Math.sqrt(streams.size))
      adjust(stream.gain,amount,.083)
    }
  }
  function sound(name,part){
    const state=fixtures[room]
    if(isTap(name)||name==='tv'){
      if(ctx)mix()
      if(room===2&&!state.tv&&running(state)&&!state.heard){
        state.heard=true
        signal('mask')
      }
      play(name==='tv'?'switch':'tap',.88,locate(point(name)).pan)
      return
    }
    if(!enabled())return
    if(name==='step')return step()
    if(name==='inspect')return play('switch',.42)
    if(name==='restricted')return play('cabinet',.53)
    if(['lift','put','turn'].includes(name)){
      const type=material[part]||'paper'
      return play(name==='turn'&&!['paper','bowl','ladle'].includes(type)?'cloth':type,
        name==='turn'?.42:name==='put'?.75:.62,0,name==='put'?.88:1)
    }
    if(name==='contact'){
      const pan=locate(point(part)).pan
      if(isCabinet(part)&&!state[part])play('slam',.85,pan)
      if(part==='goBoard')play('stones',.85,pan)
      if(part==='glass')play('glass',.94,pan)
      if(part==='lid')play('plastic',.88)
      if(part.startsWith('pot')&&!state[part])play('pot',1,pan)
      return
    }
    if(isCabinet(name))return play('cabinet',state[name]?.92:.43,locate(point(name)).pan)
    if(name.startsWith('pot'))return play('pot',state[name]?.8:.32,locate(point(name)).pan)
    if(name==='glass'||name==='goBoard')return play('cloth',.48)
    if(name==='lid')return
    if(name==='nib')return play('nib',1,0,state.presses%3===1?.68:1.06)
    if(name==='latch')return play(name)
    if(name==='tape')return play(part?'tape':'rewind',.73,0,part===2?.86:1)
    play('paper',.89)
  }
  return {unlock,walk,
    prepare(n){
      if(ctx)buffer('ir'+n,()=>reflections(ctx,n))
      buffer('air'+n,()=>ambience(n))
    },
    dim(value){dimmed=value;if(world)adjust(world.gain,value?.025:1,.09)},
    enter(n,scene){
      room=n;set=scene;lastMotion=lastStep=-Infinity
      if(ctx)startRoom()
      return sound
    },
    position(camera){
      listener=camera
      if(ctx&&(room===1||room===2||streams.size||set.scene.userData.fan))spatial()
    }
  }
}
