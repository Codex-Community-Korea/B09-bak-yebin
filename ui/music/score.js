// Each file contains 400 ms of the adjacent cycle on both sides. Keep the
// codec boundary outside playback and loop on the exact musical downbeat.
const pad=.4
const durations={
  title:128*60/86, rounds:80, tiles:64, paper:192*60/168,
  questions:72, verdict:60, home:72*60/66
}
const cues={
  title:['title',.46], shelf:['title',.36], episode:['title',.30],
  briefing:['rounds',.22], field:['rounds',.145], yard:['rounds',.16],
  cell:['rounds',.035], shower:['tiles',.118],
  files:['paper',.18], compare:['paper',.216],
  interview:['questions',.156], report:['verdict',.224], ending:['home',.32]
}
const cache=new Map(), positions=new Map()
let output,decoder,current,tail,timer
let scene='title',film=false,leaving=false,revision=0

function load(name){
  let pending=cache.get(name)
  if(!pending){
    pending=fetch(new URL(name+'.mp3',import.meta.url)).then(async res=>{
      if(!res.ok)throw Error(name+' '+res.status)
      decoder??=new OfflineAudioContext(2,1,32000)
      return decoder.decodeAudioData(await res.arrayBuffer())
    }).catch(error=>{
      cache.delete(name)
      throw error
    })
  }
  cache.delete(name)
  cache.set(name,pending)
  if(cache.size>3)cache.delete(cache.keys().next().value)
  return pending
}

// Keep the instantaneous gain when an action interrupts an earlier fade.
function fade(voice,to,seconds,delay=0){
  const gain=voice.gain.gain,now=output.context.currentTime
  gain.cancelAndHoldAtTime(now)
  const from=gain.value
  gain.setValueAtTime(from,now+delay)
  for(let i=1;i<=12;i++){
    const u=i/12
    gain.linearRampToValueAtTime(from+(to-from)*u*u*(3-2*u),now+delay+seconds*u)
  }
}
function stopAfterFade(voice,seconds){
  fade(voice,0,seconds)
  voice.src.stop(output.context.currentTime+seconds+.02)
}
function leave(seconds){
  if(tail){
    clearTimeout(tail.stopTimer)
    stopAfterFade(tail,Math.min(.45,seconds))
    tail=null
  }
  if(!current)return
  const voice=current
  current=null
  tail=voice
  const now=output.context.currentTime
  positions.set(voice.name,Math.max(0,now+seconds-voice.origin)%durations[voice.name])
  fade(voice,0,seconds)
  // Only disposal uses a timer. Until then a quick return can reverse the
  // gain ramp on the same playing source without jumping to a different beat.
  voice.stopTimer=setTimeout(()=>{
    if(tail!==voice)return
    tail=null
    voice.src.stop()
  },seconds*1000+60)
}

async function transition(ticket){
  const [name,volume]=cues[scene]
  try{
    const buffer=await load(name)
    if(ticket!==revision)return
    const ctx=output.context,src=ctx.createBufferSource(),gain=ctx.createGain()
    src.buffer=buffer
    src.loop=true
    src.loopStart=pad
    src.loopEnd=pad+durations[name]
    gain.gain.value=0
    src.connect(gain).connect(output)
    src.onended=()=>{
      src.disconnect()
      gain.disconnect()
    }
    const overlap=!!current
    // Different meters: give the old phrase time to recede before the new attack.
    const when=ctx.currentTime+(overlap ? .32 : .025)
    const offset=positions.get(name)||0
    leave(1.55)
    current={name,src,gain,origin:when-offset}
    src.start(when,pad+offset)
    fade(current,volume,overlap?1.55:.94,overlap ? .32 : 0)
  }catch(error){console.warn('배경음악을 불러오지 못했습니다.',error)}
}
function refresh(){
  if(!output)return
  clearTimeout(timer)
  const ticket=++revision
  if(film||leaving)return leave(leaving ? .42 : .65)
  const [name,volume]=cues[scene]
  if(current?.name===name){
    fade(current,volume,scene==='cell' ? .4 : .85)
    return
  }
  if(tail?.name===name){
    const returning=tail
    clearTimeout(returning.stopTimer)
    tail=null
    leave(.85)
    current=returning
    fade(current,volume,.85)
    return
  }
  // Glancing at a tool or immediately backing out should not change the song.
  if(current)timer=setTimeout(()=>transition(ticket),170)
  else transition(ticket)
}
export function scoreScene(next){
  if(next===scene)return
  scene=next
  refresh()
}
export function filmPlaying(value){
  film=value
  refresh()
}
export function startScore(bus){
  if(output)return
  output=bus
  refresh()
}
export function handoffScore(){
  leaving=true
  refresh()
}
window.addEventListener('pageshow',e=>{
  if(e.persisted){leaving=false;refresh()}
})
