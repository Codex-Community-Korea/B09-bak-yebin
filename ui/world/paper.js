import * as T from 'three'
import {PI} from '../shower/kit.js'
import {artwork} from './print.js'

export function stationery(b){
  const {k,m,prop}=b,{box,rod,group,plane,print}=k
  function printSheet(g,key,w,h,z=.001,reverse=false){
    return plane(g,artwork(k,key,w,h),0,0,z,w,h,0,reverse?PI:0)
  }
  function page(g,key,w,h){
    box(g,m.ivory,0,0,0,w,h,.0016,.0005)
    printSheet(g,key,w,h)
    return g
  }
  function board(id,x,y,z,w,h,opts={}){
    const yaw=opts.yaw||0,distance=Math.max(h+.055,w/1.42)*1.78
    const pose=[[x+Math.sin(yaw)*distance,y,z+Math.cos(yaw)*distance],[x,y,z],42]
    const g=prop(id,x,y,z,{pose,...opts})
    const rim=id===42?m.wood:m.steel
    box(g,m.dark,0,0,-.014,w+.022,h+.022,.028,.006)
    for(const s of [-1,1]){
      box(g,rim,0,s*(h/2+.008),0,w+.04,.022,.027,.005)
      box(g,rim,s*(w/2+.009),0,0,.022,h,.027,.005)
      for(const t of [-1,1])k.ball(g,m.chrome,s*(w/2+.008),t*(h/2+.008),.014,.005)
    }
    printSheet(g,id,w,h)
    if(id===14){
      for(const [i,n] of ['2525','3300','7707','1001'].entries()){
        const magnet=group(g,(i*.225-.339)*w,h*.5-.353*w,.009)
        magnet.rotation.z=[-.023,.031,.012,-.048][i]
        box(magnet,m.dark,0,0,0,.193,.097,.014,.005)
        print(magnet,0,0,.0071,.184,.087,[n],'#efe9ce')
      }
    }
    if(id===42){
      box(g,rim,0,-h/2-.008,.032,w,.019,.077,.004)
      rod(g,m.ivory,[.217,-h/2+.011,.032],[.291,-h/2+.011,.036],.009)
      box(g,m.rubber,-.256,-h/2+.023,.033,.124,.04,.054,.005)
    }
    return g
  }
  function clip(id,x,y,z){
    const g=prop(id,x,y,z,{tilt:.016,flat:true})
    box(g,m.wood,0,0,-.006,.24,.33,.012,.005)
    for(let j=0;j<4;j++)box(g,m.ivory,0,0,.00045+j*.0007,.217,.302,.0007).rotation.z=(j-3)*.003
    printSheet(g,id,.217,.302,.0031)
    box(g,m.steel,0,.149,.008,.095,.029,.007,.004)
    rod(g,m.chrome,[-.05,.154,.014],[.05,.154,.014],.004)
    for(const s of [-1,1]){
      k.ball(g,m.chrome,s*.037,.144,.013,.004,.004,.002)
      k.curve(g,m.chrome,[[.044*s,.154,.013],[.053*s,.144,.014],[.051*s,.126,.008],[.044*s,.122,.008],[0,.122,.008]],.0019)
      box(g,m.rubber,s*.041,.123,.007,.021,.007,.007,.002)
    }
    return g
  }
  function hinge(g,id,key,label,x,y,z,axis,angle){
    const part=k.joint(group(g,x,y,z),key,axis,angle)
    const opts=b.meta.get(id)
    ;(opts.tools??=[]).push({key,label})
    return part
  }
  function folio(id,x,y,z,opts={}){
    const {w=.217,h=.284}=opts
    const g=prop(id,x,y,z,{flat:true,tilt:.025,...opts})
    const cover=id===17?0x633b30:m.blue
    const depth=.02
    box(g,cover,0,0,-depth+.002,w+.005,h+.005,.004,.001)
    for(let i=0;i<6;i++){
      const sheet=box(g,i%2?m.ivory:0xd2c8ad,(i%3)*.0004,0,-(i+.5)*(depth-.004)/6,w,h,(depth-.004)/6)
      sheet.rotation.z=(5-i)*.0015
    }
    if(id===39){
      // The triangle belongs to the turning corner, not the page underneath.
      const a=w/2,c=h/2,d=.188
      const page=new T.ShapeGeometry(new T.Shape([
        [-a,-c],[a-d,-c],[a,-c+d],[a,c],[-a,c]
      ].map(([x,y])=>new T.Vector2(x,y))))
      const {position,uv}=page.attributes
      for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)/w+.5,position.getY(i)/h+.5)
      k.mesh(g,page,artwork(k,id,w,h),0,0,.0006)
    }else printSheet(g,id,w,h,.0006)
    const key='open'+id
    const leaf=hinge(g,id,key,opts.verb||'표지 넘기기',-w/2,0,.004,'y',-3.014)
    const side=group(leaf,w/2,0,0)
    box(side,cover,0,0,0,w,h,.003,.001)
    printSheet(side,'cover'+id,w,h,.00165)
    printSheet(side,id===17?'contacts':'soup',w,h,-.00165,true)
    for(let i=-3;i<=3;i++){
      const y=i*h*.134
      k.ring(g,m.steel,-w/2,y,-.005,.015,.0013,PI/2)
      for(const panel of [g,side]){
        const x=-w/2+.012
        k.ball(panel,m.dark,x,y,panel===g?.0007:.0018,.0035,.0035,.00024)
        k.ring(panel,m.steel,x,y,panel===g?.0009:.002,.0036,.00038)
        if(panel===side)k.ball(panel,m.dark,x,y,-.0018,.0038,.0038,.00023)
      }
    }
    k.batch(leaf)
    Object.assign(b.meta.get(id),{requires:key,book:w})
    return g
  }
  function note(id,x,y,z,opts={}){
    const g=prop(id,x,y,z,{flat:true,tilt:.015,...opts})
    return page(g,id,.227,.152)
  }
  return {page,printSheet,board,clip,hinge,folio,note}
}
