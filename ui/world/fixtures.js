import {shelfFinish} from './storage.js'
import {bedding,foldedQuilt} from './linen.js'
import * as T from 'three'
import {V,PI,sin,cos} from '../shower/kit.js'
import {outlet} from '../shower/water.js'
import {character} from '../../cast/model.js'

export function equip(b){
  const {k,m,root,scene,block,prop,poses,anchors,light,trim,blades}=b
  const {box,group,rod,ball,curve,ring,shade,print,mat}=k
  const {wood,ivory,steel,chrome,dark,rubber,blue,terry}=m
  let looseID=-1
  function loose(x,y,z,parent=root,tilt=.26){
    return prop(looseID--,x,y,z,{parent,tilt})
  }
  function desk(x,z,w,d,h=.78,angle=0,top=wood){
    const g=group(root,x,0,z,angle)
    block(x,z,w,d,angle)
    box(g,top,0,h-.024,0,w,.048,d,.0065,2)
    box(g,top===wood?0x503627:dark,0,h-.051,0,w-.009,.011,d-.009,.003)
    for(const side of [-1,1]){
      box(g,top,0,h-.052,d*.49*side,w-.016,.021,.012,.004)
      for(const x of [-1,1]){
        box(g,dark,x*(w/2-.082),h-.157,side*(d/2-.074),.059,.032,.058,.004)
        rod(g,chrome,[x*(w/2-.082),h-.115,side*(d/2-.054)],[x*(w/2-.082),h-.115,side*(d/2-.044)],.009,.009,6)
      }
    }
    for(const i of [-1,1]){
      const a=i*(w/2-.082)
      box(g,dark,a,h-.097,0,.046,.09,d-.06,.005)
      for(const s of [-1,1]){
        const t=s*(d/2-.074)
        box(g,steel,a,h/2-.04,t,.044,h-.08,.044,.005)
        box(g,rubber,a,.026,t,.053,.052,.053,.004)
        shade(g,a,t,.23,.19)
        ball(g,chrome,a,h,t,.008,.002,.008)
      }
      box(g,dark,0,h-.112,i*(d/2-.08),w-.18,.074,.039,.004)
    }
    shade(g,0,0,w*1.5,d*1.7)
    return g
  }
  function chair(x,z,a=0,id,seat=.495){
    const g=id?prop(id,x,0,z,{yaw:a,tilt:.14}):group(root,x,0,z,a)
    block(x,z,.51,.53,a)
    for(const s of [-1,1]){
      curve(g,steel,[[s*.226,.018,.21],[s*.198,seat-.066,.191],[s*.196,seat-.056,0],[s*.198,seat-.066,-.191],[s*.226,.018,-.21]],.016,30)
      for(const t of [-1,1]){
        rod(g,rubber,[s*.226,.004,t*.21],[s*.223,.053,t*.208],.02)
        shade(g,.226*s,t*.21,.18,.17)
      }
      rod(g,chrome,[s*.195,seat-.08,-.19],[s*.195,seat+.421,-.278],.015)
      ball(g,rubber,s*.195,seat+.423,-.278,.016)
      box(g,wood,0,seat-.024,s*.113,.504,.048,.218,.014,3)
      ball(g,steel,s*.193,seat+.315,-.216,.009,.009,.004)
    }
    box(g,wood,0,seat+.319,-.24,.523,.177,.05,.017,3).rotation.x=-.095
    shade(g,0,0,.91,.81)
    return g
  }
  function cabinet(x,z,angle,labels,{w=.61,h=1.84,base=.12,depth=.47,shelf=.78}={}){
    const g=group(root,x,0,z,angle)
    block(x,z,w*labels.length,depth,angle)
    const slots=labels.map((label,i)=>{
      const a=group(g,(i-(labels.length-1)/2)*w,base,0)
      const key='cab'+b.room+'-'+blades.length
      box(a,dark,0,h/2,-depth/2+.011,w,h,.022)
      for(const s of [-1,1]){
        box(a,blue,s*(w/2-.012),h/2,0,.023,h,depth,.004)
        box(a,steel,s*(w/2-.065),-base/2,0,.05,base,depth-.056)
      }
      for(const y of [0,shelf,h])box(a,blue,0,y,0,w,.029,depth,.005)
      for(const y of [.0147,shelf+.0147])shelfFinish(k,a,w-.048,depth-.048,y,b.room*16+i+(y>.1?8:0))
      for(const side of [-1,1]){
        for(let j=-3;j<=3;j++){
          if(!j)continue
          rod(a,rubber,[side*(w/2-.022),shelf+.059*j,depth*.34],[side*(w/2-.024),shelf+.059*j,depth*.34],.005,.005,8)
        }
        box(a,steel,side*(w/2-.046),shelf-.028,depth*.32,.047,.027,.083,.004)
      }
      if(h>1.3)rod(a,chrome,[-w*.45,h-.12,-.06],[w*.45,h-.12,-.06],.011)
      const hinge=k.joint(group(a,w/2-.014,0,depth/2+.04),key,'y',1.56)
      const door=group(hinge,-w/2+.014,0,-.018)
      box(door,m.panel,0,h/2,0,w-.018,h-.031,.037,.008)
      const u=-w*.33
      box(door,dark,u,h*.49,.022,.056,.19,.014,.004)
      curve(door,steel,[[u,h*.49-.078,.026],[u,h*.49-.065,.081],[u,h*.49+.066,.081],[u,h*.49+.076,.026]],.009)
      box(door,steel,u,h*.49,-.026,.067,.157,.024,.004)
      rod(door,chrome,[u,h*.49+.139,.016],[u,h*.49+.139,.035],.018)
      for(const y of [.14,h-.14])rod(door,steel,[w/2-.017,y-.046,.018],[w/2-.017,y+.046,.018],.009)
      for(let j=0;j<4;j++){
        box(door,dark,0,h-.095-j*.037,.019,w*.56,.015,.006)
        box(door,blue,0,h-.085-j*.037,.03,w*.59,.018,.02,.004).rotation.x=-.49
      }
      box(door,steel,0,h*.66,.023,w*.48,.119,.011,.004)
      box(door,dark,0,h*.66,.029,w*.45,.098,.003)
      print(door,0,h*.66,.031,w*.44,.09,[label])
      box(door,rubber,u,h*.49+.139,.035,.005,.023,.003)
      for(const s of [-1,1]){
        box(door,steel,s*(w/2-.036),h*.49,-.026,.024,h-.117,.017,.004)
        ball(door,chrome,u,h*.49+s*.084,.031,.006,.006,.003)
        for(let j=0;j<3;j++)box(door,steel,s*w*.25,.088+j*.033,.024,.127,.009,.009,.003)
      }
      for(let j=0;j<4;j++){
        box(door,dark,0,.113+j*.033,.019,w*.55,.013,.004)
        box(door,blue,0,.121+j*.033,.026,w*.57,.012,.016,.003).rotation.x=-.49
      }
      k.batch(hinge)
      shade(a,0,0,w*1.65,depth*1.9,-base+.003)
      blades.push({key,hinge,w,a})
      return {parent:a,key,shelf:shelf+.015}
    })
    return slots
  }
  function basin(x,z,a=0){
    const g=group(root,x,0,z,a),p=m.porcelain,id='sink'+b.room+'-'+k.flows.length
    block(x+.31*sin(a),z+.31*cos(a),.97,.61,a)
    box(g,p,0,.744,.084,.96,.196,.168,.029)
    box(g,p,0,.868,.022,.96,.154,.045,.019)
    for(const s of [-1,1]){
      rod(g,chrome,[s*.167,.84,.101],[s*.167,.854,.101],.048,.041,36)
      ring(g,steel,s*.167,.867,.101,.027,.003,PI/2)
      ring(g,chrome,s*.167,.906,.101,.028,.003,PI/2)
      rod(g,steel,[s*.315,.641,.037],[s*.315,.641,.53],.017)
      box(g,steel,s*.315,.498,.012,.066,.36,.026,.006)
      for(const y of [.366,.58])rod(g,chrome,[s*.315,y,.025],[s*.315,y,.037],.011,.011,6)
    }
    rod(g,chrome,[0,.841,.1],[0,.86,.1],.048,.036,36)
    for(const y of [.622,.389])ring(g,chrome,0,y,.328,.034,.006,PI/2)
    rod(g,chrome,[0,.38,0],[0,.38,.035],.074,.053,36)
    box(g,p,0,.74,.573,.96,.204,.085,.023)
    for(const s of [-1,1]){
      box(g,p,s*.438,.735,.35,.084,.21,.433,.02)
      rod(g,steel,[s*.315,.36,0],[s*.315,.643,.478],.017)
      rod(g,chrome,[s*.167,.843,.101],[s*.167,.94,.101],.026)
      const lever=k.joint(group(g,s*.167,.931,.101),id+(s<0?'Hot':'Cold'),'y',-s*1.48)
      rod(lever,chrome,[0,-.016,0],[0,.018,0],.039)
      rod(lever,steel,[0,0,0],[.093*s,0,0],.012)
      rod(lever,s<0?'#97432e':'#295575',[0,.018,0],[0,.02,0],.012)
    }
    box(g,p,0,.648,.343,.84,.058,.393,.018)
    rod(g,chrome,[0,.677,.328],[0,.682,.328],.049)
    for(let i=0;i<7;i++)ball(g,dark,.03*cos(i*.897),.682,.328+.03*sin(i*.897),.005,.001,.005)
    curve(g,steel,[[0,.638,.328],[0,.35,.328],[0,.29,.18],[0,.35,.126],[0,.38,0]],.033,24,16)
    const faucet=k.action(group(g),id)
    curve(faucet,chrome,[[0,.841,.1],[0,1.103,.101],[0,1.13,.227],[0,1.087,.284]],.022,32,16)
    rod(faucet,dark,[0,1.079,.284],[0,1.092,.284],.0205)
    ring(faucet,dark,0,1.08,.284,.021,.003,PI/2)
    for(const y of [1.083,1.09,1.096])ring(faucet,chrome,0,y,.284,.023,.0017,PI/2)
    shade(g,0,.3,1.48,1.1)
    outlet(k,g,id,true)
    return g
  }
  function cot(x,z,a=0,clinic=false,h=.5){
    const g=group(root,x,0,z,a)
    block(x,z,1.02,2.08,a)
    box(g,dark,0,h-.164,0,.985,.062,2.01,.016)
    box(g,ivory,0,h-.073,0,.979,.147,1.99,.056,4)
    const tone=clinic?0x80b5b1:0x688487
    if(clinic)bedding(b,g,0,h-.004,.29,1.076,.062,1.322,tone,x+z).rotation.y=.013*sin(z+x)
    else foldedQuilt(b,g,-.023,h,-.177,.843,.056,.423,tone,2.02,.069).rotation.y=.036
    bedding(b,g,.06*sin(5*x+z),h,-.674,.687,.142,.401,0xfffcf3,z+x,true).rotation.y=.12*cos(x*7+z)
    for(let s of [-1,1]){
      rod(g,steel,[s*.48,h-.186,-.972],[s*.48,h-.186,.972],.025)
      for(let j=-2;j<=2;j++)box(g,ivory,s*.487,h-.088,j*.368,.014,.027,.253,.006)
      for(let j=-2;j<=2;j++)rod(g,steel,[j*.146,h-.136,s*.98],[j*.146,h+.206,s*.98],.009)
    }
    for(let s of [-1,1]){
      for(let t of [-1,1]){
        rod(g,steel,[s*.477,.047,t*.98],[s*.477,h+.125,t*.98],.024)
        rod(g,chrome,[s*.477,.045,t*.98-.029],[s*.477,.045,t*.98+.029],.027)
        ring(g,rubber,s*.477,.045,t*.98,.034,.012)
        box(g,steel,s*.477,.091,t*.98,.063,.031,.067,.006)
        ring(g,chrome,s*.477,h-.172,t*.98,.028,.005,PI/2)
        shade(g,s*.477,t*.98,.22,.22)
      }
      curve(g,chrome,[[-.477,h+.1,s*.98],[-.46,h+.203,s*.98],[0,h+.21,s*.98],[.46,h+.203,s*.98],[.477,h+.1,s*.98]],.022)
    }
    shade(g,0,0,1.77,3.01)
    for(const z of [-.57,.57])shade(g,0,z,1.34,1.84)
  }
  function person(id,x,z,a=0,hip=65){
    const model=character(id,{seated:true,interview:true,hip})
    scene.userData.attention=model.userData.attention
    const g=k.action(group(scene,x,0,z,a),90)
    g.add(model)
    model.traverse(o=>{if(o.isMesh){k.keep(o.geometry);k.keep(o.material);if(o.material.map)k.keep(o.material.map)}})
    block(x+.19*sin(a),z+.19*cos(a),.74,.97,a)
    const y=model.userData.eye
    shade(g,0,.46,1.16,.82)
    for(const s of [-1,1])shade(g,s*.118,.49+s*(id==='cha'?.08:.04),.34,.58)
    anchors.set(90,g.localToWorld(V(0,y-.23,.19)))
    poses[90]=[g.localToWorld(V(.065,y+.055,1.79)).toArray(),[x,y-.166,z],37]
    const key=g.localToWorld(V(-.77,y+.77,1.24))
    light(...key.toArray(),0xffcea1,3.25,3.25)
    const rim=g.localToWorld(V(.74,y+.48,-.61))
    light(...rim.toArray(),0x91cffe,2.3,2.38)
    return g
  }
  return {loose,desk,chair,cabinet,basin,cot,person}
}
