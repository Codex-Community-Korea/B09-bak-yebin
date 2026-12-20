import {cue} from '../intro/paper.js'

// Indexed leaves inside the duty office's bound records.
const stamp=label=>'<i class="impression">'+label+'</i>'
const rows=(...items)=>'<dl>'+items.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'
const heading=(code,title)=>'<div class="letterhead"><span>백암교도소</span>'+code+'</div><h2>'+title+'</h2>'
const times=['23:11:20','23:12:04','23:15:51']
const leaves={
  33:[
    ['심사 대상',heading('가석방 심사','심사 자료 취합표')+rows(['수용번호','2525'],['성명','차대호'],['진행 상황','자료 취합 중'],['심사 결과','미정'])+stamp('취합 중')],
    ['확인 사항',heading('가석방 심사　2525','보완 요청')+'<p>차대호의 가석방 심사 자료를 취합하기 전에 다음 두 항목을 다시 확인해 주시기 바랍니다.</p>'+rows(['최근 징벌','유무 재확인'],['조사 중인 사건','유무 재확인'])]
  ],
  37:[
    ['분리',heading('2수용동　6호실','거실 변경 기록')+rows(['변경 사유','사망 사건 조사'],['조치','사건 관계인 분리'])+'<p>사건 조사 기간 중 관계인들을 서로 다른 거실에 배정함.</p>'],
    ['재배정',heading('2수용동　6호실','재배정 경위')+rows(['재판 종결 후','1001 왕만복이 2525 차대호의 부축을 받고 싶다고 요청함.'],['면담 결과','양측 면담 후 같은 거실로 재배정함.'],['이후','취사장 작업자 재배치로 7707 배칠성이 6호실에 복귀함.'])]
  ],
  43:[
    ['수용자 명부',heading('3년 전　2수용동','제6호실 수용자 명부')+
      '<div class="register"><div>수용번호<span>성명</span>작업</div>'+
      [['1001','왕만복',''],['2525','차대호',''],['7707','배칠성','취사반'],['8080','조봉구','취사반']].map(([no,n,job])=>'<button data-prisoner="'+no+'">'+no+'<span>'+n+'</span><span>'+job+'</span></button>').join('')+'</div><output>수용번호를 눌러 대조하세요.</output>'],
    ['입소 기록',heading('2수용동　6호실','입소 기록 대조표')+rows(['수용번호','3300'],['성명','윤진하'],['입소 시기','앞 장의 명부 작성 이후'])],
  ],
  44:[
    ['판결 요지','<div class="letterhead">판결문 사본<span>3년 전</span></div><h2>판 결 요 지</h2>'+rows(['사건','상해치사'],['피고인','차대호'])+'<h3>주　문</h3><p>피고인 차대호에게 추가로 실형을 선고한다.</p>'],
    ['범죄 사실','<div class="letterhead">상해치사<span>피고인 차대호</span></div><h2>범 죄 사 실</h2><p>백암교도소 6호실에서 조봉구가 왕만복의 멱살을 잡자 피고인 차대호는 조봉구의 얼굴을 때렸다.</p><p>조봉구는 그 충격으로 넘어지면서 머리를 다쳤고, 그날 밤 사망했다.</p>']
  ],
  45:[
    ['보고서',heading('2수용동　6호실','당직 근무 보고서')+rows(['대상','8080 조봉구'],['최초 확인','23시 16분'])+'<p>23:16 최초 확인 당시 8080은 의식이 없었음. 즉시 지원 요청.</p><div class="signed">작성자 <b>문기범</b></div>'],
    ['별첨 무전 기록',heading('별첨　당직 근무 보고서','무전 접수 대장')+rows(['발신','문기범'],['장소','2수용동 6호실'],['최초 지원 요청','23:16'],['대상','8080 조봉구'])+stamp('접수')]
  ],
  46:times.map((t,i)=>[t,heading('보존 자료　음성 없음','6호실 앞 복도')+'<div class="contact-print"><img src="./ui/records/'+i+'.jpg" draggable="false" alt="복도 보존 화면 '+(i+1)+'"><time>'+t+'</time></div><div class="photo-index">2수용동　/　6호실　　'+(i+1)+' 매</div>']),
  47:[
    ['진술서',heading('2수용동　6호실','진 술 서')+rows(['진술인','7707 배칠성'])+'<div class="written">영감이 저를 두드려 깨웠어요. 문주임이 아까 맡긴 것부터 달라 그러신다고. 봉구는 그때 벌써 대답을 못 했습니다.</div><div class="crease"><span>맡긴 물건　　 양말</span><button data-unfold>접힌 부분 펼치기　↗</button></div>']
  ],
  48:[
    ['표지 안쪽',heading('6호실 사망 사건','사건철 대출표')+rows(['사건','상해치사'],['대상','8080 조봉구'])+'<div class="loan"><div>반납일</div>'+stamp('재판부 사본 송부')+stamp('원본 보존')+'<button data-clamp aria-label="집게 옮기기"><span></span></button></div>']
  ]
}

