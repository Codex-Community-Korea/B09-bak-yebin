import * as T from 'three'
import {PI,cos,sin} from '../shower/kit.js'
// The channels, scuffs and inventory ink wrap with the leather as it turns.
function ballSkin(k,m,basketball){
  const map=k.texture(1536,768,(c,w,h)=>{
    c.fillStyle=basketball?'#b86230':'#e6e1cf';c.fillRect(0,0,w,h)
    if(basketball){
      for(let j=0;j<99;j++)for(let i=0;i<192;i++){
        const x=(i+.5*(j%2))*8+k.rnd(),y=8*j+k.rnd()
        c.beginPath();c.arc(x,y,3,0,2*PI)
        c.fillStyle=k.rnd()<.5?'#ffa66945':'#6e260946';c.fill()
      }
      c.strokeStyle='#30231c';c.lineWidth=10
      for(const a of [0,-1,1]){
        c.beginPath()
        for(let x=0;x<=w;x+=4)c.lineTo(x,384+a*(99+137*sin(2*PI*x/w)**2))
        c.stroke()
      }
      c.fillStyle='#2b211d'
      for(const x of [192,576,960,1344])c.fillRect(x-5,0,10,h)
      c.font='41px ChosunGu,sans-serif';c.textAlign='center';c.fillText('2동 공용 3호',384,491,263)
      c.font='23px ChosunGu,sans-serif';c.fillText('백암교도소',384,534)
    }else{
      for(let i=-1;i<7;i++){
        c.beginPath()
        for(let y=0;y<=h;y+=4)c.lineTo(i*256+93*sin(y*PI/h),y)
        for(let y=h;y>=0;y-=4)c.lineTo(i*256+85+93*sin(y*PI/h),y)
        c.closePath();c.fillStyle=i%2?'#456b85':'#c2a453';c.fill()
        c.strokeStyle='#786d59';c.lineWidth=4;c.stroke()
        c.beginPath()
        for(let y=0;y<=h;y+=4)c.lineTo(i*256+171+93*sin(y*PI/h),y)
        c.stroke()
      }
    }
    for(let i=0;i<4500;i++){
      c.fillStyle=i%2?'#ece5c538':'#49270e30'
      c.fillRect(k.rnd()*w,k.rnd()*h,1+k.rnd()*7,1+k.rnd()*2)
    }
  })
  return k.mat(0xffffff,.77,0,{map,bumpMap:basketball?map:m.noise,bumpScale:.001})
}

