import * as T from 'three'
import {bindFabric} from './fabric.js'
import {details} from './details.js'
import {V} from './kit.js'

const {clamp,lerp}=T.MathUtils
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const ease=t=>t*t*(3-2*t)
const shoes=['right','left']

export function interaction(set,renderer,camera,state,signal,update,removed){
  const {actions,joints,flows}=set
  const meta=id=>set.meta?.get(id)||{}
  const reverse=new Set(),examined=new Set()
  let part,pull,detail=0,approach
  const tap=[...actions.keys()].find(name=>/^sink[0-9-]*$/.test(name))
  const isFixed=id=>!!details[id]||id===104||!!set.poses?.[id]
  function bladeAt(j,x,z,sweep=false){
    const b=set.blades?.find(part=>part.hinge===j.o)
    if(!b)return false
    const point=b.a.worldToLocal(V(x,0,z)).sub(j.o.position)
    if(sweep)return point.x<.165&&point.z>-.16&&(point.x**2+point.z**2)<(b.w+.16)**2
    const angle=j.o.rotation.y,c=Math.cos(angle),s=Math.sin(angle)
    const t=clamp(-point.x*c+point.z*s,0,b.w)
    return Math.hypot(point.x+t*c,point.z-t*s)<.166
  }
  for(const [name,hook] of set.hooks||[])hook(state[name])
  const rays=new T.Raycaster(),stage=new T.Scene(),eye=new T.PerspectiveCamera(38,1,.005,60)
  const pivot=new T.Group(),key=new T.DirectionalLight(0xffead0,2.3)
  key.position.set(-3,4,3)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  key.shadow.bias=-.00011
  key.shadow.normalBias=.00018
  stage.add(key.target)
  stage.environment=set.scene.environment;stage.environmentIntensity=.45
  stage.add(pivot,key,new T.HemisphereLight(0xe2efff,0xbda087,1.35))
  const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
    color:0x051015,transparent:true,depthWrite:false,depthTest:false,toneMapped:false
  }))
  veil.renderOrder=-10;veil.frustumCulled=false
  veil.material.onBeforeCompile=shader=>{shader.vertexShader='void main(){gl_Position=vec4(position.xy,0.,1.);}'}
  // Opaque meshes are drawn first, so put the dim layer in its own pass.
  const backdrop=new T.Scene()
  backdrop.add(veil)
  let fabric,grasp,dragDepth=0
  let held,focus=0,progress=0,last=0,scale=1,target=1,panX=0,panY=0,measuring=0
  const soles=new Set()
  let backSeen=false
  const orientation=new T.Quaternion(),startRotation=new T.Quaternion(),startPoint=V()
  const angle=new T.Euler()
  let yaw=0,tilt=0,turn
  let targetVersion=0
  function dirty(){renderer.shadowMap.needsUpdate=true;targetVersion++}
  function applyJoint(j){
    const value=lerp(j.closed,j.open,ease(j.value))
    if(j.slide){
      j.o.position[j.slide]=value
      if(j.lift)j.o.position.y=j.y+j.lift*Math.sin(Math.PI*j.value)
    }
    else j.o.rotation[j.axis]=value
  }
  for(const [name,j] of joints){
    j.value=Number(!!state[name]);applyJoint(j)
  }
  function towels(amount){
    held.fan=amount
    const [,second,top]=held.obj.towels
    second.rotation.x=-.39*ease(clamp((amount-.21)/.79,0,1))
    top.rotation.x=-.87*ease(clamp(amount/.86,0,1))
  }
  // Shelf volumes and handed-in evidence use the same lit inspection pass as room props.
  function holdRecord(record){
    if(held)restore()
    const {obj,size}=record
    const slot=focus===102&&actions.get(102)?.volumes?.get(record.id)
    const previous={scale,target,panX,panY}
    if(slot){
      slot.visible=false
      slot.updateWorldMatrix(true,false)
      const point=slot.localToWorld(V(0,.155,0)).project(camera)
      startPoint.set(point.x*innerWidth/innerHeight*.4,point.y*.4,-1.16)
      startRotation.copy(camera.quaternion).invert().multiply(slot.getWorldQuaternion(new T.Quaternion()))
        .multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI/2))
    }else{
      startPoint.set(.01,-.22,-.76)
      startRotation.setFromEuler(angle.set(.32,-.42,-.1))
    }
    progress=0;turn=null;scale=target=1;panX=panY=0
    orientation.setFromEuler(angle.set(.035,-.045,0))
    pivot.add(obj)
    held={obj,record,slot,size,previous,front:orientation.clone(),name:'record'}
    dirty();update()
    return {
      hit:(x,y)=>targetAt(x,y).hit,
      face:()=>facing().z,
      reset:(factor=1,y=0)=>{
        scale=target=factor;panX=0;panY=y
        orientation.copy(held.front);turn=null;update()
      },
      close(){if(held?.record===record){restore();update()}}
    }
  }
  function restore(){
    if(!held)return
    if(held.record){
      pivot.remove(held.obj)
      if(held.slot)held.slot.visible=true
      ;({scale,target,panX,panY}=held.previous)
      held.record.dispose()
      held=null;turn=null;progress=0;dirty()
      return
    }
    const {obj,parent,position,rotation,contacts}=held
    if(!focus)set.sound('put',held.name)
    held.fabric?.restore();dragDepth=0;pull=null
    const spoon=meta(held.name).spoon
    if(spoon){spoon.position.set(0,0,0);spoon.quaternion.identity()}
    if(held.name===4){state.spread=false;towels(0)}
    if(held.name===36){const j=joints.get('nib');j.stroke=0;j.button.position.y=0}
    const paper=meta(held.name).paper
    if(paper){paper.value=paper.goal=0;paper.pose(0)}
    if(held.name===5){state.lid=false;const lid=joints.get('lid');lid.value=0;applyJoint(lid)}
    for(const {key} of meta(held.name).tools||[]){
      const joint=joints.get(key)
      state[key]=false;joint.value=0;applyJoint(joint)
    }
    parent.add(obj);obj.position.copy(position);obj.quaternion.copy(rotation)
    for(const o of contacts)o.visible=true
    held=null;progress=0;dirty()
  }
  function lift(name){
    turn=null
    restore()
    if(name===36){
      state.presses=0;state.nib=false
      const j=joints.get('nib')
      j.value=0;applyJoint(j)
    }
    const paper=meta(name).paper
    if(paper)paper.value=paper.goal=0
    const obj=actions.get(name)
    set.sound('lift',name)
    const contacts=[]
    obj.traverse(o=>{if(o.userData.contact){contacts.push(o);o.visible=false}})
    held={name,obj,parent:obj.parent,position:obj.position.clone(),rotation:obj.quaternion.clone(),contacts}
    obj.updateWorldMatrix(true,true)
    startRotation.copy(camera.quaternion).invert().multiply(obj.getWorldQuaternion(new T.Quaternion()))
    pivot.add(obj)
    obj.position.set(0,0,0);obj.quaternion.identity()
    pivot.quaternion.identity();pivot.position.set(0,0,0)
    const bounds=new T.Box3()
    obj.updateWorldMatrix(true,true)
    obj.traverseVisible(o=>{if(o.isMesh)bounds.expandByObject(o,true)})
    const center=bounds.getCenter(V())
    if(obj.userData.fabric){
      fabric??=bindFabric(obj)
      held.fabric=fabric(grasp)
      center.copy(held.fabric.anchor);grasp=null
    }
    held.size=bounds.getSize(V())
    if(paper)center.set(0,0,0)
    if(meta(name).spoon){center.set(0,.045,0);held.size.set(.37,.244,.207)}
    if(name===4){held.fan=0;center.y=1.171}
    if(name===5){center.y=.093;held.size.y=.22}
    obj.position.copy(center).negate()
    held.parent.localToWorld(center.applyQuaternion(held.rotation).add(held.position))
    startPoint.copy(camera.worldToLocal(center)).multiplyScalar(Math.tan(camera.fov*Math.PI/360)/camera.zoom/Math.tan(19*Math.PI/180))
    // Preserve screen coordinates at the instant of pickup.
    startPoint.x=center.x;startPoint.y=center.y
    startPoint.z=Math.min(-.01,startPoint.z)
    orientation.setFromEuler(angle.set(({1:.88,4:.38,5:.57,6:.11})[name]??1.63,name===6?.35:-.14,0))
    if(set.meta)orientation.setFromEuler(angle.set(meta(name).tilt??.095,-.047,0))
    if(held.fabric)orientation.setFromEuler(angle.set(.075,name===22?-.04:-.36,0))
    if(shoes.includes(name))orientation.premultiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),Math.PI))
    held.front=orientation.clone()
    yaw=angle.y;tilt=angle.x
    dirty();update()
  }
  function select(id){
    if(held?.record)return
    const body=actions.get(104)
    if(body&&!id){
      const visible=!removed(104)
      if(body.visible!==visible){body.visible=visible;dirty()}
    }
    if(held&&removed(held.name)){
      release()
      for(const name of held.name==='left'||held.name==='right'?shoes:[held.name]){
        actions.get(name).visible=false
      }
      restore()
    }
    if(id===focus)return
    if(focus===15&&state.tag)state.tag=false
    focus=id
    detail=0;approach=null
    if(id||!held){scale=target=1;panX=panY=0}
    if(!id){turn=null;release();return}
    if(held)restore()
    if(isFixed(id)){set.sound('inspect');return}
    const name=id===3?(shoeName||'right'):meta(id).parts?.includes(part)?part:id
    lift(name)
  }
  function measure(step){
    if(set.room)return
    if(step!==measuring)set.sound('tape',step)
    measuring=step
    actions.get('tape0').visible=step>0;actions.get('tape1').visible=step>1
    update()
  }
  let shoeName
  function inSwing(j,x,z){
    const dx=x-j.o.parent.position.x-.267,dz=z-.68
    return dx<.18&&dz>0&&Math.hypot(dx,dz)<.72
  }
  function toggle(name){
    if((name.startsWith('locker')&&inSwing(joints.get(name),camera.position.x,camera.position.z))||
       (name.startsWith('cab')&&bladeAt(joints.get(name),camera.position.x,camera.position.z,true))){
      signal('clearance');return
    }
    state[name]=!state[name]
    if(name==='nib'){
      joints.get(name).stroke=.21
      state.presses=(state.presses||0)+1
      state.nib=state.presses%3!==0
    }
    set.hooks?.get(name)?.(state[name])
    set.sound(name)
    if(focus)signal('tool')
    update()
  }
  // Resolve the same action for hovering and clicking, without picking anything up.
  function fieldAction(name){
    if(shoes.includes(name))return 3
    if(name==='notice')return 7
    if(name==='lid')return 5
    if(joints.has(name)){
      for(const [id,options] of set.meta||[])if(options.tools?.some(t=>t.key===name))return fieldAction(id)
    }
    const id=meta(name).clue??name
    const cover=meta(id).container
    if(cover&&!state[cover])return cover
    if(id===18&&!state.glass)return 'glass'
    if(id===20&&!state.goBoard)return 'goBoard'
    if(id===27&&!state.rack)return 'rack'
    return id
  }
  function use(name){
    if(removed(name))return
    if(name==='spread'&&focus===4){
      state.spread=!state.spread
      set.sound('turn',1);signal('tool');update();return
    }
    if(name==='advanceSheet'||name==='rewindSheet')return advanceSheet(name==='rewindSheet'?-1:1)
    if(name==='fold39'&&(!state.open39||joints.get('open39').value<.95))return
    if(name==='open39'&&state.fold39)state.fold39=false
    if(name==='restricted'){set.sound('restricted');return signal('restricted')}
    if(typeof name==='string'&&name.startsWith('go')&&/^go[0-9]$/.test(name))return signal({to:+name.slice(2)})
    if(set.hooks?.has(name))return toggle(name)
    if(name==='exit')return signal('exit')
    if(!held&&!focus){
      if(shoes.includes(name))shoeName=name
      if(meta(name).parts)part=name
      name=fieldAction(name)
      if(removed(name))return
    }
    if(joints.has(name))return toggle(name)
    if(typeof name==='string'&&/^(shower\d|sink[0-9-]*)$/.test(name)){
      const on=state[name+'Hot']||state[name+'Cold']
      state[name+'Hot']=false;state[name+'Cold']=!on
      if(focus===22)signal('tool')
      set.sound(name);update();return
    }
    if(name===2||name==='tape0'||name==='tape1'){
      if(!measuring)return signal(2)
      measure(0);signal('cancel');return
    }
    if(measuring===1&&name===6){measure(2);signal('measured');return}
    if(measuring)measure(0)
    if(typeof name==='number')signal(name)
  }
  function targetAt(x,y){
    const scene=held?pivot:set.scene
    scene.updateWorldMatrix(true,true)
    rays.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},held?eye:camera)
    const meshes=[]
    scene.traverseVisible(o=>{if(o.isMesh&&!o.userData.contact)meshes.push(o)})
    const hit=rays.intersectObjects(meshes,false)[0]
    let obj=hit?.object
    while(obj&&!obj.userData.action)obj=obj.parent
    return {hit,obj}
  }
  function hoverAt(x,y){
    if(held||focus)return
    const {obj}=targetAt(x,y)
    if(!obj)return
    const name=obj.userData.action,action=fieldAction(name)
    if(action==='restricted'||removed(action))return
    // Highlight the shoe or bowl under the cursor, but include a book's cover and pages together.
    const prop=shoes.includes(name)||meta(name).parts?actions.get(name):actions.get(action)
    return {action,prop:prop||obj}
  }
  const facing=()=>V(0,0,1).applyQuaternion(orientation.clone().invert())
  function advanceSheet(dir=1,auto=true){
    const paper=meta(focus).paper
    if(!paper||!held||pull||turn)return
    if((paper.back?-1:1)*facing().z<.45){
      const end=held.front.clone()
      if(paper.back)end.premultiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI))
      turn={from:orientation.clone(),end,time:performance.now(),open:auto?dir:0}
      set.sound('turn',held.name)
      update();return
    }
    if(paper.goal!==paper.value)return
    paper.goal=clamp(paper.goal+dir,0,paper.labels.length)
    target=1;panX=panY=0
    set.sound('turn',held.name)
    signal('tool');update()
  }
  function pick(x=innerWidth/2,y=innerHeight/2){
    if(held&&!focus)restore()
    if(focus===102){
      const volume=targetAt(x,y).obj?.userData.volume
      if(volume)return signal({volume})
    }
    if(focus>=101)return signal('back')
    const {hit,obj}=targetAt(x,y)
    const action=obj?.userData.action
    if(focus){
      if(!hit)return signal('back')
      const {paper,tools,book,requires,also}=meta(focus)
      if(!held){
        if(focus===15&&action==='tag')return toggle('tag')
        if(details[focus]&&(detail||action===focus||action==='notice'))return flip()
        if(action!==focus&&action!=='notice')return signal('back')
        target=target>1.1?1:1.65
        panX=(.5-x/innerWidth)*(target-1);panY=(y/innerHeight-.5)*(target-1)
        update();return
      }
      if(paper){
        const page=obj?.userData.page
        if(page&&page<paper.value&&paper.value===paper.goal&&!turn&&facing().z>.45)
          return advanceSheet(page-paper.goal)
        return advanceSheet(paper.goal===paper.labels.length?-1:1,false)
      }
      if(tools?.some(t=>t.key===action))return use(action)
      if(book)return use(also&&state[requires]&&!state[also]?also:requires)
      if(focus===4)return use('spread')
      if(focus===36)return toggle('nib')
      if(focus===5)return toggle('lid')
      if(!held.fabric)return flip()
      return
    }
    if(obj?.userData.fabric)grasp=obj.worldToLocal(hit.point.clone())
    if(obj)use(action)
  }
  function grab(x,y){
    const {paper,book,requires,also}=meta(focus)
    if(book&&held&&progress===1&&!turn&&facing().z>.84&&scale<1.25){
      const {hit,obj}=targetAt(x,y)
      const key=obj?.userData.action
      if(key===requires||also&&key===also){
        const v=held.obj.worldToLocal(hit.point.clone())
        const corner=key===also
        const joint=joints.get(key),start=Number(!!state[key])
        const edge=corner||Math.abs(v.x+book/2)>book*.61
        if(edge&&start===joint.value&&!(key===requires&&state[also])){
          pull={joint,key,corner,start,x,y}
          set.sound('turn',held.name);return
        }
      }
    }
    if(paper&&held&&progress===1&&paper.value===paper.goal&&!turn&&
       (paper.back?-1:1)*facing().z>.84&&scale<1.25){
      const {hit}=targetAt(x,y)
      if(hit){
        const v=held.obj.worldToLocal(hit.point.clone())
        // The edge, not the entire face, is a handle. Elsewhere drag rotates.
        const edge=focus===19?v.y>.009:focus===18?v.x>.021:
          focus===35?v.x>.015&&v.y<0:Math.abs(v.y)>.015
        if(edge){
          pull={paper,x,y,start:paper.goal,dir:paper.goal===paper.labels.length?-1:1}
          set.sound('turn',held.name);return
        }
      }
    }
    if(!held?.fabric||!focus||progress<1)return
    rays.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},eye)
    const hit=rays.intersectObject(held.obj.userData.fabric.sheet,false)[0]
    if(!hit)return
    dragDepth=hit.point.z
    held.fabric.grab(hit.point)
    set.sound('turn',held.name)
    update()
  }
  function release(){
    if(pull){
      const {paper,joint,key,start,dir}=pull
      pull=null
      if(paper)paper.goal=start+(Math.abs(paper.value-start)>.24?dir:0)
      else if(focus&&Math.abs(joint.value-start)>.27)toggle(key)
      if(focus&&paper)signal('tool')
      update()
    }
    if(!dragDepth)return
    held?.fabric?.release();dragDepth=0;update()
  }
  function fixedView(){
    if(held?.record){
      const prev=held.previous
      camera.zoom*=prev.scale
      return [prev.panX,prev.panY]
    }
    if(detail){
      const [,pos,at,fov]=details[focus][detail-1]
      camera.position.set(...pos);camera.lookAt(...at);camera.fov=fov
    }
    if(approach){
      const t=(performance.now()-approach.time)/310
      const from=approach.camera
      if(t>=1||from.position.distanceTo(camera.position)>2.5)approach=null
      else{
        const a=1-ease(t)
        camera.position.lerp(from.position,a)
        camera.quaternion.slerp(from.quaternion,a)
        camera.fov=lerp(camera.fov,from.getEffectiveFOV(),a)
        update()
      }
    }
    if(focus===6&&detail===1&&!approach)backSeen=true
    camera.zoom*=scale
    return [panX,panY]
  }
  function flip(){
    if(!held?.record&&details[focus]){
      detail=(detail+1)%(details[focus].length+1)
      approach=reduced.matches||focus===10?null:{camera:camera.clone(),time:performance.now()}
      scale=target=1;panX=panY=0
      set.sound('inspect');signal('tool');update();return
    }
    if(!held||!focus&&!held.record)return
    set.sound('turn',held.name)
    // Keep the basket and fabric upright, and turn shoes sole-up.
    const upright=held.fabric||held.name===4
    const current=turn?.end||orientation
    const end=held.front.clone()
    const view=V(0,0,1).applyQuaternion(current.clone().invert())
    const halfTurn=new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI)
    if(upright)end.copy(current).multiply(halfTurn)
    else if(focus===24){
      if(view.y>=-.54)end.setFromEuler(angle.set(-1.38,0,0))
    }else if(shoes.includes(held.name)){
      if(view.y>=-.52)end.premultiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI))
    }else if(view.z>=-.63)end.premultiply(halfTurn)
    turn={from:orientation.clone(),end,time:performance.now()}
    update()
  }
  function rotate(dx,dy,pan=false,x,y){
    if(pull&&x!=null){
      if(pull.joint){
        const distance=pull.corner?((x-pull.x)+(y-pull.y))*.707:pull.x-x
        pull.joint.value=clamp(pull.start+distance/(innerHeight*(pull.corner?.38:.5)),0,1)
        applyJoint(pull.joint)
        update();return
      }
      const {paper,start,dir}=pull
      const d=focus===18?pull.x-x:focus===35?((x-pull.x)+(y-pull.y))*.707:pull.y-y
      paper.value=start+dir*clamp(dir*d/(innerHeight*.31),0,1)
      paper.pose(paper.value)
      update();return
    }
    if(dragDepth&&held?.fabric&&x!=null){
      rays.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},eye)
      held.fabric.drag(rays.ray.at(dragDepth/rays.ray.direction.z,V()))
      update();return
    }
    if(held?.fabric&&!reduced.matches)held.fabric.kick(V(-dx*.004,dy*.004,0))
    if(pan||!held){
      panX=clamp(panX+dx/innerWidth,-.8,.8);panY=clamp(panY-dy/innerHeight,-.8,.8)
    }else{
      turn=null
      const unit=5/Math.min(innerWidth,innerHeight)
      if(held.fabric||held.name===4){
        // Orbit the loaded basket without inverting it and its contents.
        yaw+=dx*unit
        tilt=held.fabric?clamp(tilt+dy*unit,-.32,.55):clamp(tilt+dy*unit,-.46,1.32)
        orientation.setFromEuler(angle.set(tilt,yaw,0,'XYZ'))
      }else orientation.premultiply(new T.Quaternion().setFromEuler(angle.set(dy*unit,dx*unit,0,'XYZ'))).normalize()
    }
    update()
  }
  function zoom(factor){target=clamp(target*factor,.7,5);update()}
  function tick(now){
    const dt=clamp((now-last)/1000,.001,.06)
    last=now
    let run=false
    if(turn){
      const t=reduced.matches?1:clamp((now-turn.time)/320,0,1)
      orientation.slerpQuaternions(turn.from,turn.end,ease(t))
      if(held.fabric||held.name===4){
        // Recover yaw even when dragging interrupts a turn.
        const right=V(1,0,0).applyQuaternion(orientation)
        yaw=Math.atan2(-right.z*Math.cos(tilt)+right.y*Math.sin(tilt),right.x)
      }
      if(t===1){
        const open=turn.open
        turn=null
        if(open)advanceSheet(open)
      }
      else run=true
    }
    for(const [name,j] of joints){
      if(pull?.joint===j)continue
      if(j.stroke){
        j.stroke=reduced.matches?0:Math.max(0,j.stroke-dt)
        j.button.position.y=-.009*Math.sin(Math.PI*j.stroke/.21)
        run=true
      }
      if(name==='open39'&&!state.open39&&joints.get('fold39').value>0){run=true;continue}
      const end=name==='nib'&&state.nib&&state.presses%3===1 ? .42 : Number(!!state[name])
      if(j.value===end)continue
      const speed=name==='nib'?6:name.startsWith('open')?2.25:3.2
      j.value=reduced.matches?end:j.value+clamp(end-j.value,-dt*speed,dt*speed)
      applyJoint(j)
      if(j.value===end)set.sound('contact',name)
      if(!held||!['lid','nib','open17','open39','fold39'].includes(name))dirty()
      run=true
    }
    for(const flow of flows)if(flow(state,dt,now/1000))run=true
    if(held?.record){
      progress=reduced.matches?1:Math.min(1,progress+dt*3.5)
      if(held.record.tick?.(dt,reduced.matches)||progress<1)run=true
    }else if(held){
      if(held.name===4){
        const end=Number(!!focus&&!!state.spread)
        if(held.fan!==end){
          const jump=dt*(focus?2.16:7)
          towels(reduced.matches?end:held.fan+clamp(end-held.fan,-jump,jump))
          run=true
        }
      }
      const paper=meta(held.name).paper
      if(paper&&!pull){
        if(!focus)paper.goal=0
        if(paper.goal!==paper.value){
          const diff=paper.goal-paper.value
          const stage=diff>0?Math.floor(paper.value):Math.ceil(paper.value)-1
          const speed=focus?1/paper.durations[stage]:24
          const next=reduced.matches?paper.goal:paper.value+clamp(diff,-speed*dt,speed*dt)
          paper.value=Math.abs(next-paper.goal)<.0001?paper.goal:next
          paper.pose(paper.value)
          run=true
        }
      }
      if(!focus){
        for(const {key} of meta(held.name).tools||[])state[key]=false
        if(held.name===5)state.lid=false
      }
      const speed=held.fabric?(focus?1.63:-2.3):(focus?4.4:-6)
      progress=reduced.matches?Number(!!focus):clamp(progress+dt*speed,0,1)
      if(held.fabric?.tick(dt,ease(progress),reduced.matches))run=true
      if(!progress)restore()
      else if(progress<1)run=true
    }
    if(Math.abs(scale-target)>.001){scale=reduced.matches?target:lerp(scale,target,1-Math.exp(-dt*18));run=true}
    else scale=target
    return run
  }
  function draw(){
    if(!held)return
    const f=ease(progress),size=held.size
    eye.aspect=innerWidth/innerHeight
    eye.zoom=lerp(1,scale,f);eye.updateProjectionMatrix()
    const span=held.fabric?.span
    const {book,requires,paper,spoon}=meta(held.name)
    const leaf=book||0
    const opened=leaf?joints.get(requires).value:0
    const [width,tall,dy=0,dx=0]=paper?.frame(paper.value)||[size.x+leaf*opened,size.y]
    const height=span?Math.max(span*1.34,.51/eye.aspect):Math.max(tall,size.z,width/Math.min(1.42,eye.aspect))/(paper?.79:.74)
    const z=height/(2*Math.tan(19*Math.PI/180))+size.z*.34
    const depth=lerp(-startPoint.z,z,f)
    pivot.position.set(
      lerp(startPoint.x/-startPoint.z,panX*height*eye.aspect/(scale*z),f)*depth,
      lerp(startPoint.y/-startPoint.z,(panY*height/scale+(span||0)*.45)/z,f)*depth,
      -depth)
    pivot.quaternion.slerpQuaternions(startRotation,orientation,f)
    if(held.record){
      const r=held.record
      pivot.position.y+=height*(r.offset??.052)*f/scale
      if(r.center)pivot.position.add(V(r.center*f,0,0).applyQuaternion(pivot.quaternion))
    }
    if(opened||paper)pivot.position.add(V((leaf*opened*.49+dx)*f,dy*f,0).applyQuaternion(pivot.quaternion))
    if(spoon){
      // The other hand holds the spoon upright while the bowl turns.
      const q=pivot.quaternion.clone().invert()
      pivot.position.x-=.061*f
      spoon.position.set(.158,-.099,.048).applyQuaternion(q).sub(held.obj.position)
        .multiplyScalar(f).addScaledVector(V(0,1,0),.124*Math.sin(Math.PI*f))
      spoon.quaternion.identity().slerp(q.multiply(new T.Quaternion().setFromEuler(angle.set(-1.05,0,-.06))),f)
    }
    if(progress===1&&!held.record){
      const view=V(0,0,1).applyQuaternion(orientation.clone().invert())
      if(focus===16&&paper.value===paper.labels.length&&paper.goal===paper.value&&!pull)held.readAll=true
      if(focus===41||focus===24&&view.y<-.54)examined.add(held.name)
      if(focus===3&&view.y<-.52)soles.add(held.name)
      if(focus===24?view.y<-.54:view.z<-.63)reverse.add(focus)
    }
    veil.material.opacity=f*.68
    renderer.autoClear=false
    renderer.render(backdrop,eye);renderer.clearDepth()
    const r=Math.max(.17,height*.86)
    key.target.position.copy(pivot.position)
    key.position.set(-.85,1.2,1.7).multiplyScalar(r).add(pivot.position)
    Object.assign(key.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:r*.35,far:4*r})
    key.shadow.camera.updateProjectionMatrix()
    renderer.shadowMap.needsUpdate=true
    renderer.render(stage,eye)
    renderer.autoClear=true
  }
  function blocked(x,z){
    if(set.room){
      for(const {key} of set.blades){
        const j=joints.get(key)
        if((state[key]||j.value)&&bladeAt(j,x,z,j.value!==Number(!!state[key])))return true
      }
      return false
    }
    if(actions.get(104)?.visible&&Math.abs(x-1.43)<.47&&z>2.65&&z<4.75)return true
    if(z>1.43||x<6.55)return false
    for(const [name,j] of joints){
      if(!name.startsWith('locker'))continue
      if(j.value!==Number(!!state[name])&&inSwing(j,x,z))return true
      if(!j.value)continue
      const a=j.o.rotation.y,dx=x-j.o.parent.position.x-.267,dz=z-.68
      const t=clamp(-dx*Math.cos(a)+dz*Math.sin(a),0,.54)
      if(Math.hypot(dx+t*Math.cos(a),dz-t*Math.sin(a))<.19)return true
    }
    return false
  }
  return {holdRecord,update,grab,release,pick,hoverAt,select,draw,tick,rotate,zoom,measure,blocked,use,flip,
    get targetVersion(){return targetVersion},
    marker(name){
      const j=joints.get(name)
      if(set.room)return new T.Box3().setFromObject(j.o,true).getCenter(V())
      const point=name.startsWith('locker')?V(-.437,-.03,.055):name.startsWith('sink')?V():V(0,0,.246)
      return j.o.localToWorld(point)
    },
    get lifted(){return held?ease(progress):0},
    get fixed(){return isFixed(focus)},
    isFixed,meta,isOpen:key=>!!state[key],
    controls(){return [...joints.keys()].filter(k=>!['nib','tag','fold39'].includes(k)&&!k.startsWith('open'))},
    get measuring(){return measuring},
    fixedView,tap,
    get previewDoor(){return focus===10&&detail===2},
    partLabel(id){
      const keys=id===3?shoes:meta(id).parts
      if(!keys)return ''
      const name=held&&id===focus?held.name:id===3?shoeName||'right':keys.includes(part)?part:id
      return id===3?(name==='left'?'왼쪽':'오른쪽'):(keys.indexOf(name)+1)+' / '+keys.length
    },
    detailLabel(id){return details[id]?.[id===focus?detail:0]?.[0]||(id===10?'관리번호 보기':details[id]?'전체 보기':'')},
    nextItem(){
      const parts=meta(focus).parts
      part=parts[(parts.indexOf(held.name)+1)%parts.length]
      scale=target=1;panX=panY=0;lift(part);signal('tool')
    },
    otherShoe(){shoeName=held.name==='right'?'left':'right';scale=target=1;panX=panY=0;lift(shoeName);signal('tool')},
    lid(){toggle('lid')},
    incomplete(){
      const {requires,also,book,paper}=meta(focus)
      if(approach)return '잠시 후 다시 촬영하세요.'
      if(held&&progress<1||turn||pull)return '물건을 바로 잡고 있습니다.'
      if(paper){
        if(paper.back&&facing().z>-.5)return '봉투를 뒤집어 뒷면을 확인해 보세요.'
        if(paper.goal!==paper.value||(paper.value!==paper.labels.length&&!held?.readAll))
          return focus===16?'두 통의 편지와 맨 아래 답장 초안까지 펼쳐 보세요.':
            focus===19?'덮개 안쪽에 글씨가 보입니다.':'접힌 부분을 펼쳐 보세요.'
      }
      if(focus===15&&joints.get('tag').value<.9)return '3300번 번호표를 들어 보세요.' 
      if(book&&!state[requires])return '표지를 클릭해 펼쳐 보세요.'
      if(requires&&joints.get(requires).value<.96||also&&joints.get(also).value<.96)return '접힌 부분을 펼쳐 보세요.'
      if([19,23,24,38].includes(focus)&&!reverse.has(focus))return '반대쪽도 확인해 보세요.'
      if(focus===24&&meta(24).parts.some(key=>!examined.has(key)))return '네 그릇의 밑면과 숟가락을 모두 확인해 보세요.'
      if(focus===41&&meta(41).parts.some(key=>!examined.has(key)))return '두 국자와 반납표를 비교해 보세요.'
      if(focus===36&&(!state.presses||state.presses<2||joints.get('nib').value<.95))return '펜 끝이 제대로 들어가는지 확인해 보세요.'
      if(focus===22&&!state.heard)return '수돗물이 흐를 때 TV 소리를 확인해 보세요.' 
      if(focus===5&&joints.get('lid').value<.9)return '뚜껑이 닫혀 있습니다.'
      if(focus===3&&soles.size<2)return '양쪽 밑창을 모두 확인해야 비교할 수 있습니다.'
      if(focus===6&&!backSeen)return '등받이 뒷면을 아직 확인하지 않았습니다.'
    },
    dispose(){restore();key.shadow.dispose();veil.geometry.dispose();veil.material.dispose()}
  }
}
