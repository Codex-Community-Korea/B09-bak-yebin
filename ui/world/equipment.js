import * as T from 'three'
import {PI,cos,sin} from '../shower/kit.js'

export function turned(k,g,m,points,n=48){
  return k.mesh(g,new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),n),m)
}
export function cup({k,m},g,r,h,finish=m.chrome){
  turned(k,g,finish,[[0,0],[r*.75,0],[r*.8,.006],[r,h-.008],[r,h],[r-.003,h],[r*.76,.01],[0,.01]])
  k.ring(g,finish,0,h,0,r-.001,.0025,PI/2)
  k.ring(g,finish,0,.006,0,r*.79,.0014,PI/2)
  k.rod(g,m.dark,[0,.0095,0],[0,.0102,0],r*.716)
}
export function bottle(b,parent,i,j,x,y,z,angle){
  const {k,m}=b
  const g=b.loose(x,y,z,parent,.12)
  const names=[['소독액','세정액','피부 보호제'],['정제','산제','시럽'],['세척액','멸균 면봉','거즈'],['탄력 붕대','압박 붕대','고정 테이프']]
  const col=['#99402c','#225673','#29645c','#675939'][i]
  const rolls=[2,3,1][j]
  if(i===3){
    for(let t=0;t<rolls;t++){
      const roll=k.group(g,0,t*.089,0)
      turned(k,roll,m.terry,[[.016,0],[.05,0],[.052,.003],[.052,.082],[.048,.089],[.016,.089],[.016,0]])
      for(let a=0;a<6;a++)k.ring(roll,m.ivory,0,.089,0,.022+a*.005,.0008,PI/2)
    }
  }else{
    const height=[.124,.098,.148][j],neck=i===2&&j?.041:.025
    const amber=k.mat(0x804125,.23,.08)
    turned(k,g,(i===0&&j!==2||j===2&&i===1)?amber:m.porcelain,
      [[0,.001],[.042,.001],[.049,.004],[.051,.011],[.051,height-.008],[.047,height],[neck+.006,height+.011],[neck,height+.014],[neck,height+.025],[0,height+.025]])
    const cap=i===1?m.ivory:m.blue
    k.rod(g,cap,[0,height+.021,0],[0,height+.053,0],neck+.005,neck+.005,48)
    k.ring(g,cap,0,height+.018,0,neck+.002,.0025,PI/2)
    for(let a=0;a<40;a++){
      const x=sin(a*PI/20)*(neck+.005),z=cos(a*PI/20)*(neck+.005)
      k.rod(g,cap,[x,height+.026,z],[x,height+.051,z],.00078,.00078,5)
    }
  }
  const map=k.texture(896,234,(c,w,h)=>{
    c.fillStyle='#f5f3df';c.fillRect(0,0,w,h)
    c.fillStyle=col;c.fillRect(0,0,w,61);c.fillRect(0,h-17,w,10)
    c.textAlign='center';c.fillStyle='white';c.font='bold 33px sans-serif'
    c.fillText('백암교도소   의무실',448,43)
    c.fillStyle='#142733';c.font='65px Record,serif';c.fillText(names[i][j],448,145)
    c.font='27px sans-serif';c.fillText(['외용  /  별도 보관','내복  /  조제용','처치  /  소모품','붕대  /  보관용'][i],448,194)
    for(let a=0;a<31;a++)c.fillRect(90+a*4,91,1+(a%3),93)
    c.fillText('보관함 '+(i+1),754,139)
  })
  const r=i===3?.0524:.0514,base=i===3?.089*(rolls-1)+.004:.014
  k.surface(g,k.mat(0xffffff,.73,0,{map,side:T.DoubleSide}),64,1,(u,v)=>{
    const a=(u-.5)*5.73
    return [sin(a)*r,base+(1-v)*.076,cos(a)*r]
  })
  g.rotation.y=angle
}
export function screenSet(b,monitor){
  const {k,m}=b
  const map=k.texture(1280,720,(c,w,h)=>{c.fillStyle='#101b20';c.fillRect(0,0,w,h)})
  const c=map.image.getContext('2d')
  for(let j=0;j<4;j++){
    const img=new Image(),x=j%2*640,y=j<2?0:360
    img.onload=()=>{
      c.filter='grayscale(90%) contrast(125%)';c.drawImage(img,x+3,y+3,634,354);c.filter='none'
      c.fillStyle='#163b4e4f';c.fillRect(x,y,640,360)
      for(let i=0;i<360;i+=4){c.fillStyle='#0c151433';c.fillRect(x,y+i,640,1)}
      c.fillStyle='#101518ac';c.fillRect(x+13,y+14,224,43)
      c.fillStyle='white';c.font='23px ChosunGu,sans-serif'
      c.fillText('CAM 0'+(j+1)+'  '+['2동 서편','운동장','연결 복도','샤워실 앞'][j],x+26,y+43)
      map.needsUpdate=true;b.refresh?.()
    }
    img.src=new URL('./feed'+j+'.jpg',import.meta.url).href
  }
  k.plane(monitor,k.keep(new T.MeshBasicMaterial({map,toneMapped:false})),0,.384,.034,.791,.437)
  k.box(monitor,m.rubber,0,.388,-.045,.564,.291,.039,.015)
  for(let j=0;j<27;j++)k.box(monitor,m.dark,-.221+j*.017,.493,-.065,.005,.039,.004)
  k.print(monitor,0,.375,-.065,.184,.081,['시설관리  /  영상장비','2동 관구실    04','# BA  219-07'],'#b8bbb1','#171b1c',PI)
  for(const x of [-.231,.231])for(const y of [.311,.459])k.ball(monitor,m.steel,x,y,-.066,.0045)
  k.ball(monitor,k.basic(0x66c996),.369,.147,.034,.004)
  k.curve(monitor,m.rubber,[[.132,.302,-.064],[.135,.16,-.132],[.181,.012,-.18],[.29,.01,-.248],[.306,-.056,-.363],[.306,-.595,-.37]],.005)
  const keys=k.group(monitor,0,.009,.227,-.053)
  k.box(keys,m.dark,0,0,0,.409,.017,.132,.006)
  for(let y=0;y<5;y++)for(let x=0;x<16;x++){
    const long=y===4&&x===4
    if(y===4&&x>4&&x<10)continue
    k.box(keys,m.rubber,-.181+x*.024+(long?.06:0),.012,-.049+y*.024,long?.141:.021,.012,.02,.003)
  }
  k.ball(monitor,m.rubber,.292,.021,.212,.034,.021,.059)
  k.shade(monitor,0,0,.652,.4)
}
export function weather({k},g){
  const map=k.texture(1024,576,(c,w,h)=>{
    let grad=c.createLinearGradient(0,0,w,h)
    grad.addColorStop(0,'#0b395c');grad.addColorStop(1,'#407faf')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    c.fillStyle='#edf6ff';c.font='bold 42px sans-serif';c.fillText('내일의 날씨',54,74)
    c.font='27px sans-serif';c.fillText('아침 최저  /  낮 최고',723,74)
    for(const [j,t] of ['서울','강릉','대전','광주','부산'].entries()){
      const x=126+j*192
      c.fillStyle='#164469';c.fillRect(x-88,116,175,297)
      c.textAlign='center';c.font='bold 37px sans-serif';c.fillStyle='white';c.fillText(t,x,171)
      c.fillStyle='#ffce68';c.beginPath();c.arc(x-14,250,40,0,PI*2);c.fill()
      if(j<4)for(const [a,b,r] of [[0,0,28],[32,2,24],[12,-19,32],[-28,6,20]]){
        c.fillStyle='#e0ebf3';c.beginPath();c.arc(x+a+7,276+b,r,0,PI*2);c.fill()
      }
      c.fillStyle='#fff';c.fillText(['2 / 10','5 / 12','3 / 11','6 / 14','8 / 16'][j],x,374)
    }
    c.fillStyle='#ecf4f5';c.fillRect(0,448,w,95)
    c.fillStyle='#144572';c.font='bold 42px sans-serif';c.fillText('내일 아침 내륙 곳곳 안개, 낮부터 맑아져',574,510)
    c.fillStyle='#a53a31';c.fillRect(0,448,134,95);c.fillStyle='#fff';c.fillText('날씨',66,510)
  })
  return k.plane(g,k.keep(new T.MeshBasicMaterial({map})),0,0,.07,1.034,.596)
}
