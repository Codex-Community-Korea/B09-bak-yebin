import * as T from 'three'

// Every shower jet begins at one of the holes on the tilted rose.
// The leading and trailing edges both travel down the same trajectory.
export function outlet(k,parent,id,sink=false){
  const g=k.group(parent,0,sink?1.087:2.16,sink?.284:.42)
  const jets=[]
  if(sink){
    for(let i=0;i<18;i++){
      const r=.009*Math.sqrt((i+1)/18)
      jets.push([r*Math.cos(i*2.4),0,r*Math.sin(i*2.4)])
    }
  }else{
    for(let n=1;n<=3;n++)for(let j=0;j<n*8;j++){
      const a=j*Math.PI/(n*4),z=.023*n*Math.sin(a)
      jets.push([.023*n*Math.cos(a),-.077*Math.cos(.454)+z*Math.sin(.454),.077*Math.sin(.454)+z*Math.cos(.454)])
    }
  }
  const data=new T.BufferAttribute(new Float32Array(jets.length*15*6),3).setUsage(T.DynamicDrawUsage)
  const geometry=k.keep(new T.BufferGeometry())
  geometry.setAttribute('position',data)
  const material=k.keep(new T.LineBasicMaterial({color:0xc6edff,transparent:true,opacity:sink?.55:.39,depthWrite:false}))
  const lines=new T.LineSegments(geometry,material)
  g.add(lines);lines.frustumCulled=false;lines.raycast=()=>{}
  const floor=sink?-.405:-2.153
  let front=0,tail=0
  g.visible=false
  k.flows.push((state,dt,time)=>{
    const on=state[id+'Hot']||state[id+'Cold']
    if(!on&&!g.visible)return false
    const duration=sink?.22:.51
    front=Math.min(1,front+dt/duration)
    tail=on?0:tail+dt/duration
    if(tail>=1){g.visible=false;front=tail=0;return false}
    g.visible=true
    let i=0
    for(const [x,y,z] of jets){
      const dx=sink?-x*.31:x*3.4,dz=sink?.012-z*.31:.57+(z-.034)*3
      const phase=23*x+z*84
      const point=t=>{
        const wobble=Math.sin(phase+34*t-time*27)*t*(sink?.001:.004)
        data.setXYZ(i++,x+dx*t+wobble,y+(floor-y)*t*(.43+.57*t),z+dz*t+wobble)
      }
      for(let j=0;j<14;j++){
        const t=(j+((time/duration+phase+20)%1))/14
        if(t>front||t+.071<tail)continue
        point(Math.max(t,tail))
        point(Math.min(front,t+(sink?.071:.033+.025*Math.cos(j*19+phase))))
      }
      if(front===1){
        const t=(time*5+phase+20)%1,a=phase*633,r=t*(sink?.053:.137)
        for(let f of [t,t+.054])data.setXYZ(i++,x+dx+Math.cos(a)*r,floor+(sink?.075:.185)*f*(1-f),z+dz+Math.sin(a)*r)
      }
    }
    geometry.setDrawRange(0,i);data.needsUpdate=true
    return true
  })
}
