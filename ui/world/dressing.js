import {shelfRecords,bindingColor,spineLabel} from './binders.js'
import * as T from 'three'
import {PI,sin,cos} from '../shower/kit.js'
import {cup,turned} from './equipment.js'
import {bedding} from './linen.js'

// Static set dressing stays under the room's material batch, separate from
// the doors, evidence and other objects that can be picked up.
export function dress(b){
  const {room,k,m,root,block}=b
  const {group,rod,curve,ring,box,ball,print,shade,plane}=k
  const {wood,blue,dark,ivory,steel,chrome,rubber,brass,terry}=m
  const rust=0x924335,paper=0xd7ccb0,cream=0xd6caa8
  const at=(x,y,z,a=0)=>group(root,x,y,z,a)
  function shelf(p,x,y,z,w,d,material=wood){
    box(p,material,x,y-.018,z,w,.036,d,.006)
    for(const s of [-1,1]){
      const a=x+s*w*.394
      box(p,steel,a,y-.147,z-d*.47,.038,.293,.022,.004)
      rod(p,dark,[a,y-.255,z-d*.46],[a,y-.04,z+d*.34],.012)
      ball(p,chrome,a,y-.274,z-d*.47+.012,.007)
    }
  }
  function folders(p,x,y,z,n,scale=1,volumes){
    const g=group(p,x,y,z)
    g.scale.setScalar(scale)
    for(let i=0;i<n;i++){
      const a=group(g,i*.064,0,.009*sin(i*33)),h=.308+.021*sin(i*9)
      a.rotation.y=.05*sin(i)
      if(volumes){
        const [id]=volumes[i]
        a.userData.action=102
        a.userData.volume=id
        p.volumes.set(id,a)
        const tag=spineLabel(k,i)
        plane(a,k.mat(0xffffff,.8,0,{map:tag}),0,.194,.121,.052,.219)
      }
      box(a,volumes?bindingColor(i):[blue,blue,0x7a493c,0x7e7c61,0x414852][i%5],0,h/2,0,.06,h,.231,.003)
      box(a,ivory,0,.198,.117,.043,.127,.002)
      box(a,i%3?dark:rust,0,.242,.119,.044,.012,.002)
      for(let t=0;t<4;t++)box(a,dark,0,.166+.015*t,.119,.025-(i+t)%3*.005,.003,.001)
      ball(a,dark,0,.062,.117,.012,.012,.002,10)
      ring(a,steel,0,.062,.119,.012,.0017,0,0,14)
    }
    box(g,steel,-.036,.1,0,.007,.2,.183)
    box(g,steel,.064*n-.031,.1,0,.007,.2,.183)
  }
  function stack(p,x,y,z,n,w=.23,d=.306){
    for(let i=0;i<n;i++){
      const a=group(p,x+.009*sin(i*7),y+i*.019,z,.079*sin(i*5+2))
      box(a,i%3?0xb39268:blue,0,.009,0,w,.018,d,.003)
      box(a,ivory,.003,.01,.003,w-.002,.013,d-.003)
      box(a,ivory,0,.018,-d*.21,w*.62,.001,d*.19)
      for(let j=0;j<3;j++)box(a,dark,0,.019,-d*.26+j*.011,w*(.3+j*.07),.0006,.0015)
    }
  }
  function outlet(p,x,y){
    box(p,ivory,x,y,.026,.186,.103,.039,.009)
    for(const s of [-1,1]){
      rod(p,dark,[x+s*.04,y,.044],[x+s*.04,y,.047],.034)
      rod(p,cream,[x+s*.04,y,.046],[x+s*.04,y,.048],.03)
      for(const t of [-1,1])ball(p,rubber,x+s*.04+t*.009,y,.049,.004)
    }
    rod(p,steel,[x,y,.022],[x,2.97,.022],.009)
    for(const a of [y+.21,2.831])box(p,dark,x,a,.023,.046,.017,.021)
  }
  function radiator(p,x,w){
    const n=Math.floor(w/.072)
    for(let i=0;i<n;i++){
      const a=x-w/2+.035+i*.072
      box(p,0xb4b4a3,a,.46,.109,.056,.611,.154,.024)
      box(p,0x959383,a,.454,.185,.026,.455,.009,.004)
    }
    for(const y of [.217,.715]){
      rod(p,steel,[x-w*.5-.099,y,.098],[x+w*.5+.063,y,.098],.038)
      rod(p,steel,[x-w*.5-.09,y,.098],[x-w*.5-.09,y,0],.027)
      ring(p,brass,x-w*.5-.08,y,.098,.04,.008,0,PI/2)
    }
    rod(p,brass,[x-w*.5-.091,.71,.098],[x-w*.5-.091,.809,.098],.017)
    ring(p,rust,x-w*.5-.091,.81,.098,.051,.009,PI/2)
    shade(p,x,.132,w*1.4,.54)
  }
  function clock(p,x,y,r){
    const g=group(p,x,y,.027)
    b.scene.userData.clock=g.getWorldPosition(new T.Vector3())
    g.scale.setScalar(r)
    rod(g,dark,[0,0,0],[0,0,.26],1,1,64)
    ring(g,steel,0,0,.26,.95,.039,0,0,64)
    const map=k.texture(512,512,c=>{
      c.fillStyle='#eee8d8';c.fillRect(0,0,512,512)
      c.fillStyle='#202829';c.font='bold 42px sans-serif';c.textAlign='center';c.textBaseline='middle'
      for(let i=1;i<=60;i++){
        const a=i*PI/30
        if(i%5===0)c.fillText(i/5,256+196*sin(a),256-196*cos(a))
        c.save();c.translate(256,256);c.rotate(a);c.fillRect(-2,226,4,i%5?9:19);c.restore()
      }
    })
    k.mesh(g,new T.CircleGeometry(.917,64),k.mat(0xffffff,.55,0,{map}),0,0,.265)
    rod(g,dark,[0,-.101,.27],[0,.72,.27],.019)
    rod(g,dark,[.106,.061,.302],[-.449,-.26,.302],.031)
    ball(g,rust,0,0,.326,.053)
  }
  function notice(p,x,y,title,pages){
    const g=group(p,x,y,.053)
    const w=pages.length*.323+.142
    box(g,wood,0,0,0,w,.762,.056,.013)
    box(g,0x294840,0,0,.031,w-.043,.714,.014,.004)
    k.sign(g,0,.254,.04,w*.67,.121,[title],'#294840','#dedcc7')
    pages.forEach(([name,...lines],i)=>{
      const a=group(g,(i-(pages.length-1)/2)*.322,-.074+.017*cos(8*i),.043)
      a.rotation.z=.037*cos(i*5+.8)
      const map=k.texture(432,606,(c,w,h)=>{
        c.fillStyle=['#eee8da','#d5dfda','#e3ce9f','#e5e1d3'][i%4];c.fillRect(0,0,w,h)
        c.fillStyle='#314548';c.textAlign='center';c.font='43px ChosunGu,sans-serif';c.fillText(name,w/2,97,388)
        c.fillRect(33,128,w-66,4)
        c.font='31px Record,serif';c.textAlign='left'
        lines.forEach((t,j)=>c.fillText(t,35,198+j*62,364))
        c.font='25px ChosunGu,sans-serif';c.fillText('백 암 교 도 소',138,545)
        c.strokeStyle='#a1352aab';c.lineWidth=4;c.strokeRect(318,483,67,68)
        c.fillStyle=c.strokeStyle;c.font='31px Record,serif';c.fillText('확인',322,528)
      })
      box(a,paper,0,0,0,.281,.406,.003)
      plane(a,k.mat(0xffffff,.88,0,{map}),0,0,.002,.281,.406)
      ball(a,[rust,brass,blue][i%3],0,.187,.008,.012)
    })
  }
  function phone(p,x,y,z,angle){
    const g=group(p,x,y,z,angle)
    box(g,dark,0,.028,0,.236,.052,.202,.014,2)
    const base=group(g,0,.062,0)
    base.rotation.x=.186
    box(base,rubber,0,0,0,.225,.038,.194,.012,2)
    box(base,0x849886,.036,.021,-.052,.121,.009,.044,.003)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const red=i===2&&j===3,x=.004+i*.034,z=-.011+j*.026
      box(base,red?rust:ivory,x,.023,z,.028,.012,.02,.003)
      const map=k.texture(64,64,c=>{
        c.fillStyle=red?'#fff4dc':'#232627'
        c.font='bold 52px sans-serif';c.textAlign='center'
        c.fillText('123456789*0#'[j*3+i],32,51)
      })
      plane(base,k.mat(0xffffff,.5,0,{map,transparent:true,depthWrite:false}),x,.0292,z,.016,.016,-PI/2)
    }
    if(room===4){
      const display=print(base,.036,.0258,-.052,.116,.039,['외선   통화 중'],'#c3d9a0','#1b3029',0,-PI/2)
      display.userData.action=103
      display.visible=false
      b.scene.userData.phoneDisplay=display
    }
    for(let s of [-1,1])box(base,rubber,-.068,.052,s*.081,.071,.05,.061,.016,2)
    curve(base,rubber,[[-.068,.05,-.087],[-.068,.081,-.068],[-.068,.088,0],[-.068,.081,.068],[-.068,.05,.087]],.021)
    curve(g,dark,Array.from({length:96},(_,i)=>[-.071-.096*sin(i*PI/95)+.008*sin(i*1.61),.007+.064*(1-i/95)**7+.006*cos(i*1.61),.1-i*.0019]),.003,126,5)
    return g
  }
  function basket(p,x,y,z,w,d,h,col=blue){
    const g=group(p,x,y,z)
    box(g,col,0,.013,0,w,.026,d,.008)
    for(const s of [-1,1]){
      for(const h1 of [h*.43,h]){
        box(g,col,0,h1,s*d/2,w+.022,.021,.022,.005)
        box(g,col,s*w/2,h1,0,.022,.021,d,.005)
      }
      for(let i=-w/2;i<=w/2;i+=.043)box(g,col,i,h/2,s*d/2,.013,h,.012)
      for(let i=-d/2;i<=d/2;i+=.043)box(g,col,s*w/2,h/2,i,.012,h,.013)
    }
    return g
  }
  function bucket(p,x,z,col){
    const g=group(p,x,.004,z)
    turned(k,g,col,[[0,0],[.126,0],[.161,.301],[.152,.301],[.118,.017],[0,.017]])
    ring(g,col,0,.298,0,.159,.009,PI/2)
    curve(g,steel,[[.16,.251,0],[.127,.188,.13],[0,.145,.161],[-.127,.188,.13],[-.16,.251,0]],.004)
    rod(g,rubber,[-.046,.145,.16],[.046,.145,.16],.011)
    shade(g,0,0,.55,.5)
  }
  function fabric(p,x,y,z,w,h,col,t){
    const cloth=k.mat(col,.96,0,{map:terry.map,side:2})
    const shape=(u,v)=>[x+w*(u-.5)+.023*v*sin(t+u*4),y-h*v+.01*sin(21*u+t)*v,z+.018*sin(24*u+v+t)+.023*v*v]
    k.surface(p,cloth,48,14,shape)
    for(const v of [.92,.957,1])curve(p,ivory,Array.from({length:49},(_,i)=>shape(i/48,v)),.0019,48,5)
  }
  function towelBar(p,x,y,w,colors){
    rod(p,chrome,[x-w/2,y,.136],[x+w/2,y,.136],.015)
    for(const s of [-1,1]){
      const a=x+s*(w/2-.031)
      rod(p,steel,[a,y,0],[a,y,.142],.015)
      rod(p,chrome,[a,y,0],[a,y,.038],.041)
    }
    for(const [i,col] of colors.entries()){
      const a=x+((i+.5)/colors.length-.5)*w,d=w/colors.length*.76
      fabric(p,a,y,.162,d,.484+.12*sin(i*4),col,i*7)
      fabric(p,a,y,.099,d,.48-.111*sin(i*4),col,i*7)
      box(p,col,a,y+.008,.13,d,.025,.069,.012)
    }
  }
  function fan(p,x,y){
    const g=group(p,x,y,.018)
    b.scene.userData.fan=g.getWorldPosition(new T.Vector3())
    box(g,steel,0,0,.014,.181,.287,.062,.018)
    rod(g,dark,[0,0,0],[0,0,.29],.068)
    const cage=group(g,0,0,.282)
    cage.rotation.x=.264
    for(const z of [-.06,.068])ring(cage,dark,0,0,z,.302,.007,0,0,54)
    for(let i=0;i<4;i++){
      const a=group(cage);a.rotation.z=i*PI/2
      ball(a,blue,0,.154,0,.092,.124,.018).rotation.set(0,.32,.32)
    }
    for(let j=0;j<36;j++){
      const a=j*PI/18
      rod(cage,steel,[0,0,.134],[.301*cos(a),.301*sin(a),.068],.0027,.0027,5)
      rod(cage,dark,[.301*cos(a),.301*sin(a),-.06],[.301*cos(a),.301*sin(a),.068],.0025,.0025,5)
    }
    ring(cage,steel,0,0,.092,.19,.003)
    rod(cage,ivory,[0,0,.086],[0,0,.141],.069,.059,32)
    curve(g,dark,[[0,0,.154],[.086,-.256,.097],[.141,-.584,.059],[.186,-.561,.041]],.005)
    outlet(p,x+.23,y-.56)
  }
  function bin(p,x,z){
    const g=group(p,x,0,z)
    turned(k,g,dark,[[0,.002],[.133,.002],[.171,.362],[.165,.362],[.126,.01],[0,.01]])
    ring(g,steel,0,.362,0,.17,.007,PI/2)
    for(let i=0;i<5;i++)ball(g,paper,.078*sin(i*4),.186+.018*i,.074*cos(i*4),.057,.04,.07,7)
    shade(g,0,0,.61,.53)
  }
  if(room===2){
    const partition=at(1.948,0,1.325,PI/2)
    const rail=group(partition)
    rail.scale.z=.54
    towelBar(rail,0,1.73,1.751,[0xbcc9c6,0xe5deb9,0x879daa,0xeee9d9])
    shelf(partition,0,.915,.097,1.703,.188,steel)
    for(const [i,col] of [blue,ivory,0x7d8373,0x64899d].entries()){
      const g=group(partition,(i-1.5)*.429,.915,.097)
      cup(b,g,.054,.108,col)
      for(let j=0;j<2;j++){
        const brush=group(g,j?.016:-.01,.106,0,.839*i)
        brush.rotation.z=j?-.223:.127
        rod(brush,j?ivory:blue,[0,-.075,0],[0,.102,0],.006,.004)
        box(brush,ivory,0,.1,.006,.012,.03,.013,.002)
      }
      box(g,col,.126,.021,.002,.126,.042,.085,.014)
      box(g,ivory,.126,.046,.002,.128,.012,.088,.005)
    }
    const left=at(0,0,4.128,PI/2)
    notice(left,.11,1.755,'2수용동   생활 안내',[
      ['도서 대출','한 번에 두 권까지','읽은 책은 수레에','반납해 주세요.','다른 방에서 기다리는','책이 있습니다.'],
      ['세탁물 수거','속옷은 직접 세탁하고','이불과 베갯잇은','따로 묶어 주세요.','물품마다 수용 번호를','확인해 주세요.'],
      ['접견 신청','신청서에 이름과','수용 번호를 적고','담당자에게 내세요.','변경된 일정은 각 방에','따로 알려 드립니다.']])
    radiator(left,.14,1.33)
    const east=at(7.198,0,3.958,-PI/2)
    fan(east,.185,2.403)
    shelf(east,0,1.091,.144,1.558,.284)
    for(let i=0;i<15;i++){
      const g=group(east,-.711+.049*i+(i>7?.089:0),1.091,.124+.029*sin(i*5))
      const h=.203+.036*sin(i*11)
      box(g,[rust,blue,0x677258,0x9b814f,cream][i%5],0,h/2,0,.045,h,.181,.002)
      box(g,ivory,0,h-.034,.091,.036,.018,.002)
      box(g,ivory,0,.046,.091,.043,.006,.002)
    }
    stack(east,.405,1.091,.138,4,.263,.198)
    const dishes=at(7.138,0,1.335,-PI/2)
    for(let i=0;i<4;i++){
      const cupHolder=group(dishes,[-.721,-.532,-.437,.379][i],.873,[.29,.13,.276,.243][i])
      if(i===1){cupHolder.position.y+=.134;cupHolder.rotation.x=PI}
      cup(b,cupHolder,.059,.134,i===1?ivory:steel)
      const storage=group(dishes,[-.634,-.628,.421,.687][i],1.963+(i===1?.116:0),[.162,.16,.253,.183][i],[.04,-.11,.2,-.03][i])
      box(storage,i%2?ivory:blue,0,.049,0,.223,.098,.218,.017)
      box(storage,dark,0,.107,0,.229,.018,.228,.008)
    }
    for(const x of [2.622,4.455]){
      const pot=at(x,.348,4.116)
      turned(k,pot,wood,[[0,0],[.079,.002],[.095,.026],[.096,.071],[.087,.095],[.081,.096],[.082,.079],[.076,.024],[0,.016]])
      for(let i=0;i<46;i++){
        const a=i*2.4,r=.069*Math.sqrt(i%16/16)
        ball(pot,x<3?rubber:ivory,r*cos(a),.071+.006*(i%3),r*sin(a),.014,.007,.014,10)
      }
      rod(pot,wood,[0,0,.207],[0,.016,.207],.095,.098,42)
      ring(pot,wood,0,.016,.207,.088,.004,PI/2)
    }
    const wash=at(6.62,0,.314)
    bucket(wash,0,0,0x65817e)
    for(let i=0;i<4;i++){
      const y=.309+i*.052
      turned(k,wash,i%2?0xadaca0:blue,[[.107,y-.093],[.197,y],[.188,y],[.106,y-.077],[0,y-.077]])
      ring(wash,steel,0,y,0,.196,.004,PI/2)
    }
    const hooks=at(6.625,1.839,.046)
    box(hooks,wood,0,0,0,.887,.089,.053,.006)
    for(const x of [-.316,0,.316])curve(hooks,chrome,[[x,0,0],[x,-.039,.127],[x,.058,.157]],.011)
    for(const x of [-.316,.316]){
      const y=x<0?.089:.159
      curve(hooks,ivory,[[x-.13,-y,.117],[x,.034,.152],[x+.13,-y,.117]],.008)
      fabric(hooks,x,-y,.126,.291,.683,x<0?0x456073:0x627880,x*6)
    }
    outlet(at(0,0,0),5.77,1.151)
    block(6.986,3.958,.39,1.58)
  }
  if(room===4){
    const back=at(2.38,0,5.396,PI)
    notice(back,-.31,1.949,'근무 교대  /  관구실',[
      ['열쇠 관리','고리별 열쇠 수량을','서로 대조한 뒤','인계표에 적을 것.','훼손된 표찰은','시설계로 보낼 것.'],
      ['구내 전화','교환실       101','의무실       203','시설계       217','취사장       301','접견실       322'],
      ['장비 점검','무전기를 반납할 때','예비 전지까지','충전대에 꽂을 것.','고장 난 장비는','별도로 표시할 것.'],
      ['야간 당직','교대 후 순찰 기록을','정리해 주세요.','뒷면에 적은 내용도','빠짐없이 옮겨 적고','원본은 철해 주세요.']])
    clock(back,1.447,2.132,.249)
    outlet(back,1.786,1.053)
    const files=k.action(at(4.697,0,5.17,PI),102)
    block(4.697,5.17,1.634,.45)
    for(const x of [-.768,.768])box(files,0x735240,x,1.036,0,.038,2.072,.425,.004)
    box(files,0x412e24,0,1.033,-.199,1.55,2.064,.029)
    for(let i=0;i<=5;i++){
      const h=.086+i*.394
      box(files,wood,0,h-.021,0,1.556,.042,.412,.005)
      if(i===5)break
      if(i===0){
        stack(files,-.47,h,.014,9,.347)
        stack(files,-.084,h,.016,5,.321)
        folders(files,.391,h,.03,5)
      }else if(i===2){
        files.volumes=new Map()
        folders(files,-.709,h,.04,8,1,shelfRecords)
        folders(files,-.037,h,.015,12)
      }else{
        folders(files,-.678,h,.036,i===1?14:i===3?4:9)
        if(i===3)stack(files,-.211,h,.035,4)
        if(i===4)folders(files,.239,h,.027,7)
        else stack(files,.492,h,.014,i+4)
      }
    }
    print(files,0,1.248,.213,.325,.038,['수용 기록   /   2동'],'#ded7bc','#263536')
    k.action(phone(root,.889,.807,4.258,PI-.13),103)
    stack(root,1.014,.807,4.707,4,.204,.265)
    stack(root,4.939,.801,1.346,6,.32,.215)
    bin(root,.432,4.621)
    const g=at(4.923,0,2.045,-PI/2)
    for(const x of [-.948,.948])box(g,blue,x,.396,0,.071,.71,.61,.008)
    box(g,blue,.641,.424,0,.484,.645,.583,.008)
    for(let j=0;j<3;j++){
      box(g,0x5e7170,.641,.222+j*.2,.301,.447,.187,.03,.003)
      box(g,steel,.641,.243+j*.2,.335,.146,.033,.042,.006)
    }
    outlet(at(5.796,0,3.766,-PI/2),0,1.102)
    fan(at(5.796,0,3.766,-PI/2),.416,2.358)
  }
  if(room===7){
    const left=at(.006,0,2.671,PI/2)
    notice(left,.024,1.889,'개별 상담 신청 안내',[
      ['신청 방법','담당 교도관에게','상담 신청서를 받아','면담을 원하는 이유와','편한 시간대를','적어 주세요.'],
      ['가족 상담','가족과 연락이 끊겨','어려움이 있을 때는','마지막으로 연락한','시기와 주소를','적어 주세요.'],
      ['출소 준비','일자리나 숙소에 관한','상담을 받으실 분은','희망 지역과 하셨던','일을 알려 주세요.'],
      ['상담이 끝나면','작성한 서류를','책상에 두고 가지 말고','담당자에게 직접','건네주세요.','필기구는 반납해 주세요.']])
    radiator(left,.024,1.673)
    clock(at(0,0,0),.639,2.235,.223)
    shelf(root,4.336,1.101,.165,1.512,.325)
    folders(root,3.742,1.101,.154,8)
    stack(root,4.481,1.101,.149,7,.227,.27)
    fan(root,4.449,2.411)
    const g=at(4.856,0,3.99,-PI/2)
    box(g,0xbac1b5,0,.514,0,.409,1.013,.407,.027)
    box(g,dark,0,.791,.204,.314,.303,.022,.009)
    for(let s of [-1,1]){
      rod(g,steel,[s*.083,.894,.214],[s*.083,.894,.267],.014)
      rod(g,s<0?blue:rust,[s*.083,.895,.267],[s*.083,.848,.267],.019)
    }
    box(g,steel,0,.652,.265,.334,.026,.119,.006)
    turned(k,g,0x688fa2,[[0,1.008],[.071,1.015],[.07,1.109],[.149,1.176],[.162,1.233],[.162,1.523],[.136,1.556],[0,1.556]])
    for(let y of [1.27,1.31,1.456,1.492])ring(g,0x7a9eae,0,y,0,.161,.009,PI/2)
    block(4.856,3.99,.54,.47)
    bin(root,4.931,3.454)
    stack(root,2.68,.835,3.025,3,.229,.266)
    for(const x of [1.176,2.354]){
      const cup=at(x,.834,3.42)
      turned(k,cup,ivory,[[0,0],[.028,0],[.039,.087],[.037,.087],[.027,.005],[0,.005]])
      ring(cup,ivory,0,.087,0,.038,.0016,PI/2)
      rod(cup,0x56503c,[0,.051,0],[0,.052,0],.034)
    }
    box(root,0x798f89,1.248,.89,3.011,.259,.112,.121,.007)
    ball(root,ivory,1.248,.946,3.011,.077,.002,.023)
    fabric(at(1.248,1.003,3.022),0,0,0,.111,.063,0xf1f2e9,1)
  }
  if(room===6){
    const left=at(.003,0,3.284,PI/2)
    radiator(left,.347,1.126)
    notice(left,-.024,1.785,'독거실   생활 안내',[
      ['호출 방법','몸이 불편하거나','도움이 필요할 때는','벽에 있는 호출 단추를','한 번 눌러 주세요.'],
      ['침구 정리','일어난 뒤 이불을 개고','베갯잇을 정리하세요.','교체가 필요한 침구는','아침 점검 때','알려 주세요.']])
    const wall=at(3.469,0,2.089)
    towelBar(wall,0,1.495,.688,[0xd8d7c7])
    bucket(wall,.489,.28,blue)
    const alarm=group(left,-.782,1.256,.055)
    box(alarm,ivory,0,0,0,.152,.231,.078,.012)
    rod(alarm,rust,[0,-.034,.04],[0,-.034,.063],.043)
    print(alarm,0,.068,.042,.116,.051,['호 출'])
    rod(left,steel,[-.782,1.29,.031],[-.782,2.989,.031],.012)
    for(let i=0;i<3;i++)for(const z of [3.571,4.563])rod(root,steel,[4.392,.137+i*.36,z],[4.079,.317+i*.36,z],.013)
    const bed=at(4.21,0,4.079,-PI/2)
    bedding(b,bed,0,.363,0,.566,.103,.296,0xf2eddb,1)
    bedding(b,bed,0,.459,0,.563,.102,.301,0xa2aaa1,4)
    box(bed,ivory,-.257,1.108,0,.133,.054,.089,.014)
    box(bed,blue,-.257,1.14,0,.137,.02,.094,.006)
  }
  if(room===8){
    const wall=at(.006,0,0,PI/2)
    for(const [i,z] of [1.022,2.62,5.951].entries()){
      const g=i===2?group(wall,-z,0,0):at(z,0,0)
      const y=1.241
      box(g,ivory,0,y,.053,1.204,.216,.096,.009)
      box(g,0x386869,0,y+.082,.106,1.193,.032,.018)
      print(g,-.441,y,.108,.195,.116,['진찰대 '+(i+1)])
      for(const x of [-.224,-.13,.145,.26,.388]){
        rod(g,steel,[x,y,.104],[x,y,.126],.04)
        rod(g,x===.388?rust:dark,[x,y,.126],[x,y,.131],.031)
        for(let s of [-1,1])ball(g,rubber,x+s*.01,y,.132,.004)
      }
      curve(g,ivory,[[.386,y,.123],[.418,.978,.228],[.459,.604,.193],[.452,.526,.346],[.441,.793,.531]],.008)
      box(g,ivory,.44,.812,.534,.061,.128,.038,.014)
      ball(g,rust,.44,.827,.553,.019,.019,.005)
      rod(g,steel,[0,0,.032],[0,1.18,.032],.018)
    }
    const cart=at(1.203,0,4.569,PI/2)
    block(1.203,4.569,.463,.803)
    for(const s of [-1,1])for(const t of [-1,1]){
      rod(cart,chrome,[s*.37,.066,t*.208],[s*.37,.982,t*.208],.017)
      ring(cart,dark,s*.37,.054,t*.208,.037,.017)
      rod(cart,steel,[s*.37,.054,t*.208-.02],[s*.37,.054,t*.208+.02],.031)
    }
    for(let y of [.201,.543,.894]){
      box(cart,steel,0,y-.014,0,.772,.028,.442,.009)
      rod(cart,chrome,[-.373,y+.063,-.208],[.373,y+.063,-.208],.008)
      for(let s of [-1,1])rod(cart,chrome,[s*.37,y+.063,-.208],[s*.37,y+.063,.208],.009)
    }
    for(let i=0;i<3;i++){
      const x=.225*i-.225
      box(cart,i===1?0x658c96:ivory,x,.321,0,.207,.235,.311,.004)
      print(cart,x,.334,.157,.175,.116,[['거즈','붕대','면봉'][i],'위생 재료'])
      for(let j=0;j<3;j++){
        const r=.046+.007*i,z=-.144+j*.139
        rod(cart,terry,[x,.544,z],[x,.693,z],r)
        ring(cart,ivory,x,.693,z,r*.81,.006,PI/2)
      }
      const g=group(cart,.168+i*.082,.894,-.085)
      turned(k,g,i===0?0x62412b:ivory,[[0,0],[.038,.002],[.038,.109],[.021,.13],[.019,.144],[0,.144]])
      rod(g,i===1?rust:blue,[0,.137,0],[0,.172,0],.023)
      box(g,ivory,0,.061,.037,.051,.066,.004)
    }
    box(cart,chrome,-.127,.907,.033,.39,.028,.26,.012)
    for(let i=0;i<7;i++)box(cart,terry,-.19,.924+.008*i,.028,.151,.009,.107).rotation.y=i*.072
    for(let i=0;i<2;i++)rod(cart,chrome,[-.086,.931,-.047],[-.081+i*.023,.931,.119],.004)
    shade(cart,0,0,1.23,.684)
    const end=at(1.68,0,7.69,PI)
    notice(end,-.246,1.879,'의무실   진료 안내',[
      ['진료 신청','신청서에 증상이','언제 시작되었는지','알아보기 쉽게','적어 주세요.'],
      ['약을 받으면','본인 이름과 번호가','맞는지 확인하세요.','다른 사람의 약을','먹지 마세요.'],
      ['사용한 거즈','침상 위에 두지 말고','직원에게 건네주세요.','일반 쓰레기와','따로 모읍니다.']])
    clock(wall,-3.68,2.385,.211)
    phone(root,5.341,.781,6.29,-.17)
    stack(root,4.23,.78,5.962,5,.23,.249)
    shelf(root,4.607,1.676,.131,1.144,.225,steel)
    for(let j=0;j<4;j++)box(root,j%2?0x8eafb1:ivory,4.26+j*.224,1.759,.144,.207,.161,.145,.006)
    bin(root,3.91,.381)
  }
  if(room===5){
    const wash=at(5.895,0,2.027,-PI/2)
    shelf(wash,-.154,1.651,.197,3.168,.376,steel)
    for(let i=0;i<21;i++){
      const a=group(wash,-1.571+i*.061,1.832,.196)
      a.rotation.z=-.111
      box(a,steel,0,0,0,.016,.356,.327,.007)
      box(a,chrome,0,.013,0,.032,.287,.274,.014)
      rod(wash,dark,[-1.562+i*.061,1.651,.203],[-1.562+i*.061,1.805,.203],.004)
    }
    for(let i=0;i<4;i++)for(let j=0;j<4+i%3;j++){
      const g=group(wash,-.097+i*.378,1.652+j*.043,.186)
      turned(k,g,steel,[[0,0],[.092,0],[.123,.072],[.133,.074],[.131,.078],[.12,.077],[.089,.006],[0,.006]],28)
      ring(g,chrome,0,.077,0,.13,.0024,PI/2,0,32)
    }
    const rail=group(wash,0,1.525)
    rail.scale.y=.53
    towelBar(rail,.131,0,1.369,[0xcec7ad,0x91aca6])
    for(let j=0;j<3;j++){
      const g=at(1.186+j*1.483,0,1.309)
      rod(g,steel,[0,.659,.587],[0,.746,.587],.012)
      for(let i=0;i<4;i++)rod(g,dark,[0,.727,.587],[.078*cos(i*PI/2),.727,.587+.078*sin(i*PI/2)],.006)
      rod(g,brass,[0,.72,.587],[0,.744,.587],.02,.018,6)
      for(let y of [.851,.934])ring(g,steel,0,y,0,.513,.006,PI/2)
      print(g,-.011,.892,.516,.176,.066,['취사  0'+(j+1)],'#384546','#eee7d7')
      for(let i=0;i<3;i++)ring(g,chrome,0,.596-i*.024,.63,.031,.003,PI/2)
      for(let y of [.18,.256])rod(g,steel,[-.474,y,0],[.474,y,0],.018)
      rod(g,steel,[-.32,1.01,-1.171],[-.32,2.418,-1.171],.028)
      for(let y of [1.259,2.19])ring(g,chrome,-.32,y,-1.171,.034,.006,PI/2)
      rod(g,chrome,[-.32,1.582,-1.171],[-.32,1.582,-1.046],.032)
      ring(g,rust,-.32,1.582,-1.046,.082,.011)
      for(const s of [-1,1])rod(g,rust,[-.38,1.582+s*.059,-1.046],[-.26,1.582-s*.059,-1.046],.006)
    }
    for(let i=0;i<2;i++){
      const g=basket(root,3.099+i*.689,.272,3.719,.617,.55,.305,i?blue:0x946440)
      for(let j=0;j<4;j++){
        const lid=group(g,-.216+j*.134,.219,0)
        lid.rotation.z=-.139
        rod(lid,steel,[0,0,0],[.017,0,0],.195)
        ring(lid,chrome,.018,0,0,.187,.007,0,PI/2)
      }
    }
    for(let j=0;j<3;j++)bedding(b,root,1.568,.91+j*.038,3.68,.269,.04,.428,0xe2dfc7,j)
    const washEnd=at(5.891,0,5.428,-PI/2)
    shelf(washEnd,0,1.594,.146,1.052,.279,steel)
    for(let i=0;i<3;i++){
      const g=group(washEnd,i*.313-.313,1.595,.143)
      box(g,i===2?blue:ivory,0,.154,0,.206,.308,.168,.035,2)
      rod(g,steel,[0,.302,0],[0,.351,0],.039)
      box(g,dark,0,.367,.034,.027,.034,.123,.009)
      print(g,0,.159,.086,.156,.117,[['세척제','헹굼제','손 세정제'][i],'취사장용'])
    }
    bucket(washEnd,.795,.356,blue)
    clock(root,3.268,1.923,.213)
  }
  if(room===3){
    for(let j=0;j<4;j++){
      const g=at(2.768+j*.382,0,20.346)
      box(g,dark,0,.023,0,.321,.04,.321,.014)
      rod(g,rust,[0,.042,0],[0,.426,0],.146,.03)
      rod(g,ivory,[0,.236,0],[0,.32,0],.089,.064)
      ring(g,rust,0,.425,0,.03,.004,PI/2)
      shade(g,0,0,.503,.498)
    }
    const g=at(6.617,.436,1.157)
    turned(k,g,steel,[[0,0],[.111,0],[.135,.023],[.134,.318],[.12,.338],[0,.338]])
    rod(g,blue,[0,.332,0],[0,.391,0],.142,.127)
    curve(g,ivory,[[-.108,.378,0],[-.087,.451,0],[.087,.451,0],[.108,.378,0]],.013)
    for(let j=0;j<5;j++)ring(g,ivory,-.25,.083+j*.009,0,.038,.004,PI/2)
    rod(g,ivory,[-.25,0,0],[-.25,.116,0],.027,.038)
    stack(root,9.933,.781,1.413,3)
    const fence=at(.019,0,11.39,PI/2)
    box(fence,blue,0,1.849,.057,2.332,.66,.038)
    print(fence,0,1.846,.078,2.301,.627,['보행 연습 구간','난간 안쪽으로 공을 던지지 마세요.'],'#244d49','#f5eed3')
    for(const s of [-1,1])rod(fence,steel,[s*.97,.079,.038],[s*.97,2.227,.038],.026)
  }
  if(room===1){
    const north=at(0,0,0)
    notice(north,12.762,1.647,'2수용동   게시판',[
      ['세탁물 교환','이불은 각 방에서','묶어서 내주세요.','베갯잇과 수건은','따로 수거합니다.'],
      ['도서 반납','반납일에는 아침에','출입문 옆에 책을','모아 두세요.','낱장이 떨어졌으면','직원에게 알려 주세요.'],
      ['목욕 준비','수건은 한 장씩','받아 가세요.','젖은 수건은','샤워실에 있는','바구니로 반납하세요.'],
      ['물품 신청','신청서에 수용 번호와','품목을 적어 주세요.','지급품을 교환할 때는','쓰던 물품을','반납해야 합니다.']])
    clock(north,19.568,2.106,.216)
    radiator(north,12.764,1.825);radiator(north,4.862,1.841)
    for(const x of [2.364,8.876,14.243,21.936]){
      const g=at(x,1.343,.043)
      box(g,steel,0,0,0,.206,.338,.071,.007)
      for(let i=0;i<7;i++)box(g,dark,0,.04+i*.014,.037,.132,.006,.005)
      rod(g,rubber,[0,-.07,.031],[0,-.07,.046],.034)
      rod(g,rust,[0,-.07,.046],[0,-.07,.057],.021)
      rod(g,steel,[0,0,-.019],[0,1.649,-.019],.011)
    }
    for(const z of [6.165,9.54]){
      const g=at(9.032,0,z,PI/2)
      box(g,rust,0,1.118,0,.769,1.246,.082,.011)
      box(g,0xa24939,0,1.118,.045,.709,1.194,.023,.012)
      print(g,0,1.323,.059,.522,.176,['소  화  전'],'#90382e','#fff1de')
      rod(g,chrome,[.255,1.056,.056],[.255,1.056,.092],.041)
      ball(g,0xa1281e,0,1.922,.029,.068,.068,.071)
    }
  }
}

