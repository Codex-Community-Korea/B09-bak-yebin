import {interactive,inspect as inspectRecord} from './records.js'
import {opening} from './opening.js'
import {rooms,saveKey,readSave} from './save.js'
import {scoreScene} from './music/score.js'
import {ending} from './ending.js'
import {cue,paperMuted,togglePaper} from '../intro/paper.js'
import {materials} from '../intro/surface.js'
import {conversations,text,expressionFor} from './interview.js'
import {openBoard,startingBoard,pinExamination} from './board.js'
import {createView} from './view.js'
import {turn} from './shower/room.js'
import {evidence,questions,people} from './case.js'

import {floorPlan,traceRoute} from './plan.js'
import {small,packetContents,specimen,plate} from './exhibits.js'
import {equipment,instrument,album,finder,flash,fly,toolFlight} from './equipment.js'
import {recording,mountRecording} from './recording.js'

const $=s=>document.querySelector(s)
const field=$('#field'),modal=$('#modal')
const adjacent=[[1],[0,2,6,7,4,3,5,8],[1],[1],[1,8,5],[1,4,8],[1],[1],[1,4,5]]
const fresh=()=>({room:1,visited:[1],files:[],log:[],photos:{},notes:{},recent:[],intro:true,solved:false})
const fromCase=new URLSearchParams(location.search).get('opening')==='1'
let pendingSave=fromCase?readSave():null
let state=fresh(),view
try{
  const saved=fromCase?null:readSave()
  if(saved){
    saved.files=[...new Set(saved.files.filter(i=>evidence[i-1]))]
    // Resolve stored introductions and scripted lines against the current case.
    for(const line of saved.log){
      const script=line.k&&questions.find(q=>q.k===line.k)
      if(script){
        line.q=script.q
        if(line.a!==script.b)line.a=script.a
      }else if(!line.q&&line.turn==null){
        line.a=people.find(p=>p.id===line.p)?.hello??line.a
      }
    }
    state={...state,...saved}
  }
}catch{}
// Only legacy saves infer the state of the scene from the filed report.
const examined=()=>state.examined??state.files.includes(49)
const removed=key=>{
  if(key===104)return examined()
  if(key===49)return true
  const id=key==='right'||key==='left'?3:key
  return small.has(id)&&state.files.includes(id)
}
let busy=false,printId=0,step=1
const preview=new URLSearchParams(location.search).get('ending')==='1'
const dev=new URLSearchParams(location.search).get('dev')==='1'
const direct=['shower','hall','cell','yard','office','kitchen','solitary','counsel','infirmary'].indexOf(new URLSearchParams(location.search).get('room'))
const showerLink=direct===0
if(state.intro)state.examined=false
if(direct>=0){
  state.room=direct;state.intro=false
  if(!state.visited.includes(direct))state.visited.push(direct)
}
if(!preview)try{view=createView($('#scene'),showerLink?'main':'entry',physical,removed,isClue,practice)}catch{view=null}
const issued=new Set()
let selected=0,person=null,panel='',pinned=0,reading=0,filter='',marks=true,timer
let picked=[],suspect=0,lastEvidence=0,verdict='',photoStep=0
const portraits={1:'yun',2:'bae',3:'mun',4:'cha',0:'wang'}
function portrait(id){
  return id===9?'<span class="receiver">'+icon('phone')+'</span>':
    `<img class="portrait" src="./ui/plates/${portraits[id]}.jpg" alt="">`
}
const ev=id=>evidence[id-1]
const owns=id=>state.files.includes(id)
const said=k=>state.log.some(line=>line.k===k)||state.chat?.keys.includes(k)
const here=()=>people.find(p=>p.room===state.room)
const props=()=>evidence.filter(t=>t.r===state.room&&!removed(t.id))
const num=n=>String(n).padStart(2,'0')
const code=id=>'E-'+String(id).padStart(3,'0')
const available=c=>c.r==null&&!owns(c.id)&&c.req.every(owns)&&(!c.flag||said(c.flag))&&(c.id!==43||owns(15)||owns(38)||said('b2'))