export function folder(id){
  const pages=leaves[id]
  const tabs=pages.map(([name],i)=>'<button data-leaf="'+i+'">'+name+'</button>').join('')
  return '<div class="archive-prop"><div class="hinge"><div class="binder"><div class="leaf"></div><div class="fasteners"><i></i><i></i></div></div></div>'+
    '<div class="leaf-tabs">'+tabs+'</div></div>'
}
export function mountFolder(root,id,hint,ready,owned){
  const pages=leaves[id],leaf=root.querySelector('.leaf'),tabs=root.querySelectorAll('[data-leaf]')
  const seen=new Set()
  let index=-1,found=false
  function show(i){
    if(i===index||!pages[i])return
    const reverse=i<index,turn=index!==-1
    index=i
    if(turn){
      cue('slide')
      root.resetZoom()
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const moving=leaf.cloneNode(true)
        moving.inert=true
        leaf.after(moving)
        const a=moving.animate([{transform:'rotateY(0)'},{transform:'rotateY(-74deg)',opacity:.95},{transform:'rotateY(-114deg)',opacity:0}],{duration:310,easing:'ease-out',direction:reverse?'reverse':'normal'})
        if(reverse)moving.innerHTML=pages[i][1]
        a.onfinish=()=>moving.remove()
      }
    }
    leaf.innerHTML=pages[i][1]+'<div class="folio">—　'+(i+1)+' / '+pages.length+'　—</div>'
    tabs.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
    seen.add(i)
    if(id===43){
      for(const b of leaf.querySelectorAll('[data-prisoner]'))b.onclick=()=>{
        const match=b.dataset.prisoner==='8080'
        leaf.querySelector('output').textContent=match?'8080 조봉구　취사반 배칠성과 같은 방':'다른 번호도 대조해 보세요.'
        leaf.querySelectorAll('[data-prisoner]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
        cue('click')
        if(match){found=true;check()}
      }
    }
    if(id===47)leaf.querySelector('[data-unfold]').onclick=e=>{
      e.currentTarget.closest('.crease').classList.toggle('spread')
      cue('slide');ready()
    }
    if(id===48)leaf.querySelector('[data-clamp]').onclick=e=>{
      e.currentTarget.classList.toggle('moved')
      cue('click');ready()
    }
    check()
  }
  function check(){
    if(owned)return
    if(id===43&&!found)hint('명부에서 조봉구의 번호를 찾아보세요.')
    else if(id===47)hint('진술서 아래쪽을 펼쳐 보세요.')
    else if(id===48)hint('금속 집게를 옮겨 보세요.')
    else if(seen.size<pages.length)hint(id===46?'세 시각의 관찰창과 문기범을 비교하세요.':'다음 장도 확인하세요.')
    else ready()
  }
  tabs.forEach((b,i)=>b.onclick=()=>show(i))
  root.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}
  }
  const surface=root.querySelector('.hinge')
  let start
  surface.addEventListener('pointerdown',e=>{start=e.clientX})
  surface.addEventListener('pointerup',e=>{
    const dx=e.clientX-start
    if(!root.zoomed&&Math.abs(dx)>50)show(index+(dx<0?1:-1))
  })
  show(0)
}
