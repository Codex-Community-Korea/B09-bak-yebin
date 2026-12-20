import {sin,cos,PI,exp,abs} from '../shower/kit.js'

// A fine cotton weave shared by the room. Keep the yarn at the same scale
// across garments, pillowcases and quilts, including the sides of a fold.
function cotton({k,m},color,quilt=false,pad=false){
  if(!m.cotton){
    m.cotton=k.texture(512,512,(c,w,h)=>{
      const img=c.createImageData(w,h),a=img.data
      let seed=17
      const grain=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)-.5
      const warp=Float32Array.from({length:w},grain)
      for(let y=0,i=0;y<h;y++){
        const weft=grain()*6
        for(let x=0;x<w;x++){
          const thread=cos(x*PI/2)*cos(y*PI/2)
          const tone=233+thread*8+warp[x]*6+weft+grain()*17
          a[i++]=tone+2;a[i++]=tone+1;a[i++]=tone-2;a[i++]=255
        }
      }
      c.putImageData(img,0,0)
    })
  }
  // A second, non-repeating UV set follows the entire quilt, including
  // the underside. Long faded stitch lines continue around the round ends.
  if(pad&&!m.ticking){
    m.ticking=k.texture(1024,512,(c,W,H)=>{
      c.fillStyle='#efeee9';c.fillRect(0,0,W,H)
      c.fillStyle='#9caeb2'
      c.fillRect(110,0,15,H);c.fillRect(131,0,4,H)
      c.fillStyle='#908e8344'
      for(let y=0;y<H;y+=6)c.fillRect(144,y,2,3)
    })
    m.ticking.channel=1
  }
  if(quilt&&!m.quilt){
    m.quilt=k.texture(768,2048,(c,W,H)=>{
      c.fillStyle='#e6e4df';c.fillRect(0,0,W,H)
      for(const x of [98,242,384,526,670]){
        const g=c.createLinearGradient(x-19,0,x+19,0)
        for(const [t,v] of [[0,'#fff0'],[.28,'#ffffff3a'],[.5,'#1d262e46'],[.72,'#17192417'],[1,'#fff0']])g.addColorStop(t,v)
        c.fillStyle=g;c.fillRect(x-19,0,38,H)
        // Small paired tucks caught in the stitching.
        for(let j=0;j<61;j++){
          c.save()
          c.translate(x,j*34+14*sin(j*x))
          c.rotate(sin(x+7*j)*.58)
          c.scale(.34+.65*abs(cos(2*j+x)),.08+.08*abs(sin(x*j)))
          for(const sign of [-1,1]){
            const shade=c.createRadialGradient(0,sign*19,0,0,sign*19,38)
            shade.addColorStop(0,sign>0?'#2f393e29':'#fff9f771');shade.addColorStop(1,'#deddd500')
            c.fillStyle=shade;c.fillRect(-38,sign*19-38,76,76)
          }
          c.restore()
        }
        c.fillStyle='#2b3d4285'
        for(let y=0;y<H;y+=6)c.fillRect(x,y,1.15,3.3)
      }
      for(const end of [0,1]){
        c.save()
        if(end){c.translate(W,H);c.rotate(PI)}
        c.fillStyle='#55616b8a';c.fillRect(0,0,W,21)
        c.fillStyle='#fff9e890';c.fillRect(0,19,W,1.7)
        c.fillStyle='#34424c63'
        for(const y of [76,83,114,121])c.fillRect(0,y,W,3)
        c.fillStyle='#fffbe8a1';c.fillRect(0,90,W,18)
        c.restore()
      }
    })
    m.quilt.channel=1
  }
  const cloth=k.mat(color,.98,0,{map:quilt?m.quilt:pad?m.ticking:m.cotton,bumpMap:m.cotton,
    bumpScale:quilt?.00072:.00036,side:2})
  if(pad||quilt)cloth.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 weave = texture2D(bumpMap,vBumpMapUv).rgb;
      diffuseColor.rgb *= .16 + weave;
    `)
  }
  return cloth
}

function skins(k,g,cloth,n,rows,point){
  for(const side of [1,-1]){
    const {geometry}=k.surface(g,cloth,n,rows,(u,v)=>point(u,v,side))
    const {position,uv}=geometry.attributes
    if(cloth.map.channel===1){
      const panel=uv.clone()
      geometry.setAttribute('uv1',panel)
      for(let i=0;i<panel.count;i++)panel.setX(i,ease(uv.getX(i)))
    }
    for(let j=0;j<=rows;j++){
      for(let i=0;i<=n;i++){
        const offset=j*(n+1)+i
        const dist=p=>Math.hypot(position.getX(p)-position.getX(offset),
          position.getY(p)-position.getY(offset),position.getZ(p)-position.getZ(offset))/.223
        uv.setXY(offset,i?uv.getX(offset-1)+dist(offset-1):0,
          j?uv.getY(offset-n-1)+dist(offset-n-1):0)
      }
    }
  }
}
const bell=x=>exp(-x*x)
const ease=t=>t-.62*sin(t*PI*2)/(2*PI)
const seam=(k,g,m,fn,n,r)=>k.curve(g,m,Array.from({length:n+1},(_,i)=>fn(i/n)),r,n,6)

// Wrinkles originate at the hem, taper and turn as the fabric is pulled taut.
function gathers(x,y,phase){
  const t=x*15+phase+sin(6*x+phase)*1.54+3*y*cos(phase+4*x)
  return (.48*sin(t)+.23*sin(2.12*t+.91)+.24*sin(23*x-5*y))*y**6
}

export function bedding(b,parent,x,y,z,w,h,d,color,phase=0,pillow=false){
  const {k}=b
  const g=k.group(parent,x,y,z,.025*sin(phase))
  const pad=pillow&&w>.5&&h>.1
  const mat=d>1
  const cover=mat&&w>.9
  const cloth=cotton(b,color,cover,pad)
  const thread=k.mat(cloth.color.clone().multiplyScalar(.74),.91)
  const nx=mat?62:pad?68:36,nz=mat?70:pad?48:26
  function at(u,v,side=1){
    const a=ease(u)*2-1,t=ease(v)*2-1
    const edge=Math.max(0,(1-a**6)*(1-t**6))
    const loft=edge**(pad?.54:mat?.34:.303)
    const creases=gathers(a,t,phase)+gathers(t,a,phase+3)
    const corner=a**6*t**6
    const ripples=.043*sin(5*a+2*t+phase)+.026*sin(9*t+phase-3*a)
    let height=.49+.036*creases+(.35+.65*loft)*ripples
    // Short tension creases radiating from a tucked corner.
    const slash=t+.58*a+.114*sin(phase+3*a)
    height+=loft*(.088*creases+.039*bell(12*slash)-.057*bell(16*(slash-.083)))*a**4
    if(pad){
      height+=.21*corner-.134*bell(2.5*a+sin(phase))*bell(1.9*t-.21)
        +.041*sin(3*a+phase)-.051*bell((a+.724)*22)
    }
    const channel=mat?(.5+.5*cos(PI*(a*(cover?5.37:5)+.034*sin(4*t+phase))))**9:0
    const rim=pad?.045:mat?.019:.036
    const sideFold=cover?Math.max(0,(abs(a)-.78)/.22):0
    const fall=sideFold**2*(.116+.064*sin(phase+1.6*t)+.018*cos(t*12))
    return [a*w*.5*(1-rim*t**8)+.006*sin(7*t+phase)*a*a+.008*sin(phase+4*t)*sideFold,
      h*(side>0?height+(.52-.089*channel)*loft:height*(1-loft)) - fall,
      t*d*.5*(1-rim*a**8)+t*t*(.006*sin(7*a+phase+t)+.006*cos(3*a+phase))]
  }
  skins(k,g,cloth,nx,nz,at)
  for(const s of [0,1]){
    seam(k,g,thread,u=>at(u,s),nx,.0018)
    seam(k,g,thread,v=>at(s,v),nz,.0018)
  }
  return g
}

// One continuous quilt. In side view the centreline makes two half turns.
// The outside gains a full thickness at the bend and the inner face pinches.
export function foldedQuilt(b,parent,x,y,z,w,h,d,color,phase,tail){
  const {k}=b
  const g=k.group(parent,x,y,z)
  const cloth=cotton(b,color,true)
  const binding=k.mat(cloth.color.clone().multiplyScalar(.73),.95)
  const nx=82, perLayer=32, turn=14, rows=3*perLayer+2*turn
  const front=d/2-h,back=-front
  function at(u,v,side=1){
    const a=ease(u)*2-1
    const r=v*rows
    const f=front+.018*sin(a*3+phase)+a*.013*cos(phase)
    const rear=back+.012*cos(4*a+phase)
    const tip=f+tail+.03*sin(phase+1.9*a)+.014*sin(a*6+phase)
    const start=rear+.019*sin(phase+a*2)
    let t,angle=0,depth,level
    if(r<perLayer){
      t=ease(r/perLayer);depth=start+(f-start)*t;level=.5
    }else if(r<perLayer+turn){
      angle=(r-perLayer)/turn*PI
      depth=f+h*.57*sin(angle);level=1-.5*cos(angle)
    }else if(r<2*perLayer+turn){
      t=ease((r-perLayer-turn)/perLayer)
      depth=f+(rear-f)*t;level=1.5;angle=PI
    }else if(r<2*(perLayer+turn)){
      angle=PI+PI*(r-2*perLayer-turn)/turn
      depth=rear+h*.57*sin(angle);level=2-.5*cos(angle)
    }else{
      t=ease((r-2*(perLayer+turn))/perLayer)
      depth=rear+(tip-rear)*t;level=2.5;angle=2*PI
    }
    // Wrap the loose end around the fold below, preserving arc length.
    // Beyond the quarter-turn its weight pulls it straight down.
    if(level===2.5&&depth>f+.01){
      const radius=h*1.21
      const overhang=depth-f-.01
      const bend=Math.min(PI/2,overhang/radius)
      depth=f+.01+radius*sin(bend)
      level-=(radius*(1-cos(bend))+Math.max(0,overhang-radius*PI/2))/h
      angle-=bend
    }
    const end=Math.min(1,r/4,(rows-r)/4)
    const edge=(1-a**8)**.34*sin(PI/2*end)**.48
    const fold=.044*sin(phase+5*a+5*depth)+.029*cos(phase+8*a-6*depth)
    const seamLine=(.5+.5*cos(a*5.37*PI))**7
    const crease=a+.66*depth+.12*sin(phase+4*depth)
    const tension=depth*29+phase+sin(a*6+phase)*2.38
    const wrinkle=.038*seamLine*(sin(tension)+.64*sin(tension*2.9+a*11))
      +.111*bell(14*(crease+.51))-.096*bell(19*(crease+.44))
      +.113*bell(12*(crease-.73))-.034*bell(19*(crease-.59))
    const half=(.512-.081*seamLine-.056*sin(angle)**2)*edge*side
    const pull=gathers(depth*2.4,a,phase+level)+gathers(a,1-end,phase)
    const offset=sin(angle)*(half-.046*sin(tension+3*a))*h
    const height=level+half*cos(angle)
    return [w*.5*a*(1-.038*(1-end)**2)+.016*sin(level*1.76+phase)+.007*sin(12*depth+phase)*a*a+.013*sin(7*depth+phase)*edge,
      h*height*(.991+fold+.011*pull)+h*edge*(wrinkle+.171*pull),
      depth-offset+.011*sin(3*a+phase)*level*.38]
  }
  skins(k,g,cloth,nx,rows,at)
  for(const s of [0,1]){
    seam(k,g,binding,u=>at(u,s),nx,.0034)
    seam(k,g,binding,v=>at(s,v),rows,.0032)
  }
  return g
}
