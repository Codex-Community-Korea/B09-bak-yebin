import {cue} from '../intro/paper.js'
import {evidence} from './case.js'
import {folder,mountFolder} from './archive.js'
import {player,mountPlayer} from './playback.js'

export const interactive=new Set([33,34,37,43,44,45,46,47,48,50,51,52,53,54,55,57,58,60,61,62])
const clue=id=>evidence[id-1]
const lines=id=>Array.from(clue(id).show.matchAll(/“([^”]+)”/g),m=>m[1])
const bubble=(s,incoming=false)=>'<div class="bubble '+(incoming?'incoming':'')+'">'+s+'</div>'
const tabs=labels=>'<div class="switcher">'+labels.map((s,i)=>'<button data-tab="'+i+'">'+s+'</button>').join('')+'</div>'
const symbols={
  53:'M5 3h4l1 5-2 2q2 4 6 6l2-2 5 1v4q0 2-2 2C10 21 3 14 3 5Q3 3 5 3Z',
  52:'M4 4h16v13H9l-5 4zM8 9h8m-8 4h5',
  51:'M3 5h18v14H3zM10 9l5 3-5 3z',
  54:'M15 15l6 6M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0'
}
const glyph=id=>'<svg viewBox="0 0 24 24"><path d="'+symbols[id]+'"/></svg>'
function phone(id,link,owns){
  const thread=lines(52),past=lines(54),bet=lines(55)
  const picture='<img src="./ui/records/sent.jpg" alt="동영상 17초"><span>▶　00:17</span>'
  const message=()=>'<div class="attachment">'+link(57,picture)+'</div>'+bubble(thread[0])
  let title,content
  if(id===50){
    title='검은 휴대전화'
    content='<div class="launcher">'+link(53,glyph(53)+'통화 기록')+link(52,glyph(52)+'메시지')+
      (link(51,glyph(51)+'동영상')||'<button disabled>'+glyph(51)+'동영상</button>')+
      '<button data-search>'+glyph(54)+'검색</button></div><div class="inbox"><div>메시지</div>'+
      link(57,'010-****-6142<span>동영상　00:17</span>')+
      link(58,'010-****-6142<span>받은 답장</span>')+
      link(52,'010-****-9091<span>동영상　00:17</span>')+'</div>'+
      '<div class="search-log"><input type="search" aria-label="메시지 검색" placeholder="이름, 번호, 팀 이름 검색"><div class="terms">'+
      (owns(18)?'<button data-term="왕만길">왕만길</button>':'')+
      (owns(20)?'<button data-term="북항">북항</button>':'')+
      '</div><output></output></div>'
  }else if(id===53){
    title='통화 기록'
    content='<div class="inbox"><div>오늘</div><button data-expand aria-expanded="false">010-****-9091<span>영상통화　18:47　⌄</span></button></div>'+
      '<div hidden class="call-log"><b>영상통화　6분 18초</b><div>18:47:54　연결</div><div>18:54:12　종료</div></div>'
  }else if(id===52){
    title='전송한 동영상'
    content=tabs(['끝자리 6142','끝자리 9091'])+'<div data-thread>'+message()+link(58,'받은 답장 보기')+
      '</div><div data-thread><div class="attachment">'+link(57,picture)+'</div>'+bubble(thread[1])+bubble('입금처　왕만길<br>계좌 끝자리　4106')+'</div>'
  }else if(id===54){
    title='왕만길'
    content=tabs(['두 달 전','오늘'])+'<div data-thread>'+bubble(past[0],true)+bubble(past[1])+'</div><div data-thread>'+bubble(past[2],true)+'</div>'
  }else if(id===55){
    title='메시지 검색　/　북항'
    content='<button class="match" data-expand aria-expanded="false">주임님 오늘도 <mark>북항</mark>?<span>앞뒤 대화 보기　⌄</span></button><div hidden>'+bubble(bet[0])+bubble(bet[1],true)+'</div>'
  }else if(id===58){
    title='010-****-6142'
    content=message()+bubble(lines(58)[0],true)
  }else{
    title='이체 결과 조회'
    content=tabs(['두 달 전','오늘'])+'<div data-thread class="bank"><h2>이체 확인증</h2><b>10,000,000원</b><dl><dt>받는 분</dt><dd>왕만길</dd><dt>입금 계좌</dt><dd>***-******-4106</dd><dt>처리 결과</dt><dd>이체 완료</dd></dl><i class="impression">처리 완료</i></div><div data-thread class="bank"><h2>오늘 보낸 내역</h2><b>0건</b>이체 내역이 없습니다.</div>'
  }
  return '<div class="device '+(id===61?'banking':'')+'"><div class="glass"><div class="status-strip"><i></i><span></span></div><div class="app-title">'+title+'</div>'+content+'</div></div>'
}
function mountPhone(root,id,hint,ready,link,owns){
  const find=s=>root.querySelector(s)
  const expand=find('[data-expand]')
  if(expand){
    hint(id===53?'영상통화 내역을 눌러 연결과 종료 시각을 확인하세요.':'검색 결과를 눌러 앞뒤 대화를 확인하세요.')
    expand.onclick=()=>{
      const detail=expand.nextElementSibling
      detail.hidden=!detail.hidden
      expand.setAttribute('aria-expanded',String(!detail.hidden))
      cue('click');ready()
    }
  }
  const switches=root.querySelectorAll('[data-tab]')
  if(switches.length){
    const seen=new Set()
    function show(i){
      switches.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
      root.querySelectorAll('[data-thread]').forEach((el,n)=>el.hidden=n!==i)
      seen.add(i)
      if(seen.size===2)ready()
      else hint(id===52?'두 번호로 보낸 문자와 영상 길이를 대조하세요.':'두 달 전과 오늘의 기록을 대조하세요.')
    }
    switches.forEach((b,i)=>b.onclick=()=>{cue('click');show(i)})
    show(0)
  }
  if(id===50){
    const input=find('input')
    find('[data-search]').onclick=()=>input.focus()
    input.oninput=()=>{
      const query=input.value.trim().replaceAll(' ','')
      let html=''
      if(query){
        if(['왕만길','4106'].some(s=>s.includes(query)))html+=link(54,'왕만길　/　정산 대화')
        if(['북항','야구'].some(s=>s.includes(query)))html+=link(55,'야구　/　북항')
        if('6142'.includes(query))html+=link(57,'6142　발신 영상')
        if('9091'.includes(query))html+=link(52,'9091　발신 영상')
        if(!html)html='일치하는 기록이 없습니다.'
      }
      find('output').innerHTML=html
      find('output').scrollIntoView({block:'nearest'})
    }
    for(const b of root.querySelectorAll('[data-term]'))b.onclick=()=>{input.value=b.dataset.term;input.oninput()}
    hint(!owns(57)?'전송한 영상을 수집하면 촬영 원본과 대조할 수 있습니다.':'현장에서 찾은 이름과 팀 이름으로 메시지를 검색하세요.')
  }
}
function zoom(root){
  const prop=root.querySelector('.prop'),area=root.querySelector('.surface')
  let x=0,y=0,s=1,start
  function draw(){
    const dx=prop.offsetWidth*(s-1)/2,dy=prop.offsetHeight*(s-1)/2
    x=Math.min(dx,Math.max(-dx,x));y=Math.min(dy,Math.max(-dy,y))
    prop.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'
    root.zoomed=s>1
    root.querySelector('[data-zoom]').textContent=s>1?'원래 크기':'확대'
    root.classList.toggle('magnified',s>1)
  }
  root.resetZoom=()=>{s=1;draw()}
  root.querySelector('[data-zoom]').onclick=()=>{s=s===1?1.65:1;draw()}
  area.onwheel=e=>{
    if(e.target.closest('.glass')||e.ctrlKey)return
    e.preventDefault()
    const r=prop.getBoundingClientRect(),next=Math.min(2.6,Math.max(1,s*Math.exp(-e.deltaY*.002)))
    x-=(e.clientX-r.left-r.width/2)*(next/s-1)
    y-=(e.clientY-r.top-r.height/2)*(next/s-1)
    s=next;draw()
  }
  prop.onpointerdown=e=>{
    if(s===1||e.target.closest('button,input'))return
    prop.setPointerCapture(e.pointerId);start=[e.clientX-x,e.clientY-y]
  }
  prop.onpointermove=e=>{
    if(!start||!prop.hasPointerCapture(e.pointerId))return
    x=e.clientX-start[0];y=e.clientY-start[1];draw()
  }
  prop.onlostpointercapture=()=>start=null
  const top=root.querySelector('[data-top]')
  if(top)top.onclick=()=>{s=2.05;y=prop.offsetHeight*.5;draw()}
}

