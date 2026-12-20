import * as T from 'three'
import {canvasMaterial} from './form.js'
import {grain} from '../ui/markings.js'

// Twill viewed up close. Small variations in thread thickness survive downsampling
// to a chest shot without a regular screen-space pattern.
export function uniformPatch(guard,text){
  const rand=grain(guard?153:text.charCodeAt(0))
  const badge=canvasMaterial(768,guard?266:340,(g,w,h)=>{
    g.fillStyle=guard?'#202b38':'#dfd1b6';g.fillRect(0,0,w,h)
    g.textAlign='center'
    g.font=guard?'700 177px GothicA1,sans-serif':'222px ChosunGu,sans-serif'
    g.letterSpacing=guard?'8px':'16px'
    const m=g.measureText(text),base=(h+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
    g.fillStyle=guard?'#e5d8b9':'#263033'
    g.shadowColor='#0c0c0cb0';g.shadowOffsetY=guard?3:0;g.shadowBlur=guard?4:0
    g.fillText(text,w/2+4,base,w*.837)
    g.shadowBlur=g.shadowOffsetY=0
    const data=g.getImageData(0,0,w,h),a=data.data
    const rows=Float32Array.from({length:h},()=>rand()*9-4)
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      const thread=guard&&a[i]>108
      const dist=Math.min(x,w-x,y,h-y)
      const weave=thread?23*Math.sin(1.53*x+.16*y+Math.sin(.177*y)+rand()*.38):
        7*Math.cos((x+y*.67)*1.4+rand()*.56)+rows[y]
      const change=weave+(rand()+rand()-1)*21+3*Math.sin(.038*x+.012*y)
      for(let j=0;j<3;j++)a[i+j]=(a[i+j]+change)*Math.min(1,.56+dist*.024)
    }
    g.putImageData(data,0,0)
    // Bound edge and individually spaced stitches through the backing.
    g.lineCap='round'
    for(let side=0;side<4;side++){
      const len=side%2?h:w
      for(let x=12;x<len-10;x+=3.6+rand()){
        g.strokeStyle=guard?(rand()<.5?'#485362':'#313e4c'):(rand()<.5?'#b7a890':'#988972')
        g.lineWidth=2+rand()*2
        g.beginPath();g.moveTo(x,1);g.lineTo(x+2,10+rand()*4);g.stroke()
      }
      for(let x=22;x<len-24;x+=20+rand()*2){
        g.strokeStyle=guard?'#0e1923':'#8d7d68';g.lineWidth=5.5
        g.beginPath();g.moveTo(x,19);g.lineTo(x+14,19);g.stroke()
        g.strokeStyle=guard?'#98a2a6':'#fff1d0';g.lineWidth=2.8
        g.beginPath();g.moveTo(x+1,18);g.lineTo(x+13,17.6+rand());g.stroke()
      }
      g.translate(len,0);g.rotate(Math.PI/2)
    }
  })
  badge.bumpMap=badge.map;badge.bumpScale=guard?.00047:.00012
  badge.roughness=.93
  return badge
}

let twill
function fabric(){
  const r=grain(987)
  const el=document.createElement('canvas')
  el.width=el.height=512
  const g=el.getContext('2d'),image=g.createImageData(512,512),a=image.data
  for(let y=0,i=0;y<512;y++){
    const fibre=8*r()
    for(let x=0;x<512;x++,i+=4){
      const value=224+fibre+23*(r()+r()-1)+9*Math.cos((x+.5*y)*Math.PI/2+r())
      a[i]=a[i+1]=a[i+2]=value;a[i+3]=255
    }
  }
  g.putImageData(image,0,0)
  return el
}

export function uniformCloth(jacket){
  const map=new T.CanvasTexture(twill??=fabric())
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(4,1.5);map.anisotropy=4
  jacket.material=jacket.material.clone()
  Object.assign(jacket.material,{map,bumpMap:map,bumpScale:.00026,roughness:.92})
}
