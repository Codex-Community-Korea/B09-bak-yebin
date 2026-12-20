import {PI,sin,cos} from '../shower/kit.js'

// Measurements and rotations are local to a shelf. Keep the same arrangement on re-entry.
export function carton({k,m},p,x,y,z,w,h,d,a=0,label='',open=false){
  const g=k.group(p,x,y,z,a)
  const kraft=k.mat(0xb28a60,.94,0,{map:m.steel.map})
  const seam=0x92704d
  k.box(g,kraft,0,.004,0,w,.008,d)
  for(const s of [-1,1]){
    k.box(g,kraft,0,h/2,s*(d-.006)/2,w,h,.006)
    k.box(g,kraft,s*(w-.006)/2,h/2,0,.006,h,d-.012)
    k.box(g,seam,s*(w-.012)/2,h/2,d/2,.002,h,.001)
    if(open){
      const fold=k.group(g,s*(w-.006)/2,h,0)
      fold.rotation.z=s<0?.32:-.15
      k.box(fold,kraft,0,d*.16,0,.005,d*.32,d-.012)
      k.box(fold,seam,0,d*.32,0,.006,.002,d-.012)
    }
  }
  if(!open){
    k.box(g,kraft,0,h-.004,0,w,.008,d)
    k.box(g,0xc9a475,0,h,0,.048,.002,d)
    k.box(g,seam,0,h+.001,0,.001,.001,d)
    k.box(g,0xc9a475,0,h-.027,d/2,.048,.054,.002)
  }
  if(label){
    const tag=k.print(g,-w*.04,h*.38,d/2+.002,w*.66,Math.min(.063,h*.57),[label],'#e7ddc6','#3c372e')
    tag.rotation.z=.038
  }
  k.shade(g,0,0,w*1.36,d*1.33,.001)
  return g
}

export function hanger({k,m},p,x,y,z,angle){
  const g=k.group(p,x,y,z,angle)
  k.curve(g,m.steel,[[.026,-.005,0],[.02,.019,0],[0,.025,0],[-.02,.016,0],[-.02,-.009,0],[0,-.041,0],[0,-.065,0]],.0038)
  k.curve(g,m.ivory,[[0,-.064,0],[-.127,-.108,0],[-.181,-.144,0],[-.161,-.16,0],[.162,-.16,0],[.18,-.144,0],[.125,-.109,0],[0,-.064,0]],.006,44)
  return g
}

// Draped over a rail, with the two lengths joined over its crown.
export function drape({k,m},p,x,y,z,w,drop,color,phase){
  const cloth=k.mat(color,.95,0,{map:m.terry.map,side:2})
  const thread=k.mat(cloth.color.clone().multiplyScalar(.64),.86)
  const g=k.group(p,x,y,z)
  const point=(u,v)=>{
    const t=v*2-1,r=Math.abs(t),s=Math.sign(t),fold=sin(u*17+phase+1.3*r)
    const l=drop*(t<0?.72:1)
    return [(u-.5)*w*(1-.116*r)+.019*sin(phase+3*r)*r,
      .021*cos(Math.min(1,r*12)*PI/2)-l*r*r+.009*fold*r+.022*(u-.5)*r,
      .022*s*sin(Math.min(1,r*12)*PI/2)+s*r*(.029+.016*fold+.008*sin(u*39-2*r))]
  }
  k.surface(g,cloth,40,34,point)
  for(const v of [.982,1])k.curve(g,thread,Array.from({length:41},(_,j)=>point(j/40,v)),.0016,40,5)
}

export function roll({k,m},p,x,y,z,r,length,col,a){
  const g=k.group(p,x,y+r,z,a)
  const cloth=k.mat(col,.95,0,{map:m.terry.map})
  const seam=k.mat(cloth.color.clone().multiplyScalar(.58),.91)
  k.rod(g,cloth,[0,0,-length/2],[0,0,length/2],r,r*.98,28)
  k.curve(g,seam,Array.from({length:50},(_,j)=>{
    const rad=r*(.065+.89*j/49)
    return [rad*cos(j*.38),rad*sin(j*.38),length/2+.0005]
  }),.0017,56,5)
  k.ring(g,seam,0,0,length*.32,r,.0019)
  k.shade(g,0,0,r*3,length*1.6,-r+.001)
}

// Rubbed paint and ring marks sit directly on the shelf. The variation is
// fixed for each bay and doesn't advance the room's random generator.
export function shelfFinish(k,p,w,d,y,index,wet=false){
  const map=k.texture(384,256,(c,W,H)=>{
    const fade=c.createLinearGradient(0,0,0,H)
    fade.addColorStop(0,'#06161bc2');fade.addColorStop(.29,'#15232730');fade.addColorStop(1,'#17242804')
    c.fillStyle=fade;c.fillRect(0,0,W,H)
    const noise=n=>.5+.5*sin(405.8*sin(83.2*n+index*234.62))
    for(let i=0;i<48;i++){
      const x=noise(i)*W,t=wet?noise(i+400)*H:H-noise(i+134)**3*H
      c.strokeStyle=i%3?'#f8f2d922':'#141a214f'
      c.lineWidth=i%4===0?1.8:.93
      c.beginPath();c.moveTo(x,t)
      c.lineTo(x+noise(i+55)*14,t-(wet?4:noise(i+87)*49))
      c.stroke()
    }
    if(wet||index%4===0){
      const x=66+noise(876)*213,t=62+noise(254)*109
      c.strokeStyle='#e5e5d33a';c.lineWidth=2
      c.beginPath();c.ellipse(x,t,39,36,.2,.4,4.8+noise(44));c.stroke()
      if(wet)for(let j=0;j<42;j++){
        const a=x+noise(997+j)*132-66,b=t+noise(496+j)*123-65
        c.fillStyle='#0b242a4d';c.beginPath();c.ellipse(a,b,1+noise(j)*4,1+noise(j)*3,.5,0,PI*2);c.fill()
        c.fillStyle='#ecffff77';c.fillRect(a+1,b+1,1.6,1.2)
      }
    }
  })
  const finish=k.mat(0xffffff,.85,0,{map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
  const o=k.plane(p,finish,0,y,0,w,d,-PI/2)
  o.userData.contact=true
}