export function yard(b){
  const {k,m,scene,root,trim,poses,gate,prop,loose,block,chair,desk,zone,basin,board,clip,spot,light}=b
  const {box,group,rod,ring,curve,print,ball,mat,shade}=k
  zone(0,0,11,21.6)
  const paint=mat(0xe1d8bb,.78),court=m.arch(0x4f716c,0,'floor'),rust=m.arch(0x96563e,0,'floor')
  box(root,court,6.43,.002,10.99,7.21,.004,13.8)
  for(const x of [2.84,10])box(root,paint,x,.006,10.99,.048,.003,13.81)
  for(const z of [4.12,10.99,17.86])box(root,paint,6.43,.006,z,7.2,.003,.042)
  ring(root,paint,6.43,.008,10.99,1.045,.013,PI/2,0,88)
  for(const s of [-1,1]){
    const g=group(root,6.43,0,10.99+s*6.87,s===1?PI:0)
    box(g,rust,0,.006,1.446,2.62,.004,2.848)
    ring(g,paint,0,.009,2.874,1.31,.017,PI/2,0,96)
    box(g,paint,0,.01,2.875,2.62,.002,.043)
    for(let a of [-1,1]){
      box(g,paint,a*1.31,.009,1.443,.038,.002,2.899)
      for(let i=0;i<4;i++)box(g,paint,a*1.346,.008,.837+i*.423,.146,.003,.036)
    }
    for(let j=0;j<72;j++){
      const a=(j+.5)*PI/72
      box(g,paint,3.59*cos(a),.009,3.59*sin(a),.159,.003,.038).rotation.y=PI/2-a
    }
    box(g,trim,0,.022,-.453,.379,.044,.374,.014)
    for(const x of [-.141,.141])for(const z of [-.14,.14])rod(g,m.steel,[x,.044,z-.453],[x,.074,z-.453],.019,.019,6)
    box(g,0x3e6972,0,.915,-.452,.285,1.7,.273,.044,3)
    for(const y of [.206,.907,1.535])box(g,trim,0,y,-.452,.293,.049,.279,.029)
    for(const s of [-1,1]){
      rod(g,m.steel,[0,3.02,-.453],[s*.579,3.031,.488],.032)
      box(g,trim,s*.58,3.36,.467,.046,.936,.033)
    }
    rod(g,trim,[0,0,-.453],[0,3.43,-.453],.085)
    curve(g,m.steel,[[0,2.686,-.452],[0,3.32,.238],[0,3.32,.47]],.052)
    box(g,m.ivory,0,3.371,.51,1.814,1.079,.072,.02)
    box(g,trim,0,3.243,.549,.707,.526,.009)
    box(g,m.ivory,0,3.243,.555,.64,.453,.009)
    ring(g,0xca4c21,0,3.043,.827,.228,.014,PI/2)
    box(g,0xad401e,0,3.043,.594,.158,.058,.116)
    for(let i=0;i<12;i++){
      for(const side of [-1,1]){
        const a=i*PI/6,q=a+side*.831
        curve(g,m.ivory,[[.228*cos(a),3.041,.827+.228*sin(a)],[.138*cos(a+.43*side),2.859,.827+.138*sin(a+.43*side)],[.142*cos(q),2.608,.827+.142*sin(q)]],.003,9,5)
      }
    }
    block(6.43,10.99+s*7.323,.38,.38)
  }
  const fence=k.texture(128,128,c=>{
    c.lineWidth=4;c.strokeStyle='#aab8b6';c.beginPath();c.moveTo(0,0);c.lineTo(128,128);c.moveTo(128,0);c.lineTo(0,128);c.stroke()
  })
  for(const [x,z,len,a] of [[0,0,11,0],[11,21.6,11,PI],[0,21.6,21.6,PI/2],[11,0,21.6,-PI/2]]){
    const g=group(root,x,0,z,a)
    box(g,m.wall,len/2,.455,-.094,len,.91,.19)
    const map=k.keep(fence.clone());map.repeat.set(len*6,24)
    k.plane(g,mat(0x8ca7b6,.42,.44,{map,alphaTest:.32,side:T.DoubleSide}),len/2,2.86,-.038,len,4.04)
    for(let j=0;j<len;j+=1.91){
      rod(g,m.steel,[j,0,0],[j,4.957,0],.043)
      rod(g,trim,[j,4.78,0],[j,5.415,.22],.031)
    }
    const levels=len>12?3:2,h=levels*2.86+.34
    box(g,0x47535a,len/2,h/2,-5.37,len+11,h,1.06).castShadow=false
    box(g,trim,len/2,h,-5.22,len+11,.25,1.35).castShadow=false
    for(let y=0;y<levels;y++){
      const base=y*2.86
      box(g,0x657278,len/2,base+.12,-4.801,len+10,.226,.18).castShadow=false
      for(let j=-3.5;j<len+4.9;j+=2.49){
        const lit=k.rnd()>.35
        const pane=lit?k.basic(k.rnd()>.5?0xebcc9c:0xbad1cb,.27+.28*k.rnd()):trim
        box(g,trim,j,base+1.759,-4.817,1.68,1.316,.097).castShadow=false
        box(g,pane,j,base+1.774,-4.759,1.515,1.161,.027).castShadow=false
        box(g,0x78848a,j,base+1.093,-4.74,1.789,.096,.268).castShadow=false
        for(let a=-3;a<=3;a++)box(g,trim,j+a*.19,base+1.756,-4.717,a?.027:.074,1.248,.029).castShadow=false
        box(g,trim,j,base+1.941,-4.717,1.544,.066,.041).castShadow=false
      }
    }
    for(let j=0;j<len;j+=7.47)rod(g,trim,[j,0,-4.626],[j,h,-4.626],.071).castShadow=false
    for(const y of [.914,2.94,4.861,5.12,5.31])rod(g,m.steel,[0,y,y>5?.17:0],[len,y,y>5?.17:0],.018)
  }
  gate(11,7.24,-PI/2,'2수용동 복도',1,true)
  board(26,10.908,1.572,8.664,.977,.792,{yaw:-PI/2})
  const rail=prop(28,0,0,0,{pose:[[1.125,1.284,1.161],[1.012,.742,6.56],66]})
  for(const [x,h] of [[.62,.742],[1.32,.947]]){
    rod(rail,m.chrome,[x,h,.789],[x,h,20.793],.028)
    for(let j=0;j<=16;j++){
      const z=.79+j*1.25
      rod(rail,m.steel,[x,.02,z],[x,h,z],.022)
      rod(rail,m.dark,[x,0,z],[x,.046,z],.078)
      if(x>1)box(rail,paint,1.612,.006,z,.291,.006,.051)
    }
    block(x,10.79,.05,20.08)
  }
  for(const n of [0,10,20])print(rail,2.04,.012,n+.79,.667,.223,[n===20?'20 m  반환점':n+' m'],'#535c54','#fff8e8',0,-PI/2)
  desk(5.468,1.158,2.938,.496,.434)
  const seat=chair(4.786,2.441,0,25)
  poses[25]=[[4.9,1.03,3.84],[5.028,.527,2.27],51]
  print(seat,0,.812,-.208,.326,.089,['일어설 때 난간 이용'])
  for(let x of [3.61,7.54])for(let z of [.624,3.194]){
    rod(root,m.steel,[x,0,z],[x,2.51,z],.039)
    block(x,z,.084,.084)
  }
  for(let j=0;j<12;j++)k.surface(root,mat(j%2?0x476c65:0xc3b78c,.91,0,{side:T.DoubleSide}),5,22,(u,v)=>[3.426+(j+u)*.363,2.476+.238*sin(v*PI)-.04*sin(u*PI),.44+v*2.97])
  desk(9.399,1.413,1.612,.821)
  chair(9.393,2.392,PI)
  clip(29,9.395,.834,1.434)
  // The wash station sits forward of the fence, with a service chase and jug shelf.
  const wash=basin(4.029,20.911,PI)
  block(4.029,21.25,1.05,.68)
  box(wash,m.wall,0,.456,-.342,1.055,.912,.687,.012)
  box(wash,m.steel,0,.921,-.34,1.089,.032,.695,.009)
  for(const s of [-1,1]){
    rod(wash,m.steel,[s*.315,.01,.48],[s*.315,.65,.48],.022)
    box(wash,trim,s*.315,.015,.48,.092,.029,.092,.004)
    rod(wash,m.chrome,[s*.167,.641,.102],[s*.167,.481,.102],.012)
    rod(wash,m.chrome,[s*.167,.481,.102],[s*.167,.481,-.02],.012)
  }
  for(let j=0;j<5;j++)box(wash,m.steel,0,.951,-.095-.12*j,.99,.032,.053,.005)
  const grate=prop(30,4.029,0,20.15,{pose:[[4.99,1.28,18.782],[4.03,.439,20.37],47]})
  box(grate,m.dark,0,.013,0,.561,.024,.302)
  for(let i=-10;i<=10;i++)box(grate,m.steel,i*.026,.029,0,.014,.015,.29)
  for(let i=0;i<25;i++)rod(grate,0x879347,[.103,.04,.012],[.10+k.rnd()*.184-.09,.048+.06*k.rnd(),.118*k.rnd()],.003,.0005)
  print(grate,0,.732,.139,.662,.105,['수건 빨지 마세요'],'#305b53','#eadcb7',PI)
  const rack=group(root,8.81,0,19.783,PI)
  block(8.81,19.783,2.44,.768)
  for(const y of [.17,.652])box(rack,m.blue,0,y,0,2.446,.042,.785)
  for(let s of [-1,1])for(let z of [-.35,.35])rod(rack,m.steel,[s*1.182,0,z],[s*1.182,1.177,z],.026)
  for(let j=0;j<16;j++)rod(rack,m.steel,[-1.14+j*.15,.17,-.35],[-1.14+j*.15,1.13,-.35],.009)
  for(const y of [.327,.793]){
    rod(rack,m.chrome,[-1.182,y,.35],[1.182,y,.35],.018)
    for(const s of [-1,1])rod(rack,m.steel,[s*1.182,y,-.35],[s*1.182,y,.35],.016)
  }
  const lid=k.joint(group(rack,0,1.11,-.36),'rack','x',-1.502)
  for(const z of [0,.72])box(lid,m.steel,0,0,z,2.41,.044,.054)
  for(let j=0;j<21;j++)box(lid,m.steel,-1.18+.118*j,0,.36,.02,.02,.72)
  k.batch(lid)
  for(let x of [-.35,.35]){
    for(let z of [-.31,.31])rod(rack,m.steel,[x,.671,z],[x,.992,z],.012)
    for(let z=-.31;z<=.31;z+=.062)rod(rack,m.steel,[x,.673,z],[x,.981,z],.005)
    rod(rack,m.chrome,[x,.987,-.315],[x,.987,.315],.014)
  }
  print(rack,0,.454,.358,.566,.171,['공 보관함','사용 후 뚜껑을 닫으세요.'],'#244447','#f2eedf')
  box(rack,trim,0,.454,.344,.59,.211,.022,.01)
  const volleyball=ballSkin(k,m,false)
  for(let i=0;i<3;i++){
    const r=i?.106:.122
    const g=i?loose(.47+(i-1)*.261,.673+r,(i-1)*.119,rack):prop(27,0,.673+r,0,{parent:rack,tilt:.14})
    ball(g,i?volleyball:ballSkin(k,m,true),0,0,0,r,r,r,64).rotation.z=i*1.136
    if(!i){
      ball(g,m.rubber,0,.05,.111,.005)
      ring(g,m.dark,0,.05,.111,.006,.00094,-.42)
      curve(g,m.rubber,[[0,.054,.1095],[.004,.058,.107],[.003,.061,.106],[.009,.066,.1025],[.008,.069,.1]],.001)
    }
  }
  shade(rack,0,0,3.5,1.63)
  for(const [x,z] of [[.31,2.3],[10.64,18.482],[10.6,3.71],[.32,18.42]]){
    block(x,z,.136,.136)
    rod(root,m.steel,[x,0,z],[x,5.63,z],.068)
    const lamp=group(root,x,5.61,z,x<1?PI/2:-PI/2)
    box(lamp,trim,0,0,0,1.006,.491,.15,.027)
    lamp.rotation.x=.34
    for(let j=-2;j<=2;j++){
      box(lamp,b.glow,j*.185,0,.081,.168,.402,.015)
      for(let t=-2;t<=2;t++)box(lamp,m.steel,j*.185,t*.072,.097,.17,.007,.02)
    }
    for(const s of [-1,1])rod(lamp,m.steel,[s*.47,-.183,-.112],[0,-.38,0],.026)
    for(const y of [1.2,2.56,4.414,5.22])ring(root,m.dark,x,y,z,.069,.009,PI/2)
    box(root,m.dark,x,.385,z,.206,.711,.215,.027)
    light(x,4.71,z,0xb6e2ff,34,13)
  }
  spot([9.8,5.4,3.66],[5.142,0,2.57],0xffcf90,91,1.18)
  light(5.81,2.219,2.147,0xffdc9f,6,5)
  perimeter(b)
  poses.entry=[[10.318,1.56,7.311],[5.06,1.057,3.27],69]
}

