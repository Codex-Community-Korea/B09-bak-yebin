import {uniformPatch,uniformCloth} from './patch.js'
import * as T from 'three'
import {PI,sin,cos,pow,abs,max,min,mix,clamp,bell,tint,group,sculpt,sections,compact} from './form.js'
import {interviewPose} from './interview-pose.js'
import {makeHead} from './head.js'

export const cast=[
  {id:'cha',tag:'차기사',name:'차대호',no:'2525',age:46,skin:'#bc7550',hair:'#241f22',cloth:'#39546a',width:34,eye:83,neck:11.24},
  {id:'bae',tag:'배사장',name:'배칠성',no:'7707',age:42,skin:'#db9369',hair:'#291d1a',cloth:'#446979',width:27.65,eye:80,neck:9.15},
  {id:'yun',tag:'막내',name:'윤진하',no:'3300',age:27,skin:'#efaf85',hair:'#201e23',cloth:'#506e82',width:25,eye:79,neck:7.3},
  {id:'mun',tag:'문주임',name:'문기범',no:'직원',age:38,skin:'#cc8a64',hair:'#14181d',cloth:'#1f3049',width:31,eye:90,neck:9.65},
  {id:'wang',tag:'왕영감',name:'왕만복',no:'1001',age:69,skin:'#c58f69',hair:'#cdc8b9',cloth:'#47616c',width:24,eye:77,neck:7.9},
  {id:'jo',tag:'봉구',name:'조봉구',no:'8080',age:35,skin:'#d89766',hair:'#302727',cloth:'#487080',width:32,eye:82,neck:11}
]
export function character(id,opts={}){
  const p=cast.find(x=>x.id===id)
  const {skin,cloth,width:W,neck:N,eye}=p
  const guard=id==='mun',cha=id==='cha',bae=id==='bae',yun=id==='yun',old=id==='wang',jo=id==='jo'
  const seated=opts.seated??false,table=seated&&(guard||bae),hip=opts.hip??(seated?(yun?74:65):guard?104:old?88:94)
  const root=new T.Group()
  root.name=p.name
  root.scale.setScalar(.01)
  const pelvis=group(root,'Pelvis',0,hip,0)
  const head=makeHead(pelvis,p,opts.lineup?{interview:true}:opts)
  if(cha||bae)head.scale.set(cha?.886:.87,1,.966)
  head.rotation.set(cha?.041:yun?.022:old?.076:-.017,guard&&seated?.27:bae?-.086:0,bae?-.062:yun?.059:old?.025:0)
  const coat=group(pelvis,'Jacket')
  const {loft,line,patch,oval}=sculpt(coat)
  const top=eye-(guard?35:old?31.6:yun?30:cha?31.1:bae?30.25:27.9)
  const depth=bae?15.65:cha?17.9:guard?16:14
  const dark=tint(cloth).multiplyScalar(.46),edge=tint(cloth).multiplyScalar(1.42),stitch=tint(cloth).lerp(tint('#bacaba'),.24)
  const fabric=tint(cloth),steel=new T.MeshStandardMaterial({color:'#cecfc2',metalness:.42,roughness:.35})
  const rows=[[-8,.5,0,-1],[-6,W*.77,depth*.82,-15],[-2,W*.84,depth,-16],
    [3,W*.82,depth-.7,-15],[14,W*(bae?.825:.78),depth,-15.6],[top*.65,W*.93,depth+.7,-17],
    [top-10,W,depth-.31,-16],[top-4,W*(cha?.873:bae?.857:.92),depth*.78,-13],[top,N+4,10,-10],[top+1,.1,.1,-1]]
  const coatAt=sections(rows)
  const ripple=(x,y)=>.71*sin(y*1.06+x*.22)*bell(y-3,6)*sin(x*.11)+.45*sin(x*.54+y*.17)*bell(abs(x)-W*.66,W*.2)
  const front=(x,y)=>{
    const [w,f,b]=coatAt(y)
    return mix(b,f,.5+.5*pow(max(0,1-(x/w)**2),.33))+ripple(x,y)
  }
  const jacket=loft(rows,null,(x,y,z,a,w,f,b)=>{
    const k=cos(a)
    const c=fabric.clone().multiplyScalar((.85+.14*cos(a))*(1-.35*bell(y-top,5)-.24*bell(y+4,6))*(1-.18*bell(abs(x)-W*.85,4)))
    return [x,y,k>0?front(x,y):z,c]
  },80,60)
  uniformCloth(jacket)
  loft([[top-4,N+1.6,10,-9],[top+1,N,10.2,-9],[top+8,N*.94,10.1,-8],[eye-13,N+1,11,-8]],null,(x,y,z,a)=>
    [x,y,z,tint(skin).multiplyScalar(.6+.22*bell(y-top-5,5)-.19*bell(y-eye+17,6))])
  loft([[top-1,N+2,10.64,-10.06],[top+1,N+1,10.64,-10],[top+3.49,N+.52,10.52,-9.33]],guard?'#bfc9c5':'#cecab5')
  loft([[top-1.6,N+3.4,11.7,-12.4],[top-.3,N+2.78,12.36,-12.1],[top+2.12,N+1.9,12,-11],[top+2.65,N+.43,10.48,-10]],edge)
  function strip(x0,x1,y0,y1,m,offset=.42){
    patch(18,18,(u,t)=>{
      const x=mix(x0,x1,u),y=mix(y0,y1,t)
      return [x,y,front(x,y)+offset]
    },m)
  }
  strip(-2.3,2.3,-4,top-1.2,edge)
  const collar=Array.from({length:73},(_,j)=>{
    const a=j*PI/36
    return [(N+1.99)*sin(a),top+1.86,11.62*cos(a)+.46]
  })
  line(collar,.135,stitch)
  for(let j=0;j<38;j++){
    const a=(j-19)*PI/38
    const at=t=>[(N+2.69)*sin(t),top+.11,12.23*cos(t)+.16]
    line([at(a),at(a+.042)],.071,stitch,1,2,5)
  }
  for(let s of [-1,1]){
    const seam=Array.from({length:25},(_,i)=>{
      const t=i/24,y=mix(top-1.2,-4,t),x=s*((N+1.82)*(1-t)+W*.65*t+4.24*sin(PI*t))
      return [x,y,front(x,y)+.19]
    })
    line(seam,.19,dark,1,42,6)
    line(seam.map(([x,y,z])=>[x-s*.42,y,z+.09]),.077,stitch,1,42,6)
    line(seam.map(([x,y])=>[s*1.87,y,front(s*1.87,y)+.49]),.064,stitch)
    if(guard){
      patch(18,14,(u,v)=>{
        const x=s*mix(1.1+5*v,13.9+2*v,u),y=top+1.23-v*(7.76+2.8*u)-u*1.42
        return [x,y,max(front(x,y)+.85,13.75-u*4)]
      },edge)
      const ep=oval(s*22,top-2.7,2.58,9,1.18,4.12,dark,-s*.23)
      ep.rotation.x=.16
      for(let j=0;j<3;j++)oval(s*(19.4+j*2.2),top-2.58-j*.46,6.31,.65,1.12,.53,'#cdb580',-s*.2)
    }
  }
  for(let y=top-8;y>-4;y-=9.7){
    const z=front(0,y)
    oval(0,y,z+.64,1.18,1.18,.44,dark)
    oval(0,y,z+.99,.98,.98,.27,guard?steel:'#a8a797')
    for(let i of [-1,1])oval(i*.33,y,z+1.23,.13,.14,.11,dark,0,8)
  }
  const tagW=min(16,W*.51),x0=4.12,x1=x0+(guard?13.48:tagW),y1=top-(guard?11.65:10.2),y0=y1-(guard?4.7:6.8)
  const badge=uniformPatch(guard,guard?'문 기 범':p.no)
  strip(x0-.27,x1+.27,y0-.36,y1+.08,dark,.35)
  strip(x0,x1,y0,y1,badge,.67)
  if(guard){
    strip(4,20,y0-14,y0-2,dark)
    strip(4.3,19.65,y0-13.6,y0-2.4,cloth,.51)
    strip(4,20,y0-6.2,y0-2,edge,.88)
    oval(11,y0-4.5,front(11,y0-4.5)+1.03,.8,.8,.36,steel)
    const z=front(16,y0-5)
    line([[16,y0-.46,z+.9],[16,y0-2,z+1.57],[16,y0-7,z+1.39]],.66,steel)
    line([[16,y0-1.61,z+1.2],[16,y0-1.61,z+2.6],[16,y0-6,z+2.43]],.27,steel)
    oval(16,y0-.46,z+1,.43,.8,.46,steel)
  }
  const trouser=tint(cloth).multiplyScalar(.66)
  const seatWidth=cha?25.45:bae?21.6:guard?23.65:jo?23.3:20.06
  loft([[-12,3,6,-6],[-10,seatWidth*.61,9.2,-9.6],[-6,seatWidth*.9,11.5,-11.7],[.5,seatWidth,12.6,-13],[4,seatWidth*.9,11.6,-12.2]],trouser)
  const hem=Array.from({length:97},(_,i)=>{
    const a=PI*2*i/96,y=-3.48
    const [w,f,b]=coatAt(y),x=(w+.1)*sin(a)
    return [x,y,cos(a)>0?front(x,y)+.065:mix(b,f,.5+.5*cos(a))]
  })
  line(hem,.136,dark,1,96)
  line(hem.map(([x,y,z])=>[x,y+.49,z+.19]),.075,stitch,1,96)
  for(const s of [-1,1]){
    const back=Array.from({length:27},(_,i)=>{
      const t=i/26,y=mix(top-3,top-15,t),[w,f,b]=coatAt(y),x=s*min(w*.92,(N+1.12)+t*(W*.79-N))
      return [x,y,mix(b,f,.5-.5*Math.sqrt(max(0,1-(x/w)**2)))-.13]
    })
    line(back,.13,dark,1,30)
  }
  for(const s of [-1,1]){
    const limb=group(pelvis,s===1?'ArmL':'ArmR')
    const arm=sculpt(limb)
    const shoulder=W-4, elbow=W+(cha?1.7:bae?1.9:2.6)
    const support=opts.interview
    const wx=support?(guard?13+s*2:bae?11:cha?15:10):seated?(table?12:cha?20:14):elbow+2,wy=support?(table?22.4:14.2):seated?(table?26:15.4):-13,wz=support?(table?49+s*3:cha?34+s*3:31+s*2):seated?(table?48:38):8
    const radius=cha?9.37:bae?7.88:yun||old?7.3:9.28
    const points=[[s*(shoulder-6),top-9,0],[s*shoulder,top-(cha?12.92:bae?12.46:11.5),0],[s*elbow,top-19.6,1.65],
      [s*(elbow+1),seated?(table?25:13):9,seated?10:3],[s*(elbow*.68+wx*.32),seated?(table?27:14):-1,seated?22:5],[s*wx,wy,wz]]
    if(support){
      points[2][2]=5
      points[3]=[s*(elbow-1),table?26:14,table?16:9]
      points[4]=[s*(elbow*.65+wx*.35),wy+1.7,table?31:20]
    }
    const R=t=>radius*(1-.32*t+.064*sin(t*PI)+.051*sin(27*t)+.07*bell(t-.57,.08))*Math.sqrt(clamp(t/.185))
    const sleeve=jo?points.slice(0,4):points
    if(!(support&&yun&&s===1)){
    const outer=arm.line(sleeve,R,cloth,1.08,44,26)
    outer.material=outer.material.clone()
    const clothMap=jacket.material.map
    Object.assign(outer.material,{map:clothMap,bumpMap:clothMap,bumpScale:.0002})
    const finish=sleeve.at(-1),before=sleeve.at(-2)
    const cuff=(d)=>finish.map((x,i)=>mix(x,before[i],d))
    arm.line([cuff(.07),cuff(-.01),cuff(-.05)],t=>radius*.743*(1-.89*t*t),dark,1.07,8,26)
    arm.line([cuff(.31),cuff(.25),finish,cuff(-.02)],t=>radius*(jo?.94:.74)*(1+.055*sin(t*PI)),edge,1.07,12,26)
    arm.line([cuff(.23),cuff(.2)],jo?radius*.99:radius*.78,dark,1.08,4,24)
    if(jo)arm.line([cuff(.09),...points.slice(3)],t=>8.3-3*t+1.42*sin(t*PI),skin)
    }
    const hand=group(limb,'Hand',s*wx,wy,wz)
    hand.rotation.order='YXZ'
    hand.rotation.y=seated?-s*(table?.51:.13):0
    hand.rotation.x=support?(table?.055:.16):seated?.12:1.47
    if(!seated)hand.rotateZ(-s*1.21)
    hand.scale.setScalar(cha?1.16:old?.9:1)
    const palm=sculpt(hand)
    palm.oval(0,0,3,6.1,3.52,8.2,skin)
    for(let j=0;j<4;j++){
      const x=s*(j-1.5)*2.63,len=[8.6,9.8,9.1,7.2][j],d=seated&&table?1:2.96
      palm.line([[x*.89,.52,6],[x,0,10.2],[x*1.06,-d*.47,7+len*.64],[x*1.09,-d,7+len]],t=>(1.67-.43*t)*(1-.94*pow(t,12)),skin,1,18)
      palm.oval(x*1.075,-d+1,5.4+len,.8,.27,1.06,tint(skin).lerp(tint('#f7d5b1'),.36)).rotation.x=.29
      if(old)palm.line([[x*.29,2.2,-.86],[x*.72,3.54,2.4],[x,2.8,6.2],[x,1.6,9.2]],t=>.34*sin(t*PI),'#a67d63')
    }
    palm.line([[-s*3,0,1],[-s*5.16,.16,4],[-s*7.1,-.87,7],[-s*7.36,-1.47,10]],t=>(2.98-1.51*t)*(1-.94*pow(t,10)),skin)
    const leg=sculpt(group(pelvis,s===1?'LegL':'LegR')),legX=s*(cha?12.52:bae?10.58:yun||old?9.66:11.28)
    const footZ=support?43+s*(cha?8:4):seated?43:old&&s<0?6:0
    const shoe='#252f32'
    if(seated)leg.line([[s*12,0,-4],[legX,0,19],[legX,-1,38],[legX,-6,43]],t=>11.6-t*1.5,trouser,.96,28,24)
    const heights=seated?[[0,43],[-17,44],[-hip+12,footZ]]:[[1,-1],[-hip*.29,1.9],[-hip*.49,3.2],[-hip*.74,1],[-hip+11.8,footZ]]
    const legR=t=>(bae?.91:yun||old?.85:1)*(12.74-4.08*t+.92*bell(t-.47,.09)+.56*sin(t*25)+.87*bell(t-.88,.052))
    const legPath=heights.map(([y,z],j)=>[legX+s*(seated?0:1.87*j/(heights.length-1)),y,z])
    leg.line(legPath,legR,trouser,1.02,56,28)
    if(!seated){
      const curve=new T.CatmullRomCurve3(legPath.map(a=>new T.Vector3(...a)))
      const seam=Array.from({length:61},(_,j)=>{
        const t=.045+j*.95/60,pt=curve.getPoint(t)
        return [pt.x+(legR(t)+.01)*s,pt.y,pt.z]
      })
      leg.line(seam,.14,dark,1,63,6)
      const end=legPath.at(-1)
      leg.line([[end[0],end[1]+2.2,end[2]],end],legR(1)+.14,trouser,1.05,6,28)
    }
    leg.oval(legPath.at(-1)[0],11-hip,footZ,7.2,8.3,8,shoe)
    leg.oval(legPath.at(-1)[0],6.86-hip,footZ+6,8.95,6.29,16.85,shoe).rotation.y=s*.09
    leg.oval(legPath.at(-1)[0],2.52-hip,footZ+6,9.21,2.52,17.04,'#131d21').rotation.y=s*.09
  }
  compact(root)
  if(jo){
    root.traverse(o=>{
      if(!o.isMesh)return
      const colors=o.geometry.getAttribute('color')
      if(colors)for(let i=0;i<colors.count;i++){
        const y=.2126*colors.getX(i)+.7152*colors.getY(i)+.0722*colors.getZ(i)
        colors.setXYZ(i,y,y,y)
      }
      const image=o.material.map?.image
      if(image){
        const g=image.getContext('2d')
        g.globalCompositeOperation='saturation';g.fillStyle='#888';g.fillRect(0,0,image.width,image.height)
      }
    })
  }
  if(opts.interview)root.userData.attention=interviewPose(root,id,top)
  root.userData.eye=(hip+eye)*.01
  return root
}
