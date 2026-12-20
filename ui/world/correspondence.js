import * as T from 'three'
import {artwork} from './print.js'

const {PI,sin,cos}=Math
const step=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)

// A face and its reverse use the same vertices. UVs on the reverse read
// from the other edge, including while the paper turns about its fold.
function sheet(k,parent,front,back,w,h,cols=20,rows=12){
  const geo=new T.PlaneGeometry(w,h,cols,rows)
  const face=k.mesh(parent,geo,front)
  const rear=geo.clone()
  rear.setAttribute('position',geo.attributes.position)
  rear.setAttribute('normal',geo.attributes.normal)
  const uv=rear.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
  back.side=T.BackSide
  const reverse=k.mesh(parent,rear,back)
  face.frustumCulled=reverse.frustumCulled=false
  return (shape)=>{
    const pos=geo.attributes.position
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      pos.setXYZ(j*(cols+1)+i,...shape(i/cols,j/rows))
    }
    pos.needsUpdate=true
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    rear.boundingSphere=geo.boundingSphere
  }
}

// An open long edge, two glued side seams, and a flap with clipped shoulders.
// Local +Z faces the pocket. The address is on the uninterrupted outer wall.
function envelope(k,g,old){
  const w=.22,h=.105,depth=old?.0012:.0106
  const stock=old?0xd6bc91:0xe4d9bb
  const face=(name,height)=>artwork(k,name,w,height)
  k.box(g,stock,0,0,-depth/2,w,h,.0004,.00018)
  k.plane(g,face(old?19:'mail',h),0,0,-depth/2-.00022,w,h,0,PI)
  const inside=k.texture(768,352,c=>{
    const fold=c.createLinearGradient(0,0,0,32)
    fold.addColorStop(0,old?'#a27d54':'#b29e7a')
    fold.addColorStop(.14,old?'#e3cba1':'#e8ddbd')
    fold.addColorStop(.72,old?'#d4b889':'#dad0b4')
    fold.addColorStop(1,old?'#93754f':'#8a7b63')
    c.fillStyle=fold;c.fillRect(0,0,768,352)
    c.fillStyle='#795c392a'
    for(let i=0;i<550;i++)c.fillRect((i*291.18)%768,(i*7.63)%28,.4+i%3,.63)
  })
  k.plane(g,k.mat(0xffffff,.9,0,{map:inside}),0,0,-depth/2+.00022,w,h)
  k.box(g,stock,0,-.004,depth/2,w-.003,h-.008,.00034,.00015)
  const pocket=face(old?'debt':'pocket',h-.008)
  k.plane(g,pocket,0,-.004,depth/2+.00019,w-.003,h-.008)
  for(const s of [-1,1]){
    k.box(g,stock,s*.1092,-.0007,0,.0016,h-.0014,depth,.00035)
    k.box(g,stock,s*.1045,-.002,depth/2-.00024,.009,h-.004,.00036)
    k.rod(g,0xab926c,[s*.1085,-.052,depth/2],[s*.1085,.044,depth/2],.00012)
  }
  k.box(g,stock,0,-.052,0,.218,.001,depth,.00036)
  const d=old?.042:.032
  const flap=sheet(k,g,face(old?'debtHead':'gum',d),face(old?'wornFlap':'cleanFlap',d),w,d,36,16)
  const shade=k.mat(0x462912,1,0,{transparent:true,depthWrite:false})
  k.plane(g,shade,0,h/2-d+.0003,depth/2+.00025,w-.024,.003)
  return t=>{
    const a=PI-.047-t*(old?PI-.116:PI+.38)
    shade.opacity=.21*(1-step(t,0,.32))
    flap((u,v)=>{
      const l=1-v,edge=Math.max(0,l-.46)*.022
      const bend=a+.075*l*sin(t*PI)
      const warp=.0007*sin(10*u+.6)*l*l+.00036*sin(21*u)*l
      return [(u-.5)*(w-2*edge),h/2+l*d*cos(bend)+.00012*sin(42*u)*l,
        (depth/2+.00036)*cos(PI*t)+l*d*sin(bend)+warp]
    })
  }
}