const join=arr=>arr.join('')
function save(){
  const before=state.files.length
  // The intake photo accompanies the device, including in older saves.
  for(const id of [50,56,62,63])if(available(ev(id)))state.files.push(id)
  try{localStorage.setItem(saveKey,JSON.stringify(state));return true}
  catch{state.files.length=before;notify('저장 공간이 부족합니다. 현재 창을 닫으면 진행 기록이 사라질 수 있습니다.')}
}
function notify(text,duration=2600){
  const el=$('#status')
  clearTimeout(timer);el.textContent=text;el.classList.add('visible')
  timer=setTimeout(()=>el.classList.remove('visible'),duration)
}
const paths={
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 board:'M2 4h20v16H2zM5 7h5v6H5zM14 9l5 1-1 6-5-1zM6 16h3',
 write:'M4 15L16 3l5 5-12 12-6 1zM14 5l5 5M4 15l5 5',
 undo:'M8 5l-5 5 5 5M3 10h12a5 5 0 0 1 0 10h-3',
 redo:'M16 5l5 5-5 5M21 10H9a5 5 0 0 0 0 10h3',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 turn:'M7 6c-3 1-5 3-5 6 0 4 4 7 10 7s10-3 10-7c0-3-2-5-6-6M12 3l4 3-4 4',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM5 10h14M12 2v8M9 5v2',
 wheel:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v5',
 drag:'M2 12h20M6 8l-4 4 4 4m12-8 4 4-4 4',
 move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
 tablet:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2M10 18h4',
 menu:'M3 6h18M3 12h18M3 18h18',back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',
 close:'M5 5l14 14M5 19 19 5',check:'M4 12l5 5L20 6',
 camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 files:'M2 6h8l2 2h10v12H2zM4 6V3h6l2 2h8v3',
 people:'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2q0-4 5-4h6q5 0 5 4v2M18 5q5 3 0 6M20 15q2 1 2 4',
 report:'M6 2h12l2 2v18H4V2zM8 8h8M8 12h8M8 16h4',
 look:'M2 9V3h6m8 0h6v6m0 6v6h-6m-8 0H2v-6M8 12h8m-4-4v8',
 talk:'M3 4h18v13H9l-5 4v-4H3zM7 9h10m-10 4h6',
 walk:'M4 21h16M7 21V3h10v18M13 12h1',list:'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',
 phone:'M7 3l3 5-3 3q2 4 6 6l3-3 5 3-1 4q-6 2-13-5T3 4z'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const btn=(action,body,cls='',attr='')=>`<button class="${cls}" data-do="${action}" ${attr}>${body}</button>`
const close=()=>btn('back',icon('close'),'square','aria-label="닫기"')
function receivedSince(before){
  const names=state.files.slice(before).map(id=>ev(id).n)
  if(names.length)notify('증거보관함에 추가　'+names.join(', '),4000)
}
const chat=conversations({game:()=>state,active:()=>person,render,save,notify,receivedSince,btn,icon,loadPhotos,specimen,frameInterview:open=>view?.frameInterview(open)})
function spot(id,label,special=''){
  const done=owns(id)
  return `<button class="spot ${special} ${done?'done':''}" data-do="spot:${id}" data-spot="${id}" aria-label="${label}${done?' 기록됨':''}"><i>${done?icon('check'):special?icon(id===90?'talk':'walk'):''}</i><span>${label}</span></button>`
}
function guide(){
  if(state.intro)return '배칠성이 가리키는 공동 샤워실 문까지 걸어가세요.'
  if(state.room===0&&!examined())return '칸막이 안쪽 의자 옆에 쓰러진 왕만복을 클릭해 시신 감정을 의뢰하세요.'
  if(!owns(10))return '샤워실 문을 비추는 복도 카메라의 관리번호를 확인하세요.'
  if(!owns(11))return '관구실 책상 위 모니터에서 복도 04 녹화본을 열어 보세요.'
  if(!owns(1))return '샤워실에서 수건과 의자의 위치가 함께 나오도록 촬영하세요.'
  if(!owns(49))return '샤워실 의자 옆 시신을 클릭해 감정을 의뢰하세요.'
  if(!owns(12))return '복도 녹화본에서 벤치 쪽을 확대해 보세요.'
  if(!owns(50)&&said('y1'))return '문기범에게 벤치 장면과 윤진하의 통화 진술을 제시하고 휴대전화가 어디 있는지 물어보세요.'
  if(!owns(50))return '문기범에게 벤치 장면과 근무자 지급 장비 기록을 제시하고, 주고받은 물건이 어디 있는지 물어보세요. 장비 인계표는 관구실에 있습니다.'
  if(!owns(53))return '증거보관함에서 검은 휴대전화를 열고 통화 기록을 확인하세요.'
  if(!owns(59)||!owns(60))return '관구실 책상에 있는 전화로 윤진하의 어머니에게 연락하세요.'
  if(!owns(62))return '어머니에게 화면 사진과 통화 내역을 제시하고 녹화 원본을 요청하세요.'
  if(!owns(18))return '6호실 왕만복의 사물함에서 송금에 관한 기록을 찾으세요.'
  if(!owns(61))return '관구실에서 어머니에게 전화해 왕만길의 계좌 쪽지를 제시하고 송금 내역을 물어보세요.'
  if(!owns(63))return '어머니에게 이체 확인증을 제시하고 아들에게 보낸 시각과 통화를 끊기 전 아들이 한 부탁을 물어보세요.'
  if(!owns(13))return '복도 04 녹화본에서 샤워실 문을 눌러 보세요.'
  if(!owns(2))return '샤워실에서 칸막이를 클릭한 뒤 모서리를 돌아 의자까지 거리를 재세요.'
  if(!owns(54))return '검은 휴대전화에서 왕만길과 나눈 대화를 확인하세요.'
  return '배사장의 두 번째 방문과 마지막 생존 시각을 대조한 뒤 수사 보고서를 제출하세요.'
}
function physical(action){
  if(busy)return
  if(action==='back')return act('back')
  if(action==='tool'&&selected)return render()
  if(action==='mask')return notify('물소리에 방 안 TV 소리가 거의 들리지 않는다.')
  if(action?.volume&&selected===102&&!panel){
    const n=action.volume
    if(!owns(n)&&!available(ev(n)))return notify(n===43?'이전 수용자의 이름이나 번호를 먼저 확인하세요.':n===46?'당시 당직 보고서를 먼저 확인하세요.':'3년 전 명부를 먼저 확인하세요.')
    return act((owns(n)?'read:':'obtain:')+n)
  }
  if(panel||person||selected)return
  if(typeof action==='object')return move(action.to)
  if(action==='restricted')return notify('출입이 제한된 구역입니다.')
  if(action==='clearance')return notify('문이 열릴 공간이 부족합니다. 한 걸음 물러서세요.')
  if(action==='exit')return move(1)
  if(action==='cancel')return render()
  if(action==='measured'){
    view.releaseLook();render()
    return notify('모서리에서 의자까지 3.6 m')
  }
  interact(action)
}
function stations(){
  if(state.room===4)return [[101,'당직 모니터'],[102,'기록 서가'],[103,'유선전화']]
  return state.room===0&&!examined()?[[104,'왕만복의 시신']]:[]
}
function isClue(id){
  if(typeof id!=='number'||id===2&&view.objects.measuring)return false
  return id>=101?stations().some(([key])=>key===id):ev(id)?.r===state.room
}
function debugMarkers(){
  const places=join(stations().map(([id,label])=>spot(id,label)))
  const control=(key,text)=>btn('fixture:'+key,'<i></i><span>'+text+'</span>','spot','data-control="'+key+'" aria-label="'+text+'"')
  if(state.room!==0){
    const labels={goBoard:'바둑판',glass:'돋보기',rack:'공 보관함',tv:'TV'}
    return places+join(props().map(c=>spot(c.id,c.obj)))+(here()?spot(90,here().name,'person'):'')+
      join(view.objects.controls().map(key=>control(key,labels[key]||key)))
  }
  const taps=join(['sink','shower0','shower2','shower3'].map((name,i)=>{
    const label=['세면대','1번 샤워기','3번 샤워기','4번 샤워기'][i]
    return control(name+'Hot',label+' 온수')+control(name+'Cold',label+' 냉수')
  }))
  return places+join(props().map(c=>spot(c.id,c.obj)))+taps+join([1,2,3,4,5,6].map(i=>control('locker'+i,'사물함 '+i)))
}
function gestures(items){
  return '<span class="gestures">'+join(items.map(([symbol,label])=>'<span>'+icon(symbol)+label+'</span>'))+'</span>'
}
function fieldControls(){
  if(selected){
    const fixed=view.objects.isFixed(selected)
    const {tools=[],book,requires,also,paper}=view.objects.meta(selected)
    const open=view.objects.isOpen
    const closeLabel={tag:'번호표 내리기',fold39:'귀퉁이 접기'}
    const sheet=paper?.goal||0
    const detail=view.objects.detailLabel(selected)
    const tapKey=view.objects.tap
    const extra=paper?
      (sheet?btn('use:rewindSheet',selected===16?['','봉투에 넣기','편지 접기','4월 편지 보기','10월 편지 보기'][sheet]:selected===19?'덮개 닫기':'다시 접기'):'')+
      (sheet<paper.labels.length?btn('use:advanceSheet',paper.labels[sheet]):''):
      selected===4?btn('use:spread',open('spread')?'도로 포개기':'수건 들춰 보기'):
      selected===22&&tapKey?(open('tv')?btn('use:tv','TV 켜기'):'')+
        btn('use:'+tapKey,open(tapKey+'Cold')||open(tapKey+'Hot')?'물 잠그기':'물 틀기'):
      selected===24?btn('nextItem','다른 그릇 보기'):selected===41?btn('nextItem','다음 물건 보기'):selected===3?btn('pair','다른 쪽 보기'):selected===5?btn('lid',open('lid')?'뚜껑 닫기':'뚜껑 열기'):
      join(tools.map(({key,label})=>{
        if(key===also&&!open(requires))return ''
        const reverse=book&&key===requires?'표지 덮기':closeLabel[key]
        return btn('use:'+key,open(key)&&reverse?reverse:label)
      }))
    const flip=detail?btn('flip',detail):fixed?'':btn('flip',icon('turn')+([3,19,23,24,38].includes(selected)?'뒤집기':'반대쪽 보기'))
    const record=selected<0?'':owns(selected)?btn('read:'+selected,icon('check')+'기록 보기'):
      btn('record',icon(small.has(selected)?'files':'camera')+'수집하기','primary')
    const subject=ev(selected)
    const part=view.objects.partLabel(selected)
    const caption=subject?`<div class="object-name"><b>${subject.obj}${part?'　'+part:''}</b><small>${subject.loc}</small></div>`:''
    return caption+'<footer class="holding"><div>'+flip+extra+record+
      btn('back',icon('back')+(fixed?'돌아가기':'내려놓기'))+'</div></footer>'
  }
  const debug=dev?'<section class="markers" '+(marks?'':'hidden')+'>'+debugMarkers()+'</section>':''
  const tools=dev?btn('objects','개발자 목록')+btn('toggle',marks?'표시 끄기':'표시 켜기'):''
  const tape=view.objects?.measuring
  if(tape)return '<footer class="holding measure-route"><span>'+ (tape===1?'문턱에서 모서리까지 2.4 m　의자를 클릭해 남은 거리를 재세요.':'문턱에서 모서리까지 2.4 m　모서리에서 의자까지 3.6 m')+'</span><div>'+
    btn('sight:sill','문턱에서 보기')+btn('sight:corner','모서리에서 보기')+
    (owns(2)?btn('read:2','실측도 보기'):btn('record','수집하기','primary'))+btn('roll','줄자 감기')+'</div></footer>'
  return dev?debug+'<footer><div class="keys">'+tools+'</div></footer>':''
}
function briefCard(){
  const direction=view?'<kbd>↑</kbd> 방향키를 길게 눌러 샤워실 문까지 걸어가세요.':'목록에서 ‘샤워실로 이동’을 선택하세요.'
  return `<div class="brief" role="status"><strong>배칠성 <span>최초 발견자</span></strong>
    <p>선생님, 저 샤워실이에요. 왕영감이 쓰러져 있길래 제가 문 주임을 불렀어요.</p>
    <div class="direction">${direction}</div></div>`
}
function updateScore(){
  // Keep the scene's cue while viewing an attachment or a temporary tool.
  if(panel==='report'||(!state.solved&&stack.some(entry=>entry.panel==='report')))return scoreScene(state.solved?'ending':'report')
  if(person)return scoreScene('interview')
  if(panel==='board'||panel==='compare')return scoreScene('compare')
  if(['files','detail','choose','profile','statement','inspect'].includes(panel))return scoreScene('files')
  if(state.intro)return scoreScene('briefing')
  scoreScene(({0:'shower',2:'cell',3:'yard'})[state.room]||'field')
}
function render(){
  updateScore()
  $('#status').classList.remove('visible')
  const n=state.room,p=here(),objects=props(),total=objects.length
  const focus=!!selected||!!person
  view?.enter(n,state.intro)
  field.className=person||selected===101||selected===102||(!view&&focus)?'focused':''
  field.classList.toggle('briefing',state.intro&&!focus)
  field.classList.toggle('examining',!!selected)
  const top=person?chat.header(person):`<header><div class="where"><small>백암교도소 <b>/</b> ${n===1?'본관':n===3?'옥외':n===5?'별동':'2수용동'}</small>
  <h1>${rooms[n]}</h1></div><nav>
    ${btn('menu',icon('menu'),'square','aria-label="게임 메뉴"')}
  </nav></header>`
  let body=''
  if(person) body=talk()
  else if(selected>=101)body=stationControls()
  else if(view){
    body=fieldControls()
    if(state.intro&&!selected)body+=briefCard()
  }
  else if(selected) body=inspect(ev(selected))
  else{
    const targets=join(stations().map(([id,label])=>spot(id,label)))+join(objects.map(c=>spot(c.id,c.obj)))+(p?spot(90,p.name+' 심문','person'):'')+(n===1?spot(100,'샤워실로 이동','door'):'')
    const tip=state.intro?briefCard():''
    body=`<section class="markers" ${marks?'':'hidden'}>${targets}</section>${tip}
      <footer>${btn(total?'objects':'spot:90',icon(total?'list':'talk')+(total?'현장 조사 <b>'+num(objects.filter(c=>owns(c.id)).length)+' / '+num(total)+'</b>':p.name+' 심문'),'inventory')}
      <div class="keys">${btn('nearest',p?'심문':'조사')}${btn('reset',icon('look')+'시점 복귀')}${btn('toggle',icon('look')+(marks?'표시 숨기기':'표시 켜기'))}</div></footer>`
  }
  if(!focus&&!view?.objects.measuring){
    body+='<div class="belt">'+join(equipment.map(([action,label],i)=>{
      if(action==='report'&&!state.files.length&&!state.solved)return ''
      return btn(action,instrument(action)+'<span>'+label+'</span>','tool','tabindex="-1" style="--order:'+i+'"')
    }))+'</div>'
  }
  field.innerHTML=top+body
  for(const tool of field.querySelectorAll('.tool')){
    if(busy||issued.has(tool.dataset.do))tool.style.animation='none'
    issued.add(tool.dataset.do)
  }
  view?.cursor(focus)
  if(person){
    preparePaper()
    view?.frameInterview(false)
    chat.mount()
  }
  if(view){
    const seated=person&&person.id!==9
    const face=seated&&chat.waiting!==person.id?expressionFor(state.log.findLast(l=>l.p===person.id)):'침울'
    view.show(n,person?.id===9?103:seated?90:selected,field.querySelectorAll('[data-spot],[data-control]'),photoStep||(selected===2&&owns(2)),face,person?.id===9)
    tutorialScene()
  }
  else {
    field.classList.add('flat')
    const list=$('.markers')
    if(list)list.insertAdjacentHTML('afterbegin','<p>3D를 표시할 수 없어 목록으로 조사합니다.</p>')
  }
}
function inspect(c){
  const saved=owns(c.id)


  return `<aside class="detail"><div class="row"><small>${c.loc}</small>${close()}</div>
    <h2>${saved?c.n:c.obj}</h2><p>${saved?c.show:photoStep?'문턱에서 모서리까지 2.4m. 몸을 기울이면 의자 아래가 보인다.':c.how}</p>
    ${saved?'<strong>'+icon('check')+code(c.id)+'　수집 완료</strong>':''}
    <div class="actions">${!saved?btn('record',(c.id===1?icon('camera'):'')+'수집하기','primary'):btn('read:'+c.id,'기록 보기'+icon('next'))}
    ${btn('back',icon('back')+'현장으로')}</div></aside>`
}
function commit(c,key){
  if(!c||owns(c.id)||(c.r==null?!available(c):c.r!==state.room))return false
  state.files.push(c.id)
  if(key)state.photos[c.id]=key
  if(save())return true
  state.files.pop()
  delete state.photos[c.id]
  return false
}
async function collect(id){
  const c=ev(id)
  if(!c||owns(id)||busy)return
  const bag=small.has(id)
  busy=true
  document.body.classList.add('saving')
  try{
    if(view&&!bag)await finder()
    const image=view&&!bag?view.photo():null
    const key=image?await album.put(image):null
    if(!commit(c,key)){
      if(key)await album.remove([key])
      return
    }
    if(id===2)view?.objects.measure(0)
    selected=photoStep=0
    render()
    if(!bag&&image){
      cue('shutter');flash()
      printId=id
      openPanel('print')
      $('#memo').focus()
      return
    }
    cue('land')
    if(bag){
      const packet=document.createElement('div')
      packet.className='packet'
      packet.innerHTML=packetContents(id)
      await packet.querySelector('img').decode().catch(()=>{})
      document.body.append(packet)
      try{await fly(packet)}finally{packet.remove()}
    }
    afterFiled(id)
  }catch(error){
    console.error(error)
    notify('사진을 저장할 수 없습니다. 브라우저 저장 공간을 확인한 뒤 다시 수집하세요.')
  }finally{busy=false;document.body.classList.remove('saving')}
}
function afterFiled(id){
  if(id===10&&!owns(11))notify('복도 04 녹화본은 관구실 모니터에서 볼 수 있습니다.')
  else if((id===15||id===38)&&!owns(43))notify('관구실 서가에서 3년 전 6호실 명부를 찾을 수 있습니다.')
  else if(small.has(id))notify(ev(id).n+'　봉인 완료')
}
function examinationReport(){
  return `<section class="autopsy">
    <p role="status">시신 감정 결과가 도착했습니다.</p>
    <div class="autopsy-sheet">
      <div class="row"><span>백암교도소　/　2수용동 공동 샤워실</span><span>${code(49)}</span></div>
      <h2>시신 감정서</h2>
      <dl><dt>성명</dt><dd>왕만복　(1001)</dd><dt>사인</dt><dd>목 압박에 의한 질식</dd></dl>
      <h3>목 부위 소견</h3>
      <p>손으로 목을 누른 흔적과 폭이 넓은 섬유로 압박한 흔적이 함께 남아 있다.</p>
      <p>이 소견만으로는 두 압박의 선후나 행위자의 수를 확정할 수 없다.</p>
      <div class="seal">감정</div>
    </div>
    ${btn('back',icon('close')+'닫기')}
  </section>`
}
async function fileExamination(){
  busy=true
  try{
    if(!owns(49))state.files.push(49)
    pinExamination(state,portraits)
    render()
    save()
    await fly($('.autopsy'))
  }
  finally{
    hide();busy=false
    cue('pinDown')
    view?.startLook()
  }
}
function photoPrint(){
  const c=ev(printId)
  return '<div class="instant"><img data-photo="'+printId+'" alt="'+c.n+'"><strong>'+code(printId)+'　'+c.n+'</strong><input id="memo" placeholder="사진 메모 (선택)" maxlength="160" aria-label="사진 메모">'+btn('back','보관하기 <kbd>Enter</kbd>')+'</div>'
}
async function filePrint(){
  if(busy)return
  busy=true
  const id=printId
  if($('#memo').value)state.notes[id]=$('#memo').value
  else delete state.notes[id]
  if(!save()){
    busy=false
    $('#memo').setCustomValidity('메모를 저장할 공간이 부족합니다. 내용을 줄이거나 지워 주세요.')
    $('#memo').reportValidity()
    return
  }
  try{await fly($('.instant'))}
  finally{printId=0;hide();busy=false;afterFiled(id)}
}
function move(n){
  if(n===state.room)return stow(hide)
  if(!state.visited.includes(n)&&!adjacent[state.room].includes(n))return
  const map=!!panel
  stow(()=>{
    hide()
    if(view)return view.moveTo(n,map,()=>arrive(n))
    arrive(n)
  })
}
function arrive(n){
  const guided=state.intro
  if(lesson?.enteringShower)showPrompt(null)
  state.room=n
  if(!state.visited.includes(n))state.visited.push(n)
  state.intro=false;selected=0;photoStep=0;person=null;marks=true
  hide();save();render()
  if(guided)tutorial(false,n===0&&!examined())
}
function interact(id){
  if(id===100)return move(0)
  if(id===90)return begin(here())
  if(id>=101&&!stations().some(([key])=>key===id))return
  if(removed(id))return
  if(view?.objects.measuring){
    if(id===6&&view.objects.measuring===1){view.objects.measure(2);return physical('measured')}
    view.objects.measure(0)
  }
  if(state.room===0&&view&&id===2){hide();view.objects.measure(1);render();return}
  selected=id;photoStep=0;hide();render()
}
function nearest(){
  if(selected)return act(selected>=101||owns(selected)?'back':'record')
  if(person)return
  if(view)return view.objects.pick()
  const hovered=$('.spot:hover')||$('.spot:focus-visible')
  if(hovered)return interact(+hovered.dataset.spot)
  if(here())return begin(here())
  const choices=[...field.querySelectorAll('.spot:not([hidden])')]
  const dist=b=>{
    const r=b.getBoundingClientRect()
    return Math.hypot(r.x+22-innerWidth/2,r.y+22-innerHeight/2)+(owns(+b.dataset.spot)?innerWidth:0)
  }
  if(!marks||!choices.length)return openPanel('objects')
  interact(+choices.sort((a,b)=>dist(a)-dist(b))[0].dataset.spot)
}

function begin(p){
  if(!p)return
  hide();selected=0;person=p;lastEvidence=0;state.intro=false
  const before=state.files.length
  if(p.id===9)for(const id of [59,60])if(available(ev(id)))state.files.push(id)
  if(!state.log.some(l=>l.p===p.id))state.log.push({p:p.id,a:p.hello,received:state.files.slice(before)})
  if(!save())state.files.length=before
  render();receivedSince(before)
  if(p.id!==9&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    field.querySelector('.dialogue')?.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:195,delay:260,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})
  }
}
function needs(q){
  if(q.k==='g1'&&said('y1'))return [12]
  return q.need
}
function unlocked(q){
  if(q.k==='receipt'&&owns(61))return false
  if(q.k==='y9'&&said('y4'))return false
  return q.said.every(said)&&needs(q).every(owns)
}
function ask(k){
  const q=questions.find(t=>t.k===k&&t.p===person.id)
  if(!q||!unlocked(q))return
  const a=said(k)&&q.b?q.b:q.a
  state.log.push({k,p:q.p,q:q.q,a,shown:needs(q),localRefs:chat.takeRefs(),source:k==='g1'&&said('y1')?'막내의 통화 진술':''})
  const before=state.files.length
  if(k==='receipt'&&available(ev(61)))state.files.push(61)
  lastEvidence=0
  if(!save()){state.files.length=before;state.log.pop();return}
  render();receivedSince(before)
}
function talk(){
  const log=state.log.filter(l=>l.p===person.id),last=log.at(-1)
  if(chat.online)return chat.dialog(person,log)
  if(chat.connecting)return '<aside class="detail dialogue">'+chat.heading(person)+'<p>'+text(last.a)+'</p><small>면담을 연결하고 있습니다.</small></aside>'
  const options=questions.filter(q=>q.p===person.id&&unlocked(q)&&(!lastEvidence||needs(q).includes(lastEvidence))).sort((a,b)=>Number(said(a.k))-Number(said(b.k)))
  const list=join(options.map(q=>btn('ask:'+q.k,
    (needs(q).length?'<small>'+needs(q).map(i=>ev(i).n).join(' / ')+(q.k==='g1'&&said('y1')?' / 막내 진술':'')+'</small>':'')+
    (said(q.k)?'<small>다시 묻기</small>':'')+q.q,'question')))
  return `<aside class="detail dialogue scripted">${chat.heading(person)}
    <div class="speech" aria-live="polite">${chat.formatLine(last)}</div>
    ${chat.problem?'<small>'+text(chat.problem)+'</small>':''}
    ${chat.receivedLinks(last)}
    ${chat.scriptedMaterials(lastEvidence,last)}
    <section class="questions" aria-label="질문 선택">${list||'<p>'+(lastEvidence?'이 증거로 물을 수 있는 질문이 없습니다.':'화면 사진과 휴대전화의 통화 내역을 확보한 뒤 다시 전화하세요.')+'</p>'}</section>
  </aside>`
}

