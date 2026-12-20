import {corridorFinish} from './steelwork.js'
import {PI} from '../shower/kit.js'
import {character} from '../../cast/model.js'

// The witness waits by the bench only on the first approach. The same hall
// can be cached behind the bathroom door after he goes to the interview.
function meetBae({k,scene,layout,ports}){
  const witness=k.group(scene,20.64,0,2.46,-2.34)
  const bae=character('bae',{lineup:true})
  witness.add(bae)
  bae.traverse(o=>{
    if(!o.isMesh)return
    k.keep(o.geometry);k.keep(o.material)
    if(o.material.map)k.keep(o.material.map)
  })
  k.shade(witness,0,.04,.92,.66)
  for(const x of [-.125,.125])k.shade(witness,x,.06,.29,.48)
  const head=bae.getObjectByName('Head'),arm=bae.getObjectByName('ArmR')
  head.userData.bindFace().update('걱정',0,true)
  head.userData.lids.forEach(set=>set(0))
  const shoulder=k.group(arm.parent,-23.65,37.29,0)
  shoulder.attach(arm)
  const door=ports[0]
  let start
  return {
    layout:{...layout,speed:2.35,obstacles:[...layout.obstacles,[20.31,2.13,20.97,2.79]]},
    atDoor(pos){return Math.abs(pos.x-door.x)<.54&&pos.z<door.z-.12},
    gesture(now,still){
      start??=now
      const t=still?1:Math.min(1,(now-start)/920)
      const lift=Math.max(0,(t-.16)/.84)
      shoulder.rotation.z=-1.56*lift*lift*(3-2*lift)
      head.rotation.y=.65-1.28*Math.sin(t*PI*.79)**2
      head.rotation.x=.065+.09*Math.sin(t*PI)
      return t<1
    },
    leave(){witness.removeFromParent()}
  }
}
export function hall(b){
  const {k,m,root,poses,zone,wall,gate,desk,board,prop,lamp,light,spot,trim,glow}=b
  const {group,box,rod,print,ring,ball,curve}=k
  zone(0,0,26,3.2);zone(9,3.2,3.2,11.3);zone(12.2,12.2,7.95,2.3)
  // Keep a walkable seam at each bend without coplanar floor or ceiling faces.
  b.layout.bounds[1][1]=2.8
  b.layout.bounds[2][0]=11.8
  wall(0,0,26);wall(9,3.2,9,PI);wall(26,3.2,13.8,PI)
  wall(0,3.2,3.2,PI/2);wall(26,0,3.2,-PI/2,[[1.6,2.7,1.73,2.9]])
  wall(9,14.5,11.3,PI/2);wall(12.2,3.2,9,-PI/2)
  wall(20.15,14.5,11.15,PI);wall(12.2,12.2,7.95);wall(20.15,12.2,2.3,-PI/2)
  for(const [x,label,to] of [[1.2,'독 거 실',6],[10.1,'6 호 실',2],[15.4,'상 담 실',7],[23,'공동 샤워실',0]]){
    gate(x,0,0,label,to)
    const sign=group(root,x+.81,2.42,.36,PI/2)
    box(sign,trim,0,0,0,.71,.252,.04,.01)
    for(const side of [-1,1])k.sign(sign,0,0,.022*side,.68,.226,[label],'#1b4946','#fff4d8',side<0?PI:0)
    for(const t of [-1,1])rod(sign,m.steel,[.33,.103*t,0],[.393,.103*t,0],.013)
  }
  for(const [i,x] of [1.32,5.47,13.52,18,24.52].entries()){
    gate(x,3.2,PI,(5-i)+' 호 실',null)
    k.sign(root,x,1.23,3.075,.38,.103,['출입 제한'],'#813b2e','#ffe4c8',PI)
  }
  gate(0,1.62,PI/2,'운 동 장',3,true)
  gate(12.2,9.24,-PI/2,'관 구 실',4)
  gate(9,11.66,PI/2,'의 무 실',8)
  gate(20.15,13.34,-PI/2,'취 사 장',5,true)
  for(let i=0;i<2;i++){
    const g=group(root,9.4+i*2.39,0,4.41)
    for(let j=-2;j<=2;j++)rod(g,m.steel,[j*.17,0,0],[j*.17,2.97,0],.019)
    for(const y of [.1,1.19,2.34,2.94])box(g,trim,0,y,0,.81,.067,.082)
    b.block(g.position.x,4.41,.81,.09)
  }
  box(root,trim,10.6,2.73,4.4,3.2,.37,.13)
  k.sign(root,10.6,2.73,4.329,2.36,.291,['관구실　 의무실　 취사장'],'#19403e','#f5ecd9',PI)
  k.sign(root,10.6,2.73,4.472,1.58,.285,['2 수 용 동'],'#19403e','#f5ecd9')
  k.sign(root,10.57,1.65,14.47,1.41,.35,['←　취 사 장'],'#225149','#f6eaca',PI)
  for(const z of [.14,3.05])rod(root,m.steel,[0,2.919,z],[26,2.919,z],.017)
  for(let x=1.23;x<26;x+=3.95){
    lamp(x,1.63,x>17||x<2)
    box(root,m.wall,x,3.15,1.6,.18,.26,3.19)
    for(const z of [.14,3.05]){
      box(root,trim,x,2.87,z,.074,.084,.305)
    }
  }
  for(const z of [5.35,9,13.29])lamp(10.61,z,z===9,PI/2)
  lamp(16.51,13.31,true)
  for(const x of [4.46,10.56,19.37]){
    const way=group(root,x,2.54,1.6,PI/2)
    box(way,m.blue,0,0,0,1.18,.31,.108,.015)
    for(const s of [-1,1]){
      rod(way,m.steel,[.39*s,.14,0],[.39*s,.74,0],.012)
      k.sign(way,0,0,s*.055,1.14,.26,[s>0?'↑　운동장':'↑　공동 샤워실'],'#285048','#edf1dd',s<0?PI:0)
    }
  }
  for(const x of [2.68,8.06,14.74,19.42,25.55]){
    const g=group(root,x,0,2.97)
    box(g,m.steel,0,.12,0,.34,.24,.32,.012)
    rod(g,0xa13221,[0,.172,0],[0,.626,0],.098)
    ball(g,0xa13221,0,.627,0,.098,.069,.098)
    rod(g,m.brass,[0,.65,0],[0,.769,0],.026)
    curve(g,m.rubber,[[0,.74,0],[.143,.676,0],[.155,.32,0]],.012)
    for(const y of [.255,.629])ring(g,m.rubber,0,y,0,.098,.004,PI/2)
    rod(g,m.brass,[0,.72,0],[0,.756,-.059],.016)
    rod(g,m.chrome,[0,.75,-.056],[0,.75,-.073],.025,.025,32)
    rod(g,m.ivory,[0,.75,-.074],[0,.75,-.075],.021)
    box(g,m.rubber,0,.758,-.076,.002,.017,.002).rotation.z=.17
    for(const y of [.759,.798])box(g,trim,-.061,y,0,.177,.016,.034,.005).rotation.z=y>.79?-.16:.12
    rod(g,m.rubber,[.155,.345,0],[.145,.249,0],.013,.023)
    ring(g,m.brass,-.044,.761,-.024,.016,.002)
    print(g,0,.441,-.102,.119,.192,['축압식','분말 소화기','3.3 kg','안전핀을 뽑고','호스를 화점에','향하게 하세요'],'#efe2bd','#64271d',PI)
  }
  const bench=desk(22.46,2.78,2.66,.53,.454,PI)
  for(let i=-1;i<=1;i++)box(bench,m.wood,0,.47,i*.168,2.65,.035,.161,.009)
  for(const s of [-1,1])for(const x of [-1.2,0,1.2])ball(bench,m.brass,x,.49,s*.17,.008)
  board(9,20.95,1.62,.054,.84,.635)
  const duty=board(14,17.86,1.26,.055,1.08,.73)
  for(const x of [-.51,.51])for(const y of [-.32,.32])rod(duty,y<0?m.brass:m.blue,[x,y,.002],[x,y,.019],.024)
  const cam=prop(10,25.44,2.61,.429,{yaw:-1.14,pose:[[25.26,2.45,1.106],[25.395,2.589,.5],25]})
  cam.rotation.order='YXZ'
  cam.rotation.x=.29
  cam.scale.setScalar(.8)
  rod(root,m.steel,[25.44,3.28,.429],[25.44,2.724,.429],.024)
  rod(root,trim,[25.44,2.772,.429],[25.44,2.733,.429],.033)
  ball(root,trim,25.44,2.723,.429,.04)
  box(cam,m.steel,0,.116,0,.102,.025,.126,.005)
  for(const s of [-1,1])rod(cam,m.steel,[s*.043,.118,0],[s*.043,.171,0],.009)
  rod(cam,trim,[-.061,.145,0],[.061,.145,0],.016)
  const cover=k.mat(0xdedbca,.74,.04,{map:m.ivory.map,bumpMap:m.noise,bumpScale:.00047,roughnessMap:m.noise})
  box(cam,cover,0,0,0,.241,.174,.468,.028,3)
  box(cam,m.blue,0,.095,0,.279,.024,.528,.008)
  rod(cam,trim,[0,0,.22],[0,0,.293],.079,.079,32)
  rod(cam,m.chrome,[0,0,.29],[0,0,.297],.052)
  ring(cam,m.rubber,0,0,.301,.049,.006)
  const glass=k.mat(0x07141e,.085,.36)
  ball(cam,glass,0,0,.301,.046,.046,.014,40)
  ring(cam,m.dark,0,0,.314,.022,.002)
  ball(cam,0x020812,0,0,.315,.017,.017,.002)
  ball(cam,k.basic(0xa7d4e3,.6),-.014,.012,.316,.006,.002,.001).rotation.z=.55
  ball(cam,k.basic(0xc5e3e4,.34),.011,-.009,.317,.002)

  ball(cam,k.basic(0xff380b,2),.082,-.05,.238,.0045)
  for(const z of [.242,.266,.284])ring(cam,m.dark,0,0,z,.08,.003)
  for(let j=0;j<18;j++){
    const a=j*PI/9,x=.065*Math.sin(a),y=.065*Math.cos(a)
    rod(cam,m.steel,[x,y,.29],[x,y,.296],.0044)
    ball(cam,m.rubber,x,y,.296,.0035)
  }
  ring(cam,m.brass,0,0,.303,.039,.0019)
  for(const s of [-1,1]){
    box(cam,m.blue,s*.125,.072,0,.013,.045,.512,.005)
    for(let j=0;j<7;j++)box(cam,m.steel,s*.12,.031,-.18+.016*j,.004,.045,.006)
    for(const y of [-.061,.063])ball(cam,m.steel,s*.094,y,.232,.005)
  }
  rod(root,trim,[25.44,3.264,.429],[25.44,3.19,.429],.111,.072)
  curve(root,m.rubber,[[25.59,2.655,.363],[25.72,2.634,.302],[25.81,2.875,.248],[25.925,2.991,.211]],.009)
  // A small inventory sticker sits flush on the aisle side, clear of the vents.
  const asset=k.texture(768,304,(c,w,h)=>{
    c.fillStyle='#d1d0c4';c.fillRect(0,0,w,h)
    c.fillStyle='#313634'
    c.font='49px ChosunGu,sans-serif'
    c.fillText('영상장비 관리번호',33,63)
    c.fillRect(31,82,w-62,4)
    c.font='113px ChosunGu,sans-serif'
    c.fillText('2동 복도 04',31,200)
    for(let x=32;x<w-38;){
      const width=3+Math.floor(k.rnd()*4)*2
      c.fillRect(x,222,width,58)
      x+=width+3+Math.floor(k.rnd()*7)
    }
  })
  k.plane(cam,k.mat(0xa5a7a5,.78,0,{map:asset}),.121,-.012,.072,.11,.044,0,PI/2)
  spot([23.48,2.89,1.57],[21,.8,0],0xffc183,14)
  light(24.89,2.22,1.13,0xbce9ff,2.3,4)
  b.sun.position.set(32,4.59,2.21);b.sun.target.position.set(16,0,1.6)
  light(10.1,1.592,.394,0xffb46b,.74,2.42)
  corridorFinish(b)
  b.layout.meetBae=()=>meetBae(b)
  poses.welcome=[[18.73,1.61,2.31],[23.22,1.24,.12],61]
  poses.entry=[[7.42,1.58,1.62],[22,1.38,1.43],64]
}
