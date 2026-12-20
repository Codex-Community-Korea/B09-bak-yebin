import {correspondence,deposit} from './correspondence.js'
import {carton,roll,drape,hanger} from './storage.js'
import {weather,cup as makeCup,turned} from './equipment.js'
import {bedding,foldedQuilt} from './linen.js'
import * as T from 'three'
import {PI,sin,cos} from '../shower/kit.js'

function toilet(b,x,z,side=-1){
  const {k,m,root,block,basin}=b,{group,box,rod,ring,ball,curve}=k
  const g=group(root,x,0,z)
  box(g,m.porcelain,0,.532,0,.427,.716,.208,.047,3)
  box(g,m.ivory,0,.897,0,.448,.044,.232,.017)
  rod(g,m.chrome,[0,.914,0],[0,.93,0],.029)
  const bowl=group(g,0,0,.371)
  bowl.scale.z=1.29
  turned(k,bowl,m.porcelain,[[0,0],[.141,0],[.144,.024],[.126,.061],[.104,.166],[.118,.201],[.167,.24],[.193,.286],[.211,.363],[.211,.418],[.203,.424],[.168,.424],[.158,.4],[.147,.333],[.112,.282],[.069,.252],[.059,.182],[0,.168]])
  turned(k,bowl,m.ivory,[[.145,.431],[.2,.431],[.21,.439],[.207,.452],[.19,.459],[.148,.459],[.138,.453],[.137,.439],[.145,.431]])
  rod(bowl,0x738e91,[0,.228,0],[0,.238,0],.067)
  for(const s of [-1,1]){
    box(g,m.steel,.092*s,.431,.136,.033,.03,.081,.007)
    rod(g,m.chrome,[.162*s,.018,.365],[.162*s,.036,.365],.014)
  }
  rod(g,m.steel,[-.133,.449,.125],[.133,.449,.125],.012)
  ring(g,m.steel,0,.928,0,.032,.003,PI/2)
  rod(g,m.dark,[-.027,.931,0],[.027,.931,0],.0015)
  for(const h of [.025,.041])rod(g,m.steel,[side*.429,h-.021,.67],[side*.429,h,.67],h===.025?.071:.046)
  curve(g,m.chrome,[[side*.429,.69,0],[side*.429,.74,.056],[side*.429,.74,.63],[side*.429,.65,.67],[side*.429,.07,.67]],.024)
  block(x,z+.31,.62,.752)
}
function laundry(b,x,y,z,id){
  const {k,m,prop}=b
  const g=prop(id,x,y,z,{tilt:.03})
  function fold(u,v){
    return [(u-.5)*(.397+.036*v),.47*(1-v)+.012+.009*sin(u*18)*v,.023*sin(24*u+v)*(.4+v)+.018*v*v]
  }
  const sheet=k.surface(g,m.terry,112,54,fold)
  g.userData.fabric={sheet,drape:fold,width:.404,depth:.47,shoulders:true}
  const patch=k.print(g,.02,.212,.05,.154,.057,['2525'],'#e5e1cf','#34382f')
  // Print the identification on the cloth itself, so the ink follows its folds.
  const map=k.texture(896,1024,(c,w,h)=>{
    c.fillStyle='#e2ddca';c.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=4){c.fillStyle='#9b96802b';c.fillRect(i,0,1,h)}
    c.drawImage(patch.material.map.image,137,696,399,138)
    for(let y of [8,25,976,997]){c.fillStyle='#82796168';c.fillRect(0,y,w,4)}
    // Ribbed neckline and armholes of the undershirt.
    for(const [x,y,a,b] of [[448,-22,184,164],[-15,14,152,364],[911,14,152,364]]){
      c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI)
      c.strokeStyle='#c2bca8';c.lineWidth=38;c.stroke()
      c.strokeStyle='#f1eddc';c.lineWidth=32;c.stroke()
      c.globalCompositeOperation='destination-out';c.fillStyle='black';c.fill()
      c.globalCompositeOperation='source-over'
    }
    for(let i=0;i<48;i++){
      c.beginPath();c.arc(568+k.rnd()*305,908+k.rnd()*102,2+k.rnd()*14,0,2*PI)
      c.strokeStyle='#fffdf4bd';c.lineWidth=3;c.stroke()
    }
  })
  patch.removeFromParent()
  sheet.material=k.mat(0xfdfaf3,.9,0,{map,alphaTest:.5,side:T.DoubleSide,bumpMap:m.terry.map,bumpScale:.002})
  return g
}
export function cell(b){
  const {k,m,root,poses,shell,gate,cabinet,desk,basin,board,folio,hinge,prop,note,printSheet,loose,block,lamp,light,spot}=b
  const {group,box,rod,ring,ball,print,curve}=k
  shell([[3.35,3.67,1.96,2.89]])
  gate(5.7,5.6,PI,'2수용동 복도',1)
  lamp(3.18,2.33,true);lamp(.88,1.46);lamp(5.56,4.19)
  spot([4.23,2.96,1.97],[3.73,.96,.21],0xffc783,9.5)
  const panel=board(15,4.23,1.53,5.519,.98,.642,{yaw:PI})
  const tag=hinge(panel,15,'tag','번호표 들추기',.206,-.062,.011,'x',-1.73)
  box(tag,m.ivory,0,-.058,0,.426,.115,.006,.004)
  print(tag,0,-.058,.004,.416,.108,['3300　윤진하'])
  b.meta.get(15).requires='tag'
  for(const s of [-1,1])ball(panel,m.brass,.206+s*.17,-.062,.018,.011)
  // Washroom vestibule, raised sill and worn hand contact on the jamb.
  box(root,m.jade,1.88,1.21,1.33,.12,2.42,2.66)
  box(root,m.jade,.387,1.21,2.66,.774,2.42,.12)
  block(1.88,1.33,.12,2.66);block(.387,2.66,.774,.12)
  const sill=prop(21,1.285,0,2.66,{pose:[[1.21,1.1,3.99],[1.47,.56,2.635],55]})
  box(sill,m.steel,0,.03,0,1.07,.06,.145,.008)
  for(const s of [0,.013])box(sill,m.rubber,.257,.067+s,0,.519,.014,.133,.003)
  for(let j=0;j<13;j++)box(sill,m.steel,.026+j*.04,.088,0,.012,.003,.12)
  box(sill,m.blue,.594,1.18,0,.13,2.36,.063,.006)
  const worn=k.texture(128,640,c=>{
    for(let j=0;j<34;j++){
      const x=34+60*k.rnd(),y=114+408*k.rnd()
      const stain=c.createRadialGradient(x,y,0,x,y,39)
      stain.addColorStop(0,j%3?'#a4825561':'#e2c49761')
      stain.addColorStop(1,'#876a4100')
      c.fillStyle=stain;c.fillRect(x-40,y-40,80,80)
      for(let i=0;i<31;i++){
        c.fillStyle=i%3?'#92856c1c':'#352c1f21'
        c.fillRect(x+19*sin(i*8+j),y+37*cos(j*43-i),1.3,3+i%9)
      }
    }
  })
  k.plane(sill,k.mat(0xf2daa5,.29,0,{map:worn,transparent:true,depthWrite:false,emissive:0x443320}),
    .594,1.06,.0318,.119,.595)
  toilet(b,.598,.173,1)
  basin(1.715,1.636,-PI/2)
  const line=group(root,1.723,1.94,1.314,-PI/2)
  rod(line,m.chrome,[-.61,0,0],[.61,0,0],.012)
  for(const s of [-1,1])rod(line,m.steel,[s*.54,0,0],[s*.54,0,-.11],.013)
  const shirt=laundry(b,1.69,1.46,1.31,22);shirt.rotation.y=-PI/2
  for(let s of [-1,1])box(line,m.wood,.113*s,-.03,.043,.021,.081,.022,.004)
  const slots=cabinet(3.83,.313,0,['2525','1001','3300','7707'],{w:.77,h:1.74,shelf:.87,depth:.552})
  const [cha,wang,yun,bae]=slots.map(s=>s.parent)
  // The first shelf holds letters and an address book. Old envelopes are
  // bundled against the back so either piece can be lifted independently.
  const stack=group(cha,-.145,.885,-.143,-.084)
  for(let i=0;i<10;i++){
    const a=group(stack,.007*sin(i*4),i*.006,.007*cos(i),.04*sin(i*5))
    box(a,i%3?0xd8c8a7:m.ivory,0,.003,0,.239,.0058,.122,.001)
  }
  for(const x of [-.076,.076])box(stack,0x88542e,x,.03,0,.005,.062,.131,.002)
  hanger(b,cha,.238,1.62,-.06,.959)
  hanger(b,cha,.165,1.62,-.06,1.041)
  bedding(b,cha,-.108,.015,.011,.41,.082,.363,0x364f60,2)
  bedding(b,cha,-.137,.091,.025,.39,.075,.349,0x678294,3)
  bedding(b,cha,-.124,.158,.007,.346,.06,.284,0xccceba,7)
  roll(b,cha,.235,.015,.054,.088,.318,0x829699,-.17)
  roll(b,cha,.206,.015,-.179,.043,.187,0xc8c4af,1.59)

  // An older reader keeps the centre of the shelf free for his magnifier.
  function paperback(p,x,y,z,h,d,w,color,lean){
    const g=group(p,x,y+w*.5*Math.abs(sin(lean)),z)
    g.rotation.z=lean
    box(g,m.ivory,0,h/2,0,w-.006,h-.006,d-.008,.002)
    for(const s of [-1,1])box(g,color,s*(w-.003)/2,h/2,0,.003,h,d)
    box(g,color,0,h/2,d/2,w,h,.007,.003)
    box(g,0xd8c89d,0,.039,d/2+.004,w*.83,.022,.001)
    for(let j=0;j<3;j++)box(g,0xe8dfa7,0,h-.04-j*.021,d/2+.004,w*.44,.014,.001)
  }
  paperback(wang,.324,.885,-.138,.252,.165,.056,0x70413b,0)
  paperback(wang,.272,.885,-.123,.223,.152,.044,m.blue,-.006)
  paperback(wang,.196,.885,-.159,.203,.14,.03,0x94714c,-.198)
  makeCup(b,group(wang,-.243,.885,-.131),.057,.116,m.ivory)
  const tin=group(wang,-.118,.885,-.099)
  rod(tin,m.steel,[0,0,0],[0,.051,0],.057)
  rod(tin,0x6e3934,[0,.049,0],[0,.062,0],.058)
  ring(tin,m.chrome,0,.062,0,.049,.002,PI/2)
  bedding(b,wang,.029,.015,-.031,.528,.103,.372,0x506778,4)
  bedding(b,wang,-.012,.113,.026,.483,.112,.352,0x747d76,8).rotation.y=-.154
  roll(b,wang,.017,.219,-.043,.069,.378,0xbbb49a,1.392)

  drape(b,yun,-.158,1.62,-.06,.313,.543,0x526d83,3)
  roll(b,yun,.248,.885,-.102,.071,.236,0xc3ccbe,.188)
  // A slouching laundry bag with one sleeve caught over its lip.
  const bag=group(yun,.083,.015,-.006,-.204)
  const canvas=k.mat(0xac9e82,.98,0,{map:m.cotton,side:T.DoubleSide})
  const rim=(u,v)=>{
    const a=2*PI*u,fold=.019*sin(7*a+2*v)+.013*cos(4*a-v*3)+.006*sin(12*a-v)
    const width=.178+.043*sin(PI*v)+fold
    return [width*sin(a)-.052*v,v*(.331-.069*cos(a)+.031*sin(3*a)-.019*cos(6*a)),
      (.79*width-.025*v)*cos(a)]
  }
  k.surface(bag,canvas,80,28,rim)
  for(const v of [.92,1])curve(bag,0x736853,Array.from({length:81},(_,j)=>rim(j/80,v)),v===1?.005:.0016,80)
  curve(bag,m.ivory,[rim(.91,.96),[-.132,.187,.16],[-.07,.106,.17],[.029,.131,.181],rim(.083,.96)],.006)
  bedding(b,bag,-.045,.177,-.009,.256,.138,.163,0x425765,3).rotation.z=-.132
  drape(b,bag,.009,.306,.124,.111,.194,0xbebcae,4)
  k.shade(bag,0,0,.611,.484,.001)

  // Bae's open paper box, nested containers and work clothes.
  const boxFile=carton(b,bae,-.128,.885,-.055,.351,.162,.301,-.08,'',true)
  for(let j=0;j<5;j++){
    const file=group(boxFile,0,.009,-.093+j*.047)
    file.rotation.x=(j-2)*.083
    box(file,j%2?0xad8453:m.ivory,.007*cos(j),.129,0,.262,.258+.018*cos(j),.019,.003)
    box(file,0xc9af83,.081*sin(j),.255+.009*cos(j),0,.062,.027,.017,.002)
  }
  makeCup(b,loose(.202,.885,.136,bae),.052,.132,m.ivory)
  for(let j=0;j<3;j++){
    const tin=group(bae,-.214+.007*j,.064+j*.11,-.093+.021*j,.035-.106*j)
    box(tin,0xadb4a7,0,0,0,.235,.098,.207,.021)
    box(tin,j===1?m.blue:0x797052,0,.055,0,.242,.012,.214,.005)
  }
  roll(b,bae,.191,.885,-.096,.082,.237,0xdfd7bf,.068)
  for(let i=0;i<4;i++)bedding(b,bae,.133+.012*sin(i),.015+.069*i,.019*cos(i*2),.391,.074,.355,i===1?0x475e71:0xbfb8a1,i+8)
  const holder=i=>({parent:slots[i].parent,container:slots[i].key})
  correspondence(b,16,-.164,.891,.102,holder(0)).rotation.z=.108
  folio(17,.108,.905,.126,{...holder(0),w:.148,h:.206}).rotation.z=-.246
  deposit(b,holder(1)).rotation.z=-.124
  const glass=group(wang,.052,.907,.114,.125)
  k.joint(glass,'glass','z',0)
  Object.assign(k.joints.get('glass'),{slide:'x',lift:.038,y:.907,closed:.052,open:-.211})
  ring(glass,m.brass,0,0,0,.078,.006,PI/2)
  for(const y of [-.007,.007])ring(glass,m.steel,0,y,0,.076,.0018,PI/2)
  rod(glass,m.brass,[.078,0,0],[.111,0,0],.017,.015,36)
  for(let i=0;i<5;i++)ring(glass,m.brass,.18+i*.005,0,0,.017,.001,0,PI/2)
  ball(glass,k.mat(0xc4ebed,.1,0,{transparent:true,opacity:.32}),0,0,0,.078,.014,.078)
  rod(glass,m.wood,[.07,0,0],[.217,0,0],.014,.018)
  correspondence(b,19,-.055,.886,.097,holder(2)).rotation.z=.24
  const shelf=group(root,7.138,0,1.335,-PI/2)
  for(const y of [.85,1.34,1.94]){
    box(shelf,m.wood,0,y,.21,1.83,.046,.447,.009)
    for(const s of [-1,1])rod(shelf,m.steel,[s*.78,y-.28,0],[s*.78,y-.024,.39],.017)
  }
  block(6.91,1.335,.56,1.84)
  const parts=[24,'bowl1','bowl2','bowl3']
  for(const [i,no] of ['1001','2525','3300','7707'].entries()){
    const bowls=prop(parts[i],[-.649,-.396,.131,.385][i],1.359,[.154,.267,.206,.237][i],
      {parent:shelf,tilt:.81,parts,clue:24,yaw:[-.357,.63,.166,-.873][i]})
    const x=0
    k.mesh(bowls,new T.LatheGeometry([[0,.005],[.056,.005],[.064,.015],[.102,.074],[.102,.08],[.096,.08],[.09,.068],[.053,.014],[0,.014]].map(v=>new T.Vector2(...v)),48),m.chrome,x)
    ring(bowls,m.steel,x,.079,0,.101,.0026,PI/2)
    print(bowls,x,.004,0,.086,.037,[no],'#d4d6cb','#233536',0,PI/2)
    ring(bowls,m.chrome,0,.006,0,.056,.0022,PI/2)
    const spoon=group(bowls)
    spoon.userData.action=parts[i]
    b.meta.get(parts[i]).spoon=spoon
    k.surface(spoon,m.steel,36,9,(u,v)=>[.024*cos(PI*2*u)*v,.015+.012*v*v+.007*Math.sin(PI*2*u)*v,-.021+.035*sin(PI*2*u)*v]).material=m.spoon??=k.mat(0xd6dcdf,.219,.8,{side:2})
    rod(spoon,m.chrome,[0,.033,.009],[0,.124,.17],.0047,.003,20)
    const grip=group(spoon,0,.08,.092)
    grip.rotation.x=1.058
    if(i===0)turned(k,grip,m.wood,[[0,-.044],[.009,-.044],[.014,-.036],[.015,.066],[.018,.088],[.016,.098],[0,.102]])
    else ball(grip,m.chrome,0,.029,0,.009,.074,.0026)
  }
  desk(3.36,4.07,2.52,.862,.347)
  const issue=loose(2.342,.352,4.085,root,.016)
  issue.rotation.set(-PI/2,0,-.129)
  for(let j=0;j<5;j++)box(issue,j%2?m.ivory:0xd1c7ac,0,0,-.001*j,.284,.382,.001).rotation.z=j*.006
  printSheet(issue,'news',.284,.382,.0007)
  printSheet(issue,'library',.284,.382,-.0047,true)
  for(const [i,x] of [2.546,3.812].entries()){
    bedding(b,root,x,.004,4.799,.579,.063,.483,i?0x887765:0x526969,i+37,true)
    k.shade(root,x,4.799,.794,.644)
  }
  const grid=group(root,3.767,.382,4.054)
  k.joint(grid,'goBoard','y',0)
  Object.assign(k.joints.get('goBoard'),{slide:'x',lift:.14,y:.382,closed:3.767,open:3.013})
  box(grid,0xc79452,0,0,0,.633,.054,.628,.009)
  for(let j=-9;j<=9;j++){
    box(grid,trimColor,j*.031,.028,0,.0013,.001,.56)
    box(grid,trimColor,0,.028,j*.031,.56,.001,.0013)
  }
  for(let x of [-6,0,6])for(let z of [-6,0,6])ball(grid,trimColor,x*.031,.028,z*.031,.003,.001,.003)
  const moves=[[-6,6],[6,-6],[-6,-6],[6,6],[6,-3],[7,-4],[7,-3],[6,-4],[5,-3],[4,-7],[-2,7],[-7,4],[-7,5],[-6,4],[-5,5],[-4,4],[1,-6],[-4,-7],[-4,-6],[-3,-7],[-3,-6],[-2,-7],[3,6],[4,7],[3,7],[4,6],[3,5]]
  for(const [j,[x,z]] of moves.entries())ball(grid,j%2?m.ivory:m.rubber,x*.031,.036,z*.031,.014,.008,.014)
  k.batch(grid)
  note(20,3.76,.35,4.06).rotation.z=PI-.065
  const calendar=note(23,2.12,1.59,.026,{flat:false})
  printSheet(calendar,'calendar',.227,.152,-.0023,true)
  const tv=k.action(group(root,3.011,1.873,5.476,PI),'tv')
  box(tv,m.rubber,0,0,0,1.14,.713,.135,.032)
  const picture=weather(b,tv)
  for(let i=-12;i<=12;i++)box(tv,m.dark,.031*i,-.328,.068,.017,.005,.003)
  ball(tv,k.basic(0x5ae69c),.494,-.329,.068,.005)
  curve(root,m.rubber,[[2.64,1.59,5.48],[2.56,1.463,5.52],[2.41,1.474,5.52],[2.393,1.537,5.54]],.006)
  box(root,m.ivory,2.39,1.544,5.558,.109,.135,.055,.005)
  b.hooks.set('tv',on=>{picture.visible=!on})
  for(let j=0;j<4;j++){
    const g=group(root,2.3+j*.91,0,2.421)
    g.rotation.y=[-.018,.043,-.036,.012][j]
    bedding(b,g,0,.001,0,.789,.048,1.12,0xc8c1a8,j*4)
    const depth=[.525,.514,.73,.567][j],thickness=[.079,.071,.058,.081][j]
    const z=[-.117,-.253,-.034,-.192][j]
    const quilt=foldedQuilt(b,g,[.011,-.023,.016,-.01][j],.044,z,.737,thickness,depth,
      [0x526e7b,0x617678,0x516e86,0x52676d][j],j*2.47,[.048,-.063,.126,.003][j])
    quilt.rotation.y=[.046,PI-.045,-.072,PI+.019][j]
    const pillow=bedding(b,g,[.041,-.064,-.078,.017][j],j===1?.045:.032+3*thickness,
      [-.085,.208,-.114,-.209][j],.54,.128,.317,0xe5ddc7,j*2.7,true)
    pillow.rotation.y=[.08,PI-.195,.271,-.049][j]
    k.shade(g,0,0,1.26,1.66)
  }
  poses.entry=[[5.61,1.57,5.18],[3.59,1.06,1.42],65]
}
const trimColor=0x472718

export function solitary(b){
  const {k,m,root,shell,gate,person,basin,cot,block,lamp,poses,light}=b
  shell([[1.58,1.65,1.59,2.88]])
  gate(1.2,5.6,PI,'2수용동 복도',1,true)
  cot(1.18,.759,PI/2)
  toilet(b,3.32,.143)
  basin(3.97,1.97,PI)
  k.box(root,m.jade,3.486,1.048,2.028,1.83,2.096,.113)
  k.box(root,m.jade,2.56,1.048,.458,.102,2.096,.92)
  block(3.486,2.028,1.83,.113);block(2.56,.458,.102,.92)
  lamp(1.49,2.096);lamp(3.51,4.01,true)
  person('cha',1.58,1.084,.43,61)
  light(1.46,1.96,4.38,0xffd8b4,2,4)
  for(let i=0;i<3;i++)k.box(root,m.wood,4.21,.34+i*.36,4.067,.37,.041,1.55,.008)
  block(4.21,4.067,.37,1.55)
  const cup=b.loose(4.167,1.08,4.41)
  makeCup(b,cup,.052,.112)
  poses.entry=[[1.24,1.56,5.22],[1.93,1.05,1.23],58]
}
