import {carton,roll,hanger} from './storage.js'
import {bedding} from './linen.js'
import * as T from 'three'
import {turned,cup} from './equipment.js'
import {PI} from '../shower/kit.js'

function recipeCorner(b,book){
  const {k}=b
  // The diagonal crease stays fixed. Only the reverse of the folded paper carries ink.
  const dog=b.hinge(book,39,'fold39','귀퉁이 펴기',.0145,-.048,.00076,'x',PI-.004)
  dog.rotation.order='ZXY'
  dog.rotation.z=PI/4
  const a=.094*Math.SQRT2
  const paper=new T.BufferGeometry()
  paper.setAttribute('position',new T.Float32BufferAttribute([-a,0,0,0,a,0,a,0,0],3))
  paper.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1],2))
  paper.computeVertexNormals()
  const map=k.texture(768,768,c=>{
    c.fillStyle='#ebe2c9';c.fillRect(0,0,768,768)
    c.fillStyle='#ad783826'
    for(let i=0;i<34;i++){
      c.beginPath();c.arc(687+k.rnd()*73,222+110*k.rnd(),k.rnd()*19,0,2*PI);c.fill()
    }
    c.fillStyle='#334469';c.font='61px Ballpoint, serif'
    c.rotate(-.045);c.fillText('가게는 30그릇씩.',326,488,372)
    c.rotate(.065);c.fillStyle='#47362c';c.font='60px Brush, serif'
    c.fillText('봉구가 국,',270,563);c.fillText('칠성이가 돈통.',303,665)
  })
  k.mesh(dog,paper,k.mat(0xffffff,.87,0,{map}))
  const reverse=k.texture(512,512,c=>{
    c.fillStyle='#dbcfaf';c.fillRect(0,0,512,512)
    c.globalAlpha=.18;c.drawImage(map.image,0,0,512,512)
    c.globalAlpha=1
    const shade=c.createLinearGradient(0,0,512,0)
    shade.addColorStop(0,'#76431057');shade.addColorStop(.06,'#fdf3cf55');shade.addColorStop(.5,'#fff8da00')
    c.fillStyle=shade;c.fillRect(0,0,512,512)
  })
  k.mesh(dog,paper,k.mat(0xffffff,.88,0,{side:T.BackSide,map:reverse}))
  k.rod(dog,0xb5a681,[-a,0,0],[a,0,0],.0002)
  b.meta.get(39).also='fold39'
}

