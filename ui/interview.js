import {people,evidence,questions} from './case.js'

// First answer, then the response to a repeated question.
const scripted={
  t0:['침울','슬픔'],t1:['침울','걱정'],t2:['걱정','분노'],t3:['분노','슬픔'],t4:['슬픔','걱정'],
  t5:['걱정','분노'],t6:['분노','침울'],t7:['슬픔','슬픔'],t8:['걱정','슬픔'],t9:['침울','슬픔'],
  b0:['걱정','분노'],b1:['침울','침울'],b2:['슬픔','분노'],b3:['걱정','분노'],b4:['분노','슬픔'],
  b5:['슬픔','슬픔'],b6:['침울','침울'],b7:['걱정','분노'],b8:['침울','분노'],b9:['슬픔','침울'],
  g0:['침울','침울'],g1:['걱정','분노'],g2:['침울','분노'],g3:['걱정','침울'],g4:['분노','걱정'],
  g5:['분노','침울'],g6:['분노','침울'],g7:['슬픔','슬픔'],g8:['걱정','침울'],g9:['걱정','침울'],
  y0:['침울','걱정'],y1:['걱정','침울'],y2:['침울','슬픔'],y3:['슬픔','침울'],y4:['슬픔','걱정'],
  y5:['걱정','분노'],y6:['걱정','분노'],y7:['슬픔','슬픔'],y8:['걱정','슬픔'],y9:['걱정','분노']
}
export function expressionFor(line){
  if(line.expression)return line.expression
  if(line.k&&scripted[line.k]){
    const repeat=questions.find(q=>q.k===line.k)?.b===line.a
    return scripted[line.k][repeat?1:0]
  }
  if(!line.q&&line.turn==null)return ({1:'걱정',4:'슬픔'})[line.p]||'침울'
  // Older saves and locally substituted answers have no actor annotation.
  if(/후회|미안|죄송|면목|보고 싶|살렸|죽였어요|죽였습니다/.test(line.a))return '슬픔'
  if(/화가 나|그만 좀|무슨 소리|왜 자꾸|그딴|장난|다니까요|!/.test(line.a))return '분노'
  if(/걱정|괜찮|두렵|겁이|무서|다쳤|제발|어떡|어쩌|그러지 마|잖아요\?/.test(line.a))return '걱정'
  return '침울'
}

export const text=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const name=id=>people.find(p=>p.id===id)?.name
const doc=i=>evidence[i-1].n

// Keep a statement recognisable in the drawer, beside a question and on the board.
export function statementPaper(line,mark=''){
  const number=line.turn==null?'':String(line.turn+1).padStart(2,'0')
  return `<span class="deposition">
    <span class="byline"><b>${text(name(line.p))}</b><span>진술 ${number}</span>${line.recorded?'<i>기록</i>':''}${mark}</span>
    <span class="words">${text(line.a)}</span>
  </span>`
}