// The compound continues above the court. Silhouettes are actual geometry
// so they separate from the second fence when the player crosses the lane.
function perimeter(b){
  const {root,k,m,trim}=b
  const {box,group,rod,ball,curve,basic}=k
  const steel=m.steel,iron=m.dark,signal=basic(0xff3014,5),pane=basic(0xffc68b,1.44)
  for(const [x,z,len,yaw] of [[0,0,11,0],[11,21.6,11,PI],[0,21.6,21.6,PI/2],[11,0,21.6,-PI/2]]){
    const g=group(root,x,0,z,yaw),h=(len>12?3:2)*2.86+.34
    for(let i=-3;i<len+4;i+=1.92)rod(g,iron,[i,h,-4.69],[i,h+.96,-4.69],.036)
    for(const y of [.49,.93])rod(g,iron,[-3,h+y,-4.69],[len+4,h+y,-4.69],.029)
    const turns=Math.round(len/.38)
    const helix=Array.from({length:turns*12+1},(_,j)=>{
      const a=j*PI/6
      return [j*len/(turns*12),5.145+.266*sin(a),.073+.261*cos(a)]
    })
    curve(g,steel,helix,.0075,turns*16,5)
    for(let j=0;j<len;j+=1.91){
      for(const y of [.93,2.94,4.85]){
        box(g,iron,j,y,.032,.111,.075,.063,.004)
        for(const s of [-1,1])rod(g,steel,[j+s*.039,y,.062],[j+s*.039,y,.077],.012,.012,6)
      }
      box(g,trim,j,.796,.016,.161,.206,.072,.006)
      for(const y of [.733,.853])rod(g,steel,[j,y,.052],[j,y,.076],.016,.016,6)
    }
    // Expansion strips and a covered surface drain on the long boundaries.
    if(len>12){
      for(let i=0;i<12;i++){
        const a=.9+i*1.8
        box(g,iron,a,.003,.166,1.794,.006,.188)
        for(let j=-15;j<=15;j++)box(g,steel,a+j*.057,.008,.166,.021,.009,.17)
        box(g,trim,a,.41,.007,.014,.82,.009)
      }
      for(const y of [.816,.895])box(g,steel,len*.5,y,.016,len,.019,.04)
    }
  }
  for(const [x,z,a] of [[.84,-2.48,.32],[8.46,24.07,PI+.29]]){
    const g=group(root,x,0,z,a)
    box(g,0x48575a,0,2.845,0,1.82,5.69,1.91)
    for(const y of [5.54,5.72,8.033,8.189])box(g,y<6?iron:trim,0,y,0,3.57,.14,3.51)
    box(g,0x48575a,0,6.092,0,2.458,.713,2.458)
    box(g,pane,0,7.191,0,2.375,1.51,2.375)
    for(let a=0;a<4;a++){
      const wall=group(g,0,0,0,a*PI/2)
      for(let j=-2;j<=2;j++){
        rod(wall,iron,[j*.6,6.395,1.203],[j*.6,8.02,1.29],j%2?.031:.057)
        rod(wall,steel,[j*.826,5.762,1.635],[j*.826,6.58,1.635],.023)
      }
      for(const y of [6.121,6.56])rod(wall,steel,[-1.66,y,1.635],[1.66,y,1.635],.022)
      for(const y of [6.46,7.58])box(wall,iron,0,y,y>7?1.254:1.204,2.508,.068,.11)
    }
    rod(g,iron,[.71,8.26,.47],[.71,11.14,.47],.061,.019)
    for(let j=0;j<3;j++)rod(g,steel,[.21,9.535+j*.306,.47],[1.21,9.535+j*.306,.47],.019)
    ball(g,signal,.71,11.159,.47,.073)
    for(const j of [-1,1]){
      const start=g.localToWorld(new T.Vector3(j*1.56,7.984,.85))
      const u=x+j*4.35,v=z<0?-5.044:26.64
      rod(root,trim,[u,6.14,v],[u,8.47,v],.043)
      curve(root,iron,[start.toArray(),[(start.x+u)*.5,7.31,(start.z+v)*.5],[u,8.369,v]],.018)
    }
  }
  // The far end of the sunshade is braced rather than floating over the bench.
  for(const z of [.624,3.194]){
    rod(root,steel,[3.61,2.47,z],[7.54,2.47,z],.026)
    for(const s of [-1,1]){
      const x=s===1?3.61:7.54
      rod(root,steel,[x,2.071,z],[x+s*.392,2.47,z],.016)
      box(root,iron,x,.018,z,.206,.036,.206,.006)
      for(const a of [-.072,.072])for(const t of [-.072,.072])rod(root,steel,[x+a,.036,z+t],[x+a,.058,z+t],.014,.014,6)
    }
  }
}
