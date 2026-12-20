// Pressed cork. Each fragment shares its own tint, but its broken edge and
// pores come from successively finer grains. Wrap samples across the seam.
async function makeCork(){
  const size=768,canvas=new OffscreenCanvas(size,size)
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size)
  let seed=371
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const field=new Float32Array(size*size)
  function chips(n,contrast){
    const step=size/n
    const cells=Array.from({length:n*n},()=>[random(),random(),random()-.5])
    for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
      const u=(x+random()*1.35)/step,v=(y+random()*1.35)/step
      let first=9,second=9,tint
      for(let b=(v|0)-1;b<=(v|0)+1;b++)for(let a=(u|0)-1;a<=(u|0)+1;a++){
        const c=cells[(b+n)%n*n+(a+n)%n]
        const d=(a+c[0]-u)**2+(b+c[1]-v)**2
        if(d<first){second=first;first=d;tint=c[2]}
        else if(d<second)second=d
      }
      field[i]+=contrast*(tint-(second-first<.045?.37:0))
    }
  }
  chips(64,24)
  chips(144,42)
  chips(384,32)
  for(let i=0;i<field.length;i++){
    const v=field[i]+(random()-.5)*32-random()**25*78
    image.data[i*4]=186+v
    image.data[i*4+1]=126+v*.88
    image.data[i*4+2]=76+v*.72
    image.data[i*4+3]=255
  }
  ctx.putImageData(image,0,0)
  postMessage(await canvas.convertToBlob({type:'image/jpeg',quality:.93}))
}
makeCork()
