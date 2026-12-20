// A short surface contact consists of friction, an impact and a few resonant modes.
// Synthesize each take with a different grain, timing and pressure.
const rate=24000, tau=2*Math.PI
export const between=(a,b)=>a+(b-a)*Math.random()

// Band-pass white noise, compensated for the bandwidth of the filter.
function band(hz,q){
  const w=tau*hz/rate,alpha=Math.sin(w)/(2*q)
  const b=1/(1+alpha),c=2*Math.cos(w)*b,d=(alpha-1)*b
  const level=Math.sqrt(3*alpha*b)
  let x=0,y=0,u=0,v=0
  return ()=>{
    const n=Math.random()*2-1
    const s=level*(n-y)+c*u+d*v
    y=x;x=n;v=u;u=s
    return s
  }
}

export function take(ctx,kind){
  const data=new Float32Array(.8*rate)
  let length=0
  function strike(start,duration,hz,level,q=1,attack=.001){
    const offset=Math.floor(rate*start),end=Math.min(data.length,offset+Math.floor(rate*duration))
    const source=q?band(hz,q):null
    const rise=Math.max(1,rate*attack),decay=Math.exp(-5/Math.max(1,end-offset-rise))
    let amp=level
    for(let i=offset;i<end;i++){
      const t=i-offset
      if(t>rise)amp*=decay
      data[i]+=amp*Math.min(1,t/rise)*(source?source():Math.sin(t*tau*hz/rate))
    }
    length=Math.max(length,end)
  }
  function hit(t,f,v,ring=.13){
    strike(t,.034,f*2.1,v*.39,.64)
    strike(t,ring,f,v*.46,3.2)
    strike(t,ring*.66,f*.47,v*.56,2)
  }
  function steel(t,f,v,tail){
    hit(t,f,v,.075)
    const pitch=f*between(.98,1.02)
    for(const [i,m] of [1,1.51,2.36,3.18,4.79,6.1].entries()){
      strike(t,tail*between(.54,1),pitch*m,v*.53/(1+i*.36),0)
    }
  }
  function brush(t,f,v,d){
    strike(t,d,f,v,.8,d*.23)
    for(let i=0;i<10;i++)strike(t+between(.01,d*.57),d*.23,f*between(.62,2.1),v*between(.14,.68),1.3,.006)
  }
  switch(kind){
    case 'tile':case 'concrete':case 'linoleum':case 'grit':{
      const hard=kind==='tile',soft=kind==='linoleum',grit=kind==='grit'
      const toe=between(.081,.122),f=between(132,187)
      const pressure=between(.78,1.14)
      brush(0,between(570,1020),.019,.107)
      // Heel through the floor, then the rest of the sole rolls forward.
      strike(.037,.127,f,.067*pressure,1.76,.004)
      strike(.036,.076,f*2.5,.031,1.1,.003)
      hit(.034,hard?1340:soft?505:924,grit?.023:soft?.026:.048,.082)
      strike(toe,.093,between(196,277),.037,1.4,.005)
      brush(toe-.017,soft?610:1320,grit?.031:between(.012,.023),between(.078,.165))
      if(hard)strike(toe,.076,2230,.021,2)
      if(grit)for(let i=0;i<38;i++)strike(between(.031,.206),between(.01,.039),between(950,4900),between(.006,.029),1.5)
      break
    }
    case 'latch':
      steel(0,895,.066,.139);hit(.041,375,.119);steel(.093,325,.116,.31)
      strike(.108,.396,98,.087,3);brush(.134,462,.046,.43)
      strike(.205,.29,837,.013,31,.054);steel(.514,207,.075,.23)
      break
    case 'cabinet':case 'slam':
      if(kind==='cabinet'){
        steel(0,648,.095,.165);hit(.045,268,.105)
        strike(.041,.255,719,.017,27,.059);brush(.05,540,.032,.23)
      }else{
        hit(0,146,.195,.267);steel(.006,410,.113,.31)
        steel(.048,671,.039,.14);hit(.08,176,.052)
      }
      break
    case 'keys':
      for(let i=0;i<7;i++)steel(between(0,.23),between(910,1700),between(.019,.056),.25)
      break
    case 'bowl':case 'ladle':case 'pot':
      brush(0,1460,.022,.124)
      steel(.012,kind==='pot'?243:kind==='bowl'?673:1044,.081,.365)
      strike(.019,.155,kind==='pot'?615:2230,.034,6)
      steel(between(.03,.082),kind==='pot'?395:1470,.053,.29)
      strike(.002,.17,184,.043,2)
      break
    case 'tap':
      hit(0,365,.095);steel(.016,1213,.035,.09)
      strike(.038,.179,576,.023,18,.028)
      break
    case 'glass':steel(0,1568,.045,.158);hit(.012,566,.065);break
    case 'stones':
      hit(0,242,.134)
      for(let i=0;i<7;i++)hit(between(.005,.09),between(940,1970),.034)
      break
    case 'paper':case 'cloth':
      brush(0,kind==='cloth'?720:1894,.031,.22)
      brush(.088,kind==='cloth'?1579:3286,.02,.16)
      if(kind==='paper')hit(.16,325,.047)
      break
    case 'plastic':hit(0,796,.099);hit(.052,494,.084);break
    case 'wood':hit(0,198,.143);hit(.025,488,.063);break
    case 'rubber':strike(0,.15,124,.122,3.4);brush(.007,680,.043,.135);break
    case 'nib':hit(0,1845,.086);steel(.025,1299,.056,.068);break
    case 'switch':hit(0,1330,.066);hit(.031,760,.057);break
    case 'tick':hit(0,1857,.078);hit(.014,963,.037);break
    case 'rewind':
      brush(0,2050,.032,.248)
      for(let i=0;i<16;i++)hit(.021+i*.013,1050+i*44,.011)
      hit(.233,364,.116);steel(.26,912,.048,.109)
      break
    case 'tape':
      hit(0,780,.094);brush(.018,2830,.033,.307)
      for(let i=0;i<23;i++)strike(.025+i*.011,.015,1017,.022,6)
      steel(.29,1182,.068,.129)
      break
    case 'drip':{
      const f=between(525,996)
      strike(0,.051,2430,.03,1)
      strike(.008,.106,f,.041,14);strike(.019,.074,f*1.38,.038,24)
      break
    }
    case 'chain':
      for(let i=0;i<13;i++)steel(between(.02,.48),between(380,930),between(.008,.029),.18)
      brush(.012,1290,.011,.41)
      break
    case 'pipe':strike(0,.39,147,.088,6);steel(.004,382,.036,.24);break
    default:return
  }
  const buffer=ctx.createBuffer(1,length,rate)
  buffer.copyToChannel(data.subarray(0,length),0)
  return buffer
}

