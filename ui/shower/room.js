import {hanger,shelfFinish} from '../world/storage.js'
import {doorway} from '../world/door.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {PI,cos,sin} from './kit.js'

// Metres from the north-west corner of the plan. X east, Z south.
export const door=[6,5.6], turn=[6,3.2], seat=[2.4,3.2]
export const screens=[[4.625,3.445,4.775,5.6],[4.625,3.445,5.76,3.595]]
export const fixtures=[[4.12,4.04,4.63,5.14],[8.18,3.15,8.73,4.83],
  [6.8,0,8.52,.66],[4.9,0,6.06,.66],[2.08,2.88,2.72,3.52],[0,0,3.68,.43]]
export const windows=[[1.20,2.90],[6.3,7.85]]
export function room(k,m,scene){
  const {box,rod,ball,ring,plane,print,shade,group,basic,keep,mat,rnd,batch}=k
  const {steel,chrome,dark,ivory,blue,wood,jade,wall,trim}=m
  const p=group(scene),H=3.28
  plane(p,m.floor,4.5,0,2.8,9,5.6,-PI/2)
  box(p,m.ceiling,4.5,H+.08,2.8,9.22,.16,5.84)
  function side(x,z,l,angle,front=false){
    const g=group(p,x,0,z,angle)
    box(g,trim,0,.073,-.084,l,.158,.172)
    box(g,jade,0,.9,-.085,l,1.5,.17)
    box(g,trim,0,1.7,-.085,l,.1,.17)
    box(g,ivory,0,1.766,.003,l,.032,.021,.005)
    if(!front)box(g,wall,0,2.53,-.085,l+.014,1.50,.17)
    else{
      box(g,wall,0,1.86,-.085,l,.16,.17)
      box(g,wall,0,3.11,-.085,l,.34,.17)
    }
    box(g,wall,0,3.22,0,l,.12,.15,.012)
  }
  side(4.5,0,9,0,true);side(0,2.8,5.6,PI/2);side(9,2.8,5.6,-PI/2)
  side(2.7,5.6,5.4,PI);side(7.8,5.6,2.4,PI)
  box(p,wall,6,2.80,5.69,1.2,.96,.18)
  for(const [a,b] of [[0,1.2],[2.9,6.3],[7.85,9]])box(p,wall,(a+b)/2,2.44,-.085,b-a+.009,1,.17)
  for(const [a,b] of windows){
    let x=(a+b)*.5,l=b-a
    box(p,ivory,x,1.935,-.076,l+.14,.065,.326,.012)
    for(const y of [2,2.91])box(p,blue,x,y,-.055,l,.069,.105,.006)
    for(let u of [a,x,b])box(p,blue,u,2.455,-.055,.055,.94,.119,.005)
    for(let i=0;i<12;i++)rod(p,dark,[a+l*(i+.5)/12,1.96,.039],[a+l*(i+.5)/12,2.98,.039],.014)
    for(const y of [2.19,2.78]){
      box(p,dark,x,y,.043,l+.17,.037,.044,.005)
      for(const X of [a-.05,b+.05])box(p,dark,X,y,.017,.053,.105,.06,.004)
    }
    const glass=mat(0x8db7c8,.21,.32,{opacity:.18,transparent:true,depthWrite:false})
    plane(p,glass,x,2.45,-.123,l,.98)
  }
  const night=basic(0x638598,1.22),lit=basic(0xffd79b,1.5),unlit=basic(0x1b303b)
  box(p,night,3,3,-13,55,24,.08)
  for(let i=0;i<11;i++){
    const x=i*2.6-10,h=4.36+rnd()*1.9
    box(p,basic(0x213848),x,h/2,-9,2.61,h,.8)
    for(let j=0;j<4;j++)for(const y of [1.17,2.83,4.12,5.56]){
      if(y+.3>h)continue
      box(p,rnd()<.22?lit:unlit,x-.975+.65*j,y,-8.55,.48,.5,.06)
      box(p,dark,x-.975+.65*j,y,-8.50,.019,.51,.05)
    }
  }
  for(let i=-4;i<=7;i++){
    rod(p,dark,[i*1.7,0,-4.1],[i*1.7,2.83,-4.1],.034)
    rod(p,dark,[i*1.7,2.83,-4.1],[i*1.7,3.17,-4.36],.024)
  }
  for(let i=0;i<5;i++)rod(p,dark,[-7,2.83+i*.08,-4.1-i*.065],[13,2.83+i*.08,-4.1-i*.065],.008)
  const partition=k.action(group(p),2)
  for(const [x,z,X,Z] of screens){
    const w=X-x,d=Z-z
    box(partition,jade,x+w/2,1.05,z+d/2,w,2.10,d)
    box(partition,trim,x+w/2,.075,z+d/2,w+.006,.15,d+.006)
    box(partition,ivory,x+w/2,2.13,z+d/2,w+.043,w>d?.061:.06,d+.043,.012)
  }
  for(const x of [4.625,5.76])box(partition,steel,x,1.05,3.445,.028,2.10,.028,.005)
  box(partition,steel,4.775,1.05,3.595,.028,2.10,.028,.005)
  box(partition,steel,5.76,1.05,3.595,.028,2.10,.028,.005)
  const s=group(partition,4.78,1.45,3.904,PI/2)
  box(s,ivory,0,0,0,.509,.169,.012,.005)
  print(s,0,0,.007,.496,.157,['미 끄 럼  주 의'],'#edc36a','#492f20')
  for(let i of [-1,1])ball(s,steel,.236*i,0,.009,.009)
  batch(partition)
  box(p,wall,6,3.22,5.6,1.2,.12,.15,.009)
  doorway(k,m,p,door[0],door[1],PI,'2수용동    복도','exit')
  // Overhead services, pipe shoes, conduit and sealed twin tubes.
  for(let i of [0,1]){
    const y=3.04+i*.105
    rod(p,steel,[.06,y,.118],[9,y,.118],.037)
    rod(p,steel,[.11,y,.118],[.11,y,5.6],.037)
    for(let x=.31;x<9;x+=.92){
      box(p,dark,x,y,.059,.028,.102,.131)
      ring(p,dark,x,y,.118,.042,.009,0,PI/2,16)
    }
    for(let z=.42;z<5.6;z+=1.26)box(p,dark,.083,y,z,.16,.103,.03)
  }
  for(let z of [1.1,3.82]){
    box(p,wall,4.5,3.21,z,9,.14,.23,.009)
    rod(p,dark,[0,3.12,z],[9,3.12,z],.011)
  }
  for(const [x,z,on,warm] of [[1.88,1.1,false],[6.15,1.1,true],[2,3.82,true,true],[7.1,3.82,true,true]]){
    for(const a of [-.49,.49])rod(p,steel,[x+a,2.99,z],[x+a,3.15,z],.014)
    box(p,dark,x,3,z,1.43,.086,.25,.018)
    box(p,ivory,x,2.96,z,1.38,.04,.219,.013)
    for(let i of [-1,1]){
      let Z=z+i*.054
      rod(p,on?basic(warm?0xffdda5:0xcfeaff,5):ivory,[x-.61,2.91,Z],[x+.61,2.91,Z],.024)
      for(let h of [-1,1])box(p,blue,x+.62*h,2.92,Z,.04,.086,.076,.009)
    }
  }
  // South wall hooks and hanging cleaning tools.
  for(const [x,l] of [[2.34,3.53],[7.78,1.55]]){
    const h=group(p,x,1.53,5.56,PI)
    box(h,wood,0,0,0,l,.135,.057,.008)
    for(let i=-l/2+.17;i<l/2;i+=.355){
      box(h,steel,i,0,.038,.049,.11,.018,.006)
      for(let y of [-.038,.038])ball(h,dark,i,y,.05,.0048)
      k.curve(h,chrome,[[i,.006,.041],[i,-.019,.103],[i,-.004,.129],[i,.045,.134]],.012,12)
      ball(h,steel,i,.045,.134,.017)
    }
  }
  const tool=group(p,.29,0,4.79,PI/2)
  for(let i of [0,1]){
    const a=i*.41
    rod(tool,i?blue:steel,[a,.063,.007],[a,1.54,-.18],.017)
    box(tool,dark,a,.05,0,.381,.063,.039,.008)
    box(tool,m.rubber,a,.013,0,.39,.026,.029)
    box(tool,steel,a,1.24,-.215,.074,.055,.155)
    shade(tool,a,0,.55,.18)
  }
  // Lockers and changing bench.
  for(let i=0;i<3;i++){
    const x=7.09+.568*i,l=group(p,x,0,.36)
    box(l,dark,0,.998,-.285,.564,1.86,.02)
    for(const side of [-1,1])box(l,blue,side*.273,.998,0,.018,1.86,.59,.003)
    for(const y of [.08,.999,1.916])box(l,blue,0,y,0,.56,.022,.59,.003)
    for(const a of [-1,1])box(l,steel,a*.233,.053,0,.044,.106,.48)
    for(let j=0;j<2;j++){
      const y=.543+.913*j
      const number=i+1+3*(1-j)
      const pivot=k.joint(group(l,.267,y,.32),'locker'+number,'y',Math.PI/2)
      const leaf=group(pivot,-.267,-y,-.32)
      box(l,blue,0,y,-.27,.53,.889,.012)
      rod(l,steel,[-.264,y+.33,-.05],[.264,y+.33,-.05],.012)
      const bottom=j?1.0102:.0912
      shelfFinish(k,l,.519,.545,bottom,number,true)
      if(number===2||number===5)hanger({k,m},l,number===5?.102:-.094,y+.33,-.05,number===5?.88:-.62)
      if(number===4){
        hanger({k,m},l,-.157,y+.33,-.05,1.32)
        hanger({k,m},l,-.09,y+.33,-.05,1.269)
      }
      for(const z of [-.19,.11])box(l,dark,0,bottom+.002,z,.49,.004,.014)
      box(leaf,steel,-.17,y-.03,.273,.064,.156,.013,.005)
      box(leaf,chrome,-.225,y-.024,.266,.10,.024,.012,.003)
      box(leaf,m.panel,0,y,.3,.546,.90,.041,.012)
      for(let q=0;q<5;q++){
        const Y=y+.188+q*.036
        box(leaf,dark,0,Y,.322,.295,.014,.012)
        box(leaf,blue,0,Y+.009,.329,.313,.019,.019,.004).rotation.x=-.48
      }
      box(leaf,dark,-.17,y-.03,.33,.075,.155,.017,.007)
      k.curve(leaf,steel,[[-.17,y-.085,.34],[-.17,y-.071,.384],[-.17,y+.013,.384],[-.17,y+.028,.34]],.009,12)
      ball(leaf,steel,-.17,y+.097,.321,.023,.023,.014)
      print(leaf,0,y+.079,.322,.129,.063,['0'+number])
      for(let h of [-1,1])rod(leaf,steel,[.267,y+.29*h-.049,.32],[.267,y+.29*h+.049,.32],.01)
      batch(pivot)
    }
    shade(l,0,.13,1.05,1.24)
  }
  const bench=group(p,8.45,0,3.99,-PI/2)
  for(let x of [-.65,.65]){
    box(bench,dark,x,.39,0,.06,.063,.49,.006)
    for(let z of [-.174,.174]){
      box(bench,steel,x,.19,z,.05,.38,.05,.006)
      box(bench,dark,x,.019,z,.063,.038,.063,.006)
      shade(bench,x,z,.29,.34)
    }
  }
  for(let i=-1;i<=1;i++){
    box(bench,wood,0,.45,.17*i,1.68,.064,.152,.014,2)
    for(let x of [-.65,.65])ball(bench,steel,x,.482,.17*i,.009,.003,.009)
  }
  shade(bench,0,0,2.31,1.07)
  // Communal wash bowls sit inside one another, leaving most of the bench free.
  const tub=[[0,0],[.122,0],[.132,.005],[.14,.028],[.167,.112],[.179,.116],[.179,.122],[.16,.122],[.133,.029],[.127,.009],[0,.009]]
  const basinShape=new T.LatheGeometry(tub.map(v=>new T.Vector2(...v)),52)
  for(let i=0;i<4;i++){
    const a=group(bench,.549,.482+i*.034,.013)
    const color=[0x8aa49c,0xb9b69a,0x7e99a0,0xaebeba][i]
    k.mesh(a,basinShape,color)
    ring(a,color,0,.118,0,.18,.004,PI/2)
    ring(a,color,0,.01,0,.108,.002,PI/2)
  }
  const utility=group(p,.008,0,5.183,PI/2)
  box(utility,steel,0,1.325,.022,.232,.132,.039,.011)
  k.curve(utility,chrome,[[0,1.318,.021],[0,1.319,.17],[0,1.364,.191]],.013)
  for(let j=0;j<5;j++)ring(utility,0x477a75,0,1.084,.057+.024*j,.228+.009*sin(j),.012,0,0,64)
  k.curve(utility,0x477a75,[[-.227,1.087,.059],[-.235,.621,.098],[-.205,.372,.108],[-.058,.311,.103],[-.044,.197,.082]],.012)
  rod(utility,chrome,[-.046,.186,0],[-.046,.186,.09],.029)
  rod(utility,chrome,[-.046,.186,.09],[-.046,.249,.09],.016)
  k.curve(utility,0x477a75,[[.226,1.087,.155],[.222,.897,.156],[.159,.617,.15]],.012)
  rod(utility,m.brass,[.159,.617,.15],[.139,.543,.15],.019,.009)
  for(let i=0;i<3;i++){
    const g=group(p,1.115+i*.96,1.311,.004)
    for(const s of [-1,1]){
      box(g,steel,s*.118,.07,.007,.035,.163,.013,.006)
      for(let h of [.011,.121])ball(g,chrome,s*.118,h,.016,.006)
    }
    for(let h of [0,.078])k.curve(g,chrome,[[-.152,h,.007],[-.149,h,.125],[-.124,h,.143],[.124,h,.143],[.149,h,.125],[.152,h,.007]],.005)
    for(let j=-4;j<=4;j++)k.curve(g,steel,[[j*.031,.009,.008],[j*.031,0,.131],[j*.031,.079,.146]],.003,9,6)
    if(i!==1){
      const a=group(g,i?.047:-.061,.006,.064)
      box(a,i?0x9eb5ab:ivory,0,.093,0,.117,.187,.084,.027,3)
      rod(a,dark,[0,.182,0],[0,.207,0],.027)
      box(a,ivory,0,.222,.025,.024,.027,.086,.007)
      print(a,0,.092,.0425,.084,.072,[i?'샴푸':'세정제','공용'],'#e2e0c9','#29594f')
    }
  }
  condensate(k,m,p)
  services(k,m,p)
  batch(p)
  wetFloor(k,m,scene)
  // Two actual lengths laid along the measured route, starting at the sill.
  const ticks=k.texture(1024,96,(c,w,h)=>{
    c.fillStyle='#ffcc4e';c.fillRect(0,0,w,h)
    c.fillStyle='#1c1910';c.font='bold 36px sans-serif'
    for(let i=0;i<60;i++){
      c.fillRect(w*i/60,0,3,i%10===0?90:i%5===0?44:22)
      if(i%10===0)c.fillText(i,w*i/60+6,77)
    }
  })
  for(const [i,length] of [door[1]-turn[1],turn[0]-seat[0]].entries()){
    const tape=k.action(group(scene,...(i?[turn[0],.007,turn[1]]:[door[0],.008,door[1]]),i?0:-PI/2),'tape'+i)
    const map=keep(ticks.clone());map.repeat.x=length/.6
    plane(tape,mat(0xffffff,.48,0,{map}),-length/2,0,0,length,.044,-PI/2)
    box(tape,dark,-length,.025,0,.083,.049,.061,.009)
    print(tape,-length+.15,.004,0,.193,.066,[length.toFixed(1)+' m'],'#ffcc4e','#121212',0,-PI/2)
    tape.visible=false
  }
}

