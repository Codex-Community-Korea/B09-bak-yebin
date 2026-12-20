// Finish loading before baking canvas textures, including shots rendered offscreen.
if(typeof document!=='undefined'){
  await Promise.all([['ChosunGu','ChosunGu'],['Kimm','Kimm'],['GothicA1','GothicA1-Bold','700']].map(async ([name,file,weight='400'])=>{
    const face=new FontFace(name,'url('+new URL('./fonts/'+file+'.woff2',import.meta.url).href+')',{weight})
    try{document.fonts.add(await face.load())}catch{console.warn('표찰 서체 대체',name)}
  }))
}

// Use object-local seeds. Moving a cabinet should not change a sign or the set layout.
export function grain(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

function scuffs(c,w,h,r,n){
  for(let i=0;i<n;i++){
    const x=r()*w,y=r()*h,len=(.005+.15*r()**4)*w,dy=(r()-.5)*len*.6
    c.strokeStyle=r()<.35?'#e8d5b43b':'#251d1861'
    c.lineWidth=.35+r()*1.2
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+.6*len,y+.38*dy+r()*2,x+len,y+dy);c.stroke()
  }
}

// Faded screen ink and chipped enamel. The edge is worn through in clusters,
// leaving a few thin scratches across the lettering rather than a uniform overlay.
export function wornPrint(c,w,h,label,bg,fg){
  const r=grain(Array.from(label).reduce((s,ch)=>s*31+ch.charCodeAt(0)|0,127))
  const scale=w/1024
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.strokeStyle=fg;c.lineWidth=3*scale
  const inset=14*scale
  c.strokeRect(inset,inset,w-2*inset,h-2*inset)
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='alphabetic'
  const size=Math.round((h-32*scale)*.76)
  c.font=size+'px ChosunGu,sans-serif'
  c.letterSpacing=size*.03+'px'
  const m=c.measureText(label)
  c.fillText(label,w*.502,(h+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,w*.89)
  const haze=c.createLinearGradient(0,0,w,h)
  for(const [x,col] of [[0,'#1f16104a'],[.27,'#d0b99417'],[.64,'#917b5d0a'],[1,'#311b0f2b']])haze.addColorStop(x,col)
  c.fillStyle=haze;c.fillRect(0,0,w,h)
  for(let j=0;j<38;j++){
    const x=w*r(),y=h*r(),rad=w*(.01+.13*r())
    const g=c.createRadialGradient(x,y,0,x,y,rad)
    g.addColorStop(0,r()>.5?'#e6d3ab16':'#200e062a');g.addColorStop(1,'transparent')
    c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)
  }
  const image=c.getImageData(0,0,w,h),d=image.data
  for(let i=0;i<d.length;i+=4){
    const loss=d[i]>135&&r()<.066?.36+.56*r():0
    const dust=(r()+r()-1)*21
    for(let j=0;j<3;j++)d[i+j]=d[i+j]*(1-loss)+dust+loss*50
  }
  c.putImageData(image,0,0)
  scuffs(c,w,h,r,52)
  for(let i=0;i<83;i++){
    const side=r()<.18
    const x=side?(r()<.5?0:w):r()*w,y=side?r()*h:(r()<.5?0:h)
    const size=scale*(2+20*r()**3)
    for(let j=0;j<27;j++){
      const dx=size*(r()+r()-1),dy=size*(r()+r()-1)
      c.fillStyle=['#241c1794','#ad815d8c','#b3ab9699','#674531ca'][j%4]
      c.fillRect(x+dx*(side?1:2),y+dy*(side?2:1),scale*(.4+r()*4),scale*(.5+r()*2.6))
    }
  }
  for(let i=0;i<380;i++){
    c.fillStyle=i%3?'#201c1691':'#cdbd9d38'
    c.fillRect(w*r(),h*r(),scale*(1+r()*3),scale*(1+r()*1.8))
  }
}

export function radioFinish(k){
  const r=grain(47)
  const height=k.texture(384,512,(c,w,h)=>{
    const image=c.createImageData(w,h),d=image.data
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      const rim=Math.max(0,1-Math.min(x,w-x,y,h-y)/30)
      const n=(r()+r()-1)*(1-rim*.72)
      d[i]=125+107*n;d[i+1]=225+42*n-rim*89;d[i+2]=170;d[i+3]=255
    }
    c.putImageData(image,0,0)
  },true)
  const map=k.texture(384,512,(c,w,h)=>{
    c.fillStyle='#c2c6c3';c.fillRect(0,0,w,h)
    const grainField=height.image.getContext('2d').getImageData(0,0,w,h)
    const d=grainField.data
    for(let i=0;i<d.length;i+=4){
      const tone=193+(d[i]-125)*.95
      d[i]=d[i+1]=d[i+2]=tone
    }
    c.putImageData(grainField,0,0)
    scuffs(c,w,h,r,62)
    for(let i=0;i<150;i++){
      c.fillStyle='#efe6ce80'
      c.fillRect(r()<.5?r()**2*26:w-r()**2*26,r()*h,r()*2.6,1+r()*8)
    }
  })
  const shell=(color,roughness)=>k.mat(color,roughness,0,{map,bumpMap:height,bumpScale:.00028,roughnessMap:height})
  return {black:shell(0x253037,.65),rubber:shell(0x343c40,.91)}
}

export function channelDisplay(k,parent,x,y,z,w,h,bg='#859687',ink='#182923'){
  const map=k.texture(640,Math.round(640*h/w),(c,W,H)=>{
    const r=grain(345)
    c.fillStyle=bg;c.fillRect(0,0,W,H)
    c.font=Math.round(Math.min(H*.74,W*.21))+'px Kimm,sans-serif'
    c.textAlign='center'
    const label='교정  02',m=c.measureText(label)
    c.fillStyle=ink
    c.fillText(label,W/2,(H+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,W*.86)
    const g=c.createLinearGradient(0,0,W*.18,H)
    for(const [t,col] of [[0,'#171709a6'],[.21,'#25442a05'],[.56,'#eeeeeb14'],[1,'#68734d12']])g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,W,H)
    scuffs(c,W,H,r,26)
  })
  return k.plane(parent,k.mat(0xffffff,.35,0,{map}),x,y,z,w,h)
}
