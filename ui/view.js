import {conversation,crossing,arrival} from './world/motion.js'
import {warmEntrance,passage} from './world/door.js'
import {roomSound} from './world/sound.js'
import * as T from 'three'
import {buildSet} from './sets.js'

import {interaction} from './shower/interaction.js'
import {walk} from './shower/walk.js'

export function createView(canvas,start,signal,removed=()=>false,isClue,practice) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const camera=new T.PerspectiveCamera(46,1,.06,40)
  const clamp=T.MathUtils.clamp
  let set,frame,attentionTimer,fit,id,drag,base={x:0,y:1.09,zoom:1}, markers=[],room
  let walker,step,objects,photoData,expression,witness
  const fixtures={},audio=roomSound(signal,fixtures)
  const pointers=new Map()
  let pinch=0,path,travel,land,standby,prepIdle,settle
  function build(n){
    const world=buildSet(n,update)
    for(const [key,obj] of world.actions)if(removed(key))obj.visible=false
    return world
  }
  function doorway(world,other){
    return world.actions.get('go'+other)||world.actions.get('go1')||world.actions.get('exit')
  }
  // Keep just the hall and one adjoining room resident. A return trip can
  // reuse the previous scene, including any fixtures the player changed.
  function discard(){
    const stale=standby
    standby=null
    if(stale)Promise.resolve(stale.ready).then(()=>stale.world.dispose())
  }
  function prepare(n){
    if(standby?.n!==n){
      discard()
      standby={n,world:build(n)}
      standby.ready=warmEntrance(renderer,standby.world,doorway(standby.world,room))
    }
    audio.prepare(n)
    return standby.world
  }
  function cancelPrep(){
    clearTimeout(settle)
    cancelIdleCallback(prepIdle)
  }
  // Project the doors only after the player stops moving.
  const lastView=new T.Matrix4()
  function anticipate(){
    if(lastView.equals(camera.matrixWorld))return
    lastView.copy(camera.matrixWorld)
    cancelPrep()
    if(room!==1&&standby?.n===1)return
    settle=setTimeout(()=>{
      prepIdle=requestIdleCallback(()=>{
        if(travel||land||path||id||document.hidden)return
        if(room!==1)return prepare(1)
        let best=.72,n
        const p=new T.Vector3()
        for(const [key,port] of Object.entries(set.ports)){
          if(port.distanceTo(camera.position)>6)continue
          doorway(set,key).localToWorld(p.set(0,1.45,.12)).project(camera)
          if(p.z>1||p.z< -1)continue
          const score=Math.hypot(p.x,p.y*.55)
          if(score<best){best=score;n=+key}
        }
        if(n!=null&&standby?.n!==n)prepare(n)
      })
    },85)
  }
  // Inspect the sightline from the corridor without entering the shower.
  // Share the actual door and adjoining room with the walking transition.
  let preview
  function closePreview(){
    if(!preview)return
    preview.door.hinge.rotation.y=preview.door.lever.rotation.z=0
    preview.opening.dispose()
    preview=null
    renderer.shadowMap.needsUpdate=true
  }
  function showPreview(now){
    if(!objects.previewDoor)return closePreview()
    if(!preview){
      cancelPrep()
      const source=doorway(set,0),next=prepare(0)
      const opening=passage(renderer,source,doorway(next,1),next)
      preview={door:source.userData.door,opening,start:performance.now()}
      set.sound('latch')
    }
    const t=reduced.matches?1:clamp((now-preview.start)/610,0,1)
    const a=clamp((t-.14)/.86,0,1)
    preview.door.lever.rotation.z=-.52*Math.sin(Math.min(t*2.2,1)*Math.PI)
    preview.door.hinge.rotation.y=1.616*a*a*(3-2*a)
    preview.opening.draw(camera)
    renderer.shadowMap.needsUpdate=true
    if(t<1)update()
  }
  function moveTo(n,map,finish){
    closePreview()
    if(travel)return
    clearAim()
    cancelPrep()
    const door=doorway(set,n)
    if(!door||matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(door)set.sound('latch')
      return finish()
    }
    walker.release();path=null;objects.release();drag=null;pointers.clear()
    const from=camera.clone(),old=room
    document.body.classList.add('crossing')
    let run
    travel=now=>{
      if(!run){
        const next=prepare(n)
        run=crossing({camera,renderer,sound:set.sound,source:door,destination:doorway(next,old),next,from,map})
      }
      if(run(now))return true
      travel=null
      finish()
      land=arrival(doorway(set,old))
      document.body.classList.remove('crossing')
      return false
    }
    update()
  }
  // Keep the interviewee between the open drawer and the text column.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let trayShift=0,trayFrom=0,trayGoal=0,trayStart=0
  function frameInterview(open){
    const target=open?1:0
    if(target===trayGoal)return
    trayFrom=trayShift
    trayGoal=target
    trayStart=performance.now()
    update()
  }
  function render(photo=false,now=performance.now()){
    const w=innerWidth,h=innerHeight
    walker.aim(camera,photo?(objects.measuring===2?'survey':1):objects.fixed?id:0,step,true)
    const side=w>=740||w>h
    const [dx,dy]=objects.fixed&&!photo?objects.fixedView():[0,0]
    if(id===90&&trayShift!==trayGoal){
      const progress=reduced.matches?1:clamp((now-trayStart)/(trayGoal?210:160),0,1)
      trayShift=T.MathUtils.lerp(trayFrom,trayGoal,1-(1-progress)**3)
      if(progress<1)update()
    }
    const offset=.188-.085*trayShift
    const interview=id===90||set.scene.userData.phoneDisplay?.visible
    const records=id===101||id===102
    if(id===103&&side)camera.zoom=interview?.83:camera.zoom*.83
    if(id===90&&side)camera.zoom*=T.MathUtils.lerp(1,Math.min(.94,.53*w/h),trayShift)
    const shift=side&&(interview||records)?offset:0
    camera.setViewOffset(w,h,w*(shift-(interview?0:dx)),id===90&&!side?h*.225:interview?0:h*dy,w,h)
    if(travel&&!photo){
      if(travel(now))update()
      else return render(false)
    }else if(land&&!photo){
      if(land(camera,now))update()
      else land=null
    }else if(path&&!photo){
      if(path(now))update()
      else path=null
    }
    clearTimeout(attentionTimer)
    if(witness&&!document.querySelector('dialog[open]')&&witness.gesture(now,reduced.matches)){
      renderer.shadowMap.needsUpdate=true
      update()
    }
    const idle=set.scene.userData.attention?.(id===90,now,expression)
    if(idle===0){
      renderer.shadowMap.needsUpdate=true
      update()
    }else if(idle>0)attentionTimer=setTimeout(update,idle)
    if(!photo)audio.position(camera)
    const subject=!photo&&!travel&&!path&&id===90?camera.position.distanceTo(set.anchors.get(90)):0
    if(preview||objects.previewDoor)showPreview(now)
    set.draw(renderer,camera,subject,photo?0:objects.lifted,photo||id||travel||land||path?null:outlined)
    if(!photo)objects.draw()
    if(!photo&&(locked()||pointer)&&!paused&&!travel&&!land&&!path&&!id){
      if(!lastAim.equals(camera.matrixWorld)||lastZoom!==camera.zoom||lastTarget!==objects.targetVersion){
        lastAim.copy(camera.matrixWorld)
        lastZoom=camera.zoom
        lastTarget=objects.targetVersion
        checkAim()
      }
    }
    if(travel)return
    if(!photo&&!id&&!land&&!path)anticipate()
    const occupied=[]
    for(const m of markers) {
      const anchor=m.dataset.control?objects.marker(m.dataset.control):set.anchors.get(+m.dataset.spot)
      if(!anchor){m.hidden=true;continue}
      const p=anchor.clone().project(camera)
      const u=(p.x+1)*w/2, b=(1-p.y)*h/2
      m.hidden=p.z>1||p.z< -1||(walker&&!walker.visible(anchor))||u<19||u>w-19||b<66||b>h-60||occupied.some(([a,c])=>Math.hypot(u-a,b-c)<37)
      if(!m.hidden)occupied.push([u,b])
      m.style.transform='translate3d('+Math.round(u-22)+'px,'+Math.round(b-22)+'px,0)'
      m.classList.toggle('flip',u>w-185)
    }
  }
  function update(){
    if(!frame)frame=requestAnimationFrame(now=>{
      frame=0
      if(walker&&!id&&!travel&&!land&&!path){
        if(document.querySelector('dialog[open]'))walker.release()
        else if(walker.move(now))update()
      }
      if(objects?.tick(now))update()
      if(walker)render(false)
    })
  }
  function resize(){
    lastZoom=null
    renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(2600000/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
    fit=clamp(innerWidth/innerHeight/1.42,.69,1.06)
    if(id)focus(id)
    else update()
  }
  function focus(next){
    if(room===0&&next===1&&id!==1)photoData=snapshot()
    if(id!==next&&!travel){
      land=null
      path=((next===90&&!id)||(id===90&&!next))?conversation(camera,set.anchors.get(90),next===90):null
    }
    id=next
    if(id!==90)trayShift=trayGoal=0
    objects?.select(id)
    if(id)walker?.release()
    update()
  }
  function pan(dx,dy){
    if(id)return
    walker.look(dx*.32,-dy*.32);update()
  }
  const span=()=>{
    const [a,b]=pointers.values()
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  function zoom(factor){
    if(id===90)return
    if(walker&&id)return objects.zoom(factor)
    if(id)return
    base.zoom=clamp(base.zoom*factor,.88,2.4)
    walker?.zoom(base.zoom)
    pan(0,0)
  }
  const locked=()=>document.pointerLockElement===canvas
  // Sample the latest pointer or camera position even during continuous movement.
  const lastAim=new T.Matrix4()
  let aimTimer,lastZoom,lastTarget,pointer,outlined,nextCheck=0
  function outline(prop){
    if(outlined===prop)return
    outlined=prop
    practice('aim',!!prop)
    update()
  }
  function clearAim(){
    clearTimeout(aimTimer)
    aimTimer=null
    outline(null)
    document.body.classList.remove('in-reach')
  }
  function refreshAim(){
    aimTimer=null
    const center=locked()
    if(paused||travel||land||path||id||(!center&&!pointer)||document.querySelector('dialog[open]'))return clearAim()
    const x=center?innerWidth/2:pointer.x,y=center?innerHeight/2:pointer.y
    const hit=objects.hoverAt(x,y)
    nextCheck=performance.now()+32
    outline(hit&&isClue(hit.action)?hit.prop:null)
    document.body.classList.toggle('in-reach',center&&!!hit&&!outlined)
  }
  function checkAim(){
    if(!aimTimer&&!paused&&(locked()||pointer))
      aimTimer=setTimeout(refreshAim,Math.max(0,nextCheck-performance.now()))
  }
  let paused=true,pending=false,mouseButton=null
  let mouse=true
  document.addEventListener('pointerdown',e=>{mouse=e.pointerType==='mouse'},true)
  const canLock=!!canvas.requestPointerLock&&new URLSearchParams(location.search).get('dev')!=='1'
  let failed=false
  function showMode(){
    clearAim()
    document.body.dataset.look=paused?'inspect':locked()?'aim':!canLock?'drag':failed?'retry':'ready'
    checkAim()
  }
  function releaseLook(){
    pointer=null
    clearAim()
    mouseButton=null
    walker?.release()
    if(locked())document.exitPointerLock()
  }
  function lockFailed(){
    if(!pending)return
    pending=false
    failed=true
    showMode()
  }
  function startLook(retry=false){
    if(!mouse||paused||!canLock||(failed&&!retry)||locked()||pending||document.querySelector('dialog[open]'))return
    pending=true
    try{canvas.requestPointerLock()?.catch(lockFailed)}catch{lockFailed()}
  }
  document.addEventListener('pointerlockerror',lockFailed)
  document.addEventListener('pointerlockchange',()=>{
    pointer=null
    pending=false;mouseButton=null
    if(locked())failed=false
    if(!locked())walker?.release()
    else if(paused||document.hidden||document.querySelector('dialog[open]'))releaseLook()
    showMode()
    practice(locked()?'lock':'unlock')
  })
  document.addEventListener('mousemove',e=>{
    if(!locked()||paused||travel||land||path||!walker)return
    const speed=.002/base.zoom
    practice('look',Math.abs(e.movementX)+Math.abs(e.movementY))
    walker.look(e.movementX*speed,e.movementY*speed)
    update()
  })
  // Pair press and release so the click that captures the mouse never picks a prop.
  canvas.onmousedown=e=>{
    if(locked()&&!paused&&!travel&&!land&&!path)mouseButton=e.ctrlKey?2:e.button
  }
  canvas.onmouseup=()=>{
    const button=mouseButton
    mouseButton=null
    if(!locked()||paused||travel)return
    if(button===2)releaseLook()
    else if(button===0){objects.pick();checkAim()}
  }
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointerleave=()=>{
    pointer=null
    if(!locked())clearAim()
  }
  canvas.onpointerdown=e=>{
    if(travel||locked()||pending)return
    if(!id){land=null;path=null}
    if(e.button!==0&&e.button!==2)return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pointers.size>1){objects?.release();drag=null;pinch=span();return}
    drag={x:e.clientX,y:e.clientY,moved:false,secondary:e.button===2||e.ctrlKey,
      capture:!paused&&canLock&&!failed&&e.pointerType==='mouse'}
  }
  canvas.onpointermove=e=>{
    const x=e.clientX,y=e.clientY
    if(!pointers.has(e.pointerId)){
      if(!locked()&&!paused&&!pending&&e.pointerType==='mouse'){
        practice('look',Math.abs(e.movementX)+Math.abs(e.movementY))
        pointer={x,y}
        checkAim()
      }
      return
    }
    pointers.set(e.pointerId,{x,y})
    if(pointers.size===2){
      const d=span()
      if(pinch&&d)zoom(d/pinch)
      pinch=d;return
    }
    if(!drag)return
    const dx=x-drag.x,dy=y-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<5)return
    if(!drag.moved&&id&&!drag.secondary)objects?.grab(drag.x,drag.y)
    if(!drag.moved){pointer=null;clearAim()}
    drag.moved=true;drag.x=x;drag.y=y
    const unit=4.9/(innerHeight*base.zoom*fit)
    if(id===90||drag.capture||paused&&!id)return
    if(walker&&id){
      objects.rotate(dx,dy,drag.secondary,x,y)
      if(!drag.secondary)practice('drag')
    }
    else pan(-dx*unit,dy*unit)
  }
  function cancel(e){objects?.release();pointers.delete(e.pointerId);drag=null}
  canvas.onpointercancel=canvas.onlostpointercapture=cancel
  canvas.onpointerup=e=>{
    const tap=drag&&!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5
    const secondary=drag?.secondary
    const capture=drag?.capture
    cancel(e)
    if(!tap)return
    if(secondary)return signal('back')
    if(capture){
      const action=objects.hoverAt(e.clientX,e.clientY)?.action
      if(!isClue(action)&&!(witness&&action==='go0'))return startLook()
    }
    if(paused&&!id)return
    objects?.pick(e.clientX,e.clientY)
  }
  canvas.onwheel=e=>{
    e.preventDefault()
    const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1
    if(travel||paused&&!id)return
    if(id&&e.deltaY<0)practice('zoom')
    zoom(Math.exp(-clamp(e.deltaY*unit,-420,420)*.0016))
  }
  addEventListener('resize',resize)
  addEventListener('keyup',e=>walker?.release(e.code))
  addEventListener('blur',()=>{objects?.release();releaseLook();drag=null;pointers.clear()})
  function reset(){objects?.measure(0);walker?.reset(witness?'welcome':'entry');base={x:0,y:1.09,zoom:1};focus(null)}
  return {
    sightline(name){
      if(!objects?.measuring)return
      walker.reset(name);base.zoom=1;update()
    },
    audio,pan,reset,frameInterview,moveTo,startLook,releaseLook,update,
    cursor(value){
      paused=value
      if(paused)releaseLook()
      showMode()
    },
    get crossing(){return !!travel},
    stop(code){walker?.release(code)},
    walk(code){if(walker&&!id&&!travel&&!land&&!path){walker.key(code);update()}},
    enter(n,intro){
      if(n===room)return
      const old=room
      witness?.leave()
      closePreview()
      objects?.dispose();objects=null;drag=null;pointers.clear()
      cancelPrep()
      const previous=set
      if(standby?.n===n)set=standby.world
      else {discard();set=build(n)}
      standby=old!=null&&(old===1||n===1)?{n:old,world:previous}:null
      if(!standby)previous?.dispose()
      room=n;land=path=null
      lastView.identity()
      renderer.shadowMap.needsUpdate=true
      walker=null;id=0;base.zoom=1
      const state=fixtures[n]??={}
      set.sound=audio.enter(n,set)
      objects=interaction(set,renderer,camera,state,signal,update,removed)
      witness=intro&&n===1?set.layout.meetBae():null
      const pose=witness?'welcome':n===1&&old!=null&&set.poses['from'+old]?'from'+old:start
      walker=walk(pose,objects.blocked,witness?.layout||set.layout,(distance,now,pos,ahead)=>{
        if(distance>0)practice('walk',pos)
        audio.walk(distance,now)
        if(witness&&ahead>0&&distance>0&&witness.atDoor(pos))signal({to:0})
      })
      start='entry'
      renderer.toneMapping=T.ACESFilmicToneMapping
      renderer.toneMappingExposure=1.05
      camera.fov=46;camera.near=.018;camera.far=55
      if(!previous)resize()
      else update()
    },
    show(n,selected,buttons,measuring,face,calling){
      if(set.scene.userData.phoneDisplay)set.scene.userData.phoneDisplay.visible=calling
      expression=face
      step=measuring
      markers=[...buttons];focus(selected)
    },
    get objects(){return objects},
    clearFixtures(){cancelPrep();discard();room=undefined;for(const key of Object.keys(fixtures))delete fixtures[key]},
    photo(){return id===1?photoData:snapshot(objects.measuring===2)}
  }
  function snapshot(towel=true){
      render(towel)
      const snap=document.createElement('canvas')
      snap.width=1120;snap.height=Math.round(1120*canvas.height/canvas.width)
      snap.getContext('2d').drawImage(canvas,0,0,snap.width,snap.height)
      const image=snap.toDataURL('image/jpeg',.86)
      if(towel)render(false)
      return image
  }
}
