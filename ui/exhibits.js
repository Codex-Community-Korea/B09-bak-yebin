import {evidence} from './case.js'
import {text} from './interview.js'

// The same physical objects go into the bag, the drawer and the pinboard.
export const small=new Set([3,5,16,17,18,19,20,23,29,31,35,36,38,39])
export const objectImage=id=>`<img draggable="false" src="./ui/plates/item-${id}.webp" alt="">`
export const packetContents=id=>objectImage(id)+'<i class="film"></i><i class="zip"></i>'

// Represent records without scene photographs by their original medium.
function reply(id){
  const frame={11:0,12:3,13:8}[id]
  if(frame!=null)return `<i class="negative"><img draggable="false" src="./ui/recording/rec${frame}.jpg" alt=""></i>`
  if(id===46)return '<i class="negative"><img draggable="false" src="./ui/records/0.jpg" alt=""></i>'
  if(id===50)return '<i class="mobile"></i>'
  if([34,59,63].includes(id))return `<i class="tape t${id}"><i></i></i>`
  if([51,57,62].includes(id))return `<i class="memory m${id}"></i>`
  if([52,53,54,55,58].includes(id)){
    const lines=evidence[id-1].show.split('\n').flatMap(s=>s.match(/.{1,24}/g)||[]).slice(0,5)
    return '<i class="mobile chats">'+lines.map(s=>`<i style="width:${27+s.length*2.5}%"></i>`).join('')+'</i>'
  }
  const form=[33,37,43,48].includes(id)?'ledger':id===61?'stub':id===49?'medical':''
  const lines=evidence[id-1].show.split('\n').flatMap(s=>s.match(/.{1,23}/g)||[]).slice(0,10)
  return `<i class="paper-copy ${form}">${lines.map(s=>`<i style="width:${Math.max(21,s.length*4)}%"></i>`).join('')}</i>`
}

export function plate(id){
  if(id===60)return './ui/records/60.jpg'
  return id===56||(evidence[id-1].r!=null&&id>2&&id!==49)?'./ui/plates/'+id+'.jpg':''
}

export function specimen(id,index,stored,board=false){
  const c=evidence[id-1]
  const act=board?`data-source="e${id}"`:`data-do="read:${id}"`
  const src=plate(id)
  const print=stored?(board?`data-print="e${id}"`:`data-photo="${id}"`):src?`src="${src}"`:''
  const body=small.has(id)?objectImage(id):print?
    `<i class="snapshot"><img draggable="false" ${print} alt=""></i>`:reply(id)
  const tilt=[-8,5,-3,9,2,-6,4,-1,6][index%9]
  const lift=[4,-4,7,-1,-6,1][index%6]
  return `<button class="specimen" ${act} aria-label="${text(c.n)}" style="--tilt:${tilt}deg;--lift:${lift}px">${body}</button>`
}
