import * as T from 'three'
import {PI,sin,cos,exp,abs} from './kit.js'
import {seat} from './room.js'

export function chair(k,m,scene){
  const {group,box,rod,curve,ball,shade,ring,print,batch}=k
  const {wood,steel,chrome,dark,rubber,brass}=m
  const varnish=k.mat(0xd6b58c,.56),nick=k.mat(0x502f18,.69)
  function wear(part,y,z,len){
    for(let i=0;i<72;i++){
      const x=(k.rnd()-.5)*len
      const w=.0008+.011*k.rnd()**3
      const offset=(k.rnd()-.5)*.009
      const scratch=ball(part,i%3?varnish:nick,x,y+offset,z,w,.00025+k.rnd()*.0008,.00044,7)
      scratch.rotation.z=.16*(k.rnd()-.5)
    }
  }
  const p=group(scene,seat[0],0,seat[1],.48)
  shade(p,0,0,1.18,.94)
  for(let s of [-1,1]){
    for(let t of [-1,1]){
      const x=s*.211,z=t*.197
      rod(p,steel,[x,.025,z],[s*.177,.44,t*.151],.0145,.0155)
      rod(p,rubber,[x,.0007,z],[x,.047,z],.021,.018,28)
      for(let y of [.008,.037,.042])ring(p,dark,x,y,z,.019,.0018,PI/2,0,24)
      shade(p,x,z,.174,.155)
    }
    box(p,dark,s*.178,.414,0,.032,.032,.38,.005)
    rod(p,steel,[-.182,.406,s*.148],[.182,.406,s*.148],.012)
    curve(p,steel,[[s*.179,.415,-.092],[s*.179,.417,-.21],[s*.179,.439,-.233],[s*.179,.72,-.276],[s*.179,.844,-.29]],.0146)
    ball(p,rubber,s*.179,.845,-.29,.015,.007,.015)
    rod(p,steel,[s*.197,.178,-.181],[s*.197,.178,.181],.01)
  }
  for(let i=-1;i<=1;i++){
    box(p,wood,0,.454,i*.142,.461,.042,.136,.011,3)
    for(let s of [-1,1]){
      ball(p,brass,s*.178,.475,i*.142,.007,.002,.007)
      box(p,dark,s*.178,.477,i*.142,.008,.0006,.0009).rotation.y=sin(s*i+2)
    }
  }
  wear(p,.460,.21,.424)
  const back=group(p,0,.766,-.244)
  back.rotation.x=-.143
  box(back,wood,0,0,0,.49,.178,.038,.017,4)
  for(let x of [-.179,.179])for(let y of [-.05,.05]){
    ball(back,chrome,x,y,.019,.009,.0039,.005)
    rod(back,steel,[x,y,-.018],[x,y,-.052],.005)
    rod(back,chrome,[x,y,-.051],[x,y,-.056],.009,.009,6)
    box(back,dark,x,y,-.056,.011,.0016,.0009).rotation.z=y*18
  }
  wear(back,.067,.019,.423)
  wear(back,-.065,-.019,.397)
  print(back,0,.002,-.0194,.188,.085,['시설계   |   점검 완료','흔들림 보수 완료','다리 고무캡 4개 교체'],'#ebe4bc','#273935',PI)
  k.action(p,6)
  const shoes=group(scene,seat[0],0,seat[1],.48)
  shoe(k,m,shoes,-1);shoe(k,m,shoes,1)
  batch(p)
  const towel=group(scene,2.89,0,3.80,.27)
  towel.userData.fabric=linen(k,m,towel,.88,.405,.111,0)
  shade(towel,0,0,1.25,.61)
  for(let i=-3;i<=3;i++)shade(towel,i*.129,.03*sin(i*2),.32,.46)
  k.action(towel,1)
}
function shoe(k,m,p,side){
  const {group,mat,surface,curve,print,shade}=k
  const R=side<0
  const g=group(p,.079*side,0,R?.078:.114,R?-.12:.166)
  k.action(g,R?'right':'left')
  const upper=mat(R?0x282b28:0x2f302d,R?.48:.26,.02,{side:T.DoubleSide})
  const sole=mat(0x20211f,.71,0,{side:T.DoubleSide})
  const inside=mat(0x635f50,.88,0,{side:T.DoubleSide})
  function shape(u,v){
    const a=(u+.25)*2*PI,r=sin(a),z=cos(a),front=Math.max(0,z),heel=Math.max(0,-z)
    const roll=R?Math.pow(heel,7)*Math.max(0,.76+r*.45):0
    let x=r*(.048+.010*z-.002*cos(2*a+.4))*side
    const Z=.142*z+.002*sin(a)*z
    if(v<=.2)return [x*(.97+.15*v),.0015+v*.097+(R?.009*Math.max(0,r)*heel*(1-v*5):0),Z*(.97+.15*v)]
    const t=(v-.2)/.8,round=sin(t*PI)
    return [x*(1+.095*round-.16*t-.32*roll*t),.021+t*(.062+.028*front-.026*roll-.011*abs(r))+.008*round,
      Z*(1-.111*t)+.048*roll*t-.103*front*t*t+.005*round*z]
  }
  surface(g,sole,80,5,(u,v)=>shape(u,v*.2))
  const tread=mat(0xffffff,R?.63:.28,0,{side:T.DoubleSide,vertexColors:true})
  const bottom=surface(g,tread,80,24,(u,v)=>{
    const [x,y,z]=shape(u,0)
    return [x*v,.0015+(y-.0015)*v*v,z*v]
  })
  const pos=bottom.geometry.attributes.position
  const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3)
  const rubber=new T.Color(0x262723),scuff=new T.Color(0x857664)
  for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),z=pos.getZ(j)
    const edge=T.MathUtils.smoothstep(-x-z*.53,.051,.085)
    const wear=R?edge*(.78+.13*sin(986*z-392*x)):.09+.039*cos(69*z)
    const c=rubber.clone().lerp(scuff,wear)
    colors.setXYZ(j,c.r,c.g,c.b)
  }
  bottom.geometry.setAttribute('color',colors)
  // Moulded tread worn away across the outer edge of the right heel.
  for(let j=-10;j<=10;j++){
    const z=j*.012,w=(.042+z*.079)*Math.sqrt(1-(z/.134)**2)
    for(const sign of [-1,1]){
      const length=R&&sign<0?Math.min(w,Math.max(0,.077+z*.7)):w
      if(length>.004)k.rod(g,R?m.rubber:sole,[0,.0015,z+.004],[length*sign,.0015,z-.003],R?.0015:.00032)
    }
  }
  const upperMesh=surface(g,upper,80,22,(u,v)=>shape(u,.2+.8*v))
  const normals=upperMesh.geometry.attributes.normal
  for(let j=0;j<=22;j++){
    const i=j*81
    const n=new T.Vector3().fromBufferAttribute(normals,i)
    n.add(new T.Vector3().fromBufferAttribute(normals,i+80)).normalize()
    normals.setXYZ(i,n.x,n.y,n.z);normals.setXYZ(i+80,n.x,n.y,n.z)
  }
  surface(g,inside,80,12,(u,v)=>{
    const [x,y,z]=shape(u,1)
    return [x*(1-.04*v),y*(1-v)+.021*v,z*(1-.04*v)]
  })
  surface(g,inside,80,2,(u,v)=>{
    const [x,,z]=shape(u,.2);return [x*v,.021,z*v]
  })
  for(const t of [.10,.18,1])curve(g,t===1?upper:m.rubber,Array.from({length:81},(_,i)=>shape(i/80,t)),t===1?.0036:.0013,80,7)
  print(g,side*.0065,.022,-.021,.039,.019,['1001'],'#c5bda6','#151611',0,-PI/2).rotation.z=PI
  shade(g,0,0,.204,.452);k.batch(g)
}
function linen(k,m,g,W,D,A,phase){
  function drape(u,v){
    const x=(u-.5),z=v-.5
    const t=x+.089*sin(z*4+phase)+.04*z
    const h=.63*exp(-55*(t-.073)**2)*(.6+.4*cos(z*4))+.43*exp(-125*(t+.185)**2)
    const ridge=(.5+.5*cos(38*t+sin(z*7+t*4)+2*sin(x*7+z*2)+phase))**2
    const s=.49+.18*sin(21*x+7*z)+.09*sin(44*z+7*x)+.13*cos(59*t+z*17)
    return [W*(x+.029*sin(7*z+phase)+.02*sin(14*z+8*x)),.0055+A*Math.max(0,h+s*ridge*(.62+.31*cos(17*x-3*z))+.048*sin(t*83+z*8)+.059*cos(29*z+x*11))*Math.min(1,9*u,13*(1-u),5*v,8*(1-v)),D*(z+.063*sin(12*x+phase)+.025*cos(27*x+z*5))]
  }
  const sheet=k.surface(g,m.terry,112,54,drape)
  function hem(points,radius,steps,uv){
    const seam=k.curve(g,m.terry,points,radius,steps,7)
    seam.userData.hem=uv
  }
  for(let i of [0,1]){
    for(let s of [0,.016,.031]){
      const u=i?1-s:s
      hem(Array.from({length:55},(_,j)=>drape(u,j/54)),s?.0018:.004,65,t=>[u,t])
    }
    hem(Array.from({length:113},(_,j)=>drape(j/112,i)),.0036,112,t=>[t,i])
  }
  return {sheet,drape,width:W,depth:D}
}
export function basket(k,m,scene){
  const {box,group,rod,print,curve,ring,shade,batch}=k
  const shelf=group(scene,4.369,0,4.59,-PI/2)
  const g=k.action(group(shelf),4)
  for(const x of [-.45,.45]){
    for(const z of [-.177,.177]){
      box(shelf,m.steel,x,.437,z,.031,.874,.031,.005)
      box(shelf,m.rubber,x,.024,z,.044,.048,.044,.005)
      shade(shelf,x,z,.195,.18)
    }
    rod(shelf,m.steel,[x,.17,-.18],[x,.839,.18],.009)
  }
  for(const y of [.16,.883])box(shelf,m.wood,0,y,0,1.044,.052,.478,.009)
  shade(shelf,0,0,1.8,.86)
  const plastic='#507482'
  box(g,plastic,0,.939,0,.841,.06,.399,.019)
  for(let s of [-1,1]){
    for(let x=-.4;x<=.402;x+=.04)box(g,plastic,x,1.058,.193*s,.013,.224,.013,.004)
    for(let z=-.18;z<.19;z+=.045)box(g,plastic,.405*s,1.058,z,.013,.224,.013,.004)
    for(let y of [1.018,1.10,1.16]){
      box(g,plastic,0,y,.193*s,.834,.014,.017,.004)
      box(g,plastic,.405*s,y,0,.017,.014,.401,.004)
    }
    box(g,plastic,0,1.176,.194*s,.867,.034,.041,.013)
    box(g,plastic,.415*s,1.176,0,.039,.034,.412,.013)
    curve(g,m.ivory,[[s*.407,1.171,-.14],[s*.453,1.22,-.113],[s*.46,1.223,0],[s*.453,1.22,.113],[s*.407,1.171,.14]],.0115)
  }
  for(let i=0;i<43;i++)ring(g,i%4?'#255ea4':'#5b9bc8',.459,1.223,-.055+i*.0025,.012,.00186,.09*sin(i),.04,20)
  print(shelf,0,.868,.241,.276,.064,['수 건   반 납'])
  g.towels=[]
  for(let i=0;i<3;i++){
    const hinge=group(g,0,.964+i*.086,-.142)
    hinge.userData.action=4
    g.towels.push(hinge)
    const t=group(hinge,.034*sin(i*4),0,.142,.067*sin(i*8))
    // Two pressed folds under the loose edge of each towel.
    for(let j=0;j<2;j++){
      const layer=box(t,m.terry,0,.021+j*.04,.005*cos(i+j),.661,.042,.28,.019,3)
      layer.rotation.y=.011*sin(i+j*3)
    }
    linen(k,m,group(t,0,.075),.662,.279,.041,1.4*i)
  }
  batch(g);batch(shelf)
}