// Work lights are fixed to furniture or masonry; keep the centre of each
// desk clear so the player's line of sight to the papers stays open.
export function workLights(b){
  const {k,m,root,room}=b
  const {group,box,rod,ring,ball,curve,basic}=k
  const {steel,ivory,dark,brass,rubber,blue,chrome}=m
  if(room===4){
    const base=group(root,.807,.807,4.77)
    const coat=k.mat(0x546450,.32,.46)
    box(base,coat,0,-.032,.13,.071,.095,.046,.005)
    box(base,dark,0,.011,.087,.071,.021,.116,.003)
    rod(base,chrome,[0,-.124,.083],[0,-.059,.083],.008)
    rod(base,dark,[-.041,-.124,.083],[.041,-.124,.083],.007)
    const arm=[[0,.025,.086],[-.093,.335,.032],[.221,.558,-.116]]
    for(let j=0;j<3;j++){
      const [x,y,z]=arm[j]
      rod(base,coat,[x,y,z-.024],[x,y,z+.024],.028)
      rod(base,brass,[x,y,z-.031],[x,y,z+.031],.013,.013,6)
      if(!j)continue
      const [u,v,w]=arm[j-1]
      for(const t of [-.015,.015])rod(base,coat,[x,y,z+t],[u,v,w+t],.009)
      const spring=Array.from({length:84},(_,i)=>{
        const t=.12+.45*i/83
        return [u+t*(x-u)+.009*cos(i*1.3),v+t*(y-v),w+t*(z-w)-.029+.008*sin(i*1.3)]
      })
      curve(base,steel,spring,.0019,88,4)
      for(const [end,anchor] of [[spring[0],arm[j-1]],[spring[83],arm[j]]])rod(base,steel,end,anchor,.002)
    }
    const head=group(base,.221,.558,-.116)
    head.rotation.z=.536;head.rotation.x=.19
    turned(k,head,coat,[[0,.055],[.034,.055],[.043,.042],[.045,-.012],[.124,-.096],[.125,-.105],[.119,-.105],[.037,-.012],[0,-.012]])
    ring(head,brass,0,-.104,0,.122,.004,PI/2)
    rod(head,dark,[0,.055,0],[0,.083,0],.013)
    ball(head,basic(0xffdd94,4),0,-.074,0,.051,.054,.051)
    curve(base,rubber,[[.22,.558,-.116],[-.073,.36,.031],[-.12,.326,.052],[-.025,.024,.107],[-.02,-.43,.197],[-.216,-.028,.588],[-.211,.245,.585]],.005)
    box(base,ivory,-.211,.245,.601,.053,.053,.059,.004)
    b.spot([1.106,1.239,4.625],[1.557,.806,4.473],0xffbb6c,.87,.93)
  }
  if(room===7){
    const blind=group(root,2.32,2.91,.146)
    box(blind,ivory,0,0,0,2.348,.065,.091,.006)
    for(const x of [-1.084,1.084]){
      box(blind,dark,x,0,-.061,.074,.081,.17)
      for(const t of [-1,1])rod(blind,ivory,[x,-.017,t*.027],[x,-.375,t*.027],.0025)
    }
    for(let j=0;j<10;j++)box(blind,0xa99972,0,-.055-j*.034,0,2.249,.005,.056).rotation.x=-.44
    box(blind,ivory,0,-.383,0,2.258,.017,.061)
    curve(blind,ivory,[[1.138,-.019,0],[1.138,-.68,0],[1.151,-.79,0],[1.165,-.68,0],[1.165,-.038,0]],.003,52)
    rod(blind,m.wood,[1.15,-.744,0],[1.15,-.8,0],.012,.018)
  }
  if(room===8){
    const rail=group(root,3.55,2.67,3.33)
    for(const [x,z] of [[-3.39,0],[-1.864,0],[-.132,0],[0,-1.73],[0,-3.19]]){
      rod(rail,chrome,[x,0,z],[x,.609,z],.011)
      rod(rail,steel,[x,.585,z],[x,.61,z],.061)
      rod(rail,steel,[x,.005,z],[x,.058,z],.022)
    }
    for(let j=0;j<26;j++){
      const u=j/25
      const z=.062*sin(76*u)
      rod(rail,steel,[-3.462+j*.052,-.077,0],[-3.46+1.33*u,-.113,z],.004)
      ring(rail,steel,-3.46+1.33*u,-.115,z,.009,.002)
    }
    const arm=group(root,2.997,1.962,.026)
    box(arm,ivory,0,0,0,.204,.306,.069,.017)
    for(const y of [-.116,.116])for(const s of [-1,1])ball(arm,steel,s*.077,y,.036,.009)
    rod(arm,steel,[0,0,.026],[0,0,.21],.04)
    rod(arm,chrome,[0,0,.201],[.195,.24,.695],.037)
    rod(arm,ivory,[.195,.24,.695],[-.309,.151,1.309],.049)
    for(const [x,y,z] of [[0,0,.201],[.195,.24,.695],[-.309,.151,1.309]]){
      rod(arm,blue,[x,y-.072,z],[x,y+.072,z],.071)
      rod(arm,chrome,[x,y+.072,z],[x,y+.08,z],.041)
    }
    const head=group(arm,-.309,-.058,1.309)
    head.rotation.z=-.36;head.rotation.x=-.27
    rod(arm,steel,[-.309,-.058,1.309],[-.309,.151,1.309],.025)
    turned(k,head,ivory,[[0,.083],[.116,.076],[.203,.024],[.237,-.053],[.232,-.078],[.196,-.081],[.188,-.067],[0,-.067]])
    ring(head,chrome,0,-.078,0,.217,.009,PI/2)
    const leds=basic(0xddfff8,2.4)
    for(let j=0;j<8;j++){
      const x=.131*cos(j*PI/4),z=.131*sin(j*PI/4)
      rod(head,steel,[x,-.067,z],[x,-.082,z],.044)
      ball(head,leds,x,-.083,z,.038,.014,.038)
    }
    rod(head,blue,[0,-.065,0],[0,-.192,0],.028)
    b.spot([2.63,1.73,1.437],[2.373,.54,1.831],0xc4faff,2.87,.82)
  }
  if(room===2||room===6){
    const six=room===2
    const g=group(root,six?1.88:3.486,0,six?1.33:2.028,six?PI/2:0)
    const h=six?2.42:2.096,w=six?2.66:1.83
    box(g,ivory,0,h,0,w+.018,.046,.159,.007)
    box(g,steel,-w/2,.5*h,0,.024,h,.142,.004)
    for(const y of [.14,1.27,h-.08])ball(g,chrome,-w/2-.013,y,0,.004,.008,.008)
    const guard=group(root,six?5.77:.418,2.37,.073)
    box(guard,dark,0,0,0,.246,.422,.132,.035,3)
    const lens=basic(0xffcb85,six?1.95:2.7)
    ball(guard,lens,0,0,.061,.087,.176,.077)
    for(let j=-3;j<=3;j++){
      const y=j*.047
      curve(guard,steel,[[-.113,y,.051],[-.087,y,.141],[0,y,.161],[.087,y,.141],[.113,y,.051]],.004,12,6)
    }
    for(const x of [-.047,.047])curve(guard,dark,[[x,-.187,.048],[x,-.163,.152],[x,.163,.152],[x,.187,.048]],.005,18)
    rod(guard,steel,[0,.202,-.041],[0,.641,-.041],.014)
    b.light(guard.position.x,2.37,.331,0xffb160,six?.84:1.2,2.63)
  }
}
