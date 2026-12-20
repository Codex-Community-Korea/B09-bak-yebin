import {cue,paperMuted} from '../intro/paper.js'
import {evidence} from './case.js'
import {folder} from './archive.js'
import {handset} from './world/handset.js'
import {kit} from './shower/kit.js'
import {player,mountPlayer} from './playback.js'
import {Group} from 'three'

export const interactive=new Set([33,34,37,43,44,45,46,47,48,50,51,52,53,54,55,57,58,60,61,62])
const clue=id=>evidence[id-1]

function bindHand(area,root,objects,model,hand,back){
  let drag
  area.onpointerdown=e=>{
    if(e.button!==0&&e.button!==2)return
    area.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,pan:e.button===2||e.ctrlKey}
  }
  area.onpointermove=e=>{
    if(!drag){
      const hit=hand.hit(e.clientX,e.clientY)
      area.style.cursor=model.action(hit)?'pointer':hit?'grab':'default'
      return
    }
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<5)return
    drag.moved=true;drag.x=e.clientX;drag.y=e.clientY
    area.style.cursor='grabbing'
    objects.rotate(dx,dy,drag.pan)
  }
  area.onpointercancel=area.onlostpointercapture=()=>drag=null
  area.oncontextmenu=e=>{e.preventDefault();e.stopPropagation()}
  area.onpointerup=e=>{
    const d=drag
    drag=null;area.style.cursor=''
    if(!d||d.moved)return
    const hit=hand.hit(e.clientX,e.clientY)
    if(!hit||d.pan)return back()
    const run=model.action(hit)
    if(run)run()
    else if(hand.face()<-.2)objects.flip()
  }
  area.onwheel=e=>{
    e.preventDefault()
    const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1
    objects.zoom(Math.exp(-Math.max(-420,Math.min(420,e.deltaY*unit))*.0016))
  }
  root.onkeydown=e=>{
    if(e.target.tagName==='INPUT'||e.isComposing||root.querySelector('.record-note'))return
    if(e.key==='+'||e.key==='-')objects.zoom(e.key==='+'?1.2:1/1.2)
    else if(e.key==='0')hand.reset()
    else if(model.key&&['ArrowLeft','ArrowRight'].includes(e.key))model.key(e.key)
    else return
    e.preventDefault()
  }
}

export function inspect(root,id,{btn,icon,owns,available,toBoard,notes,recipient,objects,act}){
  const c=clue(id),owned=owns(id),audio=id===34,media=[51,57,62].includes(id),book=id<49&&!audio
  const link=(n,label)=>owns(n)||available(clue(n))?btn((owns(n)?'read:':'obtain:')+n,label):''
  const next=id===57?'<div class="sent-message">'+clue(52).show.split('“')[1].split('”')[0]+link(58,'답장 보기')+link(51,'촬영 원본')+'</div>':''
  root.classList.toggle('in-hand',!audio)
  root.innerHTML=`<div class="surface">${audio?player(id):''}</div>
    ${media?'<div class="movie-controls">'+player(id)+next+'</div>':''}
    ${id===50?'<input data-query type="search" maxlength="32" autocomplete="off" aria-label="휴대전화 메시지 검색">':''}
    ${id===60?'<div class="photo-slip">제출 목록　　화면 사진 1장　　동영상 1개 (00:17)</div>':''}
    <footer class="holding"><div class="record-title"><b>${c.n}</b><span role="status"></span></div>
    <div><span class="record-actions"></span>${audio?'':'<button data-rotate>'+icon('turn')+'뒤집기</button><button data-home>원위치</button>'}
    ${id===60?'<button data-top>상단 보기</button>':''}
    ${owned?'<button data-notes>기록 보기</button>'+toBoard('e'+id)+btn('compare',icon('files')+'대조하기'):btn('storeRecord:'+id,'수집하기','primary','disabled')}
    ${btn('back',icon('back')+'돌아가기')}</div></footer>`
  const label=root.querySelector('[role=status]')
  const store=root.querySelector('[data-do^="storeRecord:"]')
  const hint=s=>label.textContent=s
  function ready(){
    if(store)store.disabled=false
    hint(owned?c.loc:'수집할 수 있습니다.')
  }
  if(owned){
    hint(c.loc)
    root.querySelector('[data-notes]').onclick=()=>{
      root.querySelectorAll('video,audio').forEach(m=>m.pause())
      const sheet=document.createElement('div')
      sheet.className='record-note'
      sheet.innerHTML='<div><button class="enlarged">기록 닫기</button><h2>'+c.n+'</h2>'+notes+'</div>'
      sheet.querySelector('button').onclick=()=>{sheet.remove();root.querySelector('[data-notes]').focus()}
      root.append(sheet);sheet.querySelector('button').focus()
    }
  }
  if(media||audio){
    if(!owned)hint(audio?'지원 요청 뒤로 들리는 목소리를 확인하세요.':id===51?'앞 9초를 확인하고 전송본과 대조하세요.':'차대호가 손을 올리는 순간을 확인하세요.')
    mountPlayer(root.querySelector('.playback'),ready)
    if(audio)return
  }
  if(!objects){
    hint('3D 화면을 불러오지 못했습니다. Chrome에서 하드웨어 가속을 확인하세요.')
    return
  }
  const obj=new Group(),k=kit(obj)
  const ui={root,hint,ready,owns,available,recipient,update:objects.update,controls:root.querySelector('.record-actions'),
    go(n,number){act((owns(n)?'read:':'obtain:')+n+(number?':'+number:''))},
    top(){hand.reset(1.85,-.385)}}
  if(id===52||id===58){
    const m=document.createElement('video')
    m.hidden=true;m.className='attached-clip';m.muted=paperMuted();m.playsInline=true
    m.src='./ui/records/sent.mp4'
    root.append(m);ui.clip=m
  }
  const model=(book?folder:handset)(k,obj,id,ui)
  model.dispose=()=>{model.stop?.();k.dispose()}
  const hand=objects.holdRecord(model)
  const area=root.querySelector('.surface')
  bindHand(area,root,objects,model,hand,()=>act('back'))
  root.querySelector('[data-home]').onclick=()=>hand.reset()
  root.querySelector('[data-rotate]').onclick=()=>{cue('slide');objects.flip()}
  if(id===60){
    hint('붉은 띠와 제출 목록을 대조하세요.')
    root.querySelector('[data-top]').onclick=ui.top
  }
  return hand.close
}