// The game owns the inventory and journal. Only the server retains the actor's hidden state.
export function conversations({game,active,render,save,notify,receivedSince,btn,icon,loadPhotos,specimen,frameInterview}){
  const drafts=new Map()
  let online=false,waiting=0,problem='',connection
  const draft=id=>{
    if(!drafts.has(id))drafts.set(id,{q:'',files:[],refs:[]})
    return drafts.get(id)
  }
  function merge(state,data){
    const chat=state.chat
    if(data.revision<chat.revision)return
    chat.revision=data.revision
    chat.keys=data.keys
    const old=state.log.filter(line=>line.k)
    let j=0
    for(const line of data.log){
      if(line.k){
        if(old[j])old[j].turn=line.turn
        j++
      }else{
        const cached=state.log.find(l=>l.turn===line.turn)
        if(!cached)state.log.push(line)
        else if(cached.p===line.p&&cached.q===line.q)cached.a=line.a
      }
    }
    save()
  }
  async function request(path,params={},localQuestion){
    const state=game()
    const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},
      signal:AbortSignal.timeout(path==='state'?5000:160000),
      body:JSON.stringify({session:state.chat.session,revision:state.chat.revision,...params})})
    if(state!==game())return
    if(!res.headers.get('content-type')?.includes('application/json'))throw Error('자유 심문 서버에 연결할 수 없습니다.')
    const data=await res.json()
    if(res.ok&&localQuestion)Object.assign(data.log.at(-1),localQuestion)
    if(data.log)merge(state,data)
    if(!res.ok)throw Error(data.error||'답변을 받지 못했습니다.')
    online=data.ready
  }
  function connect(){
    const state=game()
    state.chat??={session:crypto.randomUUID(),revision:0,keys:[]}
    save()
    waiting=0;drafts.clear();problem='';online=false
    connection=request('state').catch(()=>{if(state===game())problem='자유 심문 서버에 연결할 수 없습니다.'}).finally(()=>{
      if(state!==game())return
      connection=null
      if(active())render()
    })
  }
  const $=s=>document.querySelector(s)
  const latest=()=>game().log.findLast(l=>l.p===active().id)
  const heading=p=>`<h2>${p.name} <small>${p.id===9?'참고인 통화':p.id===3?'교도관':p.no}</small></h2>`
  const recordLabel=marked=>icon(marked?'check':'write')+(marked?'심문 기록됨':'심문 기록하기')
  function recordButton(line){
    return btn('recordTalk',recordLabel(line.recorded),'record-talk','aria-pressed="'+!!line.recorded+'"')
  }
  function header(p){
    const tab=(kind,img,label)=>btn('tray:'+kind,icon(img)+label,'','aria-controls="interview-tray" aria-expanded="false"')
    return `<div class="deduction interview-ui">
      <div class="board-head">
        <div class="board-tabs">
          ${tab('files','files','증거보관함')}
          ${tab('refs','talk','진술기록지')}
        </div>
        ${btn('files',icon('search'),'open-archive square','aria-label="증거 검색과 대조" hidden')}
        ${btn('endTalk',icon('close'),'square','aria-label="'+(p.id===9?'통화 종료':'심문 닫기')+'"')}
      </div>
      <aside class="board-tray" id="interview-tray" hidden></aside>
    </div>`
  }
  function record(){
    const line=latest()
    if(!line||waiting===active().id)return
    const old=line.recorded
    line.recorded=!old
    if(!save()){line.recorded=old;return}
    const button=$('[data-do="recordTalk"]')
    button.setAttribute('aria-pressed',String(line.recorded))
    button.innerHTML=recordLabel(line.recorded)
    if($('#interview-tray').dataset.kind==='refs')fillTray('refs')
  }
  function dialog(p,log){
    const {q}=draft(p.id),busy=waiting===p.id
    return `<aside class="detail dialogue live">
      ${heading(p)}
      <section class="transcript" aria-live="polite">${busy?'<small class="my-line">'+text(q||'자료 제시')+'</small><p>…</p>':formatLine(log.at(-1))}</section>
      ${busy?'':receivedLinks(log.at(-1))}
      <div class="compose">
        ${problem?'<small role="alert">'+text(problem)+'</small>':''}
        <div class="enclosures" hidden></div>
        <form id="interview"><textarea aria-label="질문" rows="1" maxlength="1500" placeholder="${busy?'답변을 기다리는 중입니다':p.id===9?'통화할 내용을 입력하세요':'질문을 입력하세요'}" ${waiting?'readonly':''}>${text(busy?'':q)}</textarea>
          <button type="submit"><span></span><kbd>Enter</kbd></button>
        </form>
      </div>
    </aside>`
  }
  // Local entries include opening lines, so their indices differ from server turns.
  const localLines=indices=>indices.map(i=>game().log[i]).filter(Boolean)
  function citedLines(line){
    if(line.localRefs)return localLines(line.localRefs)
    return (line.refs||[]).map(turn=>game().log.find(l=>l.turn===turn)).filter(Boolean)
  }
  function takeRefs(){
    return draft(active().id).refs.splice(0)
  }
  function exhibits(files=[],refs=[],editing=false){
    const state=game()
    function item(kind,i,label,content){
      const clear=!online&&kind==='files'?'clear':kind+'Pick:'+i
      return '<div class="offered-item" title="'+text(label)+'">'+content+
        (editing?btn(clear,icon('close'),'unpin','aria-label="'+text(label)+' 빼기"'):'')+'</div>'
    }
    return files.map((i,n)=>item('files',i,doc(i),specimen(i,n,!!state.photos[i]))).join('')+
      refs.map(line=>{
        const label=name(line.p)+' 진술'+(line.turn!=null?' '+(line.turn+1):'')
        return item('refs',state.log.indexOf(line),label,'<div class="show-statement">'+statementPaper(line)+'</div>')
      }).join('')
  }
  function scriptedMaterials(selected,line){
    const pending=localLines(draft(active().id).refs)
    const editing=!!selected||!!pending.length
    const refs=editing?pending:citedLines(line)
    if(!editing&&line.source){
      const source=game().log.slice(0,game().log.indexOf(line)).findLast(l=>l.k==='y1')
      if(source&&!refs.includes(source))refs.push(source)
    }
    const body=exhibits(editing?(selected?[selected]:[]):line.shown,refs,editing)
    return body?'<div class="enclosures">'+body+'</div>':''
  }
  function updateCompose(added){
    const form=$('#interview')
    if(!form)return
    const p=active(),{files,refs}=draft(p.id)
    const pending=waiting===p.id,hasDraft=files.length+refs.length>0
    const line=latest(),row=$('.live .enclosures')
    const useDraft=hasDraft||pending
    row.innerHTML=useDraft?exhibits(files,localLines(refs),!waiting):exhibits(line.shown,citedLines(line))
    row.hidden=!row.childElementCount
    row.setAttribute('role','group')
    row.setAttribute('aria-label',useDraft&&!pending?'제시할 자료':'제시한 자료')
    loadPhotos(row)
    row.onwheel=e=>{
      if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||row.scrollWidth<=row.clientWidth)return
      e.preventDefault()
      row.scrollLeft+=e.deltaY*(e.deltaMode===1?16:1)
    }
    if(added){
      const target=row.querySelector('[data-do="'+added+'"]')?.parentElement
      if(target){
        target.scrollIntoView({block:'nearest',inline:'nearest'})
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
          target.animate([{opacity:.4,transform:'translateY(-8px) scale(1.04)'},{opacity:1,transform:'none'}],{duration:155,easing:'cubic-bezier(.23,1,.32,1)'})
      }
    }
    updateSubmit(form)
  }
  function updateSubmit(form){
    const {files,refs,q}=draft(active().id)
    const submit=form.querySelector('button')
    submit.disabled=!!waiting||!q.trim()&&!files.length&&!refs.length
    submit.querySelector('span').textContent=waiting?'답변 중':!q.trim()&&(files.length||refs.length)?'제시하기':'질문하기'
  }
  function receivedLinks(line){
    const id=({g1:50,receipt:61,w1:62,w2:63})[line.k]
    const records=new Set(line.received||(id?[id]:[]))
    if(records.has(50))records.add(56)
    const attached=[...records].filter(n=>game().files.includes(n)).map(n=>btn('read:'+n,icon('files')+doc(n)+' 보기','handed-over')).join('')
    return attached?'<div class="handovers">'+attached+'</div>':''
  }
  function formatLine(line){
    return (line.q?'<small class="my-line">'+text(line.q)+'</small>':'')+'<p>'+text(line.a)+'</p>'+recordButton(line)
  }
  function closeTray(){
    const tray=$('#interview-tray')
    if(!tray||tray.hidden)return false
    const tab=$('.interview-ui [aria-expanded=true]')
    tab.setAttribute('aria-expanded','false')
    $('.interview-ui .open-archive').hidden=true
    tray.hidden=true
    frameInterview(false)
    tray.replaceChildren()
    delete tray.dataset.kind
    tab.focus({preventScroll:true})
    return true
  }
  function openTray(kind){
    const tray=$('#interview-tray')
    if(tray.dataset.kind===kind)return closeTray()
    const tab=$('[data-do="tray:'+kind+'"]')
    for(const b of document.querySelectorAll('.interview-ui [aria-expanded]'))b.setAttribute('aria-expanded',String(tab===b))
    tray.dataset.kind=kind
    tray.setAttribute('aria-label',tab.textContent)
    tray.hidden=false
    if(active().id!==9)frameInterview(true)
    fillTray(kind)
  }
  function fillTray(kind){
    const state=game(),p=active(),tray=$('#interview-tray'),quote=kind==='refs'
    tray.classList.add('drawer')
    tray.classList.toggle('statements',quote)
    $('.interview-ui .open-archive').hidden=quote||!state.files.length
    if(!quote){
      const ids=[...new Set([...state.recent,...state.files.slice().reverse()])]
      tray.innerHTML='<div class="specimens">'+ids.map((i,n)=>specimen(i,n,!!state.photos[i])).join('')+'</div>'
      tray.querySelectorAll('.specimen').forEach((button,n)=>{
        const i=ids[n]
        button.dataset.do=(online?'filesPick:':'attach:')+i
        if(online)button.setAttribute('aria-pressed',String(draft(p.id).files.includes(i)))
        if(waiting)button.setAttribute('aria-disabled','true')
      })
      loadPhotos(tray)
      return
    }
    const rows=state.log.map((l,i)=>({l,i})).reverse().sort((a,b)=>Number(!!b.l.recorded)-Number(!!a.l.recorded)).map(({l,i})=>{
      const chosen=draft(p.id).refs.includes(i)
      const mark='<span class="mark" aria-hidden="true">'+icon(chosen?'check':'plus')+'</span>'
      return btn('refsPick:'+i,statementPaper(l,mark),'pick','aria-pressed="'+chosen+'"'+(waiting?' disabled':''))
    })
    tray.innerHTML=btn('history:'+p.id,p.name+' 심문조서'+icon('next'),'all-records')+
      '<input type="search" id="picker-search" placeholder="진술 검색" aria-label="진술 검색">'+
      '<div class="sources">'+rows.join('')+'<p hidden>검색 결과가 없습니다.</p></div>'
    const input=tray.querySelector('input')
    input.oninput=()=>{
      let visible=0
      for(const row of tray.querySelectorAll('.pick')){
        row.hidden=!row.textContent.includes(input.value.trim())
        if(!row.hidden)visible++
      }
      tray.querySelector('.sources p').hidden=!!visible
    }
  }
  function announce(kind,id){
    const target=active().id===9?'참고인':'용의자'
    const material=kind==='files'?'증거를':name(game().log[id].p)+'의 진술을'
    notify(target+'에게 '+material+' 제시합니다',1700)
  }
  function toggle(kind,id){
    if(waiting||!active())return
    const arr=draft(active().id)[kind],index=arr.indexOf(id)
    if(index!==-1)arr.splice(index,1)
    else if(kind==='refs'&&arr.length>=12)return notify('한 번에 진술 12건까지 인용할 수 있습니다.')
    else arr.push(id)
    const row=$('#interview-tray [data-do="'+kind+'Pick:'+id+'"]')
    if(row){
      row.setAttribute('aria-pressed',String(index===-1))
      if(kind==='refs')row.querySelector('.mark').innerHTML=icon(index===-1?'check':'plus')
    }
    if(online){
      updateCompose(index===-1?kind+'Pick:'+id:null)
      $('#interview textarea').focus({preventScroll:true})
    }else render()
    if(index===-1)announce(kind,id)
    else $('#status').classList.remove('visible')
  }
  function mount(){
    const form=document.getElementById('interview')
    if(!form){
      const row=$('.scripted .enclosures')
      if(row)loadPhotos(row)
      return
    }
    const id=active().id,d=draft(id)
    const input=form.querySelector('textarea'),submit=form.querySelector('button')
    updateCompose()
    input.oninput=()=>{
      const changed=!!d.q.trim()!==!!input.value.trim()
      d.q=input.value
      if(changed)updateSubmit(form)
    }
    input.onkeydown=e=>{
      if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){
        e.preventDefault()
        if(!submit.disabled)form.requestSubmit()
      }
    }
    form.onsubmit=async e=>{
      e.preventDefault()
      if(waiting||!d.q.trim()&&!d.files.length&&!d.refs.length)return
      const state=game(),before=state.files.length
      const legacy=state.log.filter(l=>l.k).map(l=>l.k)
      const lines=localLines(d.refs)
      const refs=lines.filter(l=>l.turn!=null).map(l=>l.turn)
      // Opening lines have no server turn. Quote them without changing the displayed question.
      const quotes=lines.filter(l=>l.turn==null).map(l=>name(l.p)+'의 진술 “'+l.a+'”')
      const q=[...quotes,d.q].join('\n').trim()
      if(q.length>1500)return notify('진술을 포함해 1,500자까지 보낼 수 있습니다.')
      waiting=id;problem='';render()
      try{
        await request('ask',{id,q,files:d.files,refs,legacy},quotes.length?{q:d.q.trim(),localRefs:d.refs}:null)
        if(state!==game())return
        drafts.delete(id)
        const receipt=id===9&&d.files.includes(18)&&!state.files.includes(61)
        if(receipt)state.files.push(61)
        const line=state.log.findLast(l=>l.p===id&&l.turn!=null&&!l.k)
        if(line&&state.files.length>before){
          line.received=state.files.slice(before)
          if(!save()&&receipt)state.files.pop()
        }
      }catch(err){
        if(state!==game())return
        problem=err.name==='Error'?err.message:'응답이 지연됐습니다. 질문을 다시 보내세요.'
      }finally{
        if(state===game()){
          waiting=0;render();receivedSince(before)
          if(active()?.id===id&&!document.querySelector('dialog[open]'))document.querySelector('#interview textarea')?.focus({preventScroll:true})
        }
      }
    }
  }
  return {connect,mount,dialog,header,heading,scriptedMaterials,citedLines,takeRefs,announce,toggle,record,formatLine,receivedLinks,openTray,closeTray,get waiting(){return waiting},get online(){return online},get connecting(){return !!connection},get problem(){return problem}}
}
