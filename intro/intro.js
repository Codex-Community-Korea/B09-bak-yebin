import {scoreScene,handoffScore} from '../ui/music/score.js'
import {episodes} from './episodes.js'
import {readSave} from '../ui/save.js'
import {cue,paperMuted,togglePaper} from './paper.js'
import {materials} from './surface.js'

const $=s=>document.querySelector(s)
const menu=$('#episodes'),home=$('#opening'),film=$('#film')
const pause=$('#pause'),back=$('#back'),start=$('.begin'),expand=$('#expand')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const archive=$('#archive'),desk=$('#folders')
const strip=$('#strip'),position=$('#position'),resume=$('#resume'),settings=$('#preferences')
const sets=['cell','sea','train']
let mode='home',index=0,view,still=reduced.matches,entry,drag,leaving=false
try{still ||= localStorage.getItem('intro.still')==='1'}catch{}
const active=()=>episodes[index]
const liveId=()=>sets.indexOf(active().scene)

const folders=[...episodes,null,null,null].map((s,i)=>{
  const folder=document.createElement('button')
  folder.className='folder'
  folder.setAttribute('aria-label',s?.title||String(i+1).padStart(2,'0')+' COMING SOON')
  folder.setAttribute('aria-disabled',String(!s?.play))
  folder.dataset.scene=s?.scene||'upcoming'
  folder.innerHTML=`
    <span class="index-tab">${String(i+1).padStart(2,'0')}</span>
    <span class="pages"></span>
    <span class="stock">
      <span class="fastener"></span>
      <strong>${s?.title||'COMING SOON'}</strong>
      <span class="print">
        ${s?`<img draggable="false" src="${s.image||'stills/'+s.scene+'.jpg'}" alt="">`:'<span class="blank"></span>'}
        <span class="clip"></span>
        ${s?.play?'':'<span class="sealed"><svg viewBox="0 0 32 38" aria-hidden="true"><path d="M7 16V11a9 9 0 0 1 18 0v5M3 16h26v19H3Z"/><path d="M16 23v5"/></svg></span>'}
      </span>
    </span>`
  folder.onclick=()=>openFile(i)
  folder.onfocus=()=>{if(!drag&&folder.matches(':focus-visible'))scrollToFile(i)}
  strip.append(folder)
  return folder
})
const limit=()=>Math.max(0,strip.offsetWidth-desk.clientWidth)
function scrollToFile(i){
  desk.scrollLeft=Math.min(limit(),folders[i].offsetLeft-folders[0].offsetLeft)
}
function syncPosition(){
  const max=limit()
  position.value=max?1000*desk.scrollLeft/max:0
  position.disabled=!max
  $('#left').disabled=desk.scrollLeft<=1
  $('#right').disabled=desk.scrollLeft>=max-1
}
desk.onscroll=syncPosition
position.oninput=()=>{desk.scrollLeft=position.value/1000*limit()}
position.onchange=()=>{
  if(position.value==='1000')rebound(-28)
  if(position.value==='0')rebound(28)
}
new ResizeObserver(syncPosition).observe(desk)
function openFile(i){
  if(mode!=='files'||!episodes[i]?.play)return
  const folder=folders[i]
  const r=folder.querySelector('img').getBoundingClientRect()
  const x=innerWidth/2-r.left-r.width/2,y=innerHeight/2-r.top-r.height/2
  index=i
  change('menu')
  if(still||reduced.matches||!r.width||!r.height)return
  // Keep the chosen print at the centre of the lens as it fills the frame.
  archive.hidden=false
  archive.inert=true
  folder.classList.add('picked')
  archive.style.transformOrigin=(r.left+r.width/2)+'px '+(r.top+r.height/2)+'px'
  entry=archive.animate([
    {transform:'translate(0,0) scale(1)',opacity:1},
    {transform:'translate('+x+'px,'+y+'px) scale(2.1)',opacity:.97,offset:.54},
    {transform:'translate('+x+'px,'+y+'px) scale('+Math.max(innerWidth/r.width,innerHeight/r.height)*1.16+')',opacity:0}
  ],{duration:490,easing:'cubic-bezier(.42,0,.22,1)'})
  entry.onfinish=()=>{if(mode!=='files')archive.hidden=true}
}
function playback(){
  const live=mode!=='files'&&view&&liveId()>=0
  const running=live&&!still&&!document.hidden
  pause.hidden=!live
  pause.classList.toggle('still',still)
  pause.setAttribute('aria-label',still?'장면 재생':'장면 멈추기')
  document.body.classList.toggle('paused',!running)
  document.body.classList.toggle('still-menu',still)
  view?.animate(running,!live&&mode!=='files')
}
function present(){
  if(mode==='files'){
    syncPosition()
    playback()
    return
  }
  const s=active(),id=liveId()
  const url=s.image||(id>=0?'stills/'+s.scene+'.jpg':null)
  film.style.backgroundImage=url?'url("'+url+'")':'none'
  $('#scene').hidden=!view||id<0
  document.body.classList.toggle('cell',id===0)
  if(view&&id>=0)view.show(id,mode,still,0)
  playback()
  $('#episodes h2').textContent=s.title
  $('article p').textContent=s.summary
  start.href=s.play+'?opening=1'
  $('aside div').textContent=s.attachment
  $('aside p').textContent=s.lines
}
function reveal(){
  if(reduced.matches||still||mode==='home'||mode==='files')return
  const nodes=mode==='inspect'?[$('aside')]:[$('#episodes h2'),$('article p'),start]
  nodes.forEach((node,i)=>{
    node.getAnimations().forEach(a=>a.cancel())
    node.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],
      {duration:240,delay:i*52,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'})
  })
}
function change(next,quiet=false){
  entry?.cancel()
  entry=null
  if(drag)releaseDrag()
  const previous=mode
  mode=next
  const picking=mode==='files'
  archive.hidden=archive.inert=!picking
  if(picking){
    if(previous==='home')desk.scrollLeft=0
    archive.querySelector('.picked')?.classList.remove('picked')
    if(!reduced.matches&&!still&&previous!==mode){
      entry=archive.animate([{opacity:0},{opacity:1}],{duration:210})
      desk.animate([{transform:'translateY(6%) scale(1.08)'},{transform:'none'}],
        {duration:440,easing:'cubic-bezier(.2,.8,.2,1)'})
    }
  }
  const title=mode==='home',detail=mode==='inspect'
  document.body.dataset.mode=mode
  home.hidden=!title
  menu.hidden=title||picking
  back.hidden=title
  $('aside').hidden=!detail
  $('article').inert=expand.hidden=detail
  $('#back span').textContent=detail?'':picking?'타이틀로':'사건철 목록'
  back.setAttribute('aria-label',detail?'사건 개요로':picking?'타이틀로':'사건철 목록으로')
  scoreScene(title?'title':picking?'shelf':'episode')
  present()
  reveal()
  if(!quiet)cue(title?'tap':picking?'land':detail?'shutter':'gate')
}
function goBack(){
  if(mode!=='home')change(mode==='inspect'?'menu':mode==='menu'?'files':'home')
}
function run(){
  if(mode==='home')change('files')
  else if(mode==='files'){
    const first=folders.findIndex(f=>f.getBoundingClientRect().right>f.offsetWidth*.5)
    if(first>=0)openFile(first)
  }
  else if(mode==='inspect')goBack()
  else start.click()
}
async function leave(url){
  if(leaving)return
  leaving=true
  handoffScore()
  const stage=document.querySelector('main')
  document.documentElement.style.background='#000'
  stage.style.pointerEvents='none'
  const exit=stage.animate([{opacity:1},{opacity:0}],{
    duration:reduced.matches?160:520,easing:'cubic-bezier(.4,0,.35,1)',fill:'forwards',id:'exit'
  })
  await exit.finished
  location.assign(url)
}
start.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  leave(start.href)
}
function syncResume(){
  resume.disabled=!readSave()
  resume.title=resume.disabled?'저장된 수사 기록이 없습니다.':'백암교도소 살인사건'
}
syncResume()
window.addEventListener('storage',syncResume)
window.addEventListener('pageshow',e=>{
  syncResume()
  if(!e.persisted)return
  leaving=false
  document.documentElement.style.background=''
  document.querySelector('main').style.pointerEvents=''
  document.querySelector('main').getAnimations().find(a=>a.id==='exit')?.cancel()
  playback()
})
$('#enter').onclick=()=>change('files')
resume.onclick=()=>{
  syncResume()
  if(!resume.disabled)leave(episodes.find(s=>s.scene==='cell').play)
}
function syncOptions(){
  for(const [button,on] of [[$('#audio-option'),!paperMuted()],[$('#motion-option'),!still]]){
    button.setAttribute('aria-checked',String(on))
    button.querySelector('span').textContent=on?'켜짐':'꺼짐'
  }
}
$('#settings').onclick=()=>{syncOptions();settings.showModal();cue('tap')}
$('#audio-option').onclick=()=>{togglePaper();syncOptions()}
pause.onclick=$('#motion-option').onclick=()=>{
  still=!still
  try{localStorage.setItem('intro.still',still?'1':'0')}catch{}
  playback()
  syncOptions()
  cue('tap')
}
back.onclick=goBack
expand.onclick=()=>change('inspect')
reduced.onchange=()=>{
  still=reduced.matches
  try{still ||= localStorage.getItem('intro.still')==='1'}catch{}
  syncOptions()
  change(mode,true)
}
document.addEventListener('visibilitychange',playback)
document.addEventListener('click',e=>{
  if(e.detail&&e.target.closest('button:not(.folder)')===document.activeElement)document.activeElement.blur()
})
// Drag the paper with the pointer. Only the extra distance beyond an end stretches.
let bounce,dragged=false
function rebound(offset,fromDrag=false){
  if(reduced.matches||Math.abs(offset)<1||bounce?.playState==='running')return
  const frames=fromDrag?[]:[{transform:'none',offset:0}]
  frames.push(
    {transform:'translateX('+offset+'px)',offset:fromDrag?0:.24,easing:'ease-out'},
    {transform:'translateX('+(-offset*.12)+'px)',offset:.72},
    {transform:'none'}
  )
  bounce=strip.animate(frames,{duration:280})
}
function scrollByPaper(dx){
  const max=limit()
  const target=desk.scrollLeft+dx
  desk.scrollLeft=Math.max(0,Math.min(max,target))
  if(dx&&(target<=0||target>=max))rebound(-Math.sign(dx)*Math.min(40,14+Math.abs(dx)*.24))
}
function step(dir){
  scrollByPaper(dir*(folders[1].offsetLeft-folders[0].offsetLeft))
  cue('slide')
}
$('#left').onclick=()=>step(-1)
$('#right').onclick=()=>step(1)
archive.onwheel=e=>{
  if(e.ctrlKey||e.metaKey||drag)return
  e.preventDefault()
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  scrollByPaper(delta*(e.deltaMode===1?24:e.deltaMode===2?desk.clientWidth:1))
}
desk.addEventListener('click',e=>{
  if(e.detail&&dragged){e.stopPropagation();dragged=false}
},true)
desk.onpointerdown=e=>{
  if(e.button||!e.isPrimary)return
  bounce?.cancel()
  dragged=false
  drag={id:e.pointerId,x:e.clientX,left:desk.scrollLeft,stretch:0}
  const handle=e.target.closest('.folder')||desk
  handle.setPointerCapture(e.pointerId)
}
desk.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x
  if(!dragged&&Math.abs(dx)<6)return
  dragged=true
  desk.classList.add('moving')
  const target=drag.left-dx
  desk.scrollLeft=Math.max(0,Math.min(limit(),target))
  if(reduced.matches)return
  drag.stretch=54*Math.tanh((desk.scrollLeft-target)/145)
  strip.style.transform='translateX('+drag.stretch+'px)'
}
function releaseDrag(){
  if(!drag)return
  strip.style.transform=''
  desk.classList.remove('moving')
  rebound(drag.stretch,true)
  drag=null
}
desk.onlostpointercapture=desk.onpointercancel=desk.onpointerup=releaseDrag
menu.onclick=e=>{
  if(e.target.closest('button,a'))return
  if(mode==='inspect')goBack()
  else if(e.target===menu)change('inspect')
}
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.defaultPrevented||leaving||settings.open||drag)return
  if(e.key==='Escape'){if(!e.repeat)goBack();return}
  if(e.target===position)return
  const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key]
  if(dir||e.key==='Home'||e.key==='End'){
    if(mode!=='files'&&mode!=='home')return
    e.preventDefault()
    const options=mode==='home'?[...home.querySelectorAll('#home-menu button:enabled')]:folders
    const current=options.indexOf(document.activeElement)
    let next=current
    if(e.key==='Home')next=0
    else if(e.key==='End')next=options.length-1
    else if(mode==='files'&&current<0){
      const step=folders[1].offsetLeft-folders[0].offsetLeft
      next=Math.round(desk.scrollLeft/step)+dir
    }else next=Math.max(0,current)+dir
    next=Math.min(options.length-1,Math.max(0,next))
    options[next].focus({preventScroll:true})
    if(mode==='files')scrollToFile(next)
    return
  }
  if(e.key!=='Enter'&&e.key!==' ')return
  if(e.repeat){e.preventDefault();return}
  if(e.target.matches('button:focus-visible,.folder,a:focus-visible')&&!(e.key===' '&&e.target===start))return
  e.preventDefault()
  run()
})
materials(document.body)
document.body.style.setProperty('--grain','var(--paper)')
present()
try{
  const {windows}=await import('./windows.js')
  view=windows($('#scene'))
  present()
}catch(error){
  view=null
  $('#scene').hidden=true
  playback()
  console.warn('3D 배경을 열 수 없습니다.',error)
}finally{
  film.classList.remove('loading')
}
