import {outlet} from './water.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import * as T from 'three'
import {PI,sin,cos} from './kit.js'

export function showers(k,m,scene){
  const {group,rod,curve,box,ball,ring,print,mat,rnd,batch,plane,texture}=k
  const {steel,dark,chrome,brass}=m
  const run=group(scene)
  for(let y of [.24,.39]){
    rod(run,steel,[0,y,.082],[3.76,y,.082],.029)
    for(let x=.16;x<3.79;x+=.48){
      ring(run,dark,x,y,.082,.032,.006,0,PI/2)
      box(run,dark,x,y,.032,.02,.064,.068)
    }
  }
  curve(run,steel,[[3.76,.39,.082],[3.87,.39,.082],[3.91,.46,.082],[3.91,2.93,.082],[3.91,3.05,.116]],.029)
  curve(run,steel,[[3.76,.24,.082],[4.02,.24,.082],[4.08,.29,.082],[4.08,3.04,.082],[4.08,3.16,.116]],.029)
  const residue=mat(0xffffff,1,0,{transparent:true,opacity:.68,depthWrite:false,map:texture(256,256,c=>{
    for(let i=0;i<1900;i++){
      const a=rnd()*6.28,r=94+18*sin(a*4)*rnd()+30*rnd()
      c.fillStyle=rnd()<.61?'#ece7c16b':'#79492c82'
      c.fillRect(128+cos(a)*r,128+sin(a)*r,2*rnd()+1,3*rnd()+1)
    }
  })})
  for(let i=0;i<4;i++){
    const g=group(run,.64+i*.96,0,0)
    const id='shower'+i
    if(i!==1)outlet(k,g,id)
    k.action(g,i===1?7:id)
    for(const s of [-1,1]){
      const x=s*.126
      const y=s<0?.39:.24
      rod(g,steel,[x,y,.082],[x,.978,.082],.016)
      for(let Y of [y,.78,.924])rod(g,brass,[x,Y-.028,.082],[x,Y+.028,.082],.024,.024,8)
      rod(g,steel,[x,.986,0],[x,.986,.17],.024)
      rod(g,chrome,[x,.986,0],[x,.986,.028],.072,.044,36)
      if(i!==1)plane(g,residue,x,.986,.001,.17,.17)
      rod(g,brass,[x,.986,.144],[x,.986,.192],.046,.046,6)
      const knob=i===1?g:group(k.joint(group(g,x,.986,0),id+(s<0?'Hot':'Cold'),'z',s*1.65),-x,-.986,0)
      rod(knob,chrome,[x,.986,.179],[x,.986,.243],.055,.059,32)
      for(let n=0;n<24;n++){
        const a=n*PI/12
        rod(knob,steel,[x+.055*cos(a),.986+.055*sin(a),.191],[x+.057*cos(a),.986+.057*sin(a),.237],.003,.003,6)
      }
      rod(knob,s===1?'#326494':'#a33b2c',[x,.986,.243],[x,.986,.246],.027,.027,28)
      ball(knob,steel,x,.986,.246,.009,.009,.003)
      box(knob,m.ivory,x,1.025,.246,.004,.015,.003)
      if(i!==1)batch(knob.parent)
    }
    rod(g,chrome,[-.147,.986,.155],[.147,.986,.155],.034,.034,32)
    curve(g,steel,[[0,.986,.155],[0,1.12,.13],[0,1.4,.118],[0,2.067,.118],[0,2.187,.157],[0,2.22,.29],[0,2.164,.423]],.015,40,16)
    for(let y of [1.043,1.42,1.8]){
      rod(g,chrome,[0,y,.128],[0,y+.049,.128],.021)
      if(y>1.1){
        rod(g,dark,[0,y,0],[0,y,.125],.012)
        rod(g,steel,[0,y,.002],[0,y,.026],.042,.031)
      }
    }
    const h=group(g,0,2.16,.42)
    h.rotation.x=-.454
    rod(h,chrome,[0,.021,0],[0,-.067,0],.023,.097,40)
    rod(h,dark,[0,-.065,0],[0,-.076,0],.094,.094,40)
    ring(h,steel,0,-.071,0,.096,.006,PI/2)
    for(let n=0;n<3;n++)for(let j=0;j<8*(n+1);j++){
      const a=j*PI/(4*(n+1)),r=.023*(n+1)
      ball(h,m.ivory,r*cos(a),-.077,r*sin(a),.0034,.0016,.0034,7)
    }
    if(i===1){
      const t=group(g,0,1.011,.253)
      k.action(t,'notice');t.rotation.z=-.13
      box(t,'#dba82e',0,0,0,.438,.124,.009,.004)
      print(t,0,0,.005,.432,.121,['온수 조절 불량    사용 금지','시설 접수  42호'],'#ffc333','#36210c')
      for(const s of [-1,1])curve(t,'#daa82f',[[s*.214,0,0],[s*.218,0,-.045],[s*.181,0,-.123],[s*.13,0,-.142]],.014,13)
    }
    batch(g)
  }
  for(let i=0;i<3;i++){
    const x=1.115+i*.96
    box(run,steel,x,.871,.103,.236,.022,.195,.008)
    for(let t=-3;t<=3;t++)box(run,dark,x+t*.026,.883,.106,.009,.003,.139)
  }
  // Recessed channel, grate handle, chain to wall eye.
  box(run,dark,2.02,.004,1.437,3.68,.008,.064)
  for(let i=0;i<124;i++)box(run,steel,.187+i*.0297,.009,1.437,.018,.011,.063)
  const g=group(run,1.09,0,.752)
  box(g,steel,0,.006,0,.321,.012,.321,.006)
  box(g,dark,0,.012,0,.286,.006,.286)
  for(let i=-6;i<=6;i++)box(g,chrome,i*.0218,.016,0,.011,.012,.276,.002)
  for(let s of [-1,1])for(let t of [-1,1])ball(g,brass,.149*s,.012,.149*t,.006,.002,.006)
  curve(g,steel,[[-.054,.022,-.084],[-.054,.038,-.084],[0,.04,-.084],[.054,.038,-.084],[.054,.021,-.084]],.005)
  ring(g,dark,0,.088,-.723,.027,.005,0,PI/2)
  box(g,steel,0,.088,-.742,.064,.064,.021,.005)
  for(let i=0;i<=38;i++){
    const v=i/38
    ring(g,steel,.034*sin(v*PI),.012+.03*Math.max(0,1-v*6)+.065*v**12,-.085-.613*v,i%2?.011:.012,.002,PI*(i%2)/2,PI/2*(1-i%2),16)
  }
  for(let i=0;i<23;i++){
    const x=.037+rnd()*.024,z=-.084+rnd()*.016,a=rnd()*2*PI
    // Frayed loops caught against the bent end of the handle.
    const points=Array.from({length:8},(_,j)=>{
      const t=j/7,r=.005+.01*t
      return [x+r*cos(a+4*t),.023+.003*t+(.004+i%6*.0015)*sin(PI*t),z+r*sin(a+4*t)]
    })
    curve(g,[0x31597b,0x4e85a9,0x679abd,0x254579][i%4],points,i%3?.00062:.00032,14,5)
  }
  for(let i=0;i<5;i++){
    let x=.034*rnd()
    curve(g,'#221c17',[[x-.078+rnd()*.058,.023,.088*rnd()],[x-.044+.06*rnd(),.023,.053*rnd()],[x+.009+.028*rnd(),.024,-.075],[x+.047*rnd(),.024,-.085-.054*rnd()]],.00048,20,5)
  }
  k.action(g,8);batch(g);batch(run)
}
export function sink(k,m,scene){
  const {group,box,rod,curve,ring,ball,surface,shade,mat,rnd,batch}=k
  const g=group(scene,5.48,0,0)
  for(const s of [-1,1]){
    box(g,m.steel,.416*s,.616,.257,.04,.042,.507)
    rod(g,m.steel,[.416*s,.306,0],[.416*s,.609,.475],.019)
    rod(g,m.steel,[s*.168,.79,.132],[s*.168,.37,.132],.012)
    rod(g,m.steel,[s*.168,.37,.14],[s*.168,.37,0],.015)
    rod(g,m.brass,[s*.168,.37,0],[s*.168,.37,.044],.041,.026)
  }
  curve(g,m.steel,[[0,.67,.353],[0,.38,.353],[0,.31,.281],[0,.33,.18],[0,.43,.14],[0,.43,0]],.036)
  box(g,m.porcelain,0,.736,.091,1.16,.212,.182,.021,3)
  box(g,m.porcelain,0,.734,.608,1.16,.216,.105,.021,3)
  for(let s of [-1,1])box(g,m.porcelain,s*.5,.734,.368,.16,.216,.411,.02,3)
  box(g,m.porcelain,0,.645,.36,.981,.055,.489,.026)
  surface(g,m.porcelain,92,22,(u,v)=>{
    const a=-u*2*PI,t=.04+.96*v
    const edge=x=>Math.sign(x)*Math.pow(Math.abs(x),.46)
    return [.427*t*edge(cos(a)),.679+.163*t**6,.366+.194*t*edge(sin(a))]
  })
  rod(g,m.chrome,[0,.675,.366],[0,.685,.366],.051)
  rod(g,m.dark,[0,.684,.366],[0,.686,.366],.034)
  outlet(k,g,'sink',true)
  const spout=k.action(group(g),'sink')
  curve(spout,m.chrome,[[0,.834,.101],[0,1.074,.101],[0,1.125,.154],[0,1.125,.263],[0,1.087,.284]],.021,32,16)
  for(let s of [-1,1]){
    const knob=k.joint(group(g,.168*s,.929,.111),'sink'+(s<0?'Hot':'Cold'),'y',-s*1.44)
    rod(knob,m.steel,[0,-.087,0],[0,0,0],.028)
    rod(knob,m.chrome,[0,-.001,0],[0,.004,0],.044)
    rod(knob,m.chrome,[0,0,0],[.062*s,0,-.03],.012)
    rod(knob,s<0?'#a33b2c':'#326494',[0,.004,0],[0,.005,0],.011)
    batch(knob)
  }
  box(g,m.blue,0,1.475,.029,1.13,.712,.052,.013)
  // Dull safety mirror. Secondary views never request another reflected pass.
  const mirror=k.keep(new Reflector(k.keep(new T.PlaneGeometry(1.08,.671)),{
    textureWidth:640,textureHeight:384,multisample:0,clipBias:.0008
  }))
  mirror.camera.layers.set(1)
  mirror.position.set(0,1.475,.06)
  mirror.material.fragmentShader=mirror.material.fragmentShader.replace(
    'vec4 base = texture2DProj( tDiffuse, vUv );',
    `vec2 q=vUv.xy/vUv.w;
     vec2 px=vec2(.002,.0033);
     vec4 sum=texture2D(tDiffuse,q)*.32;
     for(int i=0;i<6;i++){
        float theta=float(i)*1.047;
        sum+=texture2D(tDiffuse,q+px*vec2(sin(theta),cos(theta)))*.113;
     }
     vec4 base=sum*.58+vec4(.044,.068,.073,0.);`
  ).replace('blendOverlay( base.rgb, color )','base.rgb')
  const render=mirror.onBeforeRender
  mirror.onBeforeRender=(renderer,scene,eye,...args)=>{
    if(eye.position.y<0)return
    for(const o of scene.children)if(o.isReflector)o.visible=false
    render(renderer,scene,eye,...args)
    for(const o of scene.children)if(o.isReflector)o.visible=true
  }
  g.add(mirror)
  for(let s of [-1,1])for(let t of [-1,1])ball(g,m.chrome,s*.505,1.475+t*.31,.059,.009,.009,.004)
  shade(g,0,.36,1.82,1.22)
  const a=group(g,.485,.843,.383,-1.43)
  k.action(a,5)
  shade(a,0,0,.291,.171,.001)
  const pp=mat(0xb1d8d8,.29,0,{transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide})
  box(a,pp,0,.008,0,.194,.016,.118,.008,3)
  for(let s of [-1,1]){
    box(a,pp,s*.094,.022,0,.006,.039,.117,.003)
    box(a,pp,0,.022,.057*s,.187,.039,.006,.003)
  }
  for(const side of [-1,1]){
    box(a,pp,side*.094,.059,0,.005,.043,.117,.002)
    box(a,pp,0,.059,side*.057,.187,.043,.005,.002)
  }
  const lid=k.joint(group(a,0,.082,-.057),'lid','x',-.31,PI/2)
  box(lid,pp,0,.052,0,.194,.11,.009,.004,3)
  const suds=mat(0xfff9e4,.9,0,{opacity:.68,transparent:true})
  for(let i=0;i<68;i++){
    const x=.004+rnd()*.07,y=.01+rnd()*.038
    ring(lid,suds,x,y,.0056,.0005+.003*rnd(),.00032,0,0,12)
  }
  box(a,mat(0xf4cd88,.36),0,.043,0,.147,.058,.083,.022,4)
  const soap=mat(0xffedc3,.48,0,{side:T.DoubleSide})
  const sliver=group(a,.012,.071,0,.124)
  surface(sliver,soap,56,10,(u,v)=>{
    const t=u*2*PI
    const f=(1+.07*sin(5*t)+.04*cos(7*t))*Math.sin(v*1.98)
    return [.052*cos(t)*f,.009*(1-v*v)+.001*sin(5*t)*v,.028*sin(t)*f]
  })
  for(let i=0;i<34;i++){
    const x=(rnd()-.5)*.12
    ball(a,soap,x,.071,.032*(rnd()>.5?1:-1),rnd()*.0018,.001,rnd()*.0017,7)
  }
  batch(g)
}
