import {PI,sin,cos,exp,abs} from './kit.js'
import {cast} from '../../cast/model.js'
import {makeHead} from '../../cast/head.js'
import {compact} from '../../cast/form.js'
import {artwork} from '../world/print.js'

// The emergency crew moved Wang off the chair. Keep the shoes and towel clear.
export function examination(k,m,scene){
  const x=1.43,z=3.62
  const body=k.action(k.group(scene,x,0,z,-.11),104)
  const face=makeHead(body,cast.find(p=>p.id==='wang'),{interview:true})
  face.userData.lids.forEach(close=>close(1))
  face.position.set(-.019,.175,-.686)
  face.rotation.set(-PI/2+.05,.31,.04,'XYZ')
  face.scale.setScalar(.0078)
  compact(face)
  face.traverse(o=>{
    if(!o.isMesh)return
    k.keep(o.geometry);k.keep(o.material)
    if(o.material.map)k.keep(o.material.map)
  })
  k.ball(body,0xae7954,0,.154,-.525,.081,.074,.132)
  k.shade(body,-.019,-.69,.52,.62)
  k.shade(body,0,.13,1.17,2.46)
  const sheet=k.mat(0xe0e2d9,.96,0,{side:2})
  const bell=(x,w)=>exp(-((x/w)**2))
  function drape(u,v){
    const t=u*2-1,a=abs(t),s=v*1.57-.54
    const shoulders=bell(s+.29,.29),hip=bell(s-.1,.2)
    const feet=bell(s-.855,.088)
    const w=.32+.081*shoulders+.043*hip+.018*sin(13*s+2*t)
    const x=t*w+.014*sin(9*s)
    const crest=.172+.12*shoulders+.065*hip+.036*bell(s-.5,.108)+.085*feet
    const folds=.014*sin(27*t+5*s+sin(13*s))+.008*cos(52*t-8*s)+.006*sin(30*s+8*t)
    const knees=bell(s-.59,.37)
    const h=crest*(1-a**3.1)-knees*bell(x,.07)*.052+folds*(.34+a)
    const ends=Math.min(1,v*21+(1-a)**4,(1-v)*10)
    return [x,.006+Math.max(0,h)*ends,s+.024*sin(5*t+v)+.012*sin(11*t+3*v)+.029*a]
  }
  k.surface(body,sheet,88,156,drape)
  k.surface(body,sheet,88,5,(u,v)=>{
    const [x,y,z]=drape(u,.042*v)
    return [x,y+.004+.004*sin(PI*v),z]
  })
  for(const v of [.039,.988])k.curve(body,0xb3b9b3,Array.from({length:81},(_,i)=>drape(i/80,v)),.0015,96,5)
  const report=k.action(k.group(scene,x,.005,z),49)
  report.rotation.set(-PI/2,-.15,0,'YXZ')
  k.box(report,0xad8659,0,0,-.002,.255,.346,.004,.002)
  k.box(report,m.ivory,0,0,.001,.227,.321,.002)
  k.plane(report,artwork(k,49,.227,.321),0,0,.0022,.227,.321)
  k.box(report,m.steel,-.074,.155,.003,.031,.018,.003,.001)
}
