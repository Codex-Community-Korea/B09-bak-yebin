import * as T from 'three'
import {PI,sin,cos,abs,exp,sqrt,pow,max,min,mix,clamp,bell,tint,group,sculpt,sections,canvasMaterial} from './form.js'
import {cut} from './hair.js'
import {expressionRig} from './expression.js'

const profiles={
  // half width, chin, jaw, crown, eye spacing, eye width, eyelid, slope, nose, mouth, mouth corner
  cha: [22.8,21.6,.911,21,8.7,5.35,2.25,-1.44,5.8,8.1,-1.25],
  bae: [23.2,20.7,.904,21,8.5,5.1,1.28,.15,4.3,8.6,1.65],
  yun: [17.7,20.5,.83,22,7.45,5.04,3.57,-.45,3.85,6.2,-.64],
  mun: [18.3,22,.82,22,7.6,4.86,2.15,1.02,5.3,6.85,-.36],
  wang:[16.8,24,.76,22,7.15,4.25,1.63,-.72,6.25,6.7,.45],
  jo:  [20.2,20,.81,21,8.2,5.3,1.3,.34,4.8,9.9,3.4]
}

export function makeHead(base,p,{smile=false,interview=false}={}){
  const {id,skin,hair}=p,old=id==='wang',cha=id==='cha',bae=id==='bae',yun=id==='yun',mun=id==='mun',jo=id==='jo'
  const [W,H,J,K,E,A,O,S,N,M,C]=profiles[id]
  const grin=jo||smile
  const chin=-H,lipY=-H*(old?.645:.635),noseY=lipY*.6
  const head=group(base,'Head',0,p.eye,3.8)
  const {patch,line,oval}=sculpt(group(head,'Face'))
  const rows=[
    [chin,.1,8,7.8],[chin+.9,W*(cha?.421:bae?.315:.27),15.4,1],
    [-H*.82,W*(cha?.795:bae?.705:old?.54:.636),18,-9],
    [-H*.61,W*J,18.4,-14],[-H*.32,W*(bae?1.011:old?.935:.967),18.1,-18],
    [0,W*.984,17.3,-20.1],[6,W*.97,17.95,-20.6],[K*.56,W*.92,16.95,-19.8],
    [K*.8,W*.74,12.6,-16.2],[K*.95,W*.4,6.6,-9.7],[K,.1,-1.45,-1.6]]
  const section=sections(rows)
  const bridge=y=>cha?-1.49*bell(y+3.3,2.45)+.77*bell(y+6,1.9):0
  const isSore=(x,y)=>yun&&x>0?bell(x-11,5.6)*bell(y+8.1,5.3):0
  function relief(x,y){
    const X=abs(x),b=x-bridge(y)
    return -1.78*bell(X-E,5.65)*bell(y,3.65)
      +1.1*bell(X-E,6)*bell(y-4.7,2.4)
      +(bae?2.4:old?.4:1.54)*bell(X-11,5.4)*bell(y+6.5,4)
      -(old?2.1:mun?.92:.12)*bell(X-12,4.2)*bell(y+11,3.9)
      +N*(.56*bell(b,2.45)*bell(y+2,6.15)+.82*bell(b,3.12)*bell(y-noseY+.95,2.38))
      +1.87*bell(X-3.04,1.72)*bell(y-noseY+1,1.48)
      +.92*bell(x,6.4)*bell(y-lipY-.55,2.22)
      -.65*bell(x,5.25)*bell(y-lipY+2.4,1.1)
      +.58*bell(x,6.8)*bell(y-lipY+4.2,1.77)
      +2.15*isSore(x,y)-(jo?1.17*bell(x+11.6,1.1)*bell(y+9.1,1.55):0)
  }
  function surface(x,y,a){
    const [w,f,b]=section(y)
    const k=a===undefined?sqrt(max(0,1-(x/w)**2)):cos(a)
    return mix(b,f,.5+.5*Math.sign(k)*pow(abs(k),cha?.57:.74))+relief(x,y)*clamp(k*2)
  }
  const skinTint=tint(skin),blush=tint('#c15343'),umber=tint('#75362c'),shadow=tint('#633437'),beard=tint('#334a62')
  const color=(x,y,a)=>{
    const k=clamp(cos(a)*2),X=abs(x),c=skinTint.clone()
    const red=.45*bell(X-12.4,6)*bell(y+6,4.2)+.43*bell(x,4.4)*bell(y-noseY,2.9)
    const orb=bell(X-E,A+1)*bell(y-.82,3.9)
    c.lerp(blush,k*red).lerp(shadow,k*(.69*orb+.44*bell(x,4.1)*bell(y-noseY+2.35,1.55)))
    c.lerp(umber,k*(old?.51:.27)*bell(X-E,4.9)*bell(y+3.44,2.24))
    if(mun||cha)c.lerp(beard,(mun?.61:.19)*clamp((-y-9+X*.27)/5)*clamp((X-4)/3+(-y-14)/3)*k)
    if(yun)c.lerp(tint('#963747'),.83*isSore(x,y))
    return c.multiplyScalar((.71+.29*k)*(1-.29*bell(y-K*.68,6))*(1-.32*bell(y+H,3.1)))
  }
  patch(172,126,(u,v)=>{
    const a=PI*(2*u-1),y=mix(-H,K,v),x=section(y)[0]*sin(a)
    return [x,y,surface(x,y,a),color(x,y,a)]
  },null,true)
  const features=interview?group(head,'Expression'):null
  const movable=features?sculpt(features).line:line
  if(features)head.userData.bindFace=()=>expressionRig(features,surface,M,id)
  const pen=(points,r,c,d=.13,depth=.85,draw=line)=>{
    const pts=points.map(([x,y,z=0])=>[x,y,surface(x,y)+d+z])
    return draw(pts,t=>r*(.045+.955*pow(sin(t*PI),.66)),c,depth,points.length*3)
  }
  function stroke(fn,r,c,d=.14,depth=.9,draw=line){
    pen(Array.from({length:23},(_,i)=>fn(i/22)),r,c,d,depth,draw)
  }
  const crease=tint(skin).lerp(umber,.6),ink='#301d20',brow=old?'#807569':hair
  const eyeMat=canvasMaterial(512,256,(g,w,h)=>{
    const shade=g.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#81534a');shade.addColorStop(.48,'#f9e7cd');shade.addColorStop(1,'#c1806e')
    g.fillStyle=shade;g.fillRect(0,0,w,h)
    const R=(yun?3.18:2.58)*w/(2*A),cx=w*.5,cy=h*.49
    const dark=g.createRadialGradient(cx,cy,0,cx,cy,R)
    for(const [at,c] of [[0,'#140f15'],[.62,'#190f12'],[.64,'#65371d'],[.87,'#47241b'],[.94,'#211216'],[1,'#120f14']])dark.addColorStop(at,c)
    function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()}
    disc(cx,cy,R,dark)
    disc(cx-R*.34,cy-R*.31,R*.15,'#fff9e6')
    disc(cx+R*.42,cy+R*.28,R*.065,'#ffdec2')
  })
  eyeMat.map.userData.gaze=true
  if(interview)head.userData.lids=[]
  for(const s of [-1,1]){
    const ear=group(head,'Ear'+(s>0?'L':'R'),s*W*.975,-3,-.5)
    ear.rotation.y=s*(yun?.36:.68);ear.rotation.z=-s*(yun?.42:.24)
    const earPart=sculpt(ear)
    earPart.oval(0,0,0,yun?4.9:4.25,old?7:6.3,2.55,skin)
    earPart.oval(s*.52,.4,2,2.7,4.46,.77,'#b56a52')
    earPart.oval(-s*.27,-.36,2.58,1.42,2.36,.44,'#894335')
    earPart.line([[-s*1.23,2.1,2.35],[s*.9,3,2.76],[s*1.7,1.7,2.7],[s*.9,.48,2.92],[s*1.26,-1.9,2.6]],t=>.09+.55*sin(PI*t),skin)
    earPart.oval(-s*1.27,-1.24,2.6,1.13,1.58,.65,skin)
    if(old&&s===1)earPart.oval(.19,-4.53,2.07,.81,.7,.29,'#73402a')
    const lid=(t,h)=>{
      const u=2*t-1,x=s*(E+A*u),arc=pow(max(0,1-u*u),.8)
      const y=S*u+(bae?.57:jo?1.83:.14)*arc+(h-.44)*O*1.65*arc*(yun&&s===1?.71:1)
      return [x,y,1.02*arc*(.63+.37*sin(PI*h))]
    }
    if(!jo){
      patch(48,12,(t,h)=>{
        const [x,y,z]=lid(t,h)
        return [x,y,surface(x,y)+z+.15,null,.5+(x-s*(E-.23)+(bae?.93:cha?-.43:yun?.63:0))/(2*A),.5+(y-(bae?.45:.15))/A]
      },eyeMat)
      stroke(t=>lid(t,0),.21,crease,.16)
      stroke(t=>{const [x,y,z]=lid(t,1);return [x,y+.35,z-.16]},.56,tint(skin).lerp(umber,.34),.1)
    }
    if(!interview)stroke(t=>lid(t,jo?.62:1),jo?.64:.43,ink,.25)
    else{
      // Keep the iris still beneath a moving lid. The leading edge follows
      // the same curvature and asymmetry as the two eyelids.
      const fold=group(head,'Eyelid')
      const shade=tint(skin).lerp(umber,.44)
      const rim=tint(ink)
      const nx=48,ny=14
      function pt(t,v,closed){
        const u=2*t-1,arc=pow(max(0,1-u*u),.8)
        const h=1-closed*(1-v)
        const [x,y,z]=lid(t,h)
        const offset=arc*(v*.52-.26)
        return [x,y+offset,surface(x,y+offset)+z+.31,shade]
      }
      sculpt(fold).patch(nx,ny,(t,v)=>pt(t,v,0),null)
      head.userData.lids.push(closed=>{
        const geo=fold.children[0].geometry
        const {position,color}=geo.attributes
        for(let i=0;i<position.count;i++){
          const t=i%(nx+1)/nx,v=Math.floor(i/(nx+1))/ny
          const [x,y,z]=pt(t,v,closed)
          position.setXYZ(i,x,y,z)
          const c=v*(.52+closed*O*1.65)<.49?rim:shade
          color.setXYZ(i,c.r,c.g,c.b)
        }
        color.needsUpdate=position.needsUpdate=true
        geo.computeVertexNormals()
      })
    }
    if(!yun||s===1){
      stroke(t=>[s*(E-4+t*9.6),-2.3-1.32*sin(PI*t)+t*S*.56],old?.24:.14,crease)
      if(old||cha)stroke(t=>[s*(E-2+t*7.9),-4.1-.86*sin(PI*t)+.42*t],.115,crease)
    }
    if(cha||old||bae)for(let i=0;i<2;i++)
      pen([[s*(E+A-.5),S-.6],[s*(E+A+1.5),S-.22-i*.97],[s*(E+A+3.3),S+.1-i*1.73]],.145,crease)
    const length=old&&s<0?14.66:old?9.34:cha?13.55:11.96
    function arch(t){
      const x=s*((old?1.86:2.07)+length*t)
      const y=(cha?3.86:mun?3.28:yun?6.51:jo?5.46:4.48)
        +(cha?.83:mun?1.44:bae?2.64:1.8)*sin(t*PI)+(yun?-4.34:cha?.72:mun?1.98:old?-1.28:-.4)*t
        +(bae&&s===1?1.51:0)
      return [x,y]
    }
    stroke(t=>{const [x,y]=arch(t);return [x,y,.21]},cha?1.54:yun?.93:1.24,brow,.27,.67,movable)
    for(let j=0;j<(old?7:3);j++)stroke(t=>{
      const [x,y]=arch(t);return [x+s*(j*.09-.26),y+(old?.235:.39)*j-.58+.28*sin(PI*t*j),.25]
    },.16,old?j%2?'#ede1cd':'#b7ac9b':brow,.14,.9,movable)
    const nx=s*(cha?2.77:2.45),ny=noseY-1.37
    oval(nx,ny,surface(nx,ny)+.02,1.07,.44,.32,'#67322a',s*.24).rotation.y=s*.36
    if(old||cha||bae)stroke(t=>[s*(4.2+4.5*t+1.47*sin(t*PI)),noseY-.11-t*7.3],old?.2:.115,crease,.08)
  }
  if(old)pen([[-10.5,5.38],[-13.65,5.45],[-15.12,6.29],[-16.04,7.33]],.39,"#e3dacc",.47)
  if(old||cha)for(let j=0;j<(old?3:2);j++)
    stroke(t=>[(t-.5)*(18-2*j),8.36+j*1.89+.77*cos(PI*2*t)+.15*sin(PI*6*t+j)],.125,crease,.1)
  if(bae)oval(-3.28,lipY+2.16,surface(-3.28,lipY+2.16)+.14,.53,.56,.38,'#492920')
  const lip=(t,h)=>{
    const u=2*t-1,x=M*u,k=1-u*u
    const y=lipY+(grin?(jo?3.1:1.83):interview&&bae?-.48:C)*u*u+(bae||yun?.52*u:0)
      +(grin?(h-.66)*(jo?5.36:3.58)*k:0)
    return [x,y,.26*k]
  }
  if(grin){
    patch(48,14,(t,h)=>{
      const [x,y,z]=lip(t,h)
      const k=1-(2*t-1)**2
      return [x,y,surface(x,y)+z+.22,tint(h>(yun&&x>1.85&&x<3.6?.22:.55)?'#fff2d6':h<.3&&k>.46?'#bb6158':'#462025')]
    })
  }
  stroke(t=>{const [x,y,z]=lip(t,0);return [x,y-.61,z]},grin?.56:.89,tint(skin).lerp(tint('#9c403b'),.5),.15,.59,movable)
  stroke(t=>lip(t,1),grin?.25:.395,'#522121',.46,.9,movable)
  if(yun&&!grin)pen([[2.09,lipY+.18,.51],[2.46,lipY-.66,.98],[2.24,lipY-1.68,.36],[2.71,lipY-2.12]],.32,'#81232b',.17,.85,movable)
  if(jo)pen([[-10.6,-8.19],[-11.49,-9.22],[-11.85,-10.8]],.32,crease)
  if(bae){
    const metal=new T.MeshStandardMaterial({color:'#b19a6e',metalness:.46,roughness:.32})
    const frame=sculpt(group(head,'Spectacles'))
    const glass=new T.MeshPhysicalMaterial({color:'#aecbd3',roughness:.26,transparent:true,opacity:.085,depthWrite:false})
    for(const s of [-1,1]){
      const wire=(a,d=0)=>[s*(9.83+7.61*sin(a)),.1+6.28*cos(a),22.83-1.32*sin(a)+d]
      frame.oval(9.83*s,.1,22.83,7.45,6.14,.28,glass,0,36).rotation.y=s*.17
      const ring=Array.from({length:65},(_,i)=>wire(i*PI/32))
      frame.line(ring,.29,metal,1,80)
      frame.line([[s*17.35,.28,21.55],[s*19.5,.37,20.86],[s*22.94,.6,8],[s*23.65,1.9,0],[s*23.92,-1.4,-4]],.3,metal)
      frame.oval(s*18,.25,21.45,.8,.57,.4,metal)
      frame.line([wire(-.83,.33),wire(-.53,.33),wire(-.12,.33)],t=>.14*sin(PI*t),'#fffadf')
    }
    frame.line([[-2.34,.41,24],[-1.1,1.31,24.24],[1.1,1.31,24.24],[2.34,.41,24]],.34,metal)
  }
  cut(head,p,section,surface,K)
  return head
}
