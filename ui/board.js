import {cue} from '../intro/paper.js'
import {people,evidence} from './case.js'
import {text,statementPaper} from './interview.js'
import {small,plate,specimen,objectImage,packetContents} from './exhibits.js'
import {album} from './equipment.js'

const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const kinds={photo:'증거보관함',quote:'진술기록지'}
const dimensions={object:[268,186],face:[162,231],photo:[274,219],quote:[254,176],file:[254,196],note:[224,169]}
const size=c=>dimensions[c.kind]
const card=(id,x,y,angle,note)=>({id,x,y,angle,note})
export function startingBoard(){
  return {
    version:2,
    cards:[
      card('p0',0,-267,1.5),
      card('p4',-486,52,1.8),card('p1',-239,31,-2),
      card('p2',239,64,2.5),card('p3',488,6,-1.5)
    ],
    ties:[]
  }
}

// The first build prefilled a still, a note and five links. Preserve any
// player edits, including extra connections to either of those cards.
function removePrefill(board){
  if(board.version)return
  const defaults=['cell:p0','cell:p4','cell:p1','p0:n0','n0:p2']
  board.ties=board.ties.filter(pair=>!defaults.includes(pair.join(':')))
  board.cards=board.cards.filter(c=>{
    if(board.ties.some(pair=>pair.includes(c.id)))return true
    if(c.id==='cell')return c.x!==-351||c.y!==-224
    if(c.id!=='n0'||c.x!==333||c.y!==-194)return true
    return ![
      '18:55\n공동 샤워실에서\n왕만복 발견\n\n발견자  배칠성',
      '18:55  왕만복 발견\n공동 샤워실\n\n최초 발견자 배칠성',
      '18:55   공동 샤워실\n왕만복 발견\n\n누가 먼저 들어갔지?'
    ].includes(c.note)
  })
  // The old viewport filled the whole window. Fit the cards to the smaller tool.
  delete board.camera
  board.version=2
}

const worker=new Worker(new URL('./cork.js',import.meta.url))
worker.onmessage=({data})=>{
  document.documentElement.style.setProperty('--cork','url('+URL.createObjectURL(data)+')')
  worker.terminate()
}

// Game log entries are append-only, including greetings and telephone calls.
// Store references, never duplicate photographs or the interview transcript.
function library(state,portraits){
  const items=new Map()
  const add=(id,kind,title,sub='',src='',body='')=>items.set(id,{id,kind,title,sub,src,body})
  add('cell','photo','2수용동 6호실','','./intro/stills/cell.jpg')
  add('p0','face','왕만복','피해자','./ui/plates/'+portraits[0]+'.jpg')
  for(const p of people)
    add('p'+p.id,'face',p.name,p.no==='직원'?'교도관':p.no||p.role,portraits[p.id]?'./ui/plates/'+portraits[p.id]+'.jpg':'')
  for(const id of state.files){
    const c=evidence[id-1]
    const src=state.photos[id]?'stored':plate(id)
    add('e'+id,small.has(id)?'object':src?'photo':'file',c.n,'E-'+String(id).padStart(3,'0'),src,c.show)
    const item=items.get('e'+id)
    item.number=id
    item.memo=state.notes?.[id]
    if(src==='stored')item.key=state.photos[id]
  }
  state.log.forEach((line,i)=>{
    const p=people.find(p=>p.id===line.p)
    if(p&&line.a){
      add('q'+i,'quote',p.name+' 진술',line.q,'',line.a)
      items.get('q'+i).line=line
    }
  })
  return items
}

function vacantSpot(board,info,item,area){
  const [w,h]=size(item)
  const right=area.x+area.dx,top=area.y-area.dy
  let best,score=Infinity
  // Fill the upper right first, preserving the player's arrangement.
  const sx=Math.max(35,area.dx/7),sy=Math.max(30,area.dy/6)
  for(let i=-6;i<=14;i++)for(let j=-5;j<=12;j++){
    const x=right-i*sx,y=top+j*sy
    const overflow=Math.max(0,Math.abs(x-area.x)-area.dx)+Math.max(0,Math.abs(y-area.y)-area.dy)
    let penalty=Math.hypot(x-right,y-top)+overflow*12
    for(const c of board.cards){
      const [cw,ch]=size(info(c))
      penalty+=Math.max(0,(cw+w)/2+20-Math.abs(x-c.x))*Math.max(0,(ch+h)/2+20-Math.abs(y+h/2-c.y-ch/2))
    }
    if(penalty<score){score=penalty;best={x,y}}
  }
  return best
}