export function kitchen(b){
  const {k,m,root,poses,gate,shell,desk,basin,cabinet,lamp,prop,folio,printSheet,block,board,light}=b
  const {box,group,curve,rod,ball,ring,print}=k
  shell([],[],[[1.855,2.14,1.84],[5.657,1.954,1.7]],[[2.86,2.784,1.96]])
  gate(0,4.88,PI/2,'연결 복도',1)
  const lockers=cabinet(2.9,7.211,PI,['배식','식판','집기','앞치마','세척','반납'],{h:1.54,w:.646,depth:.61,shelf:.729})
  const [service,trays,pans,aprons,wash,returns]=lockers.map(s=>s.parent)
  // A stack lifts together. Taking a lower tray must not leave the others suspended.
  function trayStack(p,x,y,z,n,a){
    const g=b.loose(x,y,z,p,.71)
    g.rotation.y=a
    for(let j=0;j<n;j++){
      const tray=group(g,.005*Math.sin(j*4),j*.019+.011,.009*Math.sin(j),j===n-1?.039:.012*Math.cos(j))
      box(tray,m.steel,0,0,0,.448,.018,.338,.009,2)
      for(let q=0;q<3;q++)box(tray,m.chrome,(q-1)*.14,.008,-.082,.131,.012,.133,.005)
      box(tray,m.chrome,0,.008,.071,.415,.012,.14,.005)
    }
  }
  trayStack(trays,-.044,.744,-.036,9,.031)
  trayStack(trays,.051,.015,.061,4,-.088)
  trayStack(returns,-.021,.744,.067,2,-.191)
  for(const [x,z,n] of [[-.166,.111,6],[.112,-.134,3]]){
    const stack=b.loose(x,.744,z,service,.38)
    for(let j=0;j<n;j++){
      const g=group(stack,0,.031*j,0)
      turned(k,g,m.steel,[[0,0],[.059,0],[.071,.012],[.105,.067],[.101,.067],[.067,.015],[.056,.007],[0,.007]],32)
      ring(g,m.chrome,0,.067,0,.103,.003,PI/2)
    }
  }
  carton(b,service,.079,.015,-.008,.365,.223,.384,.104,'배식 장갑')
  const stockpot=b.loose(-.036,.015,.043,pans,.427)
  turned(k,stockpot,m.steel,[[0,0],[.154,0],[.179,.021],[.18,.266],[.174,.266],[.173,.025],[.151,.006],[0,.006]])
  ring(stockpot,m.chrome,0,.265,0,.177,.006,PI/2)
  for(const s of [-1,1])curve(stockpot,m.chrome,[[s*.171,.215,-.065],[s*.229,.218,-.055],[s*.229,.218,.055],[s*.171,.215,.065]],.009)
  const lids=b.loose(.069,.744,-.05,pans,.464)
  for(let j=0;j<2;j++){
    const lid=group(lids,0,.063*j,0)
    rod(lid,m.steel,[0,0,0],[0,.019,0],.186,.159,48)
    ring(lid,m.chrome,0,.005,0,.184,.005,PI/2)
    box(lid,m.rubber,0,.04,0,.082,.043,.038,.012)
  }
  hanger(b,aprons,-.159,1.42,-.06,1.1)
  const hook=hanger(b,aprons,.067,1.42,-.06,.299)
  for(const s of [-1,1]){
    curve(hook,0xf1ead4,[[s*.133,-.119,-.012],[s*.133,-.107,0],[s*.122,-.117,.021],[s*.097,-.22,.033]],.009)
    curve(hook,0xa9baae,[[s*.166,-.426,.04],[s*.2,-.476,.046],[s*.192,-.58,.052],[s*.23,-.61,.076]],.01)
  }
  const apron=(u,v)=>[(u-.5)*(.208+.19*Math.min(1,v*2))+.018*v,-.211-v*.43+.011*v*Math.sin(21*u),.032+.019*Math.sin(u*19+v)+.021*v]
  k.surface(hook,k.mat(0xcdd8c4,.93,0,{map:m.terry.map,side:T.DoubleSide}),44,19,apron)
  for(const v of [.48,.935])curve(hook,0x91a694,Array.from({length:40},(_,i)=>apron(i/39,v)),.004,42,5)
  for(let j=0;j<3;j++)bedding(b,aprons,-.047+j*.016,.015+j*.057,.024*j,.416,.061,.317,j===1?0xbab9a2:0xe4d9b7,j+1,true).rotation.y=.09-j*.11
  const cleaning=carton(b,wash,-.066,.015,-.009,.367,.256,.354,.052,'세척용 솔',true)
  for(let i=0;i<3;i++){
    const x=(i-1)*.095
    rod(cleaning,m.ivory,[x,.012,.062],[x+.04,.367,-.071],.014)
    box(cleaning,m.blue,x+.04,.36,-.071,.084,.041,.068,.016)
    for(let j=-3;j<=3;j++)box(cleaning,0xc6b9a4,x+.04+j*.01,.387,-.071,.008,.026,.056)
  }
  roll(b,wash,.183,.744,-.07,.081,.369,0x99b7ad,-.03)
  roll(b,wash,.026,.744,.066,.069,.331,0xe2d9af,.17)
  for(const x of [1.186,2.667,4.152]){
    const g=group(root,x,0,1.309)
    block(x,1.302,1.227,1.223)
    k.shade(g,0,0,2.05,1.98)
    for(const side of [-1,1]){
      box(g,m.steel,side*.49,.458,0,.096,.9,.11,.017)
      box(g,m.dark,side*.49,.03,0,.199,.054,.327,.015)
      rod(g,m.chrome,[side*.391,.616,0],[side*.62,.616,0],.073)
    }
    k.mesh(g,new T.LatheGeometry([[0,.318],[.234,.362],[.407,.487],[.509,.737],[.515,1.019],[.486,1.019],[.479,.752],[.387,.523],[.215,.413],[0,.378]].map(q=>new T.Vector2(...q)),64),m.steel)
    ring(g,m.chrome,0,1.019,0,.514,.021,PI/2)
    const lid=k.joint(group(g,0,1.053,-.486),'pot'+x,'x',-1.34)
    rod(lid,m.chrome,[0,0,.486],[0,.052,.486],.527,.46,64)
    curve(lid,m.dark,[[-.111,.049,.486],[-.097,.126,.486],[.097,.126,.486],[.111,.049,.486]],.019)
    k.batch(lid)
    rod(g,m.brass,[0,.64,.473],[0,.64,.631],.042)
    rod(g,m.chrome,[0,.64,.63],[0,.531,.63],.029)
    ring(g,m.dark,0,.727,.587,.078,.013,PI/2)
    curve(g,m.chrome,[[-.2,.52,-1.3],[-.2,.522,-.707],[-.2,.735,-.477]],.034)
  }
  for(const y of [.493,2.47,2.662])rod(root,m.steel,[.13,y,.099],[5.65,y,.099],.046)
  box(root,m.steel,2.634,2.53,1.101,4.54,.229,1.65,.039)
  for(let i=0;i<27;i++)box(root,m.dark,.561+i*.16,2.521,1.924,.104,.116,.019)
  for(const x of [1.16,3.99])box(root,m.steel,x,2.96,.794,.831,.808,.933,.031)
  for(let j=0;j<3;j++)basin(5.867,.696+j*1.079,-PI/2)
  basin(5.862,5.261,-PI/2)
  desk(2.833,3.73,2.865,.92,.906,0,m.steel)
  box(root,m.steel,2.833,.246,3.73,2.703,.043,.759,.009)
  const cutting=b.loose(2.12,.927,3.725,root,.76)
  box(cutting,m.wood,0,0,0,.765,.04,.438,.014)
  for(let i=0;i<39;i++)box(cutting,0x714b37,k.rnd()*.4-.2,.0203,k.rnd()*.16-.08,.001,.0005,.089+k.rnd()*.15).rotation.y=k.rnd()
  const book=folio(39,2.115,.287,3.982,{verb:'조리철 펼치기'})
  recipeCorner(b,book)
  for(let i=0;i<3;i++){
    const g=b.loose([2.92,3.352,3.814][i],.908,[3.652,3.843,3.62][i],root,.531)
    if(i===1){
      cup(b,g,.09,.193,m.steel)
      for(let j=0;j<3;j++){
        const x=(j-1)*.042,y=.291+j*.036
        rod(g,m.wood,[x,.012,0],[x*2,y,.015],.011)
        ball(g,m.wood,x*2,y,.015,.023,.049,.0055).rotation.z=-x*4
      }
    }else for(let j=0;j<=i;j++){
      const dish=group(g,0,j*.032,0)
      turned(k,dish,m.steel,[[0,0],[.08,0],[.088,.007],[.091,.02],[.139,.044],[.178,.09],[.196,.144],[.191,.144],[.173,.092],[.136,.048],[.084,.023],[0,.018]])
      ring(dish,m.chrome,0,.145,0,.196,.005,PI/2)
    }
  }
  board(40,.054,1.56,5.981,.886,.604,{yaw:PI/2})
  board(42,5.831,1.719,4.076,1.14,.756,{style:'chalk',yaw:-PI/2})
  printSheet(group(root,.023,1.71,3.312,PI/2),'menu',.916,.694)
  const photo=prop(38,.036,1.449,2.403,{yaw:PI/2,tilt:.014})
  box(photo,m.ivory,0,0,0,.489,.349,.004,.002)
  const image=k.keep(new T.TextureLoader().load(new URL('./kitchen.jpg',import.meta.url).href,()=>b.refresh?.()))
  image.colorSpace=T.SRGBColorSpace;image.anisotropy=8
  const ink=k.mat(0xffffff,.51,0,{map:image})
  ink.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.22,.7,.08)))*vec3(1.,.94,.81);')}
  k.plane(photo,ink,0,.004,.0023,.459,.306)
  printSheet(photo,38,.48,.338,-.0024,true)
  rod(root,m.steel,[.182,2.119,.491],[.182,2.119,1.848],.019)
  for(const z of [.491,1.848]){
    rod(root,m.chrome,[.015,2.119,z],[.182,2.119,z],.018)
    rod(root,m.steel,[.015,2.119,z],[.037,2.119,z],.049)
    ball(root,m.steel,.182,2.119,z,.022)
  }
  const parts=[41,'seasoning','returns'],piece=(id,x)=>prop(id,.23,1.58,1.13-x,{yaw:PI/2,tilt:.081,parts,clue:41})
  for(const s of [-1,1]){
    const tools=piece(s<0?41:'seasoning',.133*s)
    const bowl=group(tools,0,.122,.006)
    bowl.rotation.x=PI/2
    const profile=[[0,-.062],[.025,-.06],[.046,-.052],[.064,-.04],[.078,-.022],[.086,0],[.083,0],[.075,-.021],[.062,-.038],[.045,-.05],[.024,-.057],[0,-.059]]
    k.mesh(bowl,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),64),m.chrome)
    ring(bowl,m.chrome,0,0,0,.085,.003,PI/2)
    box(tools,m.steel,0,.362,0,.036,.325,.009,.004,3)
    curve(tools,m.steel,[[0,.511,0],[0,.554,0],[0,.574,-.044],[0,.558,-.083],[0,.519,-.084]],.013)
    box(tools,m.chrome,0,.369,.005,.035,.161,.004,.002)
    print(tools,0,.369,.0072,.032,.151,s<0?['죽','','전','용']:['양','념','전','용'],'#c8c8bc','#25282a')
    for(const y of [.22,.242,.473])ball(tools,m.chrome,0,y,.004,.005,.005,.002)
  }
  const tools=piece('returns',0)
  b.printSheet(group(tools,0,-.096,-.064),41,.599,.217)
  box(tools,m.wood,0,-.096,-.074,.617,.236,.019)
  for(const z of [.896,1.364])rod(root,m.steel,[.018,1.486,z],[.147,1.486,z],.014)
  for(const x of [1.018,4.764])for(const z of [2.677,5.977])lamp(x,z,x<2)
  light(2.75,2.14,1.791,0xffd599,6,5)
  b.spot([2.933,2.94,4.37],[2.411,.39,3.76],0xffe4b3,13)
  galley(b)
  poses.entry=[[.481,1.58,4.93],[3.05,1.153,2.438],67]
}

