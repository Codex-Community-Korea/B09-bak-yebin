import * as T from 'three'
import {V} from '../shower/kit.js'
import {cue} from '../../intro/paper.js'
import {evidence} from '../case.js'

const ink='#1e3039',green='#195e60',muted='#475d65'
const quotes=id=>Array.from(evidence[id-1].show.matchAll(/“([^”]+)”/g),m=>m[1])
const W=720,H=1470
function chassis(k,root,cracked){
  const {mat,box,rod,ring,mesh}=k
  const alloy=mat(0x45484d,.3,.76),edge=mat(0x242629,.37,.59),dark=mat(0x0a0d10,.31,.29)
  const glass=mat(0x172437,.12,.65)
  function shell(w,h,r,d,z,m){
    const shape=new T.Shape(),x=w/2,y=h/2
    shape.moveTo(-x+r,-y)
    shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r)
    shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y)
    shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r)
    shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y)
    const geo=new T.ExtrudeGeometry(shape,{depth:d,curveSegments:12,bevelThickness:.00048,bevelSize:.00048,bevelSegments:4})
    mesh(root,geo,m,0,0,z-d/2)
  }
  shell(.076,.158,.009,.007,0,alloy)
  shell(.0753,.157,.0087,.00048,.00393,dark)
  shell(.075,.1568,.0085,.00046,-.00391,mat(0x212327,.5,.25))
  for(const [s,y,h] of [[-1,.037,.014],[-1,.021,.014],[1,.017,.019]]){
    box(root,edge,s*.03865,y,0,.0011,h,.0029,.0005,3)
    box(root,alloy,s*.0392,y,0,.0004,h-.001,.0022,.00015)
  }
  for(const s of [-1,1])for(const y of [-.062,.062])box(root,dark,s*.03845,y,0,.00018,.001,.0069)
  box(root,dark,0,-.07945,0,.011,.00045,.0035,.0002)
  box(root,alloy,0,-.0797,0,.008,.0002,.0009)
  for(const s of [-1,1])for(let j=0;j<6;j++){
    const x=s*(.011+.00245*j)
    rod(root,dark,[x,-.0794,0],[x,-.07965,0],.00077)
  }
  box(root,dark,0,.076,.00467,.015,.0012,.00035,.00016)
  for(let i=-8;i<=8;i++)box(root,alloy,i*.00078,.076,.00488,.00024,.00072,.0002)
  rod(root,glass,[.012,.076,.00466],[.012,.076,.005],.00142,.00142,32)
  for(const y of [.060,.042]){
    const x=.0238
    rod(root,edge,[x,y,-.0041],[x,y,-.0068],.00845,.0083,64)
    ring(root,alloy,x,y,-.00675,.00782,.00051,0,0,64)
    rod(root,dark,[x,y,-.0068],[x,y,-.007],.0072,.0072,48)
    ring(root,glass,x,y,-.00711,.0052,.00052,0,0,48)
    k.ball(root,glass,x,y,-.007,.00415,.00415,.00055,32)
    k.ball(root,k.basic(0x83a0b6),x+.0016,y+.0019,-.00747,.00043,.00043,.00012)
  }
  rod(root,alloy,[.008,.060,-.0045],[.008,.060,-.005],.0038,.0038,36)
  rod(root,mat(0xf2e5be,.52),[.008,.060,-.005],[.008,.060,-.0054],.0032,.0032,36)
  if(cracked){
    const fracture=k.basic(0x394046),glint=k.basic(0xc8d7df)
    const paths=[[[0,0],[5,-1],[12,-6],[19,-7]],[[0,0],[1,-6],[4,-10],[4,-21]],[[0,0],[8,1],[12,4]],[[1,-6],[-2,-9],[-3,-13]],[[5,-1],[5,-4],[1,-6]],[[0,0],[-3,3]],[[0,0],[2,5]],[[4,-10],[11,-15],[13,-21]]]
    for(const path of paths){
      const pts=path.map(([x,y])=>[-.034+x*.001,.072+y*.001,.00499])
      for(let i=1;i<pts.length;i++){
        rod(root,fracture,pts[i-1],pts[i],.000105,.000055,6)
        rod(root,glint,pts[i-1].map((n,j)=>j?n:n+.0001),pts[i].map((n,j)=>j?n:n+.0001),.000039,.000022,5)
      }
    }
  }
}