// Pin the report near Wang's photograph without moving any existing cards.
export function pinExamination(state,portraits){
  const board=state.board??=startingBoard()
  removePrefill(board)
  if(board.cards.some(c=>c.id==='e49'))return
  const source=library(state,portraits)
  const info=c=>source.get(c.id)||{kind:'note'}
  const victim=board.cards.find(c=>c.id==='p0')||{x:0,y:-267}
  const area={x:victim.x,y:victim.y+32,dx:270,dy:32}
  const {x,y}=vacantSpot(board,info,source.get('e49'),area)
  board.cards.push(card('e49',x,y,-2))
  if(board.camera)board.focusId='e49'
}

export function openBoard({root,state,save,portraits,icon,gestures,focusId}){
  const source=library(state,portraits)
  const board=state.board??=startingBoard()
  removePrefill(board)
  const info=c=>c.note?{kind:'note',title:'메모',body:c.note}:source.get(c.id)
  board.cards=board.cards.filter(info)
  const find=id=>board.cards.find(c=>c.id===id)
  board.ties=board.ties.filter(([a,b])=>find(a)&&find(b))
  const undo=[],redo=[]
  const $=s=>root.querySelector(s)
  const control=(cmd,label,content=label)=>`<button type="button" data-tool="${cmd}" aria-label="${label}">${content}</button>`
  const close=control('cancel','닫기',icon('close'))
  root.innerHTML=`
    <div class="board-head">
      <div class="board-tabs">
        ${control('photo',kinds.photo,icon('files')+kinds.photo)}
        ${control('quote',kinds.quote,icon('talk')+kinds.quote)}
        ${control('note','메모추가',icon('write')+'메모추가')}
      </div>
      <button data-do="files" class="open-archive square" aria-label="증거 검색과 대조" hidden>${icon('search')}</button>
      <button data-do="closeBoard" aria-label="보드 닫기" class="square">${icon('close')}</button>
    </div>
    <div class="board-window">
      <div class="cork"></div>
      <div class="board-space">
        <svg class="ties" aria-hidden="true"></svg>
        <div class="pieces"></div>
        <svg class="string" aria-hidden="true"><path/><g/></svg>
      </div>
    </div>
    <section class="board-tray" hidden></section>
    <div class="board-cover" hidden></div>`
  const stage=$('.board-window'),space=$('.board-space'),pieces=$('.pieces'),tray=$('.board-tray'),cover=$('.board-cover')
  const loose=$('.string path'),ties=$('.ties'),cork=$('.cork'),head=$('.board-head')
  const tool=name=>$('[data-tool="'+name+'"]')
  let camera=board.camera&&{...board.camera},drag,startPin,pop,previousFocus,category,frame
  let rect=stage.getBoundingClientRect(),bar=head.offsetHeight
  const element=id=>pieces.querySelector('[data-id="'+CSS.escape(id)+'"]')
  const center=()=>({x:rect.left+rect.width/2,y:rect.top+rect.height/2})
  const world=(x,y)=>({x:(x-center().x)/camera.z+camera.x,y:(y-center().y)/camera.z+camera.y})
  function position(){
    const {x,y,z}=camera
    space.style.transform=`scale(${z}) translate(${-x}px,${-y}px)`
    // Keep the surface viewport-sized even when zoomed far out.
    const tile=512*z
    cork.style.backgroundSize=tile+'px '+tile+'px'
    cork.style.backgroundPosition=`${rect.width/2-(x%512)*z}px ${rect.height/2-(y%512)*z}px`
  }
  function fit(){
    let x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity
    for(const c of board.cards){
      const [w,h]=size(info(c))
      x1=Math.min(x1,c.x-w/2);x2=Math.max(x2,c.x+w/2)
      y1=Math.min(y1,c.y-20);y2=Math.max(y2,c.y+h)
    }
    const z=Math.min(1.15,rect.width/(x2-x1+300),(rect.height-bar)/(y2-y1+190))
    camera=board.cards.length?{x:(x1+x2)/2,y:(y1+y2)/2-bar/(2*z),z}:{x:0,y:0,z:1}
    position()
  }
  function zoom(z,x=center().x,y=center().y){
    const at=world(x,y)
    camera.z=z
    const after=world(x,y)
    camera.x+=at.x-after.x;camera.y+=at.y-after.y
    position()
  }
  let zoomFrame,goal,anchor,lastTick
  function stopZoom(){
    cancelAnimationFrame(zoomFrame)
    zoomFrame=0
  }
  function zoomTick(now){
    const decay=Math.exp(-Math.max(1,now-lastTick)/43)
    lastTick=now
    const done=reduce.matches||Math.abs(goal-camera.z)<goal*.001
    zoom(done?goal:goal+(camera.z-goal)*decay,anchor.x,anchor.y)
    if(startPin)stretch(world(anchor.x,anchor.y))
    zoomFrame=done?0:requestAnimationFrame(zoomTick)
  }
  function showCamera(){
    board.camera={...camera}
    save()
  }
  // A single IndexedDB read serves the tray, the pin and the enlarged print.
  const prints=new Map()
  function image(item){
    if(item.kind==='object')return objectImage(item.number)
    if(!item.src)return ''
    return item.key?`<img draggable="false" data-print="${item.id}" alt="">`:
      `<img draggable="false" src="${text(item.src)}" alt="">`
  }
  function loadPrints(container){
    for(const img of container.querySelectorAll('img[data-print]:not([src])')){
      const item=source.get(img.dataset.print)
      if(!prints.has(item.id)){
        prints.set(item.id,album.get(item.key).catch(()=>null))
      }
      prints.get(item.id).then(src=>{
        if(src)img.src=src
        else img.alt='저장한 사진을 불러오지 못했습니다.'
      })
    }
  }
  function material(item){
    const {kind,title,sub,body}=item
    if(kind==='object')return `<span class="packet">${packetContents(item.number)}</span><b>${text(title)}</b>`
    if(kind==='note')return `<span>${text(body)}</span>`
    if(kind==='quote')return `<b>${text(title)}</b><span>${text(body)}</span>`
    if(kind==='file')return `<span>${text(body)}</span><b>${text(title)}</b>`
    return (image(item)||`<span>${icon('phone')}</span>`)+
      `<b><span>${text(title)}</span>${sub?'<small>'+text(sub)+'</small>':''}</b>`
  }
  function piece(c){
    const item=info(c),[w,h]=size(item),el=document.createElement('div')
    el.className='piece '+item.kind
    el.dataset.id=c.id
    el.style.width=w+'px';el.style.height=h+'px'
    el.style.left=-w/2+'px'
    el.dataset.angle=c.angle
    el.innerHTML=`<button class="scrap" aria-label="${text(item.title)} 열기">${material(item)}</button>
      <button class="tack" title="다른 핀에 실 연결 또는 해제" aria-label="${text(item.title)} 핀"></button>`
    place(el,c)
    pieces.append(el)
    loadPrints(el)
    return el
  }
  function place(el,{x,y},tilt=0){el.style.transform=`translate(${x}px,${y}px) rotate(${Number(el.dataset.angle)+tilt}deg)`}
  function thread(a,b){
    const sag=Math.min(33,Math.hypot(a.x-b.x,a.y-b.y)*.052)
    return `M${a.x} ${a.y} Q${(a.x+b.x)/2} ${(a.y+b.y)/2+sag} ${b.x} ${b.y}`
  }
  // Thread stays behind the paper for legibility. Lift only the strands
  // meeting the pin under the pointer so both endpoints can be traced.
  const traced=$('.string g')
  function trace(id){
    traced.replaceChildren()
    if(!id)return
    board.ties.forEach((pair,i)=>{
      if(pair.includes(id))traced.append(ties.children[i].cloneNode())
    })
  }
  function wire(){
    trace()
    ties.replaceChildren()
    for(const [a,b] of board.ties){
      const path=document.createElementNS('http://www.w3.org/2000/svg','path')
      path.setAttribute('d',thread(find(a),find(b)))
      ties.append(path)
    }
  }
  // Keep the controls usable while the first-visit notes are visible.
  const hintKey='baekam:board:guided'
  function guide(){
    try{
      if(localStorage.getItem(hintKey))return
      localStorage.setItem(hintKey,'1')
    }catch{return}
    const hints=document.createElement('div')
    hints.className='board-guide'
    hints.innerHTML=gestures([['mouse','단서를 클릭해 붙이기'],['drag','핀끼리 끌어 실 잇기 또는 풀기'],
      ['move','빈 곳을 끌어 이동'],['wheel','휠로 확대 및 축소']])
    root.append(hints)
    const fade=()=>{
      if(!hints.isConnected)return
      hints.classList.add('leaving')
      setTimeout(()=>hints.remove(),260)
    }
    const timer=setTimeout(fade,11000)
    events.signal.addEventListener('abort',()=>clearTimeout(timer))
    for(const type of ['pointerdown','keydown','wheel'])root.addEventListener(type,fade,{...opts,once:true})
  }
  function paint(){
    for(const el of [...pieces.children]){
      const c=find(el.dataset.id)
      if(!c||c.note&&el.querySelector('span').textContent!==c.note)el.remove()
    }
    board.cards.forEach((c,index)=>{
      const el=element(c.id)||piece(c)
      place(el,c)
      if(pieces.children[index]!==el)pieces.insertBefore(el,pieces.children[index])
    })
    wire()
    if(category)syncPins()
  }
  function remember(){
    undo.push(structuredClone({cards:board.cards,ties:board.ties}))
    if(undo.length>60)undo.shift()
    redo.length=0
  }
  function commit(id,sound='pinDown',tilt=0){
    if(id){
      const c=find(id)
      board.cards.splice(board.cards.indexOf(c),1)
      board.cards.push(c)
    }
    paint();showCamera();cue(sound)
    if(id){
      const el=element(id)
      if(!category)el.querySelector('.scrap').focus({preventScroll:true})
      if(!reduce.matches){
        el.querySelector('.scrap').animate([{transform:`rotate(${tilt}deg) scale(1.055)`},{transform:`rotate(${-tilt*.2}deg) scale(.985)`,offset:.48},{transform:'rotate(0deg) scale(1)'}],{duration:205,easing:'cubic-bezier(.23,1,.32,1)'})
        el.querySelector('.tack').animate([{transform:'translate(-3px,-9px) scale(1.37)'},{transform:'none'}],{duration:145,easing:'cubic-bezier(.32,.72,0,1)'})
      }
    }
  }
  function history(back){
    const from=back?undo:redo,to=back?redo:undo
    if(!from.length)return
    to.push(structuredClone({cards:board.cards,ties:board.ties}))
    Object.assign(board,from.pop())
    commit(null,'tap')
  }
  // The tray covers part of the cork, without moving or scaling the board.
  function freeArea(item){
    const [w,h]=size(item)
    const left=rect.left+tray.offsetWidth
    const width=rect.right-left
    const height=rect.height-bar
    const z=Math.min(camera.z,width/(w+64),height/(h+64))
    if(z<camera.z)zoom(z)
    const mid=world(left+width/2,center().y+bar/2)
    return {x:mid.x,y:mid.y-h/2+12,dx:(width/camera.z-w)/2-30,dy:(height/camera.z-h)/2-30}
  }
  function bringIntoView(c,area){
    camera.x+=c.x-clamp(c.x,area.x-area.dx,area.x+area.dx)
    camera.y+=c.y-clamp(c.y,area.y-area.dy,area.y+area.dy)
    position()
  }
  function vacant(item){
    const area=freeArea(item)
    const best=vacantSpot(board,info,item,area)
    bringIntoView(best,area)
    return best
  }
  function add(id,point,note,tilt){
    const existing=find(id)
    if(existing&&!point){
      bringIntoView(existing,freeArea(info(existing)))
      const el=element(id)
      pieces.append(el)
      if(!category)el.querySelector('.scrap').focus({preventScroll:true})
      if(!reduce.matches)el.querySelector('.tack').animate([{transform:'scale(1.5)'},{transform:'none'}],{duration:230,easing:'cubic-bezier(.23,1,.32,1)'})
      cue('tap')
      return
    }
    remember()
    const c=existing||card(id,0,0,Math.random()*8-4,note)
    Object.assign(c,point||vacant(info(c)))
    if(!existing)board.cards.push(c)
    commit(id,'pinDown',tilt)
  }
  function syncPins(){
    for(const row of tray.querySelectorAll('[data-source]')){
      const placed=!!find(row.dataset.source)
      if(row.getAttribute('aria-pressed')===String(placed))continue
      row.setAttribute('aria-pressed',String(placed))
      if(category==='quote')row.querySelector('.mark').innerHTML=icon(placed?'check':'plus')
    }
  }
  function shelf(kind){
    if(kind===category)return
    category=kind
    for(const k in kinds)tool(k).setAttribute('aria-expanded',String(kind===k))
    $('.open-archive').hidden=kind!=='photo'||!state.files.length
    tray.hidden=!kind
    if(!kind)return
    const items=[...source.values()].reverse().filter(i=>i.id.startsWith(kind==='quote'?'q':'e'))
    tray.setAttribute('aria-label',kinds[kind])
    tray.classList.add('drawer')
    tray.classList.toggle('statements',kind==='quote')
    if(kind==='photo'){
      tray.innerHTML='<div class="specimens">'+items.map((i,n)=>specimen(i.number,n,!!i.key,true)).join('')+'</div>'
    }else{
      const rows=items.sort((a,b)=>Number(!!b.line.recorded)-Number(!!a.line.recorded)).map(i=>
        `<button data-source="${i.id}">${statementPaper(i.line,'<span class="mark" aria-hidden="true"></span>')}</button>`).join('')
      tray.innerHTML=`<div class="sources">${rows||'<p>아직 들은 진술이 없습니다.</p>'}</div>`
    }
    loadPrints(tray)
    syncPins()
    cue('slide')
  }
  function reveal(c,at){
    const item=c?info(c):{kind:'note',title:'새 메모'}
    const writing=item.kind==='note'
    previousFocus=document.activeElement
    pop={c,at}
    cover.hidden=false
    cover.innerHTML=`<section role="dialog" aria-modal="true" aria-label="${text(item.title)}" class="board-reader">
      <div class="row"><h2>${text(item.title)}</h2>${close}</div>
      ${writing?`<textarea maxlength="800" placeholder="메모를 입력하세요" aria-label="메모 내용">${text(item.body)}</textarea>`:
        `<div class="board-text">${image(item)}${item.memo?'<p class="photo-note">'+text(item.memo)+'</p>':''}
${item.sub?'<strong>'+text(item.sub)+'</strong>':''}${item.body?'<p>'+text(item.body)+'</p>':''}</div>`}
      <div class="row">${c?.id.startsWith('e')?`<button data-do="read:${c.id.slice(1)}">기록 보기</button>`:''}${c?control('remove',writing?'메모 삭제':'보드에서 떼기'):''}
      ${writing?control('write',c?'수정 완료':'붙이기'):control('cancel','확인')}</div></section>`
    loadPrints(cover)
    const input=$('textarea')
    if(input){
      input.oninput=()=>{tool('write').disabled=!input.value.trim()}
      input.oninput()
      input.focus();input.setSelectionRange(input.value.length,input.value.length)
    }else cover.querySelector('button').focus()
    cue('slide')
  }
  function dismiss(){
    if(pop){
      pop=null;cover.hidden=true;cover.replaceChildren()
      previousFocus?.focus({preventScroll:true})
    }else if(startPin)pin(null)
    else if(category)shelf(null)
    else return false
    return true
  }
  function pin(c){
    if(startPin)element(startPin.id)?.classList.remove('tying')
    loose.removeAttribute('d')
    $('.catch')?.classList.remove('catch')
    if(!c||startPin===c){startPin=null;return}
    if(!startPin){
      startPin=c;element(c.id).classList.add('tying');cue('pinUp')
      return
    }
    const i=board.ties.findIndex(pair=>pair.includes(startPin.id)&&pair.includes(c.id))
    remember()
    if(i<0)board.ties.push([startPin.id,c.id])
    else board.ties.splice(i,1)
    startPin=null
    commit(null,i<0?'twang':'pinUp')
  }
  function action(cmd){
    if(cmd==='cancel')return dismiss()
    if(cmd==='write'){
      const body=$('textarea').value.trim()
      if(!body)return
      const {c,at}=pop
      dismiss()
      if(!c)return add('n'+crypto.randomUUID(),at,body)
      remember();c.note=body;commit(c.id)
      return
    }
    if(cmd==='remove'){
      const {id}=pop.c
      dismiss();remember()
      board.cards=board.cards.filter(c=>c.id!==id)
      board.ties=board.ties.filter(t=>!t.includes(id))
      commit(null,'pinUp')
      return
    }
    pin(null)
    if(kinds[cmd])return shelf(category===cmd?null:cmd)
    if(cmd==='note')return reveal(null)
    if(cmd==='undo'||cmd==='redo')history(cmd==='undo')
  }
  function near(point){
    let nearest,distance=32/camera.z
    for(const c of board.cards){
      const d=Math.hypot(c.x-point.x,c.y-point.y)
      if(d<distance&&c!==startPin){nearest=c;distance=d}
    }
    return nearest
  }
  function stretch(point){
    const target=near(point)
    loose.setAttribute('d',thread(startPin,target||point))
    const before=$('.catch')
    if(before?.dataset.id!==target?.id){
      before?.classList.remove('catch')
      if(target)element(target.id).classList.add('catch')
    }
  }

  function down(e){
    stopZoom()
    if(drag||pop||e.button!==0&&e.button!==1)return
    if((e.button===1||stage.classList.contains('pan-ready'))&&stage.contains(e.target)){
      pin(null)
      drag={x:e.clientX,y:e.clientY,cam:{...camera},id:e.pointerId}
      root.setPointerCapture(e.pointerId)
      e.preventDefault()
      return
    }
    if(e.button!==0)return
    trace()
    const el=e.target.closest('.piece'),row=e.target.closest('[data-source]')
    if(!row&&!stage.contains(e.target))return
    const c=el&&find(el.dataset.id)
    const knot=e.target.closest('.tack')
    if(row&&startPin)pin(null)
    if(startPin){
      pin(c)
      return
    }
    const p=world(e.clientX,e.clientY)
    if(knot)pin(c)
    drag={x:e.clientX,y:e.clientY,prev:p.x,cam:{...camera},id:e.pointerId,c,el,row,knot,tilt:0}
    if(el&&!knot){
      el.querySelectorAll('button').forEach(b=>b.getAnimations().forEach(a=>a.cancel()))
      el.classList.add('held')
    }
    root.setPointerCapture(e.pointerId)
    e.preventDefault()
  }
  function move(e){
    if(pop)return
    const point=world(e.clientX,e.clientY)
    if(startPin)stretch(point)
    const d=drag
    if(!d||d.id!==e.pointerId)return
    const dx=e.clientX-d.x,dy=e.clientY-d.y
    if(!d.moved){
      if(Math.hypot(dx,dy)<4)return
      d.moved=true
      if(d.knot)return
      if(d.row){
        const id=d.row.dataset.source
        d.c=find(id)||card(id,0,0,Math.random()*7-3)
        d.el=element(id)||piece(d.c)
        tray.classList.add('faded')
      }
      if(d.el){
        pieces.append(d.el)
        d.el.classList.add('held')
        cue('pinUp')
        d.paths=board.ties.flatMap(([a,b],i)=>a===d.c.id||b===d.c.id?
          [[ties.children[i],find(a===d.c.id?b:a)]]:[])
      }else stage.classList.add('panning')
    }
    if(d.knot)return
    if(!d.c){
      camera.x=d.cam.x-dx/camera.z;camera.y=d.cam.y-dy/camera.z
      position()
      return
    }
    d.at=d.row?{x:point.x,y:point.y-46}:{x:d.c.x+dx/camera.z,y:d.c.y+dy/camera.z}
    d.speed=clamp((point.x-d.prev)*.36,-8,8)
    d.prev=point.x
    if(!frame)swing()
  }
  // The pin follows the mouse exactly. Only the free end of the paper lags.
  function swing(){
    const d=drag
    if(!d?.at)return
    d.tilt+=(d.speed-d.tilt)*.38
    d.speed*=.58
    place(d.el,d.at,reduce.matches?0:d.tilt)
    for(const [path,other] of d.paths)path.setAttribute('d',thread(d.at,other))
    frame=Math.abs(d.tilt)+Math.abs(d.speed)>.035?requestAnimationFrame(swing):0
  }
  function release(e,cancel=false){
    const d=drag
    if(!d||e&&e.pointerId!==d.id)return
    if(!cancel)move(e)
    drag=null;cancelAnimationFrame(frame);frame=0
    if(root.hasPointerCapture(d.id))root.releasePointerCapture(d.id)
    tray.classList.remove('faded')
    stage.classList.remove('panning')
    d.el?.classList.remove('held')
    if(cancel){
      camera=d.cam;position();pin(null);paint()
      return
    }
    if(d.knot){
      if(d.moved)pin(near(world(e.clientX,e.clientY)))
      return
    }
    if(!d.moved){
      if(d.row)add(d.row.dataset.source)
      else if(d.c)reveal(d.c)
      return
    }
    if(!d.c)return showCamera()
    if(e.clientX<(category?tray.getBoundingClientRect().right:rect.left)||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom){
      paint();return
    }
    add(d.c.id,d.at,null,d.tilt)
  }
  function key(e){
    if(e.isComposing||e.keyCode===229)return
    if(pop){
      if(e.key==='Tab'){
        const inputs=[...cover.querySelectorAll('button:not(:disabled),textarea')]
        const next=inputs.indexOf(document.activeElement)+(e.shiftKey?-1:1)
        inputs[(next+inputs.length)%inputs.length].focus()
        e.preventDefault()
      }
      if((e.metaKey||e.ctrlKey)&&e.code==='Enter'&&$('textarea')){e.preventDefault();action('write')}
      return
    }
    if(drag)return
    stopZoom()
    if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat){
      if(e.code==='Space'&&!e.target.closest?.('button:focus-visible')){
        e.preventDefault();stage.classList.add('pan-ready');return
      }
      if(e.code==='Digit0'){pin(null);shelf(null);fit();return}
    }
    if((e.metaKey||e.ctrlKey)&&e.code==='KeyZ'){
      e.preventDefault();action(e.shiftKey?'redo':'undo')
    }
    const el=e.target.closest?.('.piece')
    if(!el)return
    const c=find(el.dataset.id)
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(dir){
      e.preventDefault();pin(null)
      if(!e.repeat)remember()
      c.x+=dir[0]*(e.shiftKey?32:8);c.y+=dir[1]*(e.shiftKey?32:8)
      place(el,c);wire();showCamera()
    }
  }
  const events=new AbortController(),opts={signal:events.signal}
  root.addEventListener('pointerover',e=>{
    if(!drag&&!startPin&&e.target.matches('.tack'))trace(e.target.parentElement.dataset.id)
  },opts)
  root.addEventListener('pointerout',e=>{if(e.target.matches('.tack'))trace()},opts)
  root.addEventListener('pointerdown',down,opts)
  root.addEventListener('pointermove',move,opts)
  root.addEventListener('pointerup',e=>release(e),opts)
  root.addEventListener('lostpointercapture',e=>release(e,true),opts)
  document.addEventListener('keydown',key,{...opts,capture:true})
  document.addEventListener('keyup',e=>{
    if(e.code==='Space')stage.classList.remove('pan-ready')
  },opts)
  root.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(e.target===cover)return dismiss()
    if(!button||drag)return
    if(button.dataset.tool==='photo'&&!e.detail)return
    if(button.dataset.tool)return action(button.dataset.tool)
    if(e.detail)return
    if(button.dataset.source)return add(button.dataset.source)
    const el=button.closest('.piece')
    if(!el)return
    const c=find(el.dataset.id)
    if(button.matches('.tack')||startPin)pin(c)
    else reveal(c)
  },opts)
  root.addEventListener('dblclick',e=>{
    if(pop||drag||e.target.closest('button,.piece,.board-tray'))return
    if(e.clientY>=rect.top&&e.clientY<=rect.bottom){
      const [w,h]=dimensions.note
      const x=clamp(e.clientX,rect.left+(w/2+10)*camera.z,rect.right-(w/2+10)*camera.z)
      const y=clamp(e.clientY,rect.top+28*camera.z,rect.bottom-h*camera.z)
      reveal(null,world(x,y))
    }
  },opts)
  stage.addEventListener('wheel',e=>{
    e.preventDefault()
    if(drag||pop)return
    const delta=e.deltaY*(e.deltaMode?16:e.ctrlKey?6:1)
    goal=clamp((zoomFrame?goal:camera.z)*Math.exp(-clamp(delta,-300,300)*.002),.1,3.5)
    anchor={x:e.clientX,y:e.clientY}
    if(!zoomFrame){
      lastTick=performance.now()-12
      zoomTick(performance.now())
    }
  },{...opts,passive:false})
  window.addEventListener('blur',()=>{
    stage.classList.remove('pan-ready')
    release(null,true)
  },opts)
  window.addEventListener('resize',()=>{
    stopZoom();release(null,true)
    rect=stage.getBoundingClientRect()
    bar=head.offsetHeight
    position()
  },opts)
  paint()
  if(camera)position()
  else fit()
  focusId??=board.focusId
  delete board.focusId
  if(focusId&&source.has(focusId))add(focusId)
  guide()
  return {
    back(){
      if(drag){release(null,true);return true}
      return dismiss()
    },
    close(){
      stopZoom();release(null,true);events.abort();showCamera()
    }
  }
}
