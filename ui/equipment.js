import {cue} from '../intro/paper.js'
// Field tools, ordered from left to right.
export const equipment=[
 ['map','이동'],['board','추리보드'],['report','수사 보고서']
]
export function instrument(type){
  const face={
    map:'<i></i><i></i><i></i>',
    board:'<i></i><i></i>',
    report:'<i>수 사</i>'
  }
  return '<span aria-hidden="true" class="mini '+type+'">'+face[type]+'</span>'
}

// Each stored frame has its own key. A failed write never replaces an existing frame.
let database
async function frames(mode,operation){
  if(!database)database=new Promise((resolve,reject)=>{
    const req=indexedDB.open('baekam-photos',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('prints')
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
  const db=await database
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('prints',mode)
    const req=operation(tx.objectStore('prints'))
    tx.oncomplete=()=>resolve(req?.result)
    tx.onabort=()=>reject(tx.error)
  })
}
export const album={
  async put(data){
    const key=crypto.randomUUID()
    await frames('readwrite',store=>store.add(data,key))
    return key
  },
  remove(keys){
    return frames('readwrite',store=>{for(const key of keys)if(key&&!key.startsWith('data:'))store.delete(key)})
  },
  async get(key){
    const src=key.startsWith('data:')?key:await frames('readonly',store=>store.get(key))
    if(!src)throw Error('missing print')
    return src
  },
  async show(img,key){
    img.src=await album.get(key)
  }
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export async function finder(){
  if(reduced.matches)return
  const corners=document.createElement('div')
  corners.className='finder'
  corners.innerHTML='<i></i>'.repeat(4)
  document.body.append(corners)
  await corners.animate([{transform:'scale(1.16)',opacity:0},{opacity:1,offset:.25},{transform:'scale(1)',opacity:1}],{duration:245,easing:'cubic-bezier(.23,1,.32,1)'}).finished
  corners.remove()
}
export function flash(){
  if(reduced.matches)return
  const light=document.createElement('div')
  light.className='flash'
  document.body.append(light)
  light.animate([{opacity:.74},{opacity:0}],{duration:185}).finished.then(()=>light.remove())
}
// Sample the arc once. Playback and reversal stay on the compositor.
function keyframes(sample){
  return Array.from({length:33},(_,i)=>sample(i/32))
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const center=(from,to)=>[to.left+to.width/2-from.left-from.width/2,to.top+to.height/2-from.top-from.height/2]

export async function fly(el){
  const board=document.querySelector('.belt .mini.board')
  if(!board||reduced.matches)return
  const packet=el.classList.contains('packet')
  if(packet){
    await Promise.allSettled(el.getAnimations({subtree:true}).map(a=>a.finished))
  }else{
    el.closest('dialog').classList.add('filing')
    el.querySelector('button').blur()
  }
  const a=el.getBoundingClientRect(),b=board.getBoundingClientRect()
  const [x,y]=center(a,b)
  const end=.55*Math.min(b.width/a.width,b.height/a.height)
  // One shallow sweep. Keep the item readable through the start of the trip.
  const path=keyframes(t=>{
    const p=smooth(t),arc=p*(1-p)
    const dx=x*p,dy=y*p-arc*Math.min(210,innerHeight*.22)
    const size=1-(1-end)*p
    return {
      transform:`translate3d(${dx}px,${dy}px,0) perspective(1800px) rotateZ(${-6*p}deg) rotateX(${-28*arc}deg) scale(${size})`,
      opacity:1-smooth((p-.92)/.08)
    }
  })
  const duration=packet?810:780
  const travel=el.animate(path,{duration,delay:packet?160:40,fill:'both'})
  await travel.finished
  cue('tap')
  board.animate([{transform:'rotate(-6deg) scale(.96)'},{transform:'rotate(-6deg) scale(1)'}],
    {duration:235,easing:'cubic-bezier(.23,1,.32,1)'})
}

// During the fold only, use inert copies of the actual drawing. Its live
// buttons retain their original positions, focus and event handlers.
function foldMap(modal,animate){
  const plan=modal.querySelector('.blueprint')
  modal.classList.add('folding')
  const sheets=[0,-1,1].map(side=>{
    const sheet=document.createElement('div')
    sheet.className='map-leaf'
    sheet.inert=true
    const copy=plan.cloneNode(true)
    copy.querySelectorAll('[data-do]').forEach(node=>node.removeAttribute('data-do'))
    sheet.append(copy)
    modal.append(sheet)
    if(!side){
      sheet.style.clipPath='inset(0 33.25%)'
      return sheet
    }
    const left=side<0
    sheet.style.clipPath=left?'inset(0 66.64% 0 0)':'inset(0 0 0 66.64%)'
    sheet.style.transformOrigin=left?'33.333% 50%':'66.667% 50%'
    const shade=document.createElement('i')
    sheet.append(shade)
    animate(sheet,t=>{
      const turn=smooth((t-(left ? .12 : .2))/.65)
      const angle=side*(88*(1-turn)-3*Math.sin(Math.PI*smooth((t-.67)/.33)))
      return {transform:`perspective(2200px) rotateY(${angle}deg)`}
    })
    animate(shade,t=>({opacity:(left ? .32 : .23)*(1-smooth((t-.16)/.66))}))
    return sheet
  })
  return ()=>{
    modal.classList.remove('folding')
    sheets.forEach(node=>node.remove())
  }
}

export function toolFlight(modal,opening){
  const name=modal.dataset.page, map=name==='map'
  const mini=document.querySelector('.belt .mini.'+name)
  if(!mini||reduced.matches||(!map&&name!=='board'))return
  const a=modal.getBoundingClientRect(),b=mini.getBoundingClientRect()
  const [x,y]=center(a,b)
  const duration=opening?(map?490:435):(map?320:290)
  const parts=[]
  function animate(node,sample){
    const keys=keyframes(sample)
    const animation=node.animate(opening?keys:keys.reverse(),{duration,fill:'both'})
    parts.push(animation)
    return animation
  }
  const main=animate(modal,t=>{
    const p=1-(1-t)**3.35
    const lift=16*t*t*(1-t)*(1-t)
    const dx=x*(1-p)-a.width*.009*lift
    const dy=y*(1-p)-a.height*.055*Math.sin(Math.PI*p)
    const start=map?b.height/a.height:b.width/a.width
    const scale=start+(1-start)*p+.012*lift
    const angle=(map?-10:-6)*(1-p)+(map?2.6:-2.1)*Math.sin(Math.PI*p)
    const tilt=(map?21:15)*(1-p)+6*lift
    return {
      transform:`translate3d(${dx}px,${dy}px,0) perspective(2100px) scale(${scale}) rotateZ(${angle}deg) rotateX(${tilt}deg) rotateY(${-tilt*.6}deg)`,
      opacity:smooth(t/.1)
    }
  })
  const unfold=map?foldMap(modal,animate):null
  if(!map)animate(modal.querySelector('.board-head'),t=>{
    const p=smooth((t-.32)/.6)
    return {transform:`translateY(${(p-1)*16}px)`,opacity:p}
  })
  // Reverse every layer on a quick dismissal, including the two hinges.
  const clear=()=>{
    parts.splice(0).forEach(a=>a.cancel())
    unfold?.()
  }
  main.addEventListener('finish',clear,{once:true})
  return {
    get playState(){return main.playState},
    get pending(){return main.pending},
    set onfinish(callback){main.onfinish=callback},
    reverse(){parts.forEach(a=>a.reverse())},
    cancel:clear
  }
}
