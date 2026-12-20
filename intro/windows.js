import {wornPrint} from '../ui/markings.js'
import {cellShot} from './cell-shot.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const {sin, cos, PI} = Math
let seed = 42
const random = () => (seed = seed*16807%2147483647)/2147483647
function painted(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w; c.height=h
  draw(c.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}
const enamel=painted(1024,1024,(g,w,h)=>{
  g.fillStyle='#e4e4dc';g.fillRect(0,0,w,h)
  for(let i=0;i<1800;i++){
    const x=random()*w,y=random()*h,r=random()**3*112+1
    const d=g.createRadialGradient(x,y,0,x,y,r)
    d.addColorStop(0,i%2?'#1c24320d':'#fffbd019');d.addColorStop(1,'#88888800')
    g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<1000;i++){
    const x=random()*w,y=random()*h
    g.fillStyle=i%2?'#30190b5a':'#fffad070'
    for(let j=0;j<random()*9;j++)g.fillRect(x+random()*7,y+random()*3,random()*3,random()*1.3)
  }
  const px=g.getImageData(0,0,w,h)
  for(let i=0;i<px.data.length;i+=4){
    const v=random()*25-13
    for(let j=0;j<3;j++)px.data[i+j]+=v
  }
  g.putImageData(px,0,0)
})
enamel.wrapS=enamel.wrapT=T.RepeatWrapping
enamel.repeat.set(.31,.31)
const basic = color => new T.MeshBasicMaterial({color})
const steel = new T.MeshStandardMaterial({color:0x93958b,metalness:.68,roughness:.32})
const rubber = 0x101719
const cube = new T.BoxGeometry()
function mesh(parent,geo,color,x=0,y=0,z=0){
  const obj=new T.Mesh(geo,color.isMaterial?color:new T.MeshStandardMaterial({color}))
  obj.position.set(x,y,z)
  obj.castShadow=obj.receiveShadow=true
  parent.add(obj)
  return obj
}
function box(parent,x,y,z,w,h,d,c,r=0){
  const o=mesh(parent,r?new RoundedBoxGeometry(w,h,d,2,r):cube,c,x,y,z)
  if(!r)o.scale.set(w,h,d)
  return o
}
function bolt(parent,x,y,z,r=.026) {
  const head=mesh(parent,new T.CylinderGeometry(r*.91,r,.02,24),steel,x,y,z)
  head.rotation.x=PI/2
  box(parent,x,y,z+.0105,r*1.34,.004,.001,rubber).rotation.z=random()*PI
}
function contour(w,h,r){
  const s=new T.Shape(),a=w/2,b=h/2
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-PI/2,0)
  s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,PI/2)
  s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,PI/2,PI)
  s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,PI,PI*1.5)
  return s
}
function surround(parent,id){
  const [w,h,r,color] = [[2.22,1.4,.035,0x467575],[1.89,1.89,.944,0xad4b26],[2.5,1.86,.26,0x795339]][id]
  const paint=new T.MeshStandardMaterial({color,map:enamel,bumpMap:enamel,bumpScale:.006,roughness:.56,metalness:.23})
  const trim=id===2?new T.MeshStandardMaterial({color:0xd9b87a,metalness:.51,roughness:.36}):steel
  const profile = n => contour(w+n*2,h+n*2,r+n)
  function frame(outer,inner,z,depth,c,b=.009){
    const shape=outer===null?contour(22,18,.01):profile(outer)
    shape.holes.push(profile(inner))
    mesh(parent,new T.ExtrudeGeometry(shape,{depth,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:20}),c,0,0,z)
  }
  frame(null,.065,-.19,.18,paint)
  frame(.192,.045,.002,.014,rubber)
  frame(.17,.034,.02,.045,id===0?paint:trim,.013)
  frame(.043,.01,-.16,.25,rubber)
  frame(.009,0,-.166,.022,trim,.004)
  if(id!==0){
    const glass=painted(1024,768,(g,w,h)=>{
      g.fillStyle='#eaf6ff09';g.fillRect(0,0,w,h)
      g.transform(1,0,-.39,1,0,0)
      for(const [x,width] of [[228,80],[334,25],[936,150],[1104,12]]){
        g.fillStyle='#fff9da12';g.fillRect(x,0,width,h)
      }
      g.resetTransform()
      if(id===1)for(let i=0;i<750;i++){
        const x=random()*w,y=random()*h,r=random()**3*3.5+.45
        g.beginPath();g.ellipse(x,y,r,r*1.34,0,0,PI*2)
        g.fillStyle='#1221354a';g.fill()
        g.fillStyle='#ffffff97';g.fillRect(x-r*.52,y,r*.98,r*.56)
      }
    })
    mesh(parent,new T.PlaneGeometry(w+.02,h+.02),new T.MeshBasicMaterial({map:glass,transparent:true,depthWrite:false}),0,0,-.177).castShadow=false
  }
  if(id===1){
    for(let i=0;i<16;i++)bolt(parent,1.05*cos(i*PI/8),1.05*sin(i*PI/8),.082,.032)
    for(const x of [-1,1]){
      box(parent,x*1.17,0,.074,.28,.25,.14,paint,.032)
      box(parent,x*1.17,0,.15,.09,.4,.07,trim,.022)
      bolt(parent,x*1.17,0,.19,.041)
    }
  }else{
    for(const x of [-1,1])for(const y of [-1,1]){
      bolt(parent,x*(w/2+.098),y*(h/2-.105),.084)
      bolt(parent,x*(w/2-.23),y*(h/2+.1),.084)
    }
  }
  for(const x of [-1,1]){
    box(parent,x*1.61,0,.006,.045,10,.018,rubber)
    box(parent,x*1.69,0,.02,.119,10,.108,paint,.02)
    box(parent,x*1.78,0,.01,.028,10,.06,trim,.009)
  }
  if(id===0){
    for(const x of [-.84,-.415,.007,.44,.863]){
      mesh(parent,new T.CylinderGeometry(.033,.033,1.43,32),steel,x,0,-.066)
      for(const y of [-.665,.665])mesh(parent,new T.CylinderGeometry(.051,.051,.084,24),rubber,x,y,-.066)
    }
    const plaque=painted(896,295,(g,w,h)=>wornPrint(g,w,h,'6호실','#152425','#e7d8b9'))
    box(parent,0,1.105,.015,.84,.29,.045,steel,.012)
    mesh(parent,new T.PlaneGeometry(.811,.267),new T.MeshStandardMaterial({map:plaque}),0,1.105,.039)
    for(const x of [-.348,.348])bolt(parent,x,1.105,.049,.016)
    for(const y of [-.59,.59]){
      box(parent,-1.6,y,.093,.44,.255,.062,paint,.014)
      mesh(parent,new T.CylinderGeometry(.077,.077,.35,24),steel,-1.59,y,.14)
      for(const x of [-1.745,-1.45])bolt(parent,x,y,.135)
    }
    box(parent,0,-1.55,.017,1.59,.53,.07,rubber,.034)
    box(parent,0,-1.55,.05,1.51,.46,.092,paint,.02)
    box(parent,0,-1.34,.105,1.58,.027,.105,steel,.009)
  }
  if(id===2){
    box(parent,0,-1.18,.1,3.21,.127,.42,paint,.022)
    box(parent,0,-1.18,.305,3.2,.029,.014,trim)
    for(let i=0;i<13;i++){
      const x=-1.56+i*.041
      box(parent,x,0,.17+sin(i*2.2)*.034,.082,5.6,.102,0x552a27,.04).rotation.z=.04
    }
  }
}
function shutter(scene){
  // The observation shutter travels behind the bars, out of the camera's way.
  const panel=new T.Group()
  scene.add(panel)
  box(panel,0,0,0,2.5,1.62,.05,0x364443,.018)
  box(panel,1.2,0,.04,.072,1.6,.065,steel,.01)
  for(let i=-2;i<=2;i++)box(panel,0,i*.17,.03,1.3,.036,.01,rubber)
  return (t,opening)=>{
    const u=Math.max(0,Math.min(1,(opening-.09)/.66))
    panel.visible=u<1
    panel.position.set(-2.65*(1-Math.pow(1-u,3)),0,-.31)
  }
}
function outdoors(scene,train){
  const world=new T.Group()
  scene.add(world)
  const sky=painted(1600,800,(g,w,h)=>{
    const gradient=g.createLinearGradient(0,0,0,h*.64)
    const colors=train?['#453f66','#cf6565','#ffbd72','#ffe1a2']:['#3a5a6b','#83a7b5','#dfe5d5','#eaf1d9']
    colors.forEach((c,i)=>gradient.addColorStop(i/3,c))
    g.fillStyle=gradient;g.fillRect(0,0,w,h)
    for(let i=0;i<65;i++){
      const x=random()*w,y=random()*h*.52
      g.fillStyle=train?'#ffcf8d25':'#f6ffff30'
      g.beginPath();g.ellipse(x,y,8+random()*180,random()*10,-.025,0,2*PI);g.fill()
    }
    if(train){
      g.fillStyle='#ffefad'
      g.beginPath();g.arc(951,361,50,0,2*PI);g.fill()
    }
  })
  mesh(world,new T.PlaneGeometry(28,14),new T.MeshBasicMaterial({map:sky,fog:false}),0,0,-21)
  if(train){
    const ranges=[]
    for(let i=0;i<4;i++){
      const ridge=new T.Shape()
      ridge.moveTo(-20,-9)
      for(let j=0;j<=640;j++){
        const x=j/640*2*PI
        ridge.lineTo(-20+j/16,-.62-i*.48+sin(x*4+i)*.56+cos(x*9)*.23+sin(x*27)*.058+random()*.08)
      }
      ridge.lineTo(20,-9)
      const geo=new T.ShapeGeometry(ridge)
      const paint=basic([0xd3775f,0xa55452,0x613846,0x352939][i])
      for(let k=0;k<2;k++)ranges.push([mesh(world,geo,paint,0,0,-17+i*3.5),i,k])
    }
    const post=new T.Group()
    world.add(post)
    box(post,0,0,-3.9,.087,7,.11,basic(0x211e29))
    for(let y of [1.05,1.31]){
      box(post,0,y,-3.9,.65,.058,.11,basic(0x211e29))
      for(const x of [-.24,.24])box(post,x,y+.063,-3.9,.054,.12,.062,basic(0x211e29))
      box(world,0,y+.128,-3.9,14,.012,.01,basic(0x3f2831))
    }
    for(const y of [-1.07,-1.27])box(world,0,y,-3.7,14,.05,.05,basic(0x251e28))
    // Track the low sun through the glass. Reflected carriage lamps run
    // past the pane much faster than the skyline and disappear at its edge.
    const gleam=painted(256,48,(g,w,h)=>{
      g.translate(w/2,h/2)
      g.scale(w/2,h/2)
      const fall=g.createRadialGradient(0,0,0,0,0,1)
      fall.addColorStop(0,'#fff9db')
      fall.addColorStop(.21,'#ffbd68aa')
      fall.addColorStop(1,'#fc884500')
      g.fillStyle=fall
      g.fillRect(-1,-1,2,2)
    })
    const streak=mesh(scene,new T.PlaneGeometry(1.06,.066),new T.MeshBasicMaterial({
      map:gleam,transparent:true,depthWrite:false,blending:T.AdditiveBlending
    }),0,.47,-.155)
    streak.castShadow=false
    return t=>{
      streak.position.x=3.4-(t*2.55)%8.1
      streak.material.opacity=.8*(1-T.MathUtils.smoothstep(Math.abs(streak.position.x),.72,1.16))
      for(const [o,i,k] of ranges)o.position.x=10-(t*(.14+i*i*.19))%40+40*k
      post.position.x=6-(t*6.1)%12
    }
  }
  scene.fog=new T.FogExp2(0xacc8c9,.033)
  const sea=new T.PlaneGeometry(31,20,210,180)
  sea.rotateX(-PI/2)
  const pos=sea.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i)
    pos.setXYZ(i,x+random()*.088,.045*random()+sin(x*3+z)*.022+sin(z*9+sin(x*2))*.036,z+random()*.07)
  }
  const waves=mesh(world,sea,new T.MeshPhongMaterial({color:0x1d6477,specular:0xb8d6da,shininess:23,flatShading:true}),0,-1.56,-11)
  const sun=new T.DirectionalLight(0xfff2d4,2.8)
  sun.position.set(-3,5,-3);scene.add(sun)
  for(const [x,h,z,w] of [[-2.1,2.2,-11,2.3],[.1,1,-10.4,1.4],[2.5,1.46,-13,1.1],[3.5,.85,-12,1.9]]){
    for(let i=0;i<24;i++){
      const f=random()*2-1
      const rock=mesh(world,new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({
        color:i%3===0?0x536556:0x637071,flatShading:true
      }),x+f*w,-1.62,z+random()*1.2)
      rock.scale.set(.3+random()*.44,(h+.97)*(1-f*f*.65)*(.56+random()*.41),.77)
      rock.rotation.y=random()*PI
      rock.rotation.z=f*-.28
    }
  }
  const rail=basic(0x28414b)
  for(const x of [-1.12,1.12])box(scene,x,-1.62,-1.2,.036,2,.036,rail)
  for(const y of [-.64,-.95])box(scene,0,y,-1.2,5,.035,.036,steel)
  // Fine slanted rain is outside the rescue boat, behind its wet glass.
  const rain=new T.BufferGeometry()
  const lines=[]
  for(let i=0;i<440;i++){
    const x=random()*7-3.5,y=random()*5-2.5,z=-.6-random()*2.7
    const length=.035+random()*.17
    lines.push(x,y,z,x+length*.23,y+length,z)
  }
  const drops=new T.Float32BufferAttribute(lines,3)
  rain.setAttribute('position',drops)
  const shower=new T.LineSegments(rain,new T.LineBasicMaterial({
    transparent:true,color:0xcceeff,opacity:.26,depthWrite:false
  }))
  scene.add(shower)
  return t=>{
    for(let i=0;i<drops.count;i+=2){
      const k=i*3
      const dy=(lines[k+1]+2.5-t*(2.8+.41*lines[k+2]))%5
      const y=dy+(dy<0?2.5:-2.5)
      const shift=y-lines[k+1]
      for(let j=k;j<=k+3;j+=3){
        drops.array[j]=lines[j]+shift*.23
        drops.array[j+1]=lines[j+1]+shift
      }
    }
    drops.needsUpdate=true
    world.rotation.z=.032*sin(t*1.44)
    world.position.y=.09*sin(t*1.8)
    waves.position.z=-11+sin(t*.66)*.43
  }
}
function makeScene(id){
  const scene=new T.Scene()
  scene.add(new T.HemisphereLight(0xe2f7ff,0x9a7764,.86))
  const light=new T.SpotLight([0xc5f7ff,0xf8eacf,0xffbd73][id],22,9,1.13,.88)
  light.position.set(1.4,2.4,1.75)
  light.target.position.set(0,.24,0)
  light.castShadow=id!==0
  light.shadow.mapSize.set(1024,1024)
  light.shadow.bias=-.00018
  light.shadow.normalBias=.006
  scene.add(light,light.target)
  const rim=new T.PointLight(id===2?0xff995d:0x9ddbea,3,4)
  rim.position.set(-1.42,-.78,.86);scene.add(rim)
  surround(scene,id)
  const tick=id===0?shutter(scene):outdoors(scene,id===2)
  // A narrow beam grazes the enamel. Dust sits between the camera and door.
  const beam=new T.SpotLight(id===2?0xffd197:0xffe7bd,16,8,.52,.9)
  beam.position.set(-2.8,1.45,2.25)
  scene.add(beam,beam.target)
  const dust=new T.BufferGeometry()
  const dots=[]
  for(let i=0;i<225;i++)dots.push(random()*8-4,random()*5-2.5,random()*2.45+.15)
  dust.setAttribute('position',new T.Float32BufferAttribute(dots,3))
  const mote=painted(32,32,g=>{
    const falloff=g.createRadialGradient(16,16,0,16,16,16)
    falloff.addColorStop(0,'white');falloff.addColorStop(1,'#ffffff00')
    g.fillStyle=falloff;g.fillRect(0,0,32,32)
  })
  const specks=new T.Points(dust,new T.PointsMaterial({
    map:mote,color:0xffecd3,size:.019,transparent:true,opacity:.39,depthWrite:false,blending:T.AdditiveBlending
  }))
  scene.add(specks)
  const set={scene,id,tick(t,opening=1){
    tick(t,opening)
    specks.position.set(.21*sin(t*.31),.26*sin(t*.27),.07*cos(t*.37))
    specks.rotation.z=.05*sin(t*.44)
    beam.target.position.set(1.7*sin(t*.63),.56*cos(.44*t),0)
  }}
  return id===0?cellShot(set):set
}
export function windows(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const camera=new T.PerspectiveCamera(38,1,.1,38)
  const views=[]
  let active,frame,last=0,time=0,age=0
  let x=0,y=0,tx=0,ty=0,first=true
  let menu=0,detail=0,mode='home',direction=0
  document.addEventListener('pointermove',e=>{
    tx=e.clientX/innerWidth-.5
    ty=e.clientY/innerHeight-.5
  },{passive:true})
  function draw(){
    if(!active)return
    // Carry the direction of the passing jamb into the new shot.
    const travel=direction*Math.exp(-age*3.8)
    if(active.id===0){
      active.draw(renderer,time,first?age:10,detail,x,y,menu,travel)
      return
    }
    active.tick(time)
    const w=innerWidth,h=innerHeight
    const approach=Math.exp(-age*2.35)
    const reach=.82+.78*detail
    const distance=Math.max(4.8-menu*1.28-detail*.73,(6.7-menu*1.6-detail*.92)*h/w)
    camera.position.set(.32+.13*sin(time*.48)+x*reach-.82*travel,
      .128+.05*sin(time*.62)-y*reach+.23*approach,
      distance+.065*cos(time*.56)+1.15*approach)
    camera.lookAt(0,0,0)
    camera.setViewOffset(w,h,-w*((.209+.009*menu)*(1-detail)+.093*travel),h*(.055-.043*menu),w,h)
    renderer.render(active.scene,camera)
  }
  function resize(){
    const w=innerWidth,h=innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2700000/(w*h))))
    renderer.setSize(w,h,false)
    draw()
  }
  function loop(now){
    frame=requestAnimationFrame(loop)
    const fps=active.id===0&&(!first||age>4.3)?30:60
    if(now-last<1000/fps-1)return
    const dt=Math.min(.06,(now-last)/1000)
    time+=dt
    age+=dt*(mode==='home'?1:1.65)
    const follow=1-Math.exp(-dt*7)
    x+=(tx-x)*follow
    y+=(ty-y)*follow
    menu+=((mode==='home'?0:1)-menu)*(1-Math.exp(-dt*1.45))
    detail+=((mode==='inspect'?1:0)-detail)*(1-Math.exp(-dt*3.3))
    last=now
    draw()
  }
  addEventListener('resize',resize)
  resize()
  return {
    show(i,next,skip=false,sign=0){
      mode=next
      const switching=active!==views[i]||!active
      if(switching){
        active?.release?.()
        if(active||skip||mode!=='home')first=false
        direction=sign
        age=skip?10:0
        x=tx=y=ty=0
        active=views[i]??=makeScene(i)
        renderer.shadowMap.needsUpdate=true
      }
      if(switching||skip){
        if(skip)first=false
        menu=mode==='home'?0:1
        detail=mode==='inspect'?1:0
        draw()
      }
    },
    animate(on,leave=false){
      cancelAnimationFrame(frame)
      frame=0
      if(on){last=performance.now();frame=requestAnimationFrame(loop)}
      if(leave&&active){
        first=false
        active.release?.()
        active=null
      }

    }
  }
}
