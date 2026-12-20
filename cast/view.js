import * as T from 'three'
import {cast,character} from './model.js'

const $=id=>document.getElementById(id)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,.015,20)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.5),2))
const canvas=renderer.domElement
$('stage').append(canvas)
const bg=document.createElement('canvas')
bg.width=bg.height=512
const ctx=bg.getContext('2d')
const wash=ctx.createLinearGradient(0,0,410,512)
wash.addColorStop(0,'#192929');wash.addColorStop(.55,'#4b605c');wash.addColorStop(1,'#172426')
ctx.fillStyle=wash;ctx.fillRect(0,0,512,512)
scene.background=new T.CanvasTexture(bg)
scene.background.colorSpace=T.SRGBColorSpace
scene.add(new T.HemisphereLight(0xfff6ea,0xdeb4b3,.94))
function soft(c,intensity,x,y,z){
  const l=new T.DirectionalLight(c,intensity)
  l.position.set(x,y,z);scene.add(l)
  return l
}
const key=soft(0xffe0bb,1.66,-4,4.5,4)
soft(0xffdeb9,1.2,-4,3,3)
soft(0x96ccf3,1.04,4,1,2)
soft(0xffdfad,4.85,3,2,-4)
soft(0x9dc8da,3.24,-3,1,-4)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
key.castShadow=true
key.shadow.mapSize.set(2048,2048)
Object.assign(key.shadow.camera,{top:1.3,bottom:-1.3,left:-1.3,right:1.3,near:.2,far:12})
key.shadow.bias=-.00014
key.shadow.normalBias=.00105
key.target.position.set(0,1.28,0)
scene.add(key.target)
const spot=document.createElement('canvas')
spot.width=spot.height=128
const g=spot.getContext('2d'),fade=g.createRadialGradient(64,64,0,64,64,64)
fade.addColorStop(0,'#010505d9');fade.addColorStop(1,'#01050500')
g.fillStyle=fade;g.fillRect(0,0,128,128)
const contact=new T.Mesh(new T.PlaneGeometry(1.16,.96),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(spot),depthWrite:false}))
contact.rotation.x=-Math.PI/2
scene.add(contact)
const models=new Map()
let current,index=-1,yaw=0,pitch=0,zoom=1,mode='bust',smile=false
function choose(i){
  const p=cast[i],k=p.id+(smile?'s':'')
  if(current)scene.remove(current)
  if(!models.has(k))models.set(k,character(p.id,{smile}))
  current=models.get(k)
  scene.add(current)
  canvas.style.filter=p.id==='jo'?'grayscale(1)':''
}
function draw(w,h,grid=false){
  const eye=current.userData.eye,aspect=w/h
  const portrait=grid||mode==='bust',body=mode==='full'&&!grid
  const target=body?(eye+.26)*.5:eye-(portrait?.136:.006)
  const size=body?Math.max(2.48,1.2/aspect):portrait?Math.max(.953,.727/aspect):Math.max(.692,.61/aspect)
  const distance=Math.max(.74,size/(2*Math.tan(Math.PI/15))/(grid?1:zoom))
  camera.aspect=aspect;camera.updateProjectionMatrix()
  camera.position.set(0,target+distance*Math.sin(pitch),distance*Math.cos(pitch))
  camera.lookAt(0,target,0)
  current.rotation.y=yaw
  if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h)
  renderer.render(scene,camera)
}
const list=$('list'),stage=$('stage'),inspect=$('inspect')
const tiles=cast.map((p,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<canvas></canvas><label><b>'+p.tag+'</b><small>'+p.name+(p.id==='jo'?'　3년 전':'')+'</small></label>'
  b.onclick=()=>open(i)
  list.append(b)
  return b
})
function grid(){
  const {clientWidth:w,clientHeight:h}=tiles[0]
  pitch=.02
  tiles.forEach((b,i)=>{
    choose(i);yaw=[.13,-.17,.18,-.21,-.23,.14][i]
    draw(w,h,true)
    const image=b.firstChild
    image.width=canvas.width;image.height=canvas.height
    image.getContext('2d').drawImage(canvas,0,0)
    image.style.filter=canvas.style.filter
  })
}
function show(){
  draw(stage.clientWidth,stage.clientHeight)
}
function open(i){
  index=(i+6)%6
  const p=cast[index]
  list.hidden=true;inspect.hidden=false
  $('info').innerHTML='<b>'+p.tag+'</b>'+p.name+'　'+(p.id==='jo'?'당시 ':'')+p.age+'세　'+p.no
  $('smile').hidden=p.id!=='yun'
  $('smile').setAttribute('aria-pressed','false')
  smile=false;choose(index);yaw=0;pitch=0
  frame(mode)
  $('all').focus({preventScroll:true})
}
function frame(k){
  mode=k;zoom=1
  for(const key of ['closeup','bust','full'])$(key).setAttribute('aria-pressed',String(key===k))
  show()
}
for(const k of ['closeup','bust','full'])$(k).onclick=()=>frame(k)
$('smile').onclick=()=>{
  smile=!smile;$('smile').setAttribute('aria-pressed',String(smile))
  choose(index);show()
}
$('reset').onclick=()=>{yaw=pitch=0;zoom=1;show()}
$('all').onclick=()=>{
  inspect.hidden=true;list.hidden=false;smile=false
  tiles[index].focus();index=-1
  if(resized)grid()
  resized=false
}
const fingers=new Map()
const limit=(x,a,b)=>Math.min(b,Math.max(a,x))
const span=()=>{const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>fingers.delete(e.pointerId)
canvas.onpointermove=e=>{
  const old=fingers.get(e.pointerId)
  if(!old)return
  if(fingers.size===2){
    const start=span()
    fingers.set(e.pointerId,e)
    zoom=limit(zoom*span()/Math.max(1,start),.5,2.5)
  }else{
    yaw+=(e.x-old.x)*.009;pitch=limit(pitch+(e.y-old.y)*.005,-.49,.72)
    fingers.set(e.pointerId,e)
  }
  show()
}
canvas.onwheel=e=>{e.preventDefault();zoom=limit(zoom*Math.exp(-e.deltaY*.0015),.5,2.5);show()}
addEventListener('keydown',e=>{
  if(index<0)return
  if(e.key==='Escape')$('all').click()
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')open(index+(e.key==='ArrowRight'?1:-1))
  if(e.key==='+'||e.key==='-'){zoom=limit(zoom*(e.key==='+'?1.15:1/1.15),.5,2.5);show()}
})
let resized=false,timer
addEventListener('resize',()=>{
  clearTimeout(timer)
  timer=setTimeout(()=>{if(index<0)grid();else{resized=true;show()}},80)
})
grid()