// A sheet in thirds. The upper third lies on top of the lower one.
// Each section samples its own strip of one uninterrupted handwritten page.
function letter(k,parent,key){
  const w=.207,h=.249,stock=artwork(k,key,w,h)
  const group=k.group(parent)
  const folds=[]
  for(let i=0;i<3;i++){
    const part=k.group(group,0,(1-i)*h/6,0)
    const geo=new T.PlaneGeometry(w,h/3,24,10)
    const {position:p,uv}=geo.attributes
    for(let j=0;j<uv.count;j++){
      const u=uv.getX(j),v=uv.getY(j)
      uv.setY(j,(2-i+v)/3)
      p.setY(j,p.getY(j)+(1-i)*h/6)
      p.setZ(j,.00019*sin(u*10+.35)+.00012*cos(u*16.5))
    }
    geo.computeVertexNormals()
    k.mesh(part,geo,stock)
    // Faint show-through of the same ink on the reverse, never a duplicate readable face.
    const verso=k.texture(512,208,c=>{
      c.fillStyle=key==='reply'?'#e4decb':key===16?'#f4e4ce':'#dfe4d9'
      c.fillRect(0,0,512,208)
      const src=stock.map.image
      c.globalAlpha=.108
      c.drawImage(src,0,i*src.height/3,src.width,src.height/3,0,0,512,208)
      const shade=c.createLinearGradient(0,0,0,208)
      shade.addColorStop(0,'#765133');shade.addColorStop(.17,'#fffbea00')
      shade.addColorStop(.9,'#fffbea00');shade.addColorStop(1,'#603a16')
      c.fillStyle=shade;c.fillRect(0,0,512,208)
    })
    k.mesh(part,geo,k.mat(0xffffff,.94,0,{map:verso,side:T.BackSide}))
    folds.push(part)
  }
  return {group,unfold(t){
    const a=step(t,0,.63),b=step(t,.34,1)
    folds[0].rotation.x=(PI-.009)*(1-a)+.041*a
    folds[0].position.z=.00168*(1-a)
    folds[2].rotation.x=-(PI-.004)*(1-b)-.028*b
    folds[2].position.z=.00074*(1-b)
  }}
}

export function correspondence(b,id,x,y,z,opts){
  const {k,prop}=b
  const old=id===19
  const g=prop(id,x,y,z,{...opts,flat:true,tilt:.022})
  const pocket=k.group(g,0,0,0,old?PI:0)
  const lid=envelope(k,pocket,old)
  const meta=b.meta.get(id)
  if(old){
    meta.paper={labels:['덮개 펴기'],durations:[.44],back:true,
      pose(t){lid(step(t,0,1))},
      frame(t){return [.237,.112+.038*t,-.021*t]}}
  }else{
    const pages=[16,'autumn','reply'].map(key=>letter(k,g,key))
    pages.forEach(({group},i)=>group.userData.page=i+2)
    meta.paper={labels:['편지 꺼내기','4월 편지 펴기','10월 편지 읽기','답장 초안 펴기'],durations:[.94,.66,.76,.76],
      pose(t){
        const lift=step(t,0,.31),pull=step(t,.27,.71),aside=step(t,.7,1)
        lid(lift*(1-aside))
        // Separate the two hands before the packet is brought forward.
        pocket.position.set(.196*aside,-.057*pull-.04*aside,-.154*step(t,.69,.87))
        pocket.rotation.set(.17*aside,PI*step(t,.81,1),-.145*aside)
        pages.forEach(({group,unfold},i)=>{
          const away=step(t,2+i,2.49+i)
          const clear=step(t,2+i,2.49+i)*(1-step(t,2.63+i,2.92+i))
          const move=step(t,1+i,1.32+i)
          const turn=step(t,1+i+(i?.43:0),2+i)
          unfold(turn)
          group.position.set(-.209*away-.013*move+.041*i*away-(.034+.041*i)*clear,
            .057*pull*(1-aside)+.012*away-.003*i,
            .002-i*.0031+.018*aside+.003*move-(.18-i*.038)*step(t,2.46+i,2.92+i))
          group.rotation.set(.07*away,-.08*sin(away*PI),-.012*i*aside+(.11-.074*i)*away)
        })
      },
      frame(t){
        const high=step(t,.15,.65)*(1-step(t,.72,1))
        return [.25+.115*step(t,.65,1),.122+.149*high+.15*step(t,.95,1.72),0]
      }}
  }
  meta.paper.pose(0)
  // Do not flatten a moving sheet into the pocket when batching the room.
  g.children.forEach(o=>o.userData.action=id)
  return g
}