export function inspect(root,id,{btn,icon,owns,available,toBoard,notes}){
  const c=clue(id),owned=owns(id)
  const link=(n,label)=>owns(n)||available(clue(n))?btn((owns(n)?'read:':'obtain:')+n,label+(owns(n)?icon('check'):'')):''
  const archive=id<49&&id!==34,video=[34,51,57,62].includes(id)
  const shot='<div class="screen-photo"><div class="record-band">18:48　　 ◎ 화면 기록 중 00:21</div><img draggable="false" alt="영상통화 화면" src="./ui/records/60.jpg"><div>제출 목록　　화면 사진 1장　　동영상 1개 (00:17)</div></div>'
  const prop=archive?folder(id):video?player(id):id===60?shot:phone(id,link,owns)
  const next=id===57?'<div class="sent-message">'+lines(52)[0]+link(58,'답장 보기')+link(51,'촬영 원본')+'</div>':''
  root.innerHTML=`<div class="surface"><div class="prop">${prop}${next}</div></div>
    <footer class="holding"><div class="record-title"><b>${c.n}</b><span role="status"></span></div>
    <div>${video?'':'<button data-zoom>확대</button>'}${id===60?'<button data-top>상단 보기</button>':''}
    ${owned?'<button data-notes>기록 보기</button>'+toBoard('e'+id)+btn('compare',icon('files')+'대조하기'):btn('storeRecord:'+id,'수집하기','primary','disabled')}
    ${btn('back',icon('back')+'돌아가기')}</div></footer>`
  const hint=s=>{root.querySelector('.record-title span').textContent=s}
  function ready(){
    const b=root.querySelector('[data-do^="storeRecord:"]')
    if(!b?.disabled)return
    b.disabled=false
    hint('수집할 수 있습니다.')
  }
  if(owned){
    hint(c.loc)
    root.querySelector('[data-notes]').onclick=()=>{
      const sheet=document.createElement('div')
      sheet.className='record-note'
      sheet.innerHTML='<div><button class="enlarged">기록 닫기</button><h2>'+c.n+'</h2>'+notes+'</div>'
      sheet.querySelector('button').onclick=()=>{sheet.remove();root.querySelector('[data-notes]').focus()}
      root.append(sheet);sheet.querySelector('button').focus()
    }
  }
  if(!video)zoom(root)
  if(archive)mountFolder(root,id,hint,ready,owned)
  else if(video){
    if(!owned)hint(id===34?'녹음을 재생해 보세요.':'영상을 재생해 보세요.')
    mountPlayer(root.querySelector('.playback'),ready)
  }else if(id===60)hint('붉은 띠와 제출 목록을 대조하세요.')
  else if(id===58)ready()
  else mountPhone(root,id,hint,ready,link,owns)
  return c.n
}
