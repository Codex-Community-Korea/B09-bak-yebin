// Position-based cloth dynamics, in metres. The renderer only samples this grid.
const step=1/120
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
export function cloth({cols,rows,width,depth,initial,pin,support}){
  const n=cols*rows,dx=width/(cols-1),dz=depth/(rows-1)
  const p=Float32Array.from(initial),prev=p.slice(),mass=new Float32Array(n).fill(1)
  const links=[],reach=new Float32Array(n)
  const index=(x,z)=>x+z*cols
  let span=0
  for(let z=0;z<rows;z++)for(let x=0;x<cols;x++){
    const i=index(x,z)
    reach[i]=Math.hypot((x-pin%cols)*dx,(z-Math.floor(pin/cols))*dz)
    span=Math.max(span,reach[i])
    // Warp, weft, shear and compliant bending across two neighbouring cells.
    for(const [u,v,k] of [[1,0,1],[0,1,1],[1,1,.64],[-1,1,.64],[2,0,.18],[0,2,.18]]){
      if(x+u>=0&&x+u<cols&&z+v<rows)links.push(i,index(x+u,z+v),Math.hypot(u*dx,v*dz),k)
    }
  }
  const edges=Float32Array.from(links)
  mass[pin]=0
  if(support!=null)mass[support]=0
  const grip=pin*3,base=p[grip+1],height=span+.19
  const second=new Float32Array(3)
  let extra=-1,elapsed=0,previousLift=0,active=true,rest=0,idle=0
  function pull(i,x,y,z){
    release()
    if(!mass[i]||reach[i]<.045)return
    extra=i;mass[i]=0
    move(x,y,z)
  }
  function move(x,y,z){
    if(extra<0)return
    const ratio=Math.min(1,reach[extra]*.97/(Math.hypot(x,y,z)||1))
    second[0]=x*ratio;second[1]=y*ratio;second[2]=z*ratio
    wake()
  }
  function release(){
    if(extra<0)return
    mass[extra]=1;extra=-1;wake()
  }
  function wake(){active=true;rest=idle=0}
  function impulse(x,y,z){
    for(let i=0;i<n;i++){
      if(!mass[i])continue
      const weight=step*Math.min(1,reach[i]*3)
      prev[3*i]-=x*weight;prev[3*i+1]-=y*weight;prev[3*i+2]-=z*weight
    }
    wake()
  }
  function distance(i,j,len,k){
    const a=i*3,b=j*3,w=mass[i]+mass[j]
    const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
    const d2=x*x+y*y+z*z
    if(!w||d2<1e-12)return
    const s=k*(1-len/Math.sqrt(d2))/w,sa=mass[i]*s,sb=mass[j]*s
    p[a]+=x*sa;p[a+1]+=y*sa;p[a+2]+=z*sa
    p[b]-=x*sb;p[b+1]-=y*sb;p[b+2]-=z*sb
  }
  // Broad phase for folds. Keep nearby layers apart without testing all pairs.
  const gap=Math.min(dx,dz)*.81,head=new Int32Array(4096),next=new Int32Array(n)
  const hash=(x,y,z)=>(x*73856093^y*19349663^z*83492791)&4095
  function separate(){
    head.fill(-1)
    for(let i=0;i<n;i++){
      const a=3*i,x=Math.floor(p[a]/gap),y=Math.floor(p[a+1]/gap),z=Math.floor(p[a+2]/gap)
      for(let u=x-1;u<=x+1;u++)for(let v=y-1;v<=y+1;v++)for(let w=z-1;w<=z+1;w++){
        for(let j=head[hash(u,v,w)];j!==-1;j=next[j]){
          const b=3*j
          const d=(p[a]-p[b])**2+(p[a+1]-p[b+1])**2+(p[a+2]-p[b+2])**2
          if(d<gap*gap)distance(i,j,gap,.84)
        }
      }
      const cell=hash(x,y,z)
      next[i]=head[cell];head[cell]=i
    }
  }
  function advance(lift){
    p[grip+1]=base+height*lift
    if(support!=null)p[support*3+1]=initial[support*3+1]+height*lift
    if(extra>=0){
      const a=extra*3
      for(let c=0;c<3;c++)p[a+c]+=clamp(p[grip+c]+second[c]-p[a+c],-.027,.027)
    }
    // Damp residual drift once the hand has stopped pulling.
    idle+=step
    const damping=.978-.17*clamp((idle-1.1)/1.35,0,1)
    let speed=0
    for(let i=0;i<n;i++){
      const a=3*i
      for(let c=a;c<a+3;c++){
        const v=(p[c]-prev[c])*damping
        prev[c]=p[c]
        if(!mass[i])continue
        p[c]+=v
        speed+=v*v
      }
      if(mass[i])p[a+1]-=9.81*step*step
    }
    for(let iter=0;iter<7;iter++){
      // Alternate the traversal so the weave doesn't lean towards one corner.
      const dir=iter%2?-4:4
      for(let a=dir>0?0:edges.length-4;a>=0&&a<edges.length;a+=dir)
        distance(edges[a],edges[a+1],edges[a+2],edges[a+3])
      if(iter===5)separate()
      for(let i=0;i<n;i++){
        if(!mass[i])continue
        const a=i*3
        if(p[a+1]<.005){
          p[a+1]=.005
          prev[a]+=(p[a]-prev[a])*.16;prev[a+2]+=(p[a+2]-prev[a+2])*.16
        }
        const r=reach[i]*1.035
        if((p[a]-p[grip])**2+(p[a+1]-p[grip+1])**2+(p[a+2]-p[grip+2])**2>r*r)
          distance(pin,i,r,1)
      }
    }
    rest=lift===1&&speed/n<3e-8?rest+step:0
    active=rest<.18
  }
  return {positions:p,span,grip,pull,move,release,impulse,
    get sleeping(){return !active},
    tick(dt,lift){
      if(lift<1)wake()
      if(!active)return false
      elapsed+=Math.min(.067,dt)
      const count=Math.floor(elapsed/step)
      for(let i=1;i<=count;i++)advance(previousLift+(lift-previousLift)*i/count)
      if(count)previousLift=lift
      elapsed-=count*step
      return active
    }
  }
}
