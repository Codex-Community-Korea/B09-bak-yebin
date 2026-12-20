// Paper fibres and the writing surface are generated once, in local coordinates.
export function materials(root, paperKey='--paper') {
  let seed=71
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  function put(key,width,height,paint,target=root){
    const c=document.createElement('canvas')
    c.width=width;c.height=height
    const g=c.getContext('2d')
    paint(g,width,height)
    target.style.setProperty(key,'url('+c.toDataURL('image/jpeg',.93)+')')
  }
  put(paperKey,768,896,(g,w,h)=>{
    const p=g.createImageData(w,h)
    for(let i=0;i<p.data.length;i+=4){
      const v=128+(rnd()+rnd()-1)*52
      p.data.set([v,v,v,255],i)
    }
    g.putImageData(p,0,0)
    for(let i=0;i<23000;i++){
      const x=rnd()*w,y=rnd()*h
      g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd()*7-3,y+rnd()*5-2)
      g.strokeStyle=i%2?'#fff4':'#1712054d';g.lineWidth=.65;g.stroke()
    }
  })
  if(paperKey!=='--paper')return
  // Old waterlines, foxing and worn folds on the archive covers.
  for(const cover of root.querySelectorAll('.stock'))put('--wear',700,868,(g,w,h)=>{
    g.fillStyle='#fff'
    g.fillRect(0,0,w,h)
    const stains=[[rnd()*w,h+25,80+130*rnd()],[rnd()*w,-38,70+90*rnd()],
      [w+15,h*rnd(),40+85*rnd()],[42,350,18+18*rnd()],[42,540,14+18*rnd()]]
    for(const [cx,cy,r] of stains){
      const angle=rnd()*6
      for(let j=0;j<5;j++){
        g.beginPath()
        for(let i=0;i<=180;i++){
          const a=i*Math.PI/90
          const length=r*(.81+.04*j+.15*Math.sin(3*a+angle)+.045*Math.sin(17*a)+rnd()*.05)
          g.lineTo(cx+length*Math.cos(a),cy+length*Math.sin(a))
        }
        g.fillStyle='#76380208'
        g.strokeStyle='#59260016'
        g.fill();g.stroke()
      }
    }
    for(let i=0;i<4800;i++){
      const x=rnd()*w,y=rnd()*h,d=Math.min(x,w-x,y,h-y)
      if(d>20&&rnd()<.75)continue
      g.fillStyle=i%3?'#4a250a36':'#6c39156b'
      g.beginPath()
      g.ellipse(x,y,.6+rnd()**5*3,.45+rnd()**6*2,rnd()*3,0,2*Math.PI)
      g.fill()
    }
    for(const [x,y] of [[0,h],[w,0],[w,h],[0,0]]){
      if(rnd()<.35)continue
      const u=x+(x?-1:1)*(36+175*rnd()),v=y+(y?-1:1)*(30+160*rnd())
      g.beginPath();g.moveTo(x,v)
      for(let t=0;t<1;t+=.025)g.lineTo(x+(u-x)*t+rnd()*2,v+(y-v)*t+rnd()*2)
      g.lineWidth=4;g.strokeStyle='#61361625';g.stroke()
      g.lineWidth=.8;g.strokeStyle='#391b0066';g.stroke()
    }
  },cover)
  put('--walnut',1920,1200,(g,w,h)=>{
    g.fillStyle='#533422';g.fillRect(0,0,w,h)
    for(let i=0;i<12000;i++){
      const y=rnd()*h,x=rnd()*(w+800)-800
      g.beginPath()
      for(let j=0;j<26;j++){
        const u=x+j*36
        g.lineTo(u,y+7*Math.sin(.004*u+.021*y)+3*Math.sin(.016*y-.007*u)+rnd()*.6)
      }
      g.strokeStyle=i%3?'#190c071f':'#ffd59316'
      g.lineWidth=.3+rnd()**5*3;g.stroke()
    }
  })
}