// RT60, reflected gain, air resonance, motor speed, background level and floor.
export const spaces=[
  [1.47,.43,562,89,.009,'tile'],       // tiled shower
  [1.93,.55,292,120,.007,'concrete'],  // long corridor
  [.44,.18,387,85,.004,'linoleum'],
  [.54,.065,204,0,.013,'grit'],
  [.49,.16,678,97,.006,'linoleum'],
  [1.09,.33,365,72,.011,'tile'],
  [.79,.29,217,120,.0038,'concrete'],
  [.36,.13,330,91,.0046,'linoleum'],
  [.72,.23,873,61,.006,'linoleum']
]

export function reflections(ctx,room){
  const [tail]=spaces[room],r=ctx.sampleRate
  const buffer=ctx.createBuffer(2,Math.ceil(r*tail),r)
  for(let side=0;side<2;side++){
    const a=buffer.getChannelData(side)
    let low=0,power=0
    for(let i=Math.floor(r*(room===3?.075:.013));i<a.length;i++){
      low+=.34*(Math.random()*2-1-low)
      a[i]=low*Math.exp(-6.91*i/a.length)
      power+=a[i]*a[i]
    }
    const norm=.78/Math.sqrt(power)
    for(let i=0;i<a.length;i++)a[i]*=norm
    for(const t of [.011,.023,.043,.068]){
      a[Math.round((t*between(.9,1.1)+(room===3?.085:0))*r)]=between(.16,.35)
    }
  }
  return buffer
}

export function ambience(room){
  const [,,hz,motor]=spaces[room],yard=room===3
  const buffer=new AudioBuffer({numberOfChannels:2,length:rate*9,sampleRate:rate})
  const [airLevel,bass,high,hum]=[
    [.43,.66,.11,.54],[.35,.79,.092,.78],[.51,.37,.17,.61],
    [.96,.87,.16,0],[.58,.41,.15,.49],[.64,.68,.19,.79],
    [.31,.9,.048,.36],[.52,.31,.12,.58],[.35,.54,.14,.84]
  ][room]
  for(let ch=0;ch<2;ch++){
    const a=buffer.getChannelData(ch),air=band(hz,room===5?1.85:.95),rumble=band(98,1.1),vent=band(1480,.78)
    const gust=band(471,2),rotor=band(motor||177,12)
    for(let i=0;i<a.length;i++){
      const t=tau*i/rate
      const breeze=.58+.29*Math.sin(2*t/9+ch*.4)+.11*Math.sin(5*t/9)
      const airNoise=airLevel*air()+bass*rumble()+high*vent()
      if(yard){
        a[i]=airNoise*breeze+gust()*.64*breeze**3
      }else{
        const motorPhase=motor*t+.25*Math.sin(t/3)
        const fan=.5*Math.sin(motorPhase)+.27*Math.sin(2*motorPhase)+.11*Math.sin(4*motorPhase)
        const pulse=room===5?.19:room===4||room===2||room===7?.11:.035
        a[i]=airNoise*(.73+.21*breeze+pulse*Math.sin(13*t))+hum*(fan+.47*rotor())*(.83+.16*Math.sin(7*t/9))
      }
    }
    seam(a)
  }
  return buffer
}
function seam(a){
  const delta=a[a.length-1]-a[0]
  for(let i=0;i<64;i++)a[i]+=delta*(1-i/64)
}

export function runningWater(ctx,shower){
  const buffer=ctx.createBuffer(1,rate*4,rate)
  const a=buffer.getChannelData(0),spray=band(shower?3310:1750,.82),hollow=band(shower?630:379,1.5)
  for(let i=0;i<a.length;i++){
    const t=tau*i/rate
    a[i]=(shower?.5*spray()+.32*hollow():.31*spray()+.35*hollow())*
      (.89+.09*Math.sin(7*t)+.08*Math.sin(11*t)+.12*Math.sin(3.25*t))
  }
  // Random short splashes break up the steady flow in a porcelain basin.
  for(let j=0;j<(shower?850:475);j++){
    const start=Math.floor(Math.random()*(a.length-1200))
    const freq=shower?between(1000,5600):between(340,1820)
    const amp=shower?between(.19,.67):between(.14,.52)
    const decay=shower?112:between(96,207)
    for(let i=0;i<1030;i++)a[start+i]+=amp*Math.sin(tau*freq*i/rate*(1+.00032*i))*Math.exp(-i/decay)
  }
  seam(a)
  return buffer
}
