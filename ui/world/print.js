// Wait for the local type before baking any of the paper faces, including the intro cell.
await Promise.all(['Record','Letter','Ballpoint','Brush'].map(async name=>{
  const face=new FontFace(name,'url('+new URL('../fonts/'+name+'.woff2',import.meta.url).href+')')
  try{document.fonts.add(await face.load())}catch{console.warn('서체 대체',name)}
}))
const ink='#202d31',red='#96392c',pen='#1a375e',teal='#234c50'
const sans='bold',type='Record',fine='Letter',hand='Ballpoint',brush='Brush'

export function artwork(k,key,w,h){
  const W=1000,H=W*h/w,res=w>.4?1536:1280
  const map=k.texture(res,Math.round(res*h/w),c=>{
    c.scale(res/W,res/W)
    let seed=543
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    function fill(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
    function line(x,y,a,b,col='#495757',d=2){
      c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=d;c.stroke()
    }
    function frame(x,y,a,b,col=ink,d=2){c.strokeStyle=col;c.lineWidth=d;c.strokeRect(x,y,a,b)}
    function text(t,x,y,size,font=type,col=ink,width=920-x,align='left',tilt=0){
      c.save();c.translate(x,y);c.rotate(tilt)
      c.textAlign=align;c.textBaseline='middle';c.fillStyle=col
      c.font=font===sans?'bold '+size+'px "Apple SD Gothic Neo",sans-serif':size+'px '+font+',serif'
      c.fillText(t,0,0,width);c.restore()
    }
    function center(t,x,y,size,font=type,col=ink,width=875){text(t,x,y,size,font,col,width,'center')}
    function write(lines,y,dy,size=54,font=hand,color=pen,x=89,width=813){
      lines.forEach((t,i)=>text(t,x+rand()*8,y+i*dy,size,font,color,width,'left',rand()*.014-.008))
    }
    function rules(start,end,dy,col='#425b7759',x=68,width=866){
      for(let y=start;y<end;y+=dy)line(x,y,x+width,y,col,1.7)
    }
    function strike(x,y,width){
      for(let i=0;i<2;i++)line(x,y+i*6,x+width,y-9+16*i,ink+'c8',3)
    }
    function oval(x,y,a,b,col=red,tilt=-.09,d=5){
      c.beginPath();c.ellipse(x,y,a,b,tilt,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=d;c.stroke()
    }
    function crease(y){
      const g=c.createLinearGradient(0,y-23,0,y+24)
      for(const [s,col] of [[0,'#623e1b00'],[.45,'#69421c23'],[.52,'#fff9d899'],[1,'#fff1be00']])g.addColorStop(s,col)
      fill(0,y-23,1000,47,g)
    }
    function stamp(x,y,t){
      c.save();c.translate(x,y);c.rotate(-.12)
      frame(-68,-34,136,68,'#a13c32b5',5);center(t,0,0,37,type,'#a13c32cf',118);c.restore()
    }
    function grid(y,dy,widths,rows,size=36,first=true){
      const left=(1000-widths.reduce((a,b)=>a+b))/2
      rows.forEach((r,i)=>{
        let x=left
        r.forEach((t,j)=>{
          const a=widths[j],b=y+dy*i,header=first&&!i
          if(header||!j)fill(x,b,a,dy,header?'#365657':'#5368611a')
          frame(x,b,a,dy,'#344443',1.7)
          const handwritten=t.startsWith('~')
          center(handwritten?t.slice(1):t,x+a/2,b+dy/2,size*(handwritten?1.42:header?.88:1),
            handwritten?hand:header||!j?sans:type,header?'#fffdf2':handwritten?pen:ink,a-18)
          x+=a
        })
      })
    }
    function header(title,sub){
      text('백암교도소     /     '+sub,57,44,24,sans,teal)
      line(56,73,944,73,teal,4);center(title,500,130,60,type)
    }
    function docket(title,sub){
      text('백암교도소    '+sub,75,140,29,sans,teal)
      line(74,179,927,179,ink,4);center(title,500,253,67)
      line(74,320,927,320,ink,2)
      text('담당',95,H-122,34);line(199,H-99,502,H-99)
      text('확인',557,H-122,34);line(651,H-99,915,H-99)
    }
    const chalk=key===42
    fill(0,0,W,H,({42:'#193d37',18:'#e1d3ae',19:'#e6d6b5',35:'#f2e3a1',38:'#eee7d8',16:'#f8ebd8',17:'#f4ead3',39:'#eee6cd',14:'#d8e1dc',15:'#ced8cd',23:'#e3d9c0'})[key]||'#f2f0e6')
    switch(key){
      case 49:
        docket('시신 감정서','의뢰 사건   /   2수용동 공동 샤워실')
        grid(382,94,[203,641],[['성명','왕만복    1001'],['사인','목 압박에 의한 질식']],40,false)
        text('목 부위 소견',82,665,42,sans,teal)
        line(81,711,918,711,teal)
        for(const [i,t] of ['손으로 목을 누른 흔적과 폭이 넓은','섬유로 압박한 흔적이 함께 남아 있다.','','이 소견만으로는 두 압박의 선후나','행위자의 수를 확정할 수 없다.'].entries())
          text(t,87,780+i*75,42)
        stamp(814,H-129,'감정')
        break
      case 16:case 'autumn':{
        const spring=key===16
        fill(0,0,W,H,spring?'#faead3':'#edf0e4')
        rules(236,H-55,96,spring?'#ba72734a':'#62757652')
        text(spring?'4월 12일':'10월 8일',690,103,62,fine,pen)
        write(spring?['아빠, 방 두 개짜리로 계약했어!','아빠 방은 작은 쪽이야.','침대 놓고도 창문 열려.','','줄자로 재는데 주인아저씨가','침대가 그렇게 크냐고 그러길래,','우리 아빠가 길다고 했지.','','창문 밑에 콘센트도 두 개야.','라디오 꽂으면 돼.']:
          ['이번부턴 이 주소로 보내.','월세가 벅차서 도로 원룸 왔어.','보증금은 다 받았어.','짐 뺄 때 보니까 아빠 방에','내 옷이 더 많더라.','라디오는 잘 싸 뒀어.','건전지도 빼 놨어.','전에 살던 집에서 전화가 왔어.','아빠 편지가 또 왔대.','이번 봉투에 쓴 주소,','수첩에다 꼭 옮겨 놔.'],
          191,96,62,fine,spring?pen:'#362e3a',81,837)
        crease(H/3);crease(2*H/3)
        break}
      case 'reply':
        rules(159,H-25,74);line(60,73,60,H-42,'#92492663')
        write(['우리 딸 보거라','','편지가 두 번이나 그리 갔구나.','수첩에는 고쳐 놓고 봉투에다가는','옛집 주소를 술술 적었나 보다.','오늘은 봉투부터 썼다.','','라디오 뒤에 뚜껑 잘 빠지지?','건전지 뺀 자리에 뚜껑이','쏙 들어간다. 따로 두지 마라.','','이번엔 집 보러 다니지 마라.','내가 나가서 같이 보자.'],121,74,61,brush,'#393932')
        text('아빠가',678,1078,67,brush,ink);crease(H/3);crease(2*H/3)
        break
      case 17:
        rules(206,H-92,112);text('성명  /  주소 및 전화번호',84,91,38,type,teal)
        write(['화물 배차장      새벽엔 뒷문','타이어 가게      큰길 건너','','우리 딸','   연립 가동  203호','   시장 골목  2층','   다온빌라  302호','','전화     010 -','쉬는 날은 오후에 전화'],264,112,66,brush,ink)
        strike(80,264,740);strike(85,375,771);strike(106,717,590);strike(108,824,540)
        text('××××  -  6142',434,1160,68,brush,pen,457)
        center('17',500,H-48,32)
        break
      case 'contacts':
        text('메  모',82,82,44,type);rules(220,H-61,96)
        write(['이사하면','','   수첩','   봉투 미리 써 놓은 것','   접견 신청할 때 쓴 주소','','다 고칠 것.','','라디오 건전지 작은 것 두 알'],187,96,61,brush,ink)
        break
      case 'mail':case 19:{
        const old=key===19
        fill(0,0,W,H,old?'#e0cb9e':'#ece9dc')
        if(!old){
          text('보내는 사람',49,54,23,sans,teal)
          text('다온빌라 302호',48,108,45,fine,pen)
          text('아빠에게',86,364,62,fine,pen,280,'left',-.079)
        }
        for(let i=0;i<5;i++){
          frame(640+i*53,394,45,50,'#af654ac7')
          frame(49+i*33,146,28,31,'#af654a91',1.5)
        }
        text('받는 사람',340,188,23,sans,teal)
        text('백암교도소',342,242,52,old?hand:fine,pen)
        text(old?'3300   윤진하 앞':'2525   차대호 님께',347,326,72,old?hand:fine,pen,557,'left',-.017)
        for(let j=0;j<2;j++)line(338,280+j*86,929,280+j*86,'#98684773',1.4)
        // Perforated postage, cancellation waves and a separate intake stamp.
        c.save();c.translate(820,31);c.rotate(.035)
        fill(0,0,125,138,'#fff8e7')
        for(let i=0;i<15;i++)for(const y of [0,137])fill(i*9,y-2,4,5,old?'#e0cb9e':'#ece9dc')
        for(let i=0;i<16;i++)for(const x of [0,124])fill(x-2,i*9,5,4,old?'#e0cb9e':'#ece9dc')
        fill(7,7,111,124,old?'#516b68':'#556d83')
        c.fillStyle='#f4c081';c.beginPath();c.arc(75,51,21,0,Math.PI*2);c.fill()
        for(let i=0;i<3;i++){
          c.beginPath();c.moveTo(7,113)
          for(let j=7;j<=118;j++)c.lineTo(j,72+14*i+11*Math.sin(j*.055+2*i)+3*Math.cos(j*.12))
          c.lineTo(118,113);c.fillStyle=['#b4b586','#79917e','#354d55'][i];c.fill()
        }
        text('대한민국 우편',14,121,13,type,'#f6eace',92);c.restore()
        c.save();c.translate(770,109);c.rotate(-.18)
        for(let i=0;i<4;i++){
          c.beginPath()
          for(let j=0;j<136;j++)c.lineTo(80+j,i*11-13+4*Math.sin(j*.091))
          c.strokeStyle='#302a278c';c.lineWidth=2;c.stroke()
        }
        for(const r of [76,69])oval(0,0,r,r,'#312a259c',0,2)
        center('우  편',0,-39,21,type,'#38352e')
        center(old?'백  암':'10. 08',0,0,26,type,'#312a25')
        for(const y of [-21,21])line(-66,y,66,y,'#322e29ae',2)
        c.restore()
        if(old){stamp(208,293,'접 수');crease(160)}
        break}
      case 'cover17':case 'cover39':{
        const book=key==='cover17'
        fill(0,0,W,H,book?'#633b30':'#26474c')
        for(let a of [19,29])frame(a,a,W-a*2,H-a*2,book?'#d4b675':'#70968a',2)
        if(book){
          center('전화 수첩',512,440,115,type,'#e8cc8b')
          line(232,540,780,540,'#bf9b5d',3);center('주소록',512,613,45,type,'#d6b774')
          fill(418,H-276,498,130,'#e2d9b9');text('2525    차대호',472,H-208,69,brush)
        }else{
          fill(148,279,715,592,'#e7dfc7');frame(165,296,680,558,teal,3)
          center('백암교도소   취사반',500,395,44);center('급식 조리철',500,550,100)
          line(222,675,786,675);center('국  /  찌개  /  탕',500,755,47,type,teal)
          stamp(761,849,'취사반')
        }
        break
      }
      case 18:
        rules(119,327,95,'#53687942');rules(479,H,112,'#53687942')
        text('만복이 동생 왕만길',72,78,80,brush,ink)
        write(['입금 끝 4106','보내는 사람 꼭 확인'],172,95,80,brush,ink,67)
        line(82,306,713,298,ink,3)
        write(['같은 이름이면 적어 둬라.','먼저 보낸 쪽에 날짜 물어보고.'],461,112,67,brush,ink,67)
        crease(331);break
      case 'depositFold':
        fill(0,0,W,H,'#ded3b5')
        rules(110,H-20,81,'#73634333')
        text('입금 확인용',61,64,43,type,'#695843')
        text('보낼 때마다',97,260,83,brush,ink,777,'left',-.06)
        text('뒷번호 볼 것.',106,390,74,brush,ink,781,'left',-.06)
        break
      case 'wornFlap':case 'cleanFlap':case 'gum':case 'debtHead':{
        const old=key==='wornFlap'||key==='debtHead'
        fill(0,0,W,H,old?'#e3ceaa':'#ede6d1')
        if(key==='gum'||key==='debtHead'){
          fill(0,6,W,32,'#ad854442')
          for(let i=0;i<260;i++)fill(rand()*W,9+rand()*24,4+rand()*18,rand()*5,'#845a2a1c')
          line(0,40,W,40,'#a4885d80')
        }
        if(key==='debtHead')text('엄마, 나 오늘도 맞았어.',89,106,64,fine,pen,810,'left',-.014)
        if(old)for(let j=0;j<4;j++)line(60+j*227,H,77+j*227,H-44-rand()*75,'#87552832',2)
        break}
      case 'transfer':
        text('입금 확인',77,95,57,type)
        grid(162,105,[228,360,277],[['월   일','보낸 사람','금  액'],['','',''],['','',''],['','','']],43)
        crease(331);break
      case 'pocket':case 'debt':{
        const old=key==='debt'
        fill(0,0,W,H,old?'#dfc99e':'#ede6d2')
        for(const x of [41,957]){
          line(x,0,x,H,'#71441b25',3)
          line(x+3,0,x+3,H,'#fffbe552',2)
        }
        line(0,H-10,1000,H-10,'#70462830',2)
        if(old){
          crease(148)
          write(['교도관이 왜 얼굴이 부었냐고','물어보길래 이가 아프다고 했어.','괜히 말했다가 엄마한테','무슨 일 생길까 봐.'],41,73,54,fine,pen,79,818)
          line(73,314,925,309,'#9571428a',2)
          write(['왕만길 4106 / 1,000','엄마 집으로 사람 보낸댔음'],351,53,44,fine,'#48413b',76)
        }else{
          for(let j=0;j<2;j++)oval(809,135,91+j*5,90+j*5,'#454339ab',-.21,2)
          center('우 편',809,92,24,type,'#434438')
          center('10. 08',809,143,34,type,'#434438')
          for(const y of [117,165])line(725,y,892,y,'#434438bc',2)
          text('아빠에게',100,318,80,fine,pen,490,'left',-.085)
        }
        break}
      case 20:
        text('야구    /    경기 결과',56,55,34,sans);text('남부 3 대 2 북항',474,56,49,type)
        grid(111,70,[146,...Array(9).fill(66),76,76],[['구단',1,2,3,4,5,6,7,8,9,'계','안타'].map(String),
          ['남부','0','0','2','0','0','0','0','1','0','3','7'],['북항','0','1','0','0','0','1','0','0','0','2','6']],37)
        text('결승타    8회 초 2사 2루, 좌전 안타',61,367,31)
        write(['33   -60       문  +20       25 안 함','33 누계 천, 영감 쪽'],459,124,80,hand,'#393b3b')
        crease(392);break
      case 23:{
        fill(0,0,1000,H,'#e1e6d7');fill(0,399,1000,270,'#346457')
        text('백암 목장',63,81,45,sans,teal);text('흰우유',50,243,170,type,teal)
        text('원유 100%     200 mL',64,340,37,sans,teal)
        text('마신 뒤에는 펼쳐서 말려 주세요.',62,569,41,sans,'#edf5dc')
        text('접견일은 뒤에',559,235,67,hand,pen,410,'left',-.13)
        for(let x of [474,883]){line(x,0,x,H,'#5245314a',6);line(x+4,0,x+4,H,'#ffffee99',4)}
        break}
      case 'calendar':
        text('이달의 일정',45,61,65,brush)
        text('접견',759,57,58,hand,red);oval(809,54,80,34)
        grid(112,84,Array(7).fill(132),[['일','월','화','수','목','금','토'],...Array.from({length:5},()=>Array(7).fill(''))],33)
        for(let j=0;j<31;j++)text(String(j+1),48+j%7*132,217+84*Math.floor(j/7),25,fine,ink,54)
        for(const [n,t,f,col] of [[3,'이발',type,ink],[11,'책 반납',fine,pen],[20,'양말 신청',hand,ink],[24,'딸 오는 날',brush,pen]]){
          const x=104+(n-1)%7*132,y=251+84*Math.floor((n-1)/7)
          center(t,x,y,43,f,col,126);if(n===24)oval(x,y-13,77,42)
        }
        crease(354);break
      case 35:
        rules(121,H,81)
        write(['야간 근무자께','42호 온수 손잡이 아직 안 옴.','시설계에서 부품 오면 전화 준답니다.','2동 공 3호 교환 신청. 바람 넣어도','다음 날이면 또 빠져요.','야간에 보온병 비워 둘 것.','마개는 따로 빼서 말려 주세요.'],86,81,61,hand)
        crease(365);break
      case 'handover':
        text('시설계    /    수선 신청인 보관용',64,58,34,sans,teal)
        grid(131,102,[259,602],[['접수 번호','~제 42 호'],['장소','~2동 공동 샤워실'],['고장 부위','~온수 조절 손잡이'],['처리 구분','부품 대기     /     수리 완료']],40,false)
        oval(478,490,115,36,pen);stamp(830,564,'접수');break
      case 38:
        text('취사반     4월 17일',77,116,57,brush,ink)
        text('벌써 3년 전이네.',612,89,47,hand,pen,355,'left',-.09)
        text('왼쪽부터 조봉구, 배칠성',74,209,63,brush)
        write(['국자하고 배 사장.','나가면 첫 그릇 공짜.'],396,111,78,hand,pen,265,690)
        break
      case 'soup':
        header('국밥 조리 순서','취사반')
        for(const [j,lines] of [
          ['고기는 삶아서 결을 가로질러 얇게 썰어 둔다.','마르지 않게 육수를 조금 끼얹는다.'],
          ['육수에 무를 넣고 끓인다. 무가 익으면','국물 위에 뜨는 기름을 걷는다.'],
          ['배식 직전에 고기를 넣는다. 첫 통에 고기가','몰리니 국자를 바닥까지 넣어 한 번 젓고 뜰 것.']
        ].entries()){
          line(76,220+j*253,907,220+j*253,teal)
          text('0'+(j+1),83,279+j*253,42,sans,teal)
          write(lines,354+j*253,65,41,type,ink,80,825)
        }
        write(['파는 따로 담아 배식대에 보낼 것.','국통에 미리 넣으면 마지막 방에','갈 때쯤 누렇게 뜬다.'],1031,75,57,hand,pen,88)
        break
      case 39:
        header('국밥     100인분','기준량표')
        grid(219,91,[300,181,354],[['재료','중량','손질'],['소고기','8 kg','삶아서 얇게'],['무','5 kg','나박썰기'],['대파','1 kg','송송 썰기'],['마늘','300 g','다지기']],41)
        text('배식 수량 확인',87,810,43,sans,teal,488)
        write(['통마다 인원표를 먼저 붙인다.','빈 통은 뚜껑을 열어 둔다.'],903,89,45,hand,ink,88,443)
        for(const [x,y,r] of [[775,1030,182],[614,1130,67],[234,1190,37]]){
          const g=c.createRadialGradient(x,y,r*.5,x,y,r)
          g.addColorStop(0,'#86582123');g.addColorStop(.96,'#97663335');g.addColorStop(1,'#99661d00');fill(x-r,y-r,r*2,r*2,g)
        }
        break
      case 9:
        header('공동 목욕 순서','2수용동')
        grid(204,85,[194,308,380],[['호실','입실 및 복귀','준비 사항'],['5호실','17:50 ~ 18:10','수건 수량 확인'],['6호실','18:15 ~ 18:40','인솔   문기범'],['종료 후','청소 및 온수 점검','배수망 이물질 제거']],40)
        write(['사용한 수건은 칸막이 옆 바구니에 넣어 주세요.','젖은 바닥에 옷을 내려놓지 마세요.'],611,66,38,type,ink,62,876)
        break
      case 14:
        header('6호실   이번 주 청소 당번','2수용동')
        for(const [i,t] of ['바닥','세면대','식기','행주 개기'].entries()){
          const x=53+i*225
          fill(x,206,217,83,teal);center(t,x+108,248,38,sans,'#fff')
          frame(x,289,217,129,'#526462')
        }
        text('걸레는 빨아서 펴 널고, 대야는 엎어 두세요.',64,475,37)
        text('청소용 솔 제자리',70,564,67,hand,pen,470,'left',-.04)
        text('청소용 솔 제자리',478,592,77,brush,red,459,'left',-.03)
        break
      case 15:
        header('6호실   자리 배정','2수용동')
        grid(196,98,[422,422],[['화장실 쪽','맞은편'],['1001   왕만복','7707   배칠성'],['2525   차대호','8080   조봉구']],46)
        line(66,540,925,540);text('자리 변경 시 번호표를 빼서 관구실에 반납할 것.',72,581,35)
        break
      case 26:
        header('운동 편성표','2수용동')
        grid(197,76,[203,345,345],[['구분','오전   14명','오후   18명'],['1호실','2명','3명'],['2호실','3명','3명'],['3호실','2명','3명'],['4호실','3명','4명'],['5호실','2명','3명'],['6호실','1001    3300','2525    7707']],38)
        text('작업 사정에 따라 변경 가능. 운동 후 인원 재확인.',63,767,32,sans)
        break
      case 29:
        docket('당직 근무 일지','운동장')
        text('전일분',798,137,42,hand,red,130,'left',-.05)
        grid(362,86,[236,196,405],[['근무 구분','주간','2수용동   운동장']],37,false)
        rules(562,1199,81)
        write(['운동 전 난간 고정 상태 확인. 반환점에','고인 물을 밀대로 걷어 냄.','오전 운동 종료 후 인원 대조.','3300 좌측 볼 부종. 치통이라 답함.','진료 신청 안내.','오후 운동 종료. 배구공 두 개를 거두어','보관함에 넣음. 그늘막 아래 의자를','안쪽으로 옮김.'],526,81,56,hand,pen)
        stamp(847,H-139,'당직');break
      case 31:
        docket('저녁 근무표','관구실')
        grid(374,110,[225,297,310],[['구분','인솔','복귀 예정'],['5호실','문기범 외 1명','18:10'],['6호실','문기범','18:40']],43)
        text('보조 근무자 교대',85,786,42,sans)
        write(['5호실 복귀 후 옆 구역 담당.','다음 근무자에게 열쇠를 넘기고','장비 인계표에 수량을 적을 것.'],878,69,43,type,ink)
        line(77,1086,922,1086);text('수건은 인솔 전에 받아 둘 것',134,1154,63,hand,pen)
        stamp(771,H-132,'배치');break
      case 32:
        header('장비 인계표','관구실')
        grid(198,84,[309,156,395],[['공용 장비','수량','인계 시 점검 사항'],['무전기','2대','전원 및 충전 상태'],['열쇠 꾸러미','2조','고리와 표찰 대조'],['호출 응답기','1대','시험 호출 후 회신']],39)
        center('개인 휴대전화 반입 금지',500,608,50,sans,red)
        center('근무 전 보관함 확인. 개인 물품은 지정 칸에 보관할 것.',500,681,32)
        break
      case 'incident':case 'discovery':{
        const first=key==='discovery'
        docket(first?'발견 경위서':'사고 보고서',first?'본인 작성':'관구실  /  초안')
        grid(374,94,[236,604],[['작성자',first?'~7707  배칠성':'~문기범'],['장소','~2동 공동 샤워실']],41,false)
        text(first?'발견 직전 행적':'사고 개요',88,646,40,sans,teal)
        rules(745,H-194,83)
        if(first){
          text('발견 후 조치',87,893,40,sans,teal)
          write(['문 주임을 불렀습니다. 복도에 대고','소리를 질렀습니다. 샤워실로 빨리','오시라고, 왕 영감이 쓰러져 있다고','문 앞에서 손도 흔들었습니다.'],956,83,58,brush,ink)
        }else{
          write(['목욕을 마치고','공동 샤워실에서 1001 왕만복이','쓰러져 있다는 말을 듣고 들어감.','최초 발견자는 같은 방 수용자','7707 배칠성.'],712,83,56,hand,pen)
          strike(84,709,340);text('조치 사항',87,1130,39,sans)
        }
        break}
      case 'clinical':case 'counsel':{
        const medical=key==='clinical'
        docket(medical?'진료 신청서':'개별 상담 기록',medical?'의무실':'상담실')
        grid(364,100,[200,226,198,201],[['수용 번호','','성명',''],['수용동','  동     호실','신청일','  월     일']],36,false)
        text(medical?'어디가 어떻게 불편합니까?':'상담을 신청한 사유',85,651,42,sans,teal)
        rules(773,H-258,85)
        text(medical?'증상이 시작된 날과 이전 진료 여부를 함께 적어 주세요.':'상담을 마친 뒤 기록지는 담당자에게 직접 제출하세요.',82,H-241,30)
        break}
      case 40:
        header('오전 작업 배치','작업반 출근 확인')
        grid(202,87,[204,287,383],[['작업반','6호실 배정','작업 시작 전'],['취사','7707','앞치마와 위생모 수령'],['포장','2525','상자 수량 대조'],['미배정','1001    3300','해당 없음']],38)
        text('작업을 마친 뒤에는 지급받은 물품을 각 반에 반납할 것.',67,611,34)
        break
      case 41:
        center('사용 후 수량 대조',500,52,49,sans)
        grid(108,101,[331,158,161,257],[['품목','지급','반납','반납 서명'],['전용 국자','2개','2개','~취사반']],43)
        break
      case 42:
        for(let i=0;i<125;i++)line(17+rand()*433,rand()*H,497+rand()*511,rand()*H,'#d1ddc805',20+rand()*34)
        text('저녁 배식',54,74,88,brush,'#ffefbc')
        text('반납 통',636,80,72,hand,'#f0f4df')
        line(53,143,934,140,'#dce6d9',3);line(577,35,571,588,'#dce6d9',4)
        write(['일반식      112','죽                3','저염식         5','합계         120'],211,121,82,brush,'#eff3e1',55,478)
        line(56,497,528,492,'#f2eed0',4)
        write(['6개 다 옴','뚜껑 교체 1개'],222,102,62,hand,'#ffe699',615,329)
        write(['죽 그릇은','따로 빼 둘 것'],467,89,64,brush,'#f4f0dd',620,322)
        break
      case 'news':{
        fill(0,0,W,H,'#e4decd')
        text('백암 소식',51,86,96,type)
        text('제 38 호     백암교도소 도서실',506,106,27,sans)
        line(49,166,951,166,ink,8);line(49,181,951,181)
        center('바둑돌을 세어 봤더니',500,269,69)
        center('도서실에서 온 편지',500,357,30,sans,teal)
        const left=['  이번에 바둑판을 걷으면서','돌도 한번 세어 봤습니다.','어느 통은 흰 돌이 모자라고','어느 통은 뚜껑이 안 닫힐','만큼 검은 돌이 많았습니다.','','  모자란 흰 돌은 엉뚱한 데','있었습니다. 책을 나르는','수레 밑을 보니 바퀴 틈에','세 개나 끼어 있더군요.','바퀴가 뻑뻑해서 지난주에','기름칠까지 했는데 말이죠.']
        const right=['  이참에 통마다 돌을 다시','나눠 담았습니다. 한 판 다','두고 나면 탁자 밑을 한 번','봐 주세요. 수레는 제가','밀기 전에 들여다볼게요.','','  참, 돌을 찾다가 책갈피도','여럿 찾았습니다. 그림엽서','한 장과 네 번 접은 색종이','두 장입니다. 찾으실 분은','다음번 수레가 올 때 읽던','책 제목을 알려 주세요.']
        line(495,439,495,1083,'#52493088')
        for(const [j,col] of [left,right].entries())col.forEach((str,n)=>text(str,58+j*463,457+n*54,32,type,ink,411))
        line(52,1114,946,1114)
        text('독자 투고',63,1185,41,sans,teal)
        text('다음 호에는 방마다 다른 바둑 규칙을 싣습니다.',297,1177,29,type,ink,628)
        text('한 수 물러 주는 일로 다툰 적이 있다면 사연을 보내 주세요.',63,1257,30,type,ink,877)
        crease(661);break}
      case 'library':
        header('책 수레에 새로 들어온 책','도서실')
        for(const [j,[title,first,last]] of [
          ['우리 동네 새 도감','참새와 비슷한 새를 모아 놓았습니다.','꼬리 끝 모양과 나는 모습을 함께 그렸습니다.'],
          ['혼자 두는 끝내기','뒤쪽에 같은 바둑판이 두 번씩 실려 있습니다.','오른쪽을 가리고 다음 수를 생각해 보세요.'],
          ['식당의 아침','새벽시장에 가는 첫차를 타고 여섯 군데','식당의 아침 준비를 따라간 사진집입니다.']
        ].entries()){
          const y=288+j*309
          line(55,y-74,940,y-74,teal)
          text('0'+(j+1),71,y,41,sans,teal)
          text(title,189,y,51,type)
          text(first,193,y+91,36,type,ink,733);text(last,193,y+152,36,type,ink,733)
        }
        line(55,1140,940,1140,teal)
        text('신청할 때는 책 제목과 수용 번호를 함께 적어 주세요.',68,1223,33,sans,teal,873)
        crease(661);break
      case 'menu':
        header('저녁 급식표','취사장')
        grid(218,99,[226,360,279],[['구분','주식','국'],['일반식','쌀밥','뭇국'],['죽','흰죽','별도 용기'],['저염식','쌀밥','간 맞추기 전 분리']],40)
        text('배식이 끝나면 뚜껑과 용기의 번호를 맞춰 세척대로 보내 주세요.',60,683,32,type,ink,880)
        break
      default:throw Error('Unknown print face '+key)
    }
    const wash=c.createLinearGradient(0,0,W,0)
    for(const [s,col] of [[0,'#361e114a'],[.07,'#744f250a'],[.74,'#ffffff04'],[.98,'#4a2e1410'],[1,'#391d1430']])wash.addColorStop(s,col)
    fill(0,0,W,H,wash)
    for(let j=0;j<6300;j++)fill(rand()*W,rand()*H,.5+rand()*3,rand()*2,rand()<.52?'#4328151c':'#fff6df30')
  })
  return k.mat(0xffffff,.83,0,{map})
}
