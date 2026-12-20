import {PI,sin,cos,abs,pow,max,mix,clamp,bell,tint,group,sculpt} from './form.js'

export function cut(head,p,section,surface,K){
  const {id,hair}=p,old=id==='wang',cha=id==='cha',bae=id==='bae',yun=id==='yun',mun=id==='mun',jo=id==='jo'
  const {patch,line}=sculpt(group(head,'Hair'))
  const crown=tint(hair),light=tint(old?'#fff6e0':cha?'#69655e':'#6e5144')
  const fade=a=>cha?clamp((abs(a)-.68)*2.6)*clamp((2.35-abs(a))*1.6):0
  const edge=a=>{
    const t=abs(a)
    const brow=yun?9.21:cha?12.27:old?14.76:mun?12.76:jo?11.31:11.32
    const cut=old?3.3*bell(t-.58,.32):mun?2.58*bell(a-.53,.15):cha?1.41*bell(t-.72,.32):0
    return brow+cut-clamp((t-.89)/.38)*(brow+1.71)+4.26*bell(t-1.62,.29)-clamp((t-1.74)/.74)*10.3
  }
  function scalp(a,v,extra=0){
    const y=mix(edge(a),K,v),x=section(y)[0]*sin(a),z=surface(x,y,a)
    const ridge=.27*sin(28*a+v*3)+.14*sin(55*a-v*4)
    const loft=(jo?.76:yun?2.51:cha?1.15:old?1.9:2.3)+extra
    const width=(loft+.4+ridge*.34)*pow(1-v,.38)
    return [x+sin(a)*width,y+v*(loft+1.04)+ridge*.31*(1-v),z+width*cos(a)]
  }
  patch(144,46,(u,t)=>{
    const a=2*PI*(u-.5),v=clamp((t-.044)/.956),s=clamp(t/.044)
    const xyz=scalp(a,v,(s-1)*4.25)
    const base=crown.clone().lerp(light,.045+.028*sin(a*44+7*v)+.02*sin(a*116-6*v))
    base.lerp(tint('#b9ab9a'),fade(a)*clamp((16.4-xyz[1])/13)*(.33+.062*sin(39*a+v*3)))
    return [...xyz,base.multiplyScalar(.72+.28*s)]
  },null,true)
  function lock(points,width,depth,shade=.08,streak=true){
    const r=t=>width*(.018+.982*pow(sin(PI*t),.54))
    line(points,r,crown.clone().lerp(light,shade),depth,26,14)
    if(streak){
      const fine=points.map(([x,y,z],j)=>[x,y,z+r(j/(points.length-1))*depth*.99])
      line(fine,t=>.10*sin(t*PI),crown.clone().lerp(light,old?.68:shade+.11),.68,20,5)
    }
  }
  if(cha||jo){
    for(let i=0;i<93;i++){
      const a=-1.94+3.88*i/92,base=i%4*.016
      const pts=Array.from({length:7},(_,j)=>scalp(a+.025*j,base+j*.083,.05))
      line(pts,t=>(cha?.125:.06)*sin(t*PI),crown.clone().lerp(light,.045+.08*(i%3)).lerp(tint('#d3cfc3'),fade(a)*.18),.63)
    }
  }else if(yun){
    for(let i=-8;i<=8;i++){
      const a=i*.128+.025*sin(i*2.63)
      const pts=[.55,.32,.18,.065,0].map((v,j)=>{
        const [x,y,z]=scalp(a-.27*v,v,-.18+.19*sin(i*2))
        return [x,y-(j===4?1.01+.28*sin(i*4):0),z]
      })
      lock(pts,2.98+.51*cos(i*3),.286,.013+.008*cos(i),false)
    }
  }else if(bae){
    for(let j=0;j<4;j++){
      const count=14-j*2
      for(let i=0;i<count;i++){
        const a=mix(1.33,4.95,i/(count-1))+.09*sin(j*33+i*5)
        const angle=a>PI?a-2*PI:a
        const [x,y,z]=scalp(angle,.3+j*.196+.068*sin(i*42+j),-.49)
        const R=2.55+.48*sin(i*4+j)
        const pts=Array.from({length:9},(_,k)=>{
          const t=k/8,f=PI*(1.32*t-.53+.37*sin(i*12+j))
          const d=2.14*sin(PI*t)
          return [x+cos(a)*R*sin(f)+sin(a)*d,y+R*cos(f)-1,z+cos(a)*d-sin(a)*R*sin(f)]
        })
        lock(pts,3.04+.42*cos(i*31+j),.91,.022+.016*sin(i*12+j),false)
      }
    }
    for(let layer=2;layer>=0;layer--){
      const len=layer===0?8:11
      for(let i=0;i<len;i++){
        const a=(i/(len-1)-.5)*(layer===0?2.29:3.52)
        const [x,y,z]=scalp(a,.25+.282*layer+.099*sin(i*5+layer),.25)
        const R=2.65+.87*sin(i*17+layer)
        const pts=Array.from({length:10},(_,k)=>{
          const h=PI*(k/4.63-.82+.36*sin(i+layer))
          return [x+cos(a)*R*sin(h)+sin(a)*k*.36,y+R*cos(h),z+cos(a)*k*.42-sin(a)*R*sin(h)]
        })
        lock(pts,3.51+.66*sin(13*i+layer),.88,.034+.021*cos(i*41+layer),false)
      }
    }
    lock([[1,18,16],[6,17,20],[11,14,21],[10,10,21.8],[6,9.26,22],[5,11,22.85],[7.5,12,23.3]],2.43,1,.113)
  }else{
    for(let i=-7;i<=7;i++){
      const a=i*.164
      const pts=[0,.23,.55,.81,.94].map((f,j)=>{
        const [x,y,z]=scalp(a+.22*f,f,.2)
        return [x+(mun?-1:1)*sin(f*PI)*2.3,y+sin(f*PI)*2.2,z]
      })
      lock(pts,old?2.06:2.09,.69,.03+.061*cos(i*12.85))
    }
    if(mun){
      for(let i=0;i<6;i++){
        const h=i*1.72
        lock([[10.8,14+h*.46,13-h],[5,16.8+h,18.3-h],[-4,15.2+h,19-h*.59],[-13,13.8+h,14.8-h*.58],[-18,10+h*.76,5-h*.55],[-17,5+h,-5]],2.87,.74,.035+.009*i)
      }
      for(let i=0;i<4;i++)lock([[9.9,14+i*1.18,14-i*2],[14.7,15+i*2,12-i*2],[17.86,10+i*2,6-i*2],[17.9,6+i,-3]],2.1,.73,.04)
      line([[9.45,13.95,15.35],[9.4,18.4,13.53],[8.46,22.26,8.9],[7.31,24,1.4],[6.4,22,-9]],t=>.33*sin(t*PI),'#866450')
    }else{
      for(let i=-5;i<=5;i++){
        const x=i*2.39,h=1.46*cos(i*.65)
        lock([[x,14.8+h*.35,13.6-abs(i)*.76],[x+1.14,20+h,15-abs(i)*.74],[x+3.5,25+h,8.2],[x+3.8,25+h,-2],[x+4.1,20,-12],[x*.97,11,-17]],2.74,.87,.08+.07*cos(i),false)
      }
    }
  }
}
