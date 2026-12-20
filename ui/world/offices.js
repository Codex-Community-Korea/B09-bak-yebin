import {handover} from './correspondence.js'
import {channelDisplay,radioFinish} from '../markings.js'
import {carton,roll,hanger,drape} from './storage.js'
import {bedding} from './linen.js'
import {cup,bottle,screenSet,turned} from './equipment.js'
import {PI} from '../shower/kit.js'

function pencilOnDesk({k,m,root},x,h,z,angle){
  const g=k.group(root,x,h+.005,z,angle)
  k.rod(g,0xac8037,[0,0,-.079],[0,0,.051],.0047,.0047,6)
  k.rod(g,0xc4ab82,[0,0,.051],[0,0,.069],.0047,.0009)
  k.rod(g,m.rubber,[0,0,.066],[0,0,.07],.0014,.0004)
  k.rod(g,m.brass,[0,0,-.082],[0,0,-.061],.005)
}
function stationeryCup(b,x,h,z,pen){
  const {k,m,root,loose,prop,hinge}=b
  const holder=k.group(root,x,h,z)
  cup(b,holder,.054,.108,m.blue)
  for(const y of [.013,.021,.093])k.ring(holder,m.steel,0,y,0,.044+.099*y,.0015,PI/2)
  for(let i=-2;i<=2;i++){
    if(i===0&&pen)continue
    const pencil=loose(x+i*.014,h+.11,z+.013*(i%2))
    k.rod(pencil,i%2?0xc3944b:m.dark,[0,-.105,0],[0,.066,0],.0045,.0045,6)
    k.rod(pencil,0xb89668,[0,.066,0],[0,.084,0],.0045,.0007)
    k.rod(pencil,m.rubber,[0,.081,0],[0,.085,0],.00135,.0003)
    k.rod(pencil,m.brass,[0,-.104,0],[0,-.088,0],.0048)
    pencil.rotation.z=-i*.099
  }
  if(!pen)return
  const g=prop(36,x+.038,h+.121,z+.027,{tilt:.06})
  g.rotation.z=-.27
  g.scale.set(.716,.78,.716)
  g.position.y=h+.096
  turned(k,g,m.chrome,[[0,-.09],[.011,-.09],[.012,-.082],[.012,.088],[.0116,.116],[.011,.123],[0,.123]])
  for(const y of [-.086,-.078,-.013,.088,.117])k.ring(g,m.dark,0,y,0,.0119,.00062,PI/2)
  for(let n=0;n<13;n++)k.ring(g,m.rubber,0,-.068+.0039*n,0,.0124,.00091,PI/2)
  k.rod(g,m.chrome,[0,.121,0],[0,.128,0],.0105,.0095,36)
  k.rod(g,m.rubber,[0,-.071,0],[0,-.018,0],.0125,.0125,36)
  k.rod(g,m.steel,[0,-.112,0],[0,-.089,0],.002,.012,36)
  const tip=hinge(g,36,'nib','펜 끝 누르기',0,0,0,'y',0)
  Object.assign(k.joints.get('nib'),{slide:'y',closed:0,open:.008})
  k.rod(tip,m.dark,[0,-.119,0],[0,-.102,0],.0017)
  const button=k.group(g)
  button.userData.action='nib'
  k.joints.get('nib').button=button
  k.rod(button,m.dark,[0,.118,0],[0,.139,0],.0076)
  k.curve(g,m.chrome,[[0,.116,0],[.016,.111,0],[.016,.058,0]],.0026)
  k.ball(button,m.chrome,0,.139,0,.0076,.002,.0076)
  const band=k.texture(238,768,(c,w,h)=>{
    c.fillStyle='#ece7d6';c.fillRect(0,0,w,h)
    c.strokeStyle='#6f6a59';c.lineWidth=7;c.strokeRect(9,8,w-18,h-16)
    c.rotate(-PI/2);c.font='700 135px GothicA1,sans-serif';c.fillStyle='#182e37';c.textAlign='center'
    c.fillText('문 기 범',-384,163)
  })
  k.surface(g,k.mat(0xffffff,.64,0,{map:band,side:2}),26,1,(u,v)=>[.0122*Math.sin(1.64*(u-.5)),.072-.068*v,.0122*Math.cos(1.64*(u-.5))])
}
function files(b,x,z,y,parent=b.root,n=6){
  for(let j=0;j<n;j++){
    const lean=j===n-1?.161:0
    const g=b.loose(x+.063*j+(lean?.029:0),y+.1455*Math.cos(lean)+.028*Math.sin(lean),z+.029*Math.sin(11*j+2),parent,.02)
    g.rotation.z=lean
    g.rotation.y=.022*Math.sin(j*6+4)
    const cover=j%3?b.m.blue:0x814944
    b.k.box(g,cover,0,0,.1,.056,.291,.009,.002)
    b.k.box(g,b.m.ivory,0,0,-.001,.046,.28,.19,.002)
    for(const side of [-1,1])b.k.box(g,cover,.026*side,0,0,.004,.291,.206,.001)
    b.k.ball(g,b.m.dark,0,-.084,.105,.011,.011,.001)
    b.k.print(g,0,.016,.105,.039,.138,[...(b.room===7?'상담일지':['일지','점검','물품','인계','근무','순찰'][j]),String(j+1)])
    b.k.ring(g,b.m.steel,0,-.084,.105,.011,.002)
  }
}
export function office(b){
  const {k,m,root,poses,gate,shell,desk,chair,loose,cabinet,lamp,clip,board,person,light,spot}=b
  const {group,box,rod,print,ring,ball}=k
  shell([],[],[[2.125,2.16,1.42,2.77]])
  gate(0,2.49,PI/2,'연결 복도',1)
  lamp(1.71,1.65);lamp(4.23,3.723,true)
  spot([2.41,2.89,3.47],[1.81,.83,4.51],0xffbd7c,5.5)
  const casing=radioFinish(k)
  const slots=cabinet(2.365,.329,0,['무전기','열쇠','호출기','개인품','보관'],{h:1.59,w:.67,shelf:.74})
  for(let i=0;i<3;i++){
    const g=loose([-.055,.05,-.154][i],slots[i].shelf,[.032,.082,.118][i],slots[i].parent,i===1?1.31:.19)
    g.rotation.y=[.107,-.126,.294][i]
    if(i===1){
      for(const s of [-1,1]){
        const f=group(g,s*.091,.006,s<0?-.031:.024,s<0?-.512:.106)
        ring(f,m.chrome,0,0,0,.029,.0024,PI/2)
        for(let t=-1;t<=1;t++){
          const a=group(f,t*.012,-.003+t*.001,.032,t*.46)
          const metal=t?m.brass:m.chrome
          ring(a,metal,0,0,0,.011,.0034,PI/2)
          box(a,metal,0,0,.018,.022,.004,.015,.002)
          box(a,metal,0,0,.044,.008,.004,.048,.001)
          box(a,m.steel,-.002,.002,.045,.001,.0008,.043)
          for(let n=0;n<4;n++)box(a,metal,.005,0,.04+n*.007,.005+.003*((n+t+2)%3),.004,.004)
        }
        box(f,s<0?m.blue:0x894a3c,0,0,-.048,.04,.006,.065,.003)
        print(f,0,.0033,-.05,.031,.042,['2동',s<0?'가':'나'],'#e7ded0','#25221d',0,-PI/2)
      }
    }else for(const s of (i?[0]:[-1,1])){
      const a=group(g,.093*s,0,s*.066,-.24*s)
      box(a,m.dark,0,.024,0,.098,.047,.092,.01)
      box(a,m.rubber,0,.054,0,.089,.019,.081,.007)
      ball(a,0x84bc9b,0,.022,.046,.004,.002,.001)
      box(a,casing.rubber,0,.102,0,.071,.141,.046,.008,3)
      box(a,casing.black,0,.103,.021,.061,.122,.009,.004)
      box(a,casing.rubber,0,.133,.026,.056,.031,.004,.002)
      if(i)print(a,0,.133,.0282,.049,.023,['대기'],'#859687','#222824')
      else channelDisplay(k,a,0,.133,.0282,.049,.023)
      print(a,0,.151,.026,.041,.007,[i?'호출기':'업무용 무전기'],'#242b2b','#e6e1d8')
      for(let j=0;j<6;j++)box(a,m.rubber,0,.061+.006*j,.026,.045,.003,.003,.001)
      for(let j=-1;j<=1;j++)box(a,j===-1?0xa06440:m.rubber,j*.017,.105,.028,.014,.01,.005,.002)
      box(a,m.rubber,0,.097,-.026,.027,.092,.011,.004)
      box(a,m.dark,.036,.131,0,.007,.038,.016,.002)
      for(const x of [-.021,0]){
        rod(a,m.rubber,[x,.169,0],[x,.186,0],.009)
        for(let n=0;n<12;n++){
          const dx=x+.009*Math.sin(n*PI/6),dz=.009*Math.cos(n*PI/6)
          rod(a,m.dark,[dx,.175,dz],[dx,.185,dz],.0009,.0009,5)
        }
      }
      if(!i){
        rod(a,m.rubber,[.023,.169,0],[.023,.307,0],.006,.004)
        rod(a,m.dark,[.023,.169,0],[.023,.194,0],.008)
        ball(a,m.rubber,.023,.307,0,.004)
      }
    }
  }
  const [radios,keys,call,clothes,store]=slots.map(slot=>slot.parent)
  const charger=group(radios,.206,.755,-.109,.092)
  box(charger,m.dark,0,.032,0,.136,.064,.12,.006)
  for(const x of [-.03,.014])box(charger,m.rubber,x,.071,0,.03,.065,.066,.005)
  k.curve(radios,m.rubber,[[.262,.784,-.147],[.284,.762,-.041],[.191,.76,.061],[.138,.76,.013],[.042,.76,-.109],[-.161,.76,-.072]],.004)
  carton(b,radios,-.06,.015,-.031,.388,.168,.298,.08,'예비 전지')
  box(keys,m.wood,0,1.243,-.188,.569,.09,.031,.003)
  for(let j=-2;j<=2;j++){
    const x=.103*j
    k.curve(keys,m.steel,[[x,1.249,-.18],[x,1.237,-.105],[x,1.26,-.087]],.007)
  }
  const cable=group(call,.121,.763,-.082,.347)
  for(let j=0;j<4;j++)ring(cable,m.rubber,.003*j,.009*j,0,.077,.005,PI/2)
  box(cable,m.rubber,.086,.012,.041,.032,.027,.054,.004)
  hanger(b,clothes,-.161,1.47,-.06,1.13)
  drape(b,clothes,.102,1.47,-.06,.339,.6,0x223046,1)
  bedding(b,clothes,.056,.015,-.041,.397,.108,.293,0x63716e,3,true).rotation.y=.217
  bedding(b,clothes,.078,.113,-.053,.355,.082,.288,0xc1b497,1,true).rotation.y=-.093
  carton(b,store,-.026,.015,-.007,.524,.331,.352,-.04,'기록 보존')
  files(b,-.249,-.027,.755,store,3)
  board(32,4.578,1.67,.033,.992,.735)
  desk(4.94,2.045,2.148,.78,.801,PI/2);chair(4.207,2.246,PI/2)
  clip(31,4.91,.814,2.113)
  files(b,.46,0,.801,group(root,4.94,0,2.045,-PI/2))
  desk(1.69,4.49,1.98,.847,.807)
  chair(1.527,5.127,PI,null,.52)
  const report=loose(1.514,.808,4.574,root,.012)
  report.rotation.set(-PI/2,0,-.062)
  pencilOnDesk(b,1.714,.807,4.486,-.416)
  b.page(report,'incident',.218,.307)
  const monitor=group(root,2.258,.807,4.435,-.62)
  box(monitor,m.rubber,0,.018,0,.355,.03,.23,.008)
  box(monitor,m.steel,0,.129,0,.055,.254,.05,.004)
  box(monitor,m.dark,0,.382,0,.842,.497,.067,.019)
  k.action(monitor,101)
  screenSet(b,monitor)
  handover(b,1.326,.81,4.266)
  stationeryCup(b,1.028,.807,4.508,true)
  const flask=loose(2.532,.807,4.161)
  rod(flask,m.steel,[0,0,0],[0,.276,0],.061)
  rod(flask,m.rubber,[0,.274,0],[0,.337,0],.062)
  for(let i=0;i<3;i++)ring(flask,m.chrome,0,.056+i*.01,0,.061,.002,PI/2)
  for(let i=0;i<28;i++)rod(flask,m.dark,[.061*Math.cos(i*.2244),.283,.061*Math.sin(i*.2244)],[.061*Math.cos(i*.2244),.327,.061*Math.sin(i*.2244)],.002)
  ring(flask,m.chrome,0,.274,0,.061,.003,PI/2)
  ring(flask,m.rubber,0,.008,0,.061,.005,PI/2)
  person('mun',1.527,5.127,PI,63)
  light(1.6,1.8,4.97,0x98ccff,1.25,3)
  poses[101]=[[1.799,1.26,5.08],[2.258,1.19,4.435],64]
  poses[102]=[[4.42,1.54,3.33],[4.697,1.17,5.11],53]
  poses[103]=[[.74,1.35,3.76],[.91,.88,4.26],35]
  poses.entry=[[.411,1.586,2.402],[1.97,1.135,4.14],68]
}
export function counsel(b){
  const {k,m,root,shell,gate,desk,chair,cabinet,lamp,person,poses,loose}=b
  const {group}=k
  shell([[2.32,2.2,1.57,2.79]])
  gate(3.785,5.6,PI,'2수용동 복도',1)
  const slots=cabinet(1.794,.324,0,['상담 일지','서식','비품'],{w:.574,h:1.28,shelf:.58})
  const [log,forms,office]=slots.map(slot=>slot.parent)
  files(b,-.212,.042,.595,log,4)
  files(b,-.006,-.04,.015,log,3)
  const pack=group(forms,.086,.595,.018,-.121)
  for(let j=0;j<5;j++){
    const pad=group(pack,.006*Math.sin(j),.014+j*.027,.013*Math.cos(j*7),.03*Math.sin(j))
    k.box(pad,0xb18d5d,0,0,0,.244,.028,.317,.003)
    k.box(pad,m.ivory,.005,0,.006,.241,.024,.316,.002)
  }
  const page=loose(.054,.732,.027,forms,.023)
  page.rotation.set(-PI/2,0,-.187)
  b.page(page,'counsel',.215,.302)
  carton(b,forms,-.047,.015,-.03,.319,.204,.303,.057,'상담 신청서')
  const pencils=group(office,-.14,.595,.088)
  cup(b,pencils,.053,.111,m.blue)
  for(let j=0;j<6;j++){
    const x=.033*Math.cos(j*5)
    k.rod(pencils,j%2?m.dark:0xbf8b3b,[0,.012,.006],[x*1.48,.19+.026*Math.sin(j),.049*Math.sin(j*5)],.004)
  }
  for(let j=0;j<2;j++){
    const g=group(office,.106,.595+j*.109,-.043,j?-.099:.022)
    k.box(g,0x839e97,0,.054,0,.225,.108,.136,.006)
    k.ball(g,m.ivory,0,.108,0,.068,.002,.019)
  }
  lamp(1.842,3.387,true);lamp(4.24,1.56)
  desk(1.977,3.234,1.953,.904,.834)
  chair(1.977,2.362,0,null,.54);chair(1.977,4.185,PI)
  person('bae',1.977,2.362)
  const statement=loose(1.977,.835,3.054,root,.014)
  statement.rotation.set(-PI/2,0,PI+.071)
  pencilOnDesk(b,1.773,.834,3.172,2.467)
  b.page(statement,'discovery',.219,.303)
  const journal=loose(1.44,.835,3.27,root,0)
  journal.rotation.x=-PI/2
  b.page(journal,'counsel',.215,.302)
  stationeryCup(b,2.658,.834,3.39)
  k.box(root,m.wood,5.342,1.609,2.415,.08,1.117,1.616)
  k.print(root,5.293,1.61,2.415,1.531,1.042,['개별 상담','상담 중에는 문을 닫아 주세요.','상담 후 의자를 정리하세요.'],'#e7dfc9','#39483b',-PI/2)
  poses.entry=[[3.47,1.53,5.235],[2.057,1.236,2.43],61]
}
export function infirmary(b){
  const {k,m,root,shell,gate,desk,chair,basin,cot,cabinet,lamp,person,poses,loose,block}=b
  const {rod,box,ring,curve,print,ball}=k
  shell([],[[1.884,2.14],[5.366,2.13]],[],[[3.56,3.57]])
  gate(8,4.972,-PI/2,'연결 복도',1)
  cot(1.022,1.792,0,true);cot(2.62,1.792,0,true);cot(1.08,5.967,0,true,.625)
  basin(4.62,.027)
  const slots=cabinet(6.47,.34,0,['외용','내복','처치','붕대'],{w:.537,h:1.72,shelf:.744})
  // Leave space at the front of the dispensing shelf. The wrapped
  // reserves stay below, separate from the open treatment supplies.
  const stock=[
    [[-.166,-.098,.41],[-.042,-.104,-.019],[-.149,.055,-.17,.015]],
    [[.055,.043,.103],[.18,-.083,-.43],[-.142,.125,.36]],
    [[.146,-.096,.14],[-.112,.018,-.385],[-.003,.122,.126]],
    [[-.177,.094,.46],[.119,-.057,-.24],[.139,.096,.16]]
  ]
  slots.forEach(({parent,shelf},i)=>stock[i].forEach(([x,z,a,y=shelf],j)=>bottle(b,parent,i,j,x,y,z,a)))
  const [external,oral,care,wrap]=slots.map(slot=>slot.parent)
  carton(b,external,.083,.015,-.056,.281,.215,.264,.132,'외용')
  const refills=carton(b,oral,-.047,.015,-.011,.377,.17,.313,-.056,'내복',true)
  for(let i=0;i<4;i++){
    const box1=k.group(refills,-.121+.08*i,.008,-.041+.018*Math.sin(i))
    box(box1,m.ivory,0,.104,0,.075,.208,.163,.004)
    box(box1,m.blue,0,.19,0,.076,.023,.164)
  }
  const gauze=carton(b,care,.049,.015,-.028,.32,.194,.294,.137,'거즈')
  for(let i=0;i<3;i++)box(gauze,0xdadbd2,.018,.203+i*.015,.014,.215,.015,.177,.004).rotation.y=.12*i
  roll(b,wrap,-.101,.015,-.041,.088,.293,0x7a9b9c,.019)
  roll(b,wrap,.074,.015,.031,.076,.318,0x91afab,.168)
  roll(b,wrap,-.009,.148,-.012,.077,.305,0xc7c6ae,-.015)
  for(const x of [1.82,5.892])for(const z of [2.047,5.804])lamp(x,z,x>4&&z>3)
  desk(4.981,6.18,1.88,.85,.78)
  chair(4.682,5.373);chair(4.98,7.09,PI)
  stationeryCup(b,5.658,.78,6.05)
  const pad=loose(4.459,.781,6.193,root,.022)
  pad.rotation.x=-PI/2
  b.page(pad,'clinical',.217,.302)
  const frame=k.group(root,3.55,0,3.33)
  curve(frame,m.chrome,[[-3.47,2.67,0],[-.112,2.67,0],[0,2.67,-.112],[0,2.67,-3.22]],.024)
  for(let i=0;i<26;i++)ring(frame,m.steel,-3.462+i*.052,2.637,0,.051,.005,0,PI/2)
  k.surface(frame,k.mat(0x86aaa4,.89,0,{map:m.terry.map,side:2}),112,20,(u,v)=>[-3.46+1.33*u,.246+v*2.338+.012*Math.sin(u*75),(.062+.03*(1-v))*Math.sin(76*u)])
  block(.768,3.33,1.37,.148)
  rod(root,m.steel,[.866,.12,4.09],[.866,2.26,4.09],.014)
  for(let j=0;j<4;j++){
    const x=.866+.269*Math.cos(j*PI/2),z=4.09+.269*Math.sin(j*PI/2)
    rod(root,m.chrome,[.866,.143,4.09],[x,.053,z],.014);ball(root,m.dark,x,.043,z,.04)
  }
  curve(root,m.chrome,[[.687,2.24,4.09],[.723,2.195,4.09],[.866,2.243,4.09],[1.012,2.192,4.09],[1.043,2.24,4.09]],.01)
  block(.866,4.09,.49,.49)
  person('yun',1.422,5.895,1.159,79)
  poses.entry=[[7.593,1.555,4.946],[2.23,1.24,4.51],57]
}