// The handover note is rolled over at the lower right. Integrating a
// cylindrical bend preserves the length of the paper through the curl.
export function handover(b,x,y,z){
  const {k}=b,w=.218,h=.151
  const g=b.prop(35,x,y,z,{flat:true,tilt:.025})
  const bend=sheet(k,g,artwork(k,35,w,h),artwork(k,'handover',w,h),w,h,56,40)
  const paper={labels:['모서리 펴기'],durations:[.43],pose(t){
    const a=(1-step(t,0,1))*2.95+.047
    bend((u,v)=>{
      const l=Math.max(0,(u-1)*w+(v-1)*h+.119)*Math.SQRT1_2
      const arc=Math.min(l,.029),r=.029/a,theta=arc/r
      const shift=(l-r*sin(theta)-(l-arc)*cos(theta))*Math.SQRT1_2
      return [(u-.5)*w-shift,(.5-v)*h+shift,r*(1-cos(theta))+(l-arc)*sin(theta)+.00064*sin(u*13)*v]
    })
  },frame(){return [w,h,-.001]}}
  paper.pose(0)
  b.meta.get(35).paper=paper
  return g
}

// Two perpendicular creases. The upper half stays folded against the
// lower half until the left pair has swung clear of the right pair.
export function deposit(b,opts){
  const {k}=b,w=.137,h=.092
  const g=b.prop(18,.023,.886,.128,{...opts,tilt:.014,flat:true})
  const body=artwork(k,18,2*w,2*h)
  const left=k.group(g,-w/2,0,0),tops=[]
  for(let i=0;i<2;i++){
    const side=i?g:left
    const top=k.group(side,0,h/2,0)
    for(let j=0;j<2;j++){
      const geo=new T.PlaneGeometry(w,h,28,12)
      const {uv,position}=geo.attributes
      for(let n=0;n<uv.count;n++){
        const u=uv.getX(n),v=uv.getY(n)
        position.setX(n,position.getX(n)+(i?0:-w/2))
        position.setY(n,position.getY(n)+(j?h/2:0))
        position.setZ(n,.00014*sin((u+i)*7)+.00005*cos((v+j)*10))
        if(!i&&u===0)position.setX(n,position.getX(n)+.0016*sin(129*v)**4)
        uv.setXY(n,(u+i)/2,(v+j)/2)
      }
      geo.computeVertexNormals()
      const parent=j?top:side
      k.mesh(parent,geo,body)
      const back=geo.clone(),uv2=back.attributes.uv
      for(let n=0;n<uv2.count;n++){
        uv2.setXY(n,1-(uv.getX(n)*2-i),uv.getY(n)*2-j)
      }
      const reverse=i?k.mat(0xe1d4b6,.9):artwork(k,j?'transfer':'depositFold',w,h)
      reverse.side=T.BackSide
      k.mesh(parent,back,reverse)
    }
    top.userData.action=18
    tops.push(top)
  }
  left.userData.action=18
  const paper={labels:['쪽지 펴기'],durations:[.72],pose(t){
    const a=step(t,0,.55),c=step(t,.46,1)
    left.position.z=.0037*(1-a)
    left.rotation.y=(PI-.009)*(1-a)+.024*a
    for(const top of tops){
      top.position.z=.0009*(1-c)
      top.rotation.x=(PI-.006)*(1-c)+.046*c
    }
  },frame(t){
    const a=step(t,0,.55),c=step(t,.46,1)
    return [w*(1+a),h*(1+c),-h/2*c,w/2*a]
  }}
  paper.pose(0)
  b.meta.get(18).paper=paper
  return g
}