function wetFloor(k,m,scene){
  const mirror=k.keep(new Reflector(k.keep(new T.PlaneGeometry(9,5.6)),{
    textureWidth:768,textureHeight:448,multisample:0,clipBias:.0004
  }))
  mirror.camera.layers.set(1)
  mirror.position.set(4.5,.0007,2.8);mirror.rotation.x=-PI/2
  const mat=mirror.material
  mat.uniforms.stain={value:m.noise}
  mat.vertexShader='varying vec3 pos;\n'+mat.vertexShader.replace('vUv =','pos=(modelMatrix*vec4(position,1.)).xyz; vUv =')
  mat.fragmentShader='varying vec3 pos; uniform sampler2D stain;\n'+mat.fragmentShader.replace(/vec4 base =[\s\S]*?#include <tonemapping_fragment>/,`
    vec2 tuv=vUv.xy/vUv.w;
    vec3 a=texture2D(stain,pos.xz*.26).rgb,b=texture2D(stain,pos.xz*1.4).rgb;
    float water=smoothstep(.53,.57,a.r*.83+b.r*.21+.072*(1.-smoothstep(.7,2.,pos.z)));
    vec2 edge=abs(fract(pos.xz*5.)-.5);
    float tile=smoothstep(.001,.043,.5-max(edge.x,edge.y));
    vec2 warp=(b.rg-.5)*mix(.014,.002,water)+(a.rb-.5)*.009;
    vec3 reflected=texture2D(tDiffuse,tuv+warp).rgb;
    float facing=normalize(cameraPosition-pos).y;
    float mask=(.085+.28*water)*(.42+.58*tile)*(.28+pow(1.-facing,2.)*1.8);
    gl_FragColor=vec4(reflected,mask);
    #include <tonemapping_fragment>`)
  mat.transparent=true;mat.depthWrite=false;mirror.renderOrder=-3
  scene.add(mirror)
}

// West wall. The rail continues past the edge of the wet zone.
function services(k,m,p){
  const {group,box,rod,ball,ring,curve,texture,mat,plane}=k
  const {dark,ivory,steel,blue,chrome}=m
  const wall=group(p,0,0,2.71,PI/2)
  curve(wall,chrome,[[-1.26,.818,0],[-1.26,.818,.092],[-1.21,.818,.118],[-.7,.818,.118],[.94,.818,.118],[1.89,.818,.118],[1.94,.818,.085],[1.94,.818,0]],.026,64,18)
  for(let x of [-1.26,-.25,.87,1.94]){
    rod(wall,steel,[x,.818,0],[x,.818,.034],.07,.057,32)
    rod(wall,chrome,[x,.818,.025],[x,.818,.117],.021)
    for(let i=0;i<3;i++){
      const a=i*PI*2/3
      ball(wall,dark,x+.042*cos(a),.818+.042*sin(a),.034,.005,.005,.003)
    }
  }
  const vent=group(wall,.996,2.394,.018)
  box(vent,blue,0,0,0,.736,.736,.061,.02)
  box(vent,dark,0,0,.032,.659,.659,.027,.012)
  ring(vent,steel,0,0,.059,.302,.013)
  for(let n=0;n<5;n++){
    const rotor=group(vent,0,0,.081)
    rotor.rotation.z=n*2*PI/5
    const blade=ball(rotor,blue,.169,0,0,.123,.069,.016,24)
    blade.rotation.set(.46,0,.27)
  }
  for(let n=1;n<=10;n++)ring(vent,steel,0,0,.136,n*.03,.0029,0,0,52)
  for(let n=0;n<8;n++){
    const a=n*PI/4
    rod(vent,steel,[0,0,.139],[.3*cos(a),.3*sin(a),.139],.0035,.0035,6)
  }
  rod(vent,steel,[0,0,.043],[0,0,.15],.065,.06,32)
  for(let x of [-.337,.337])for(let y of [-.337,.337])ball(vent,steel,x,y,.036,.009)
  curve(vent,dark,[[-.34,.21,.004],[-.54,.21,.004],[-.58,.23,.004],[-.58,.57,.004],[-.58,.76,.106]],.012)
  const rules=group(wall,-.57,1.415,.019)
  box(rules,steel,0,0,0,.634,.43,.026,.011)
  const enamel=texture(1024,668,(c,w,h)=>{
    c.fillStyle='#e4e1cc';c.fillRect(0,0,w,h)
    c.fillStyle='#164942';c.fillRect(0,0,w,148)
    c.fillStyle='#f4eed8';c.font='79px ChosunGu,sans-serif'
    c.fillText('공동 샤워실 이용 수칙',85,102)
    c.fillStyle='#1b3637';c.font='600 50px "Apple SD Gothic Neo",sans-serif'
    const lines=['물기가 있는 곳에서는 천천히 걸으세요.','사용한 수건은 반납함에 넣으세요.','마지막 조는 바닥의 물기를 걷어 주세요.']
    for(const [i,line] of lines.entries()){
      c.fillRect(53,216+i*109,13,13)
      c.fillText(line,87,240+i*109,880)
    }
    c.fillRect(46,522,929,3);c.font='52px ChosunGu,sans-serif'
    c.textAlign='center';c.fillText('백 암 교 도 소     2 수 용 동',512,617)
  })
  plane(rules,mat(0xffffff,.41,.03,{map:enamel}),0,0,.0133,.615,.41)
  for(const x of [-.291,.291])for(const y of [-.188,.188])ball(rules,chrome,x,y,.014,.006,.006,.003)
  // East wall clock shows the investigator's arrival time, 20:00.
  const clock=group(p,8.998,2.347,3.94,-PI/2)
  rod(clock,dark,[0,0,0],[0,0,.089],.264,.255,64)
  rod(clock,ivory,[0,0,.082],[0,0,.091],.237,.237,64)
  ring(clock,steel,0,0,.091,.245,.008,0,0,64)
  const dial=texture(512,512,(c,w,h)=>{
    c.fillStyle='#ece8d3';c.fillRect(0,0,w,h)
    c.fillStyle='#162926';c.font='bold 45px sans-serif';c.textAlign='center';c.textBaseline='middle'
    for(let n=1;n<=12;n++)c.fillText(n,256+208*sin(n*PI/6),256-208*cos(n*PI/6))
  })
  const numbers=mat(0xffffff,.56,0,{map:dial})
  k.mesh(clock,new T.CircleGeometry(.198,64),numbers,0,0,.092)
  for(let i=0;i<60;i++){
    const angle=i*PI/30
    box(clock,dark,.215*sin(angle),.215*cos(angle),.092,i%5?.002:.007,i%5?.011:.025,.002).rotation.z=-angle
  }
  rod(clock,dark,[0,0,.096],[0,.193,.096],.005)
  rod(clock,dark,[0,0,.099],[-.112,-.0647,.099],.008)
  ball(clock,m.brass,0,0,.106,.014)

}

// Condensation stays on the cold glass and the tile underneath each riser.
// Small beads share one instanced mesh and do not affect picking or shadows.
function condensate(k,m,p){
  const drops=k.mat(0xa3c5c4,.116,.39,{transparent:true,opacity:.46,depthWrite:false})
  const beads=k.keep(new T.InstancedMesh(k.keep(new T.SphereGeometry(1,7,5)),drops,1100))
  let seed=817
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const bead=new T.Object3D()
  for(let i=0;i<1100;i++){
    const glass=i<480,row=i%4
    const x=glass?1.24+rand()*1.61:.64+.96*row+(rand()-.5)*.77
    const y=glass?1.988+rand()**2*.84:.21+rand()*1.39
    const r=.0012+rand()**4*.004
    bead.position.set(x,y,glass?-.122:.0004)
    bead.scale.set(r,r*(1.06+.86*rand()),r*.74)
    bead.updateMatrix();beads.setMatrixAt(i,bead.matrix)
  }
  beads.raycast=()=>{}
  p.add(beads)
  for(const x of [3.91,4.08]){
    for(const y of [.69,1.77,2.804]){
      k.rod(p,m.steel,[x,y-.049,.082],[x,y+.049,.082],.043,.043,8)
      for(const s of [-1,1])k.ring(p,m.brass,x,y+s*.039,.082,.043,.004,PI/2)
      k.box(p,m.dark,x,y,.012,.126,.139,.021,.007)
      k.rod(p,m.steel,[x,y,0],[x,y,.071],.024)
      for(const s of [-1,1])k.rod(p,m.chrome,[x+s*.047,y,.023],[x+s*.047,y,.032],.008,.008,6)
    }
  }
  const strip=k.group(p,5.48,1.912,.104)
  k.box(strip,m.blue,0,0,-.041,.974,.123,.125,.021)
  k.rod(strip,k.basic(0xbdeaff,3),[-.438,-.03,.025],[.438,-.03,.025],.031)
  for(const s of [-1,1])k.box(strip,m.steel,.448*s,-.024,.03,.046,.086,.094,.008)
  for(let j=-7;j<=7;j++){
    const x=j*.057
    k.curve(strip,m.dark,[[x,-.058,-.036],[x,-.075,.048],[x,-.047,.071],[x,.016,.061],[x,.021,.007]],.0025,11,5)
  }
  k.rod(strip,m.steel,[0,0,-.081],[0,1.154,-.081],.012)
}