export function handset(k,obj,id,ui){
  const landscape=[51,57,60,62].includes(id)
  const body=k.group(obj)
  if(landscape)body.rotation.z=Math.PI/2
  chassis(k,body,id<59)
  k.batch(body)
  const model={obj,id,size:landscape?V(.169,.096,.014):V(.077,.153,.014),offset:landscape?.113:.055}
  const {root,update,hint,ready,owns,available,go}=ui
  let alive=true
  function photo(file,done){
    const img=new Image()
    img.onload=()=>{if(alive){done(img);update()}}
    img.src='./ui/records/'+file+'.jpg'
    return img
  }
  function display(parent,map,x,y,w,h,z=.0048){
    const mat=k.keep(new T.MeshBasicMaterial({map,toneMapped:false,color:0xffffff}))
    return k.plane(parent,mat,x,y,z,w,h)
  }
  if(landscape){
    const m=root.querySelector('video')
    const still=k.texture(960,540,()=>{})
    const screen=display(obj,still,0,0,.128,.072)
    let movie,callback
    if(m){
      movie=k.keep(new T.VideoTexture(m));movie.colorSpace=T.SRGBColorSpace
      function refresh(){
        if(!alive)return
        if(m.readyState>=2)screen.material.map=movie
        update()
      }
      for(const event of ['loadeddata','seeked','pause','ended'])m.addEventListener(event,refresh)
      const frame=()=>{if(alive){refresh();callback=m.requestVideoFrameCallback(frame)}}
      callback=m.requestVideoFrameCallback(frame)
    }
    photo(id===51?'original':id===57?'sent':'60',img=>{
      still.image.getContext('2d').drawImage(img,0,0,960,540)
      still.needsUpdate=true
    })
    if(id===60||id===62){
      let stamp=''
      const band=k.texture(1280,72,()=>{})
      display(obj,band,0,.0324,.128,.0072,.00493)
      const sync=()=>{
        const next=id===60?'18:48          ◎ 화면 기록 중 00:21':root.querySelector('.record-band')?.textContent
        if(!alive||!next||next===stamp)return
        stamp=next
        const c=band.image.getContext('2d')
        c.fillStyle='#b82726';c.fillRect(0,0,1280,72)
        c.fillStyle='white';c.textAlign='center';c.font='40px DOSMyungjo';c.fillText(next,640,50)
        band.needsUpdate=true;update()
      }
      m?.addEventListener('timeupdate',sync);sync()
    }
    model.action=hit=>hit?.object.material.isMeshBasicMaterial?()=>m?root.querySelector('[data-run]').click():ui.top():null
    model.stop=()=>{alive=false;if(m){m.cancelVideoFrameCallback(callback);m.removeAttribute('src');m.load()}}
    return model
  }

  const map=k.texture(W,H,()=>{})
  const c=map.image.getContext('2d'),screen=display(body,map,0,0,.072,.147)
  const hits=[]
  let tab=ui.recipient==='9091'?1:0,expanded=false,query='',typing=false
  const seen=new Set()
  const input=root.querySelector('[data-query]')
  const messages=quotes(52),settlement=quotes(54),baseball=quotes(55)
  const thumb=[52,58].includes(id)?photo('sent',paint):null
  function text(s,x,y,size=36,color=ink,max=640,align='left'){
    c.font=size+'px DOSMyungjo,serif';c.fillStyle=color;c.textBaseline='middle';c.textAlign=align
    c.fillText(s,x,y,max)
  }
  function rect(x,y,w,h,color,r=0){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  const hit=(x,y,w,h,run)=>hits.push({x,y,w,h,run})
  const permitted=n=>owns(n)||available(evidence[n-1])
  function link(n,y,label,side,number){
    if(!permitted(n))return
    text(label,47,y,36,ink,350);text(side,636,y,31,muted,238,'right')
    text(owns(n)?'✓':'›',672,y,40,green)
    rect(45,y+57,630,2,'#aec0bf')
    hit(20,y-55,680,112,()=>go(n,number))
  }
  function bubble(s,y,incoming=false){
    const lines=[]
    let line=''
    c.font='38px DOSMyungjo,serif'
    for(const ch of s){
      if(c.measureText(line+ch).width>495){lines.push(line);line=''}
      line+=ch
    }
    lines.push(line)
    const width=Math.max(...lines.map(t=>c.measureText(t).width))+60
    const x=incoming?33:W-33-width,h=lines.length*58+42
    rect(x,y,width,h,incoming?'#ffffff':'#185764',28)
    lines.forEach((t,i)=>text(t,x+30,y+49+i*58,38,incoming?ink:'#fff'))
    return y+h+37
  }
  const clip=ui.clip
  let previewing=false,request
  if(clip){
    const frame=()=>{
      if(!alive||!previewing)return
      paint()
      if(!clip.paused)request=clip.requestVideoFrameCallback(frame)
    }
    clip.onplay=()=>{previewing=true;frame()}
    clip.onpause=()=>{if(clip.ended)previewing=false;paint()}
  }
  function tabs(a,b){
    ;[a,b].forEach((s,i)=>{
      const x=34+326*i
      rect(x,214,326,95,i===tab?'#c6dcda':'#e0e8e5')
      if(i===tab)rect(x,303,326,6,green)
      text(s,x+163,263,35,i===tab?green:muted,294,'center')
      hit(x,208,326,110,()=>{previewing=false;clip?.pause();tab=i;paint()})
    })
    seen.add(tab)
    if(seen.size===2)ready()
    else hint(id===52?'두 번호로 보낸 문자와 영상 길이를 대조하세요.':'두 달 전과 오늘의 기록을 대조하세요.')
  }
  function home(){
    const titles=['통화 기록','메시지','동영상','검색']
    const paths=['M5 3h4l1 5-2 2q2 4 6 6l2-2 5 1v4q0 2-2 2C10 21 3 14 3 5Q3 3 5 3Z','M4 4h16v13H9l-5 4zM8 9h8m-8 4h5','M3 5h18v14H3zM10 9l5 3-5 3z','M15 15l6 6M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0']
    titles.forEach((t,i)=>{
      const x=112+i*165,n=[53,52,51,0][i],enabled=!n||permitted(n)
      rect(x-53,241,106,106,enabled?['#266658','#345b80','#81372c','#434c54'][i]:'#899599',26)
      c.save();c.translate(x-36,258);c.scale(3,3);c.lineWidth=1.45;c.strokeStyle='white';c.stroke(new Path2D(paths[i]));c.restore()
      text(t,x,399,32,ink,150,'center')
      hit(x-78,222,156,207,()=>!n?input.focus():enabled?go(n):hint('6142에 보낸 영상을 먼저 수집하세요.'))
    })
    text('메시지',45,509,34,muted)
    link(57,607,'010-****-6142','동영상 00:17')
    link(52,724,'010-****-9091','동영상 00:17','9091')
    link(58,841,'010-****-6142','받은 답장')
    rect(32,944,656,102,typing?green:'#bccac7',41);rect(36,948,648,94,'white',39)
    text((query||(!typing?'이름, 번호, 팀 이름 검색':''))+(typing?'│':''),70,997,35,query?ink:muted,558)
    hit(30,940,662,109,()=>input.focus())
    if(query){text('×',636,993,46);hit(596,943,90,100,()=>{input.value=query='';paint()})}
    const terms=[owns(18)&&'왕만길',owns(20)&&'북항'].filter(Boolean)
    terms.forEach((t,i)=>{
      rect(43+i*205,1080,184,78,'#cedfd9',28);text(t,135+i*205,1118,34,green,164,'center')
      hit(43+i*205,1070,184,98,()=>{query=input.value=t;paint()})
    })
    let y=1232
    const q=query.replaceAll(' ','')
    if(q){
      for(const [n,words,label] of [[54,['왕만길','4106'],'왕만길'],[55,['북항','야구'],'야구  /  북항'],[57,['6142'],'6142'],[52,['9091'],'9091']]){
        if(!permitted(n)||!words.some(v=>v.includes(q)))continue
        link(n,y,label,n>=54&&n<=55?'정산 대화':'발신 영상',n===52?'9091':null)
        y+=115
      }
      if(y===1232)text('일치하는 기록이 없습니다.',45,1244,34,muted)
    }
  }
  function paint(){
    if(!alive)return
    hits.length=0
    rect(0,0,W,H,'#e7ece9')
    rect(594,34,65,25,muted,5);rect(598,38,57,17,'white',3);rect(598,38,36,17,green,3);rect(661,40,5,12,muted)
    const title={50:'검은 휴대전화',52:'전송한 동영상',53:'통화 기록',54:'왕만길',55:'메시지 검색   /   북항',58:'010-****-6142',61:'이체 결과 조회'}[id]
    text(title,360,138,46,ink,580,'center')
    rect(40,194,640,2,'#b4c7c4')
    if(id===50)home()
    if(id===52||id===58){
      if(id===52)tabs('끝자리 6142','끝자리 9091')
      const y=id===58?245:360
      rect(132,y,548,309,'#162428',20)
      if(previewing&&clip.readyState>=2)c.drawImage(clip,132,y,548,309)
      else if(thumb?.naturalWidth)c.drawImage(thumb,132,y,548,309)
      if(clip.paused){
        rect(388,y+224,292,85,'#080c0ec7',8);text('▶   00:17',425,y+265,37,'white')
      }else rect(132,y+304,548*clip.currentTime/17,5,'#ffd47e')
      hit(132,y,548,309,()=>id===52&&!tab?go(57):clip.paused?clip.play():clip.pause())
      const next=bubble(messages[tab],y+334)
      if(id===58){bubble(quotes(58)[0],next,true);ready()}
      else if(tab)bubble('입금처   왕만길   /   끝 4106',next)
      else if(permitted(58))link(58,next+68,'받은 답장 보기','6142')
    }
    if(id===53){
      text('오늘',44,299,34,muted)
      link(53,400,'010-****-9091','영상통화 18:47')
      hits.at(-1).run=()=>{expanded=!expanded;paint()}
      if(expanded){
        rect(36,487,648,410,'white',16)
        text('영상통화    6분 18초',80,577,46,green)
        for(const [i,t] of ['18:47:54     연결','18:54:12     종료'].entries())text(t,94,700+i*104,42)
        ready()
      }
    }
    if(id===54){
      tabs('두 달 전','오늘')
      if(tab)bubble(settlement[2],396,true)
      else bubble(settlement[1],bubble(settlement[0],396,true))
    }
    if(id===55){
      text('주임님 오늘도 북항?',48,305,37);text('대화 보기  ›',664,305,32,green,230,'right')
      rect(40,375,640,2,'#b4c7c4')
      hit(30,217,662,160,()=>{expanded=!expanded;paint()})
      if(expanded){bubble(baseball[1],bubble(baseball[0],448),true);ready()}
    }
    if(id===61){
      tabs('두 달 전','오늘')
      rect(36,365,648,820,'#ffffff',10)
      text(tab?'오늘 보낸 내역':'이체 확인증',91,483,49)
      text(tab?'0건':'10,000,000원',91,628,64,green)
      if(tab)text('이체 내역이 없습니다.',91,800)
      else{
        ;[['받는 분','왕만길'],['입금 계좌','***-******-4106'],['처리 결과','이체 완료']].forEach(([a,b],i)=>{
          rect(91,726+i*108,545,2,'#b4c7c4');text(a,93,778+i*108,34,muted);text(b,620,778+i*108,36,ink,352,'right')
        })
        c.save();c.translate(523,1093);c.rotate(-.1);c.strokeStyle='#973a32';c.lineWidth=4;c.strokeRect(-104,-42,208,84)
        text('처리 완료',0,0,34,'#973a32',182,'center');c.restore()
      }
    }
    rect(251,1434,218,9,'#354549',5)
    map.needsUpdate=true;update()
  }
  if(input){
    input.onfocus=()=>{typing=true;paint()}
    input.onblur=()=>{typing=false;paint()}
    input.oninput=()=>{query=input.value.trim();paint()}
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)input.blur()}
  }
  model.action=hit=>{
    if(hit?.object!==screen)return
    const x=hit.uv.x*W,y=(1-hit.uv.y)*H
    const button=hits.findLast(b=>x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h)
    if(button)return ()=>{cue('click');button.run()}
  }
  model.stop=()=>{alive=false;if(request)clip.cancelVideoFrameCallback(request)}
  paint()
  if(id===53)hint('영상통화 내역을 눌러 연결과 종료 시각을 확인하세요.')
  if(id===55)hint('검색 결과를 눌러 앞뒤 대화를 확인하세요.')
  if(id===50)hint(!owns(57)?'전송한 영상을 수집한 뒤 촬영 원본과 대조하세요.':'현장에서 찾은 이름이나 팀 이름으로 검색하세요.')
  return model
}
