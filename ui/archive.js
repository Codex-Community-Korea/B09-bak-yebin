import {shelfRecords,bindingColor,spineLabel} from './world/binders.js'
import * as T from 'three'
import {cue} from '../intro/paper.js'
import {V} from './shower/kit.js'

const ink='#243034',teal='#285152',red='#8e3125',blue='#273c59'
const volumes={
  33:['가석방 심사','심사 자료 취합표','보완 요청'],
  37:['거실 변경 기록','관계인 분리','재배정 경위'],
  43:['제6호실 명부','수용자 명부','입소 기록 대조표'],
  44:['상해치사','판결 요지','범죄 사실'],
  45:['당직 근무 보고','당직 근무 보고서','별첨 무전 접수 대장'],
  46:['복도 보존 화면','23:11:20','23:12:04','23:15:51'],
  47:['배칠성 진술서','진 술 서'],
  48:['사건철 대출표','사건철 대출표']
}
const W=1100,H=1500
function printer(c){
  function text(t,x,y,size=46,font='Record',color=ink,width=930,align='left'){
    c.font=size+'px '+font+',serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
    c.fillText(t,x,y,width)
  }
  const center=(s,y,size,font,col,w)=>text(s,W/2,y,size,font,col,w,'center')
  function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function line(y){fill(93,y,925,3,teal)}
  function seal(x,y,s,w=235){
    c.save();c.translate(x,y);c.rotate(-.086);c.strokeStyle=red;c.lineWidth=6
    c.strokeRect(-w/2,-53,w,106);c.lineWidth=2;c.strokeRect(6-w/2,-47,w-12,94)
    text(s,0,0,48,'Record',red,w-28,'center');c.restore()
  }
  function table(rows,y=350,h=124){
    rows.forEach((row,i)=>{
      const top=y+h*i
      fill(93,top,291,h,'#25454118')
      line(top);fill(383,top,2,h,teal)
      text(row[0],122,top+h/2,40,'Record',teal,233)
      text(row[1],420,top+h/2,47,'Record',ink,567)
    })
    line(y+rows.length*h)
  }
  const write=(lines,y,step=86)=>lines.forEach((s,i)=>text(s,107,y+step*i,48,'Record',ink,891))
  return {text,center,fill,line,table,seal,write}
}
function printPage(c,id,n,titles,photo,selected){
  const {text,center,fill,line,table,seal,write}=printer(c)
  fill(0,0,W,H,'#faf3dc')
  text(id===44?'판결문 사본':'백암교도소',95,111,35,'Record',teal)
  text(id===33?'가석방 심사':'2수용동    /    제6호실',1017,111,34,'Record',teal,580,'right')
  line(155);line(163)
  center(id===46?'6호실 앞 복도':titles[n],267,68)
  if(id===33){
    if(!n){
      table([['수용번호','2525'],['성명','차대호'],['진행 상황','자료 취합 중'],['심사 결과','미정']])
      seal(858,1045,'취합 중')
    }else{
      table([['대상','2525   차대호']])
      write(['가석방 심사 자료를 취합하기 전에','다음 두 항목을 다시 확인해 주시기','바랍니다.'],610)
      table([['최근 징벌','유무 재확인'],['조사 중인 사건','유무 재확인']],900)
    }
  }
  if(id===37){
    if(!n){
      table([['변경 사유','사망 사건 조사'],['조치','사건 관계인 분리']])
      write(['사건 조사 기간 중 관계인들을','서로 다른 거실에 배정함.'],756)
    }else{
      table([['재판 종결 후','1001   왕만복 면담']])
      write(['왕만복이 2525 차대호의 부축을','받고 싶다고 요청함. 양측 면담 후','같은 거실로 재배정함.'],560)
      table([['이후','취사장 작업자 재배치']],870)
      write(['7707 배칠성이 6호실에 복귀함.'],1093)
    }
  }
  if(id===43){
    if(n)table([['수용번호','3300'],['성명','윤진하'],['입소 시기','앞 장의 명부 작성 이후']])
    else{
      text('3년 전',98,365,38,'Record',teal)
      const rows=[['수용번호','성명','작업'],['1001','왕만복',''],['2525','차대호',''],['7707','배칠성','취사반'],['8080','조봉구','취사반']]
      rows.forEach((row,i)=>{
        const y=418+i*131
        if(!i||i===selected)fill(93,y,925,131,i?'#f2d293':teal)
        line(y)
        row.forEach((v,j)=>text(v,245+j*307,y+67,i?47:39,'Record',i?ink:'#fffdf0',275,'center'))
      })
      line(1073)
      if(selected===4)seal(830,1205,'대조',174)
    }
  }
  if(id===44){
    if(!n){
      table([['사건','상해치사'],['피고인','차대호']])
      center('주    문',726,54)
      write(['피고인 차대호에게 추가로 실형을','선고한다.'],847)
    }else{
      write(['백암교도소 6호실에서 조봉구가','왕만복의 멱살을 잡자 피고인','차대호는 조봉구의 얼굴을 때렸다.'],440)
      write(['조봉구는 그 충격으로 넘어지면서','머리를 다쳤고, 그날 밤 사망했다.'],820)
    }
  }
  if(id===45){
    if(!n){
      table([['대상','8080   조봉구'],['최초 확인','23시 16분']])
      write(['23:16 최초 확인 당시 8080은','의식이 없었음. 즉시 지원 요청.'],750)
      text('작성자',536,1120,42);text('문기범',745,1113,95,'Ballpoint',blue,227)
    }else{
      table([['발신','문기범'],['장소','2수용동  6호실'],['최초 지원 요청','23:16'],['대상','8080   조봉구']])
      seal(831,1053,'접수',181)
    }
  }
  if(id===46){
    fill(64,409,976,577,'#352e2466');fill(58,400,976,576,'#fffef7')
    if(photo?.naturalWidth){
      c.filter='grayscale(92%) contrast(112%)'
      c.drawImage(photo,76,419,940,530);c.filter='none'
    }
    fill(699,433,303,74,'#04070bc9')
    text(titles[n],716,471,54,'DOSMyungjo','#ffffff')
    center('보존 화면   '+(n+1)+' / 3       음성 없음',1082,40)
  }
  if(id===47){
    table([['진술인','7707   배칠성']])
    const lines=['영감이 저를 두드려 깨웠어요.','문주임이 아까 맡긴 것부터 달라','그러신다고. 봉구는 그때 벌써','대답을 못 했습니다.']
    lines.forEach((s,i)=>{
      fill(95,615+i*114,916,2,'#79888789')
      text(s,112+Math.sin(i*2)*10,571+i*114,72,'Letter',blue,882)
    })
    line(1036);text('맡긴 물건',129,1151,45);text('양말',557,1146,85,'Ballpoint',blue)
  }
  if(id===48){
    table([['사건','상해치사'],['대상','8080   조봉구']])
    line(739);center('반 납 일',801,44);line(859);line(1180)
    seal(352,988,'재판부 사본 송부',454);seal(823,1029,'원본 보존',293)
    fill(619,1071,481,5,'#9c5f36a8')
  }
  center('―    '+(n+1)+'  /  '+titles.length+'    ―',1403,32,'Record',teal)
}
export function folder(k,obj,id,ui){
  const {group,box,rod,ring,mat,plane,mesh,texture}=k
  const [title,...pages]=volumes[id],count=pages.length
  const slot=shelfRecords.findIndex(([n])=>n===id)
  const cloth=mat(bindingColor(slot),.85)
  const steel=mat(0x96928b,.31,.78),paper=mat(0xe9e0c8,.93)
  const w=.213,h=w*H/W,gutter=-.105,top=.006
  const left=group(obj,gutter,0,.002),seen=new Set()
  const model={obj,id,size:V(.242,.319,.038),center:0}
  let pos=0,goal=0,selected=0,fold=0,extend=false,found=false,active=true
  // The cloth boards turn about the two edges of the spine.
  box(obj,cloth,0,0,-.017,.239,.319,.005,.0017,3)
  box(obj,cloth,-.117,0,-.007,.009,.319,.023,.003,3)
  box(left,cloth,.108,0,.014,.235,.319,.005,.0016,3)
  const spine=mat(0xffffff,.89,0,{map:spineLabel(k,slot)})
  plane(obj,spine,-.12165,.034,-.007,.018,.171,0,-Math.PI/2)
  const seam=mat(cloth.color.clone().multiplyScalar(.56),.84)
  box(left,seam,.007,0,.01653,.0017,.316,.0003)
  box(obj,seam,-.098,0,-.01955,.0017,.316,.0003)
  for(const y of [-.092,.092]){
    k.ball(left,steel,-.001,y,.01645,.0036,.0036,.0009)
    k.ball(obj,steel,gutter,y,-.0194,.0036,.0036,.0009)
  }
  const label=texture(800,610,c=>{
    c.scale(.73,.73)
    const {fill,text,line,center}=printer(c)
    fill(0,0,1100,840,'#ebe2ca')
    text('백암교도소    보존 기록',99,116,47,'Record',teal)
    line(189);center(title,387,85);line(561)
    center(id===33?'가석방 심사':'2수용동     제6호실',688,50)
  })
  plane(left,mat(0xffffff,.9,0,{map:label}),.111,.035,.01665,.166,.127)
  left.userData.do='cover'
  const index=texture(860,1160,c=>{
    c.scale(.78,.77)
    const {fill,text,line,center}=printer(c)
    fill(0,0,1100,1510,'#e7dfc8')
    text('백암교도소',103,132,41,'Record',teal);line(205)
    center(title,362,74)
    pages.forEach((s,i)=>{
      line(534+151*i)
      text('0'+(i+1),116,612+151*i,46,'Record',red)
      text(s,269,612+151*i,51,'Record',ink,725)
    })
    line(534+151*count)
  })
  const contents=plane(left,mat(0xffffff,.9,0,{map:index}),.115,0,.0112,.195,.273,0,Math.PI)
  contents.userData.do='index'
  box(left,cloth,.108,-.119,.009,.222,.059,.003,.001)
  for(const y of [-.143,-.095])rod(left,0x9e9775,[.004,y,.007],[.217,y,.007],.00055)
  box(obj,paper,.004,0,-.005,.217,.294,.017,.001)
  for(let j=0;j<9;j++)box(obj,j%2?paper:0xc5bca4,.004+Math.sin(j)*.0004,0,-.012+j*.0019,.218,.295,.0007)
  for(const y of [-.092,.092]){
    box(obj,steel,gutter,y,.002,.019,.023,.008,.002)
    ring(obj,steel,gutter,y,.006,.011,.0015,Math.PI/2)
  }
  let grip,flap
  if(id===47){
    flap=group(obj,.004,-.097,.007)
    box(flap,paper,0,.027,.0008,.211,.054,.0012)
    const map=texture(1024,248,c=>{
      c.fillStyle='#e5d7b8';c.fillRect(0,0,1024,248)
      c.fillStyle='#817766';c.fillRect(0,4,1024,3)
      c.fillStyle='#71614b';c.fillRect(42,214,680,2)
    })
    plane(flap,mat(0xffffff,.93,0,{map}),0,.027,.0016,.21,.053)
    flap.userData.do='unfold'
  }
  if(id===48){
    grip=group(obj,.067,-.052,.011)
    box(grip,steel,0,0,0,.123,.039,.005,.002,4)
    box(grip,steel,.052,0,-.014,.022,.038,.03,.002)
    box(grip,steel,.01,0,-.031,.108,.038,.003,.001)
    rod(grip,steel,[.041,-.022,.003],[.041,.022,.003],.003)
    for(let j=0;j<8;j++)box(grip,0x514f48,.014+j*.0035,0,.0028,.0013,.025,.0009)
    grip.userData.do='slide'
  }
  // Each strip retains its length as the page curls around the gutter.
  const sheets=pages.map((title,i)=>{
    const image=id===46?new Image():null
    const map=texture(W,H,c=>printPage(c,id,i,pages,image,selected))
    const refresh=()=>{
      if(!active)return
      printPage(map.image.getContext('2d'),id,i,pages,image,selected)
      map.needsUpdate=true;ui.update()
    }
    if(image){image.onload=refresh;image.src='./ui/records/'+i+'.jpg'}
    const geo=new T.PlaneGeometry(w,h,48,1)
    const front=mesh(obj,geo,mat(0xffffff,.93,0,{map}))
    const reverse=mesh(obj,geo,mat(0xeee4c7,.94,0,{side:T.BackSide}))
    front.userData.do=reverse.userData.do='leaf'
    const p=geo.attributes.position
    function bend(amount){
      let x=gutter,z=top-i*.00055
      for(let j=0;j<=48;j++){
        if(j){
          const theta=Math.PI*amount+.6*Math.sin(Math.PI*amount)*Math.cos(Math.PI*j/48)
          x+=Math.cos(theta)*w/48
          z+=Math.sin(theta)*w/48
        }
        const depth=z+.0008*Math.sin(j*Math.PI/48)+amount*(.014+i*.0012)
        p.setXYZ(j,x,h/2,depth);p.setXYZ(j+49,x,-h/2,depth)
      }
      p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
    }
    bend(0)
    return {bend,refresh}
  })
  const controls=ui.controls
  controls.innerHTML='<button data-cover>표지 열기</button><button data-prev>이전 장</button><button data-next>다음 장</button><button data-extra></button>'
  const [open,prev,next,extra]=controls.querySelectorAll('button')
  function status(){
    const n=Math.round(pos)
    open.textContent=n?'표지 닫기':'표지 열기'
    prev.hidden=next.hidden=!n||count===1
    prev.disabled=n<=1;next.disabled=n===count
    extra.hidden=!n||![47,48].includes(id)
    extra.textContent=id===47?(extend?'다시 접기':'접힌 부분 펼치기'):(extend?'집게 돌려놓기':'집게 옮기기')
    if(!n){ui.hint('표지를 눌러 펼쳐 보세요.');return}
    seen.add(n)
    if(id===43&&!found)ui.hint('명부에서 현재 6호실에 없는 사람을 누르세요.')
    else if(id===47&&!extend)ui.hint('진술서 아래쪽을 펼쳐 보세요.')
    else if(id===48&&!extend)ui.hint('금속 집게를 옮겨 보세요.')
    else if(seen.size<count)ui.hint(id===46?'세 시각의 관찰창과 문기범을 비교하세요.':'다음 장도 확인하세요.')
    else ui.ready()
  }
  function turn(n){
    goal=T.MathUtils.clamp(n,0,count)
    if(goal!==pos){cue('slide');ui.update()}
  }
  open.onclick=()=>turn(goal?0:1)
  prev.onclick=()=>turn(goal-1);next.onclick=()=>turn(goal+1)
  extra.onclick=()=>{extend=!extend;cue(id===48?'click':'slide');ui.update();status()}
  model.key=key=>turn(goal+(key==='ArrowRight'?1:-1))
  model.action=hit=>{
    if(!hit||pos!==goal)return
    if(goal===0)return open.onclick
    let o=hit.object
    while(o&&!o.userData.do)o=o.parent
    const action=o?.userData.do
    if(action==='unfold'||action==='slide')return extra.onclick
    if(action==='index'){
      const n=Math.floor(((1-hit.uv.y)*1500-534)/151)
      if(n>=0&&n<count)return ()=>turn(n+1)
    }
    if(action==='leaf'){
      if(id===43&&goal===1&&!found){
        const x=hit.uv.x*W,y=(1-hit.uv.y)*H
        const i=Math.floor((y-418)/131)
        if(x>93&&x<1018&&i>=1&&i<=4)return ()=>{
          selected=i;sheets[0].refresh();cue('click')
          if(i===4){found=true;status()}else ui.hint('현재 명부에도 있는 사람입니다.')
        }
      }
      if(hit.object.material.side===T.BackSide)return prev.onclick
      if(goal<count)return next.onclick
    }
    if(action==='cover')return open.onclick
  }
  model.tick=(dt,reduced)=>{
    if(pos===goal&&fold===Number(extend))return false
    const speed=reduced?10:dt*2.65
    pos+=T.MathUtils.clamp(goal-pos,-speed,speed)
    fold+=T.MathUtils.clamp(Number(extend)-fold,-speed*1.34,speed*1.34)
    const a=T.MathUtils.smoothstep(pos,0,1)
    left.rotation.y=-a*(Math.PI-.025)
    left.position.z=.002+a*.019
    model.center=.107*a
    model.size.x=.242+.239*a
    sheets.forEach((s,i)=>s.bend(T.MathUtils.smoothstep(pos,i+1,i+2)))
    if(flap)flap.rotation.x=fold*2.95
    if(grip)grip.position.y=-.052+.189*fold
    if(pos===goal&&fold===Number(extend))status()
    return true
  }
  model.stop=()=>{active=false}
  status()
  return model
}