// Service dials sit on the vertical feed risers, below the exhaust plenum.
function galley(b){
  const {k,m,root}=b
  const {group,box,rod,ball,ring,plane,curve}=k
  const {steel,chrome,dark,brass}=m
  const dial=k.texture(512,512,c=>{
    c.fillStyle='#eee8d2';c.fillRect(0,0,512,512)
    c.translate(256,256)
    c.strokeStyle='#a4442d';c.lineWidth=16
    c.beginPath();c.arc(0,0,209,-.56,.72);c.stroke()
    for(let i=0;i<=50;i++){
      c.save();c.rotate((i-25)*.094)
      c.fillStyle='#142427';c.fillRect(-2,-220,i%5?4:7,i%5?18:39)
      c.translate(0,-147);c.rotate((25-i)*.094)
      c.textAlign='center';c.font='bold 39px sans-serif'
      if(i%10===0)c.fillText(i*2,0,13)
      c.restore()
    }
    c.textAlign='center';c.fillStyle='#142427';c.font='bold 39px sans-serif';c.fillText('°C',0,87)
  })
  const face=k.mat(0xfff9ec,.31,.04,{map:dial})
  const bulb=k.basic(0xffd7a2,3.2)
  for(const [i,x] of [1.186,2.667,4.152].entries()){
    const g=group(root,x-.32,1.954,.363)
    rod(g,brass,[0,0,-.244],[0,0,0],.022)
    rod(g,brass,[0,0,-.158],[0,0,-.113],.039,.039,6)
    rod(g,steel,[0,0,-.067],[0,0,0],.118,.118,48)
    k.mesh(g,new T.CircleGeometry(.106,48),face,0,0,.002)
    ring(g,chrome,0,0,.004,.109,.008,0,0,48)
    box(g,dark,-.032,-.007,.006,.099,.003,.004).rotation.z=.22+i*.064
    ball(g,brass,0,0,.01,.009,.009,.004)
    box(root,steel,x,2.398,1.535,.924,.036,.167,.009)
    rod(root,bulb,[x-.416,2.376,1.535],[x+.416,2.376,1.535],.023)
    for(const s of [-1,1]){
      box(root,dark,x+s*.427,2.378,1.535,.036,.057,.115,.005)
      for(let j=0;j<3;j++){
        const y=.423+j*.207
        rod(root,chrome,[x+s*.488,y,1.361],[x+s*.488,y,1.375],.015,.015,6)
      }
    }
    // Coiled fill line and valve locknut.
    const hose=group(root,x+.379,1.205,.115)
    rod(hose,steel,[0,-.716,0],[0,.336,0],.02)
    rod(hose,brass,[0,.33,-.005],[0,.33,.1],.037,.037,6)
    curve(hose,dark,[[0,.33,.088],[0,.3,.207],[.002,-.191,.176],[-.05,-.219,.181],[-.09,-.081,.18],[-.091,.189,.182]],.011)
    rod(hose,chrome,[-.09,.138,.182],[-.09,.233,.182],.018)
    box(hose,steel,-.091,.159,.082,.056,.033,.206)
  }
  for(let j=0;j<27;j++){
    const x=.561+j*.16
    for(let t=-1;t<=1;t++)box(root,steel,x,2.521+.031*t,1.94,.109,.006,.024).rotation.x=.48
  }
}