let reportQuery='',onlySelected=false,chronological=false
let boardUI
function leaveBoard(){
  boardUI?.close()
  boardUI=null
}
const pages={board:'추리보드',map:'이동',files:'증거보관함',report:'수사 보고서',profile:'인물 기록',detail:'증거보관함',choose:'대조할 증거 선택',compare:'증거 대조'}
const stack=[]
let stage,onStage=false
function stopStage(){
  if(!onStage)return
  stage.stop()
  onStage=false
  view?.audio.dim(false)
}
function showStage(result=0){
  if(!stage)stage=ending(modal,people.slice(0,4),portraits,icon)
  onStage=true
  scoreScene(result===1?'ending':'report')
  view?.audio.dim(true)
  stage.start({result,
    exit:()=>preview?location.replace('./'):pop(),
    choose(id){
      suspect=id;verdict=''
      if(preview){stopStage();return showStage(id)}
      step=2;openPanel('report')
    },
    next(){
      if(result!==1)step=1
      else if(preview)state.solved=true
      openPanel('report')
      if(result===1)playTruth()
    }
  })
}
let releaseRecord
function closeRecord(){releaseRecord?.();releaseRecord=null}
function pauseRecords(){
  modal.querySelectorAll('.playback video,.playback audio,.attached-clip').forEach(m=>m.pause())
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRecords()})
function hide(){
  pauseRecords();closeRecord()
  stopStage()
  stage?.dispose();stage=null
  leaveBoard()
  if(pages[panel])cue('close')
  panel='';stack.length=0;modal.close();modal.replaceChildren()
  updateScore()
}
function push(name,changes={}){
  if(panel){
    const scroll=[...modal.querySelectorAll('article,#results,.document,.sheet,#exhibits')].map(e=>e.scrollTop)
    stack.push({panel,reading,pinned,history,filter,chronological,scroll})
  }
  if(changes.reading)reading=changes.reading
  if(changes.history!=null)history=changes.history
  if(name==='choose'){pinned=reading;filter='';chronological=false}
  openPanel(name,changes.focusId)
}
let flight,closing
function stow(done){
  if(closing)return
  if(stack.length||panel!=='board'&&panel!=='map')return done()
  if(flight?.playState==='running'||flight?.pending)flight.reverse()
  else flight=toolFlight(modal,false)
  if(!flight)return done()
  modal.classList.add('packing')
  modal.inert=true
  closing=()=>{
    flight.onfinish=null
    flight.cancel()
    closing=flight=null
    modal.inert=false
    modal.classList.remove('packing')
    done()
  }
  flight.onfinish=closing
}
function pop(){stow(restorePanel)}
function restorePanel(){
  if(!stack.length)return hide()
  const entry=stack.pop()
  ;({reading,pinned,history,filter,chronological}=entry)
  openPanel(entry.panel,null,true)
  modal.querySelectorAll('article,#results,.document,.sheet,#exhibits').forEach((e,i)=>e.scrollTop=entry.scroll[i]||0)
}
function loadPhotos(root){
  root.querySelectorAll('[data-photo]').forEach(img=>album.show(img,state.photos[img.dataset.photo]).catch(()=>{img.alt='저장한 사진을 불러오지 못했습니다.'}))
}
function preparePaper(){
  if(!document.documentElement.style.getPropertyValue('--fibre'))materials(document.documentElement,'--fibre')
}
// Create the paper grain before a click needs the first drawing or document.
requestIdleCallback(preparePaper)
function openPanel(name,focusId,returning=false){
  pauseRecords();closeRecord()
  modal.onkeydown=null
  flight?.cancel();flight=null
  stopStage()
  leaveBoard()
  view?.releaseLook()
  if(pages[name]){
    preparePaper()
    if(name!==panel)cue(pages[panel]?'slide':'open')
  }
  const same=panel===name
  panel=name
  updateScore()
  if(name==='autopsy'){
    preparePaper()
    modal.dataset.page=name
    modal.className='develop'
    modal.innerHTML=examinationReport()
    modal.setAttribute('aria-label','시신 감정 결과가 도착했습니다.')
    modal.showModal()
    cue('slide')
    return
  }
  if(name==='report'&&step===1&&!state.solved&&(view||preview))return showStage()
  if(name==='inspect'){
    preparePaper()
    modal.dataset.page=name
    modal.className='inspection'
    const notes=owns(reading)?transcription(ev(reading))+statements(reading):''
    releaseRecord=inspectRecord(modal,reading,{btn,icon,owns,available,toBoard,notes,recipient:focusId,objects:view?.objects,act})
    modal.setAttribute('aria-label',ev(reading).n)
    if(!modal.open)modal.showModal()
    modal.focus({preventScroll:true})
    cue('slide')
    return
  }
  const simple=!pages[name]
  modal.className=name==='print'?'develop':simple?'compact':name==='board'?'tablet deduction':'tablet'
  modal.dataset.page=name
  const previous=document.activeElement?.dataset?.do
  const content=({board:()=>'',files,choose:files,map:()=>floorPlan(state,rooms,adjacent,people,icon,stack.length),report,menu,objects,new:restart,
    print:photoPrint,profile,detail:()=>documentView(reading),
    compare:()=>'<div class="archive compare">'+documentView(pinned)+documentView(reading)+'</div>',
  })[name]()
  const back=stack.length||name==='report'&&!state.solved&&step>1
  modal.innerHTML=name==='map'?content:name==='board'?'<div class="screen"><article></article></div>':name==='print'?content:simple?`<div class="sheet">${content}</div>`:
    `<div class="screen"><header><b>${name==='profile'&&person?'심문조서':pages[name]}</b><span>백암교도소　 /　 왕만복 사망 사건</span>${back?btn('back',icon('back')+'이전'):close()}</header><article>${content}</article></div>`
  modal.setAttribute('aria-label',pages[name]||modal.querySelector('h2')?.textContent||'현장 사진')
  if(!modal.open)modal.showModal()
  else (same&&modal.querySelector(`[data-do="${previous}"]`)||modal.querySelector('button'))?.focus({preventScroll:true})
  if(name==='map')traceRoute(modal.querySelector('.plan'),rooms)
  if(name==='board'||name==='map'){
    if(name==='board')boardUI=openBoard({root:modal.querySelector('article'),state,save,portraits,icon,gestures,focusId})
    if(!returning&&!stack.length)flight=toolFlight(modal,true)
    return
  }
  loadPhotos(modal)
  modal.querySelectorAll('[data-feed]').forEach(mountRecording)
  if(name==='print')$('#memo').oninput=()=>{
    const memo=$('#memo')
    memo.setCustomValidity('')
    if(memo.value)state.notes[printId]=memo.value
    else delete state.notes[printId]
    save()
  }
  const query=$('#report-search')
  if(query){
    query.value=reportQuery
    query.oninput=()=>{reportQuery=query.value;$('#exhibits').innerHTML=exhibitRows()}
  }
  const search=$('#filter')
  if(search){
    search.value=filter
    search.oninput=()=>{
      filter=search.value
      $('#results').innerHTML=fileList()
      loadPhotos($('#results'))

    }
  }
}
function title(t){return '<div class="row"><h2>'+t+'</h2>'+close()+'</div>'}
function objects(){
  return title(rooms[state.room])+join(stations().map(([id,label])=>btn('spot:'+id,label+icon('next'),'line')))+join(props().map(c=>btn('spot:'+c.id,c.obj+'<small>'+c.loc+'</small>'+(owns(c.id)?icon('check'):icon('next')),'line')))+
  (here()?btn('spot:90',icon('talk')+here().name+' 심문','line'):'')+btn('map',icon('map')+'장소 이동','line')
}
function updateSoundLabel(){
  const toggle=modal.querySelector('[data-do=paper]')
  toggle.setAttribute('aria-pressed',String(!paperMuted()))
  toggle.lastElementChild.textContent=paperMuted()?'꺼짐':'켜짐'
}
const tutorialKey=saveKey+':tutorial'
const promptLine=document.createElement('p')
promptLine.className='tutorial'
promptLine.setAttribute('role','status')
const prompts={
  partition:'↑ 방향키로 왼쪽 칸막이를 지날 때까지 걸어가세요.',
  turnLeft:'화면을 클릭한 뒤 마우스로 왼쪽 아래를 보세요.',
  lookLeft:'마우스로 왼쪽 아래를 보세요.',
  look:'마우스를 움직여보세요',
  walk:'방향키로 걸어보세요',
  find:'조사할 물건을 가리켜보세요',
  click:'클릭해 조사하세요',
  drag:'마우스로 물건을 끌어보세요',
  zoom:'마우스 휠을 위로 굴려 확대해 보세요',
  cursor:'우클릭해 커서를 꺼내보세요'
}
let lesson,fadePrompt
function tutorial(replay=false,enteringShower=false){
  if(!view||dev||state.intro)return
  try{
    if(!replay&&!enteringShower&&localStorage.getItem(tutorialKey))return
    localStorage.setItem(tutorialKey,'1')
  }catch{}
  lesson={distance:0,walked:false,aimed:false,enteringShower}
  showPrompt(enteringShower?'partition':'look')
}
function showPrompt(key){
  clearTimeout(fadePrompt)
  if(!key){
    promptLine.remove()
    lesson=null
    return
  }
  lesson.step=key
  promptLine.textContent=prompts[key]
  if(!promptLine.isConnected)field.append(promptLine)
  promptLine.classList.remove('quiet')
  if(key!=='look')fadePrompt=setTimeout(()=>{
    promptLine.classList.add('quiet')
    if(key==='cursor')lesson=null
  },5500)
}
function practice(action,value){
  if(!lesson)return
  const step=lesson.step
  if(step==='cursor')return action==='unlock'?showPrompt(null):undefined
  if(step==='return'){
    if(action==='lock')showPrompt('cursor')
    return
  }
  if(action==='drag'&&step==='drag')return showPrompt('zoom')
  if(action==='zoom'&&(step==='drag'||step==='zoom')){
    clearTimeout(fadePrompt)
    promptLine.classList.add('quiet')
    lesson.step='inspected'
    return
  }
  if(selected||person||panel)return
  if(step==='partition'||step==='turnLeft'||step==='lookLeft'){
    if(action==='aim'&&value){
      lesson.aimed=true
      return showPrompt('click')
    }
    if(step==='partition'){
      if(action!=='walk'||value.z>turn[1])return
      lesson.walked=true
    }else if(action!=='lock'&&action!=='unlock')return
    return showPrompt(document.pointerLockElement?'lookLeft':'turnLeft')
  }
  if(action==='aim')lesson.aimed=value
  else if(action==='walk')lesson.walked=true
  else if(action==='look'&&lesson.distance<20)lesson.distance+=value
  else return
  const next=lesson.aimed?'click':lesson.walked?'find':lesson.distance>=20?'walk':'look'
  if(step!==next)showPrompt(next)
}
function tutorialScene(){
  if(!lesson)return
  if(state.intro||person||view.objects.measuring||selected>=101||busy)return showPrompt(null)
  if(selected&&!lesson.inspecting){
    if(lesson.step==='return'||lesson.step==='cursor')return showPrompt(null)
    lesson.inspecting=true
    showPrompt(view.objects.isFixed(selected)?'zoom':'drag')
  }else if(!selected&&lesson.inspecting){
    lesson.inspecting=false
    lesson.step='return'
  }else if(prompts[lesson.step])field.append(promptLine)
}
function menu(){
  return title('백암교도소 살인사건')+`<div class="overview">${portrait(0)}<h3>왕만복 사망 사건</h3>
    <p>저녁 6시 55분, 6호실 수용자 왕만복이 공동 샤워실에서 발견됐다. 구조자들이 목에 묶인 수건을 풀고 응급처치를 했지만 왕만복은 끝내 숨졌다.</p>
    <p>사건 몇 시간 전, 차대호가 윤진하를 때리는 영상과 천만 원을 요구하는 문자가 두 사람의 가족에게 도착했다.</p>
    <p>수사관인 당신은 누가 왕만복을 죽였는지 증거로 밝혀야 한다.</p></div>
    ${view&&!person&&!selected&&!state.intro&&!view.objects.measuring?btn('tutorial','튜토리얼 다시 하기','line'):''}
    ${view&&!person&&!selected?btn('reset','시점 복귀','line'):''}
    ${document.body.dataset.look==='retry'?btn('look','마우스 시점 다시 켜기','line'):''}
    ${btn('hint','다음 수사 힌트','line')}${btn('replay','오프닝 다시 보기','line')}${btn('paper','게임 소리<small>'+(paperMuted()?'꺼짐':'켜짐')+'</small>','line','aria-pressed="'+!paperMuted()+'"')}${btn('new','처음부터 다시 시작','line')}${btn('back','게임으로 돌아가기','primary')}`
}
function restart(){return title('처음부터 다시 시작할까요?')+'<p>이 브라우저에 저장된 증거와 진술, 추리보드의 메모와 배치가 모두 사라집니다.</p>'+btn('back','취소','line')+btn('confirm','기록 지우고 시작','primary')}
function entry(id,label,missing){
  if(!owns(id)&&!available(ev(id)))return missing?'<small>'+missing+'</small>':''
  return btn((owns(id)?'read:':'obtain:')+id,(label||ev(id).n)+(owns(id)?icon('check'):icon('next')),'line')
}
function monitor(){
  return entry(11,'복도 04 녹화본','녹화본을 찾으려면 복도 카메라의 관리번호를 기록하세요.')+
    entry(34,'의료 지원 요청 녹음','무전 기록을 찾으려면 당직 책상의 근무표에서 인솔자를 확인하세요.')
}
function shelf(){
  return entry(33,'차대호 가석방 심사 서류')+
    entry(43,null,'옛 명부를 찾으려면 이전에 6호실을 쓴 사람의 이름이나 번호가 필요합니다.')+
    join([37,44,45,46,47,48].map(id=>entry(id)))
}
function stationControls(){
  const records=selected===101||selected===102
  const name=stations().find(([key])=>key===selected)[1]
  const caption=selected===104?'시신 감정을 의뢰할까요?':name
  const location=selected===104?name:selected===103?'윤진하의 어머니':''
  const list=records?'<aside class="detail records">'+(selected===101?monitor():shelf())+'</aside>':''
  const action=selected===104?btn('examine','의뢰하기','primary'):selected===103?btn('call',icon('phone')+'전화 걸기','primary'):''
  return list+'<div class="object-name" role="status"><b>'+caption+'</b>'+(location?'<small>'+location+'</small>':'')+'</div>'+
    '<footer class="holding"><div>'+action+btn('back',icon('back')+(selected===104?'취소':'돌아가기'))+'</div></footer>'
}
function timeline(id){
  const records={
    11:[['18:41','배사장',2],['18:43','문주임',2],['18:45','차기사',3],['18:48','막내',6]],
    13:[['18:55:02','입실',1],['18:55:08','퇴실',1]],
    62:[['18:48:32','왕만복 생존',1],['18:49:39','천장',4],['18:53:39','막내',1]]
  }[id]
  return records?'<div class="timeline">'+join(records.map(([time,name,minutes])=>'<div style="flex-grow:'+minutes+'"><small>'+time+'</small><b>'+name+'</b></div>'))+'</div>':''
}
function matches(query=filter){
  return state.files.slice().reverse().filter(i=>(panel!=='choose'||i!==pinned)&&[code(i),ev(i).n,ev(i).obj,ev(i).loc,ev(i).show,state.notes[i],rooms[ev(i).r]].join(' ').includes(query.trim()))
}
// Each entry is visible only after the corresponding document is in the file.
const events=[
  [9,'17:50','5호실 목욕 시작'],[9,'18:15','6호실 목욕 시작'],
  [31,'18:40','6호실 복귀 예정'],[11,'18:40','세 명 퇴실'],[11,'18:41','배사장 입실'],
  [11,'18:43','문주임 입실'],[12,'18:44','배사장이 물건을 보여 줌'],
  [11,'18:45','차기사 입실'],[12,'18:45','문주임이 물건을 받음'],
  [12,'18:47','막내에게 전달'],[53,'18:47:54','영상통화 연결'],
  [11,'18:48','막내 입실'],[60,'18:48','영상통화 화면 사진'],[62,'18:48:32','왕만복과 막내'],
  [63,'18:49:15','이체 확인증 전송'],[62,'18:49:39','천장이 찍히기 시작'],
  [62,'18:53:39','막내가 다시 보임'],[11,'18:54','막내 퇴실'],[53,'18:54:12','영상통화 종료'],
  [11,'18:55','배사장 재입실'],[13,'18:55:02','문 안으로 한 걸음'],
  [13,'18:55:08','문밖으로 나옴'],[34,'18:55:11','의료 지원 요청']
]
function fileList(){
  const ids=matches()
  if(!ids.length)return filter?'<p>해당 기록이 없습니다.</p>':''
  if(chronological){
    const rows=events.filter(([i])=>ids.includes(i))
    const untimed=ids.filter(id=>!rows.some(([i])=>i===id))
    return join(rows.map(([i,time,label])=>btn('read:'+i,`<time>${time}</time><span>${label}<small>${code(i)}　${ev(i).n}</small></span>`,
      i===reading?'line event chosen':'line event')))+(untimed.length?'<h3>시각 미상 또는 다른 날</h3>'+join(untimed.map(i=>btn('read:'+i,code(i)+'　'+ev(i).n,'line'))):'')
  }
  return join(ids.map((id,i)=>specimen(id,i,!!state.photos[id])))
}
function transcription(c){
  const times=content=>content.replace(/\b(\d{2}:\d{2}(?::\d{2})?)\b/g,'<time>$1</time>')
  const content=times(text(c.show))
  const mode=[16,19,39].includes(c.id)?'letter':[47,59,63].includes(c.id)?'voice':
    [52,54,55,57,58].includes(c.id)?'message':''
  return `<p class="transcription ${mode}">${content.replace(/“([^”]+)”/g,'<span>“$1”</span>')}</p>`
}
function toBoard(id){
  const placed=(state.board||startingBoard()).cards.some(c=>c.id===id)
  return btn('board:'+id,icon('board')+(placed?'보드에서 보기':'보드에 붙이기'),'to-board')
}
function statements(id){
  const replies=state.log.filter(l=>l.shown?.includes(id)).reverse()
  return join(replies.map(l=>`<details class="statement"><summary>${people.find(p=>p.id===l.p).name} 진술　${text(l.q||"자료 제시")}</summary><p>${text(l.a)}</p></details>`))
}
function documentView(id){
  const c=ev(id)
  const source=rooms[c.r]||([11,12,13,34].includes(id)?'관구실 모니터':
    id<49?'관구실 서가':id===50?'문기범 제출':id===56?'증거물 인계표':id<59?'검은 휴대전화':'윤진하의 어머니')
  const image=plate(id)
  const src=state.photos[id]?'data-photo="'+id+'"':image?'src="'+image+'"':''
  const img=src?`<button class="print p${id}" data-do="zoom:${id}" aria-label="${c.n} 확대">${id===60?'<span class="redbar">18:48　◎ 화면 기록 중 00:21</span>':''}<img ${src} alt="${c.n}">${id===38?'<span class="verso">취사반　4월 17일<br>왼쪽부터 조봉구, 배칠성<br><br>국자하고 배 사장.<br>나가면 첫 그릇 공짜.</span>':''}${icon('look')}</button>`:''
  const links=interactive.has(id)?btn('read:'+id,'원본 열기'+icon('next'),'line'):''
  const plan=id===2?`<svg class="survey" viewBox="0 0 404 180" role="img" aria-label="문턱에서 모서리까지 2.4 m, 왼쪽으로 돌아 의자까지 3.6 m">
    <path class="wall" d="M24 159H200V71H251M307 159H380"/>
    <path d="M276 159V39H96" stroke-dasharray="5 4"/>
    <path d="M266 159H286M266 39H286M96 29V49"/>
    <rect x="78" y="21" width="36" height="36" rx="3"/>
    <text x="96" y="82">의자</text><text x="184" y="28">3.6 m</text>
    <text x="326" y="103">2.4 m</text><text x="276" y="174">문턱</text>
    <text x="162" y="102">칸막이</text>
  </svg>`:''
  const controls=panel==='compare'?'':btn('compare',icon('files')+'대조하기','',state.files.length<2?'disabled':'')
  return `<section class="document" data-id="${id}"><div class="row"><small>${code(id)}　${source}　 /　 ${c.loc}</small>${panel==='compare'?'':toBoard('e'+id)}${controls}</div>
    <h2>${c.n}</h2>${plan}${[11,12,13].includes(id)?recording(id,btn):''}${img}
    ${id===38?btn('turnPhoto',icon('turn')+'사진 뒤집기'):id===56?btn('sealPhoto',icon('turn')+'뒷면 사진 보기'):''}
    ${state.notes[id]?'<p class="memo">'+text(state.notes[id])+'</p>':''}
    ${timeline(id)}${transcription(c)}
    ${links}${panel==='compare'?'':statements(id)+
      (c.r!=null&&id!==49&&!person?btn('revisit:'+id,icon('look')+'발견 장소로','line'):'')}
    </section>`
}
function files(){
  const showTime=chronological
  return `<div class="index files">
    <div class="file-order">
      <button class="square" aria-label="증거 검색" data-do="search">${icon('search')}</button>
      <input id="filter" type="search" aria-label="증거 검색" ${filter?'':'hidden'}>
      ${btn(showTime?'recent':'chrono',icon(showTime?'files':'clock'),'square','aria-label="'+(showTime?'수집순':'시간순')+'"')}
    </div>
    <section id="results" class="${chronological?'':'specimens'}">${fileList()}</section>
  </div>`
}
let history=0
function profile(){
  if(!history)return '<div class="victim"><figure>'+portrait(0)+'<figcaption>백암교도소　 1001</figcaption></figure><h2>왕만복 <small>피해자 / 69세</small></h2><dl><dt>수용실</dt><dd>2수용동 6호실</dd><dt>발견 장소</dt><dd>공동 샤워실</dd><dt>발견 시각</dt><dd>18:55</dd></dl><p>같은 방 수용자 배칠성이 발견해 사람을 불렀다. 문기범과 차대호가 목에 묶인 수건을 풀었으나 왕만복은 숨졌다.</p>'+toBoard('p0')+'</div>'
  const p=people.find(t=>t.id===history)
  const lines=state.log.filter(l=>l.p===p.id)
  return `<section class="document"><div class="profile">${portrait(p.id)}<div><h2>${p.name} <small>${p.tag}</small></h2><small>${p.role}　${p.no||''}</small>
  ${person?'':btn('map',icon('map')+rooms[p.id===9?4:p.room]+' 위치 보기','line')}${toBoard('p'+p.id)}</div></div>
  ${join(lines.slice().reverse().map(l=>'<section class="record">'+(l.q?'<strong>'+text(l.q)+'</strong>':'')+
    (l.shown?.length?'<small>제시한 자료</small>'+join(l.shown.map(id=>btn('read:'+id,icon('files')+ev(id).n,'evidence-link')))+(l.source||''):'')+
    join(chat.citedLines(l).map(line=>'<blockquote>'+text(line.a)+'</blockquote>'))+
    '<p>'+text(l.a)+'</p>'+toBoard('q'+state.log.indexOf(l))+'</section>'))||'<p>아직 들은 진술이 없습니다.</p>'}</section>`
}
const reportChecks=[
  [[49],'목에 남은 두 종류의 흔적을 구별할 감정 결과가 필요합니다.'],
  [[62],'마지막으로 왕만복이 살아 있는 모습이 담긴 자료를 첨부하세요.'],
  [[11,13,2],'복도 출입 순서와 마지막 왕복 시간, 샤워실 안의 거리를 함께 짚어 보세요.'],
  [[61,63,54],'돈을 다 갚았다는 기록과 실제 이체일, 아들에게 그 사실을 알린 시각을 대조하세요.']
]
const exhibitLimit=reportChecks.reduce((sum,[ids])=>sum+ids.length,0)
function exhibitRows(){
  const ids=matches(reportQuery).filter(id=>!onlySelected||picked.includes(id))
  return join(ids.map(i=>{
    const chosen=picked.includes(i)
    return btn('pick:'+i,`<i>${chosen?icon('check'):''}</i><small>${code(i)}</small>${ev(i).n}`,
      chosen?'line chosen':'line',`aria-pressed="${chosen}"`)
  }))||'<p>'+(state.files.length?'조건에 맞는 증거가 없습니다.':'증거를 기록하면 여기에서 고를 수 있습니다.')+'</p>'
}
function playTruth(){
  if(state.solved)opening(view?.audio,()=>modal.querySelector('[data-do="truth"]')?.focus({preventScroll:true}),'truth')
}
function report(){
  if(state.solved)return `<div class="closing">${portrait(1)}<h2>수사 종결</h2><h3>윤진하가 왕만복의 목에 수건을 묶었다.</h3>
    <p>차대호가 나간 뒤인 18시 48분 32초에도 왕만복은 살아 있었다. 윤진하의 어머니가 녹화한 영상에 왕만복이 아들의 뺨을 돌려 주는 모습이 남았다. 목에는 아직 수건이 없었다.</p>
    <p>어머니가 두 달 전 천만 원을 갚았지만, 왕만복은 그 사실을 숨기고 진하에게 같은 돈을 또 요구했다. 진하가 어머니에게서 이체 확인증을 받은 건 18시 49분 15초. 진하가 따져 묻자 왕만복은 그 돈이 전부 이자였다고 했다. 진하는 휴대전화를 내려놓고 수건으로 왕만복의 목을 졸랐다. 그 4분 동안 화면에는 천장만 찍혔다.</p>
    <p>그 뒤 배칠성이 문을 다시 열었다가 뛰어나오기까지는 6초가 걸렸다. 칸막이에서 몸을 기울이면 쓰러진 왕만복을 볼 수 있지만, 의자까지 다녀오려면 거기서 7.2m를 더 걸어야 한다.</p>
    ${btn('truth','사건의 전말 다시 보기','line')}${preview?btn('back','수사 계속하기','line'):btn('files','증거 다시 보기','line')+btn('new','새 수사 시작','line')}</div>`
  const choices=join(people.slice(0,4).map(p=>btn('suspect:'+p.id,
    portrait(p.id)+`<b>${p.name}</b><small>${p.tag}</small>`+(suspect===p.id?icon('check'):''),
    suspect===p.id?'chosen':'',`aria-pressed="${suspect===p.id}"`)))
  const name=people.find(p=>p.id===suspect)?.name||'미지목'
  const heading=['','범인 지목','근거 선택','작성 내용 검토'][step]
  const body=step===1?`<section class="accuse"><p>왕만복을 살해한 사람은 누구입니까?</p><div class="suspects">${choices}</div></section>`:
    step===2?`<section class="exhibit"><p>사인 1건, 마지막 생존 시각 1건, 샤워실 출입 경위 3건, 돈의 행방 3건을 고르세요.</p>
    <div class="row"><input id="report-search" type="search" aria-label="제출할 증거 검색" placeholder="번호, 장소, 내용으로 검색">
    ${btn('only',onlySelected?'전체 보기':'선택만 보기','','aria-pressed="'+onlySelected+'"')}</div>
    <div id="exhibits">${exhibitRows()}</div></section>`:
    '<section class="review"><h3>지목한 사람　'+name+'</h3>'+join(picked.map(i=>btn('read:'+i,code(i)+'　'+ev(i).n+icon('next'),'line')))+'</section>'
  return `<div class="verdict"><h2>0${step}　${heading}</h2>${body}
    <div class="submit"><strong role="status">${verdict}</strong><b>${name}　 증거 ${picked.length} / ${exhibitLimit}건</b>
    ${step===3?btn('submit','보고서 제출','primary'):btn('advance',(step===1?'근거 선택':'작성 내용 검토')+icon('next'),'primary',!suspect||step===2&&!picked.length?'disabled':'')}</div></div>`
}
function submit(){
  verdict=reportChecks.find(([ids])=>!ids.every(i=>picked.includes(i)))?.[1]||''
  if(!verdict){
    if(suspect===1){state.solved=true;save()}
    if(stage)return showStage(suspect)
    if(!state.solved)verdict='마지막 생존 장면 이후 왕만복 곁에 머무른 시간이 충분한 사람인지 다시 확인하세요.'
  }
  openPanel('report')
  if(state.solved)playTruth()
}
function act(command){
  if(busy||closing||view?.crossing)return
  if(panel==='autopsy')return command==='back'?fileExamination():undefined
  if(printId)return filePrint()
  const [a,val,recipient]=command.split(':'),id=Number(val)
  if(view){
    if(a==='tutorial'){hide();tutorial(true);return view.startLook()}
    if(a==='look'){hide();return view.startLook(true)}
    if(a==='sight')return view.sightline(val)
    if(a==='use'&&selected)return view.objects.use(val)
    if(!dev&&['toggle','objects'].includes(a))return
    if(dev&&a==='fixture')return view.objects.use(val)
    if(a==='flip'||a==='pair'||a==='nextItem')$('#status').classList.remove('visible')
    if(a==='flip')return view.objects.flip()
    if(a==='nextItem')return view.objects.nextItem()
    if(a==='pair')return view.objects.otherShoe()
    if(a==='lid')return view.objects.lid()
    if(a==='roll'||(a==='back'&&!panel&&!person&&!selected&&view.objects.measuring)){
      view.objects.measure(0);render();return
    }
    if(a==='reset'&&!person&&!selected){hide();view.reset();render();return}
    if(a==='record'&&view.objects.measuring)return view.objects.measuring===2?collect(2):notify('모서리를 돌아 의자를 클릭하세요.')
    if(a==='record'&&selected&&!owns(selected)){
      const missing=view.objects.incomplete()
      if(missing)return notify(missing)
      return collect(selected)
    }
  }
  if(a==='files'){filter='';chronological=false}
  if(a==='board'){
    const parent=stack.findLastIndex(entry=>entry.panel==='board')
    if(parent<0)return push('board',{focusId:val})
    stack.length=parent
    return openPanel('board',val,true)
  }
  if(a==='closeBoard')return pop()
  if(a==='back'||a==='endTalk'){
    if(panel==='new'&&pendingSave)return location.replace('./intro/')
    if(onStage)return stage.back()
    if(preview)return location.replace('./')
    if(boardUI?.back())return
    const enlarged=modal.open&&modal.querySelector('.enlarged')
    if(enlarged)return enlarged.click()
    if(panel==='report'&&step>1&&!state.solved){step--;verdict='';return openPanel('report')}
    if(panel)return pop()
    if(person&&a==='back'&&chat.closeTray())return
    if(person||selected){selected=0;photoStep=0;person=null;render();view?.startLook();return}
    return openPanel('menu')
  }
  if(a==='tray')return chat.openTray(val)
  if(a==='recordTalk')return chat.record()
  if(a==='advance'){step++;return openPanel('report')}
  if(a==='compare')return push('choose')
  if(a==='sealPhoto'){
    const image=modal.querySelector('.p56 img')
    const back=image.getAttribute('src')===plate(56)
    image.src=back?'./ui/plates/56-back.jpg':plate(56)
    image.alt='봉인 사진 '+(back?'뒷면':'앞면')
    modal.querySelector('[data-do=sealPhoto]').innerHTML=icon('turn')+(back?'앞면':'뒷면')+' 사진 보기'
    return
  }
  if(a==='turnPhoto')return $('.p38').classList.toggle('reverse')
  if(a==='reset')return !selected&&!person&&view?.reset()
  if(a==='toggle'&&!person&&!selected){marks=!marks;render();return}
  if(a==='nearest')return nearest()
  if(a==='objects'&&(person||selected))return
  if(a==='spot')return interact(id)
  if(a==='move')return move(id)
  if(a==='call'&&selected===103&&state.room===4)return begin(people.find(p=>p.id===9))
  if(a==='examine'&&selected===104&&state.room===0&&!examined()){
    state.examined=true
    if(!save()){state.examined=false;return}
    selected=0
    render()
    return openPanel('autopsy')
  }
  if(a==='ask')return ask(val)
  if(a==='clear'){lastEvidence=0;render();return}
  if(a==='filesPick'||a==='refsPick')return chat.toggle(a==='filesPick'?'files':'refs',id)
  if(a==='attach'){lastEvidence=id;hide();render();chat.announce('files',id);return}
  if(a==='history')return push('profile',{history:id})
  if(a==='paper'){
    togglePaper()
    view?.audio.unlock()
    return updateSoundLabel()
  }
  if(a==='hint'){modal.querySelector('[data-do=hint]').outerHTML='<p role="status">'+guide()+'</p>';return}
  if(a==='replay')return opening(view?.audio,updateSoundLabel)
  if(a==='truth')return playTruth()
  if(a==='confirm'){
    clearTimeout(timer);$('#status').classList.remove('visible')
    const oldKeys=Object.values((pendingSave||state).photos||{})
    const previous=state
    state=fresh()
    if(!save()){state=previous;return}
    pendingSave=null
    album.remove(oldKeys).catch(()=>{})
    issued.clear();step=1
    view?.clearFixtures();person=null;selected=reading=pinned=history=suspect=photoStep=0
    onlySelected=chronological=false;reportQuery=filter=verdict='';picked=[];marks=true
    chat.connect();hide();save();render();playOpening();return
  }
  if(a==='record'&&selected){
    if(selected===2&&!photoStep){photoStep=1;render();return}
    return collect(selected)
  }
  if(a==='search'){
    const input=$('#filter')
    input.hidden=!input.hidden
    if(input.hidden){input.value='';input.oninput()}else input.focus()
    return
  }
  if(a==='recent'||a==='chrono'){
    chronological=a==='chrono';return openPanel(panel)
  }
  if(a==='storeRecord'){
    if(panel!=='inspect'||id!==reading||!interactive.has(id)||!modal.querySelector('[data-do^="storeRecord:"]:enabled'))return
    if(!commit(ev(id)))return
    cue('land')
    render()
    pop()
    if(!panel)notify(code(id)+'　'+ev(id).n+' 수집 완료')
    return
  }
  if(a==='obtain'||a==='read'){
    const received=a==='obtain'&&!owns(id)
    if(received&&interactive.has(id)){
      if(available(ev(id)))push('inspect',{reading:id,focusId:recipient})
      return
    }
    if(received){
      if(!commit(ev(id)))return
      cue('land')
      render()
    }
    if(!owns(id))return
    if(panel==='choose'){
      if(pinned===id)return
      state.recent=[pinned,id];save()
      return push('compare',{reading:id})
    }
    if(selected&&selected<101){selected=0;render()}
    if(view?.objects.measuring){view.objects.measure(0);render()}
    push(interactive.has(id)?'inspect':'detail',{reading:id,focusId:recipient})
    if(received&&![12,13].includes(id)){
      const confirmation=document.createElement('div')
      confirmation.className='received'
      confirmation.setAttribute('role','status')
      confirmation.textContent=code(id)+'　증거보관함에 추가'
      modal.append(confirmation)
      setTimeout(()=>confirmation.remove(),2100)
    }
    return
  }
  if(a==='zoom'){
    const print=modal.querySelector(`[data-do="zoom:${id}"]`)
    print.focus({preventScroll:true})
    const enlarged=print.classList.toggle('enlarged')
    print.setAttribute('aria-label',ev(id).n+(enlarged?' 축소':' 확대'))
    return
  }
  if(a==='revisit'){move(ev(id).r);if(!view&&!removed(id))interact(id);return}
  if(a==='only'){onlySelected=!onlySelected;return openPanel('report')}
  if(a==='suspect'||a==='pick'){
    if(a==='suspect')suspect=id
    else if(!picked.includes(id)&&picked.length>=exhibitLimit){
      $('.submit [role=status]').textContent='다른 증거를 넣으려면 선택한 증거를 하나 빼세요.'
      return
    }
    else picked=picked.includes(id)?picked.filter(i=>i!==id):[...picked,id]
    verdict=''
    const scroll=$('#exhibits')?.scrollTop
    openPanel('report')
    if($('#exhibits'))$('#exhibits').scrollTop=scroll
    return
  }
  if(a==='submit')return submit()
  if(a==='report')step=1
  if(pages[a]||['menu','objects','new'].includes(a))push(a)
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b?.dataset.do){
    if(b.matches('.belt .tool')&&!e.detail)return
    const action=b.dataset.do.split(':')[0]
    if(!['paper','fixture','use','lid','pair','nextItem','flip','pin','roll','spot'].includes(action))cue('click')
    act(b.dataset.do)
  }
  else if(e.target===modal){
    const rect=modal.getBoundingClientRect()
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)act('back')
  }
})
document.addEventListener('submit',()=>cue('click'),true)
modal.oncancel=e=>{e.preventDefault();act('back')}
field.oncontextmenu=modal.oncontextmenu=e=>{
  if(e.target.closest('input,textarea'))return
  e.preventDefault();act('back')
}
document.addEventListener('keydown',e=>{
  if(closing||busy){e.preventDefault();return}
  if(printId&&e.key==='Enter'&&!e.isComposing){e.preventDefault();return filePrint()}
  if((panel||person)&&e.key==='Escape'&&!e.isComposing){e.preventDefault();if(!e.repeat)act('back');return}
  if(onStage)return stage.key(e)
  if(preview)return
  if(panel&&modal.querySelector('.enlarged')&&e.key==='Tab'){e.preventDefault();return}
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing||e.target.closest?.('textarea,input'))return
  if(panel)return
  if(e.code==='Escape'&&(selected||view?.objects.measuring))return act('back')
  if(person||selected||e.repeat||view?.objects.measuring)return
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return
  e.preventDefault()
  if(!e.repeat)view?.walk(e.code)
})
function playOpening(){
  const url=new URL(location.href)
  if(fromCase){
    url.searchParams.delete('opening')
    window.history.replaceState(window.history.state,'',url)
  }else if(!state.intro||state.openingSeen)return tutorial()
  opening(view?.audio,()=>{state.openingSeen=true;save();view?.update();tutorial()})
}
if(preview){
  state=fresh()
  openPanel('report')
}else if(pendingSave){
  // Connecting to the interview server writes a save, so wait for confirmation.
  render()
  openPanel('new')
}else{
  chat.connect()
  render()
  if(state.examined&&!owns(49))openPanel('autopsy')
  else playOpening()
}
