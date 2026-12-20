import {startScore} from '../ui/music/score.js'

// One short noise recording feeds both the moving sheet and its lower impact.
let context, grain, master, output
const voices = new Set()
const toggle = document.querySelector('#sound')
let muted = false
try { muted = localStorage.getItem('intro.mute') === '1' } catch {}
function label(){
  if(!toggle)return
  toggle.setAttribute('aria-pressed',String(!muted))
  toggle.setAttribute('aria-label',muted?'게임 소리 켜기':'게임 소리 끄기')
}
function unlock(){
  if(muted || !window.AudioContext) return
  if(!context){
    context = new AudioContext({latencyHint:'interactive'})
    master = context.createGain()
    master.gain.value = .45
    output=context.createGain()
    output.connect(context.destination)
    master.connect(output)
    context.addEventListener('statechange',()=>{
      if(context.state==='running'&&!muted)startScore(output)
    })
    grain = context.createBuffer(1,context.sampleRate/2,context.sampleRate)
    const data = grain.getChannelData(0)
    for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
  }
  if(context.state==='running')startScore(output)
  else if(context.state==='suspended'&&navigator.userActivation?.hasBeenActive)context.resume().catch(()=>{})
}
export function gameOutput(){
  try { unlock();return output } catch { return null }
}
function syncVolume(){
  if(!output)return
  output.gain.setTargetAtTime(muted||document.hidden?0:1,context.currentTime,.009)
}
function silence(){
  for(const source of voices)source.stop()
  voices.clear()
}
export const paperMuted=()=>muted
export function togglePaper(){
  muted=!muted
  try { localStorage.setItem('intro.mute', muted?'1':'0') } catch {}
  label()
  syncVolume()
  if(muted)silence()
  else cue('tap')
}
if(toggle)toggle.onclick=togglePaper
// Chrome can allow playback on navigation from the title. A fresh visit
// may stay suspended until the first keyboard or mouse gesture.
function beginSound(){
  if(document.hidden||muted)return
  gameOutput()
  if(context?.state==='running'){
    window.removeEventListener('pointerdown',beginSound,true)
    window.removeEventListener('keydown',beginSound,true)
  }
}
window.addEventListener('pointerdown',beginSound,true)
window.addEventListener('keydown',beginSound,true)
beginSound()
label()
document.addEventListener('visibilitychange',()=>{syncVolume();if(document.hidden)silence();else beginSound()})
function stroke(delay,duration,low,high,peak,volume){
  const src=context.createBufferSource(), filter=context.createBiquadFilter(), level=context.createGain()
  const t=context.currentTime+delay
  src.buffer=grain
  filter.type='bandpass'
  filter.Q.value=low<400?1.6:.8
  filter.frequency.setValueAtTime(low,t)
  filter.frequency.exponentialRampToValueAtTime(high,t+duration)
  level.gain.setValueAtTime(0,t)
  level.gain.linearRampToValueAtTime(volume,t+peak)
  level.gain.exponentialRampToValueAtTime(.0001,t+duration)
  src.connect(filter).connect(level).connect(master)
  src.onended=()=>{voices.delete(src);src.disconnect();filter.disconnect();level.disconnect()}
  voices.add(src)
  src.start(t,Math.random()*.08,duration)
}
export function cue(type){
  if(muted || document.hidden || !navigator.userActivation?.hasBeenActive)return
  try {
    unlock()
    if(!context)return
    if(type==='click'){
      if(voices.size<12){
        stroke(0,.032,1550,710,.0015,.16)
        stroke(.012,.047,530,225,.002,.34)
      }
      return
    }
    silence()
    if(type==='gate'){
      stroke(0,.34,185,690,.11,.31)
      stroke(.11,.28,410,90,.055,.52)
      stroke(.149,.09,2050,540,.002,.115)
      stroke(.15,.17,310,96,.003,.76)
      for(const hz of [382,957]){
        const ring=context.createOscillator(),gain=context.createGain()
        const when=context.currentTime+.15
        ring.frequency.value=hz
        gain.gain.setValueAtTime(.038,when)
        gain.gain.exponentialRampToValueAtTime(.0001,when+.43)
        ring.connect(gain).connect(master)
        ring.onended=()=>{voices.delete(ring);ring.disconnect();gain.disconnect()}
        voices.add(ring)
        ring.start(when)
        ring.stop(when+.43)
      }
      return
    }
    if(type==='pinUp'){
      stroke(0,.075,620,2300,.013,.17)
      stroke(.018,.066,285,680,.004,.37)
      return
    }
    if(type==='pinDown'){
      stroke(0,.072,2100,440,.008,.13)
      stroke(.041,.048,2900,790,.001,.27)
      stroke(.042,.115,330,115,.002,1.1)
      return
    }
    if(type==='twang'){
      stroke(0,.06,2500,630,.002,.2)
      stroke(.008,.15,510,220,.003,.68)
      return
    }
    if(type==='shutter'){
      stroke(0,.068,2450,670,.003,.25)
      stroke(.012,.106,410,135,.004,.92)
      stroke(.076,.085,1480,520,.003,.26)
      stroke(.09,.34,560,1750,.082,.1)
      stroke(.345,.14,175,80,.004,1.2)
      return
    }
    if(type==='land'){
      stroke(0,.17,1550,490,.024,.12)
      stroke(.086,.12,260,110,.004,.9)
      return
    }
    if(type==='tap'){
      stroke(0,.066,840,260,.002,.27)
      stroke(0,.085,230,100,.004,.82)
      return
    }
    const turn=type==='open'||type==='close'
    const end=turn ? (type==='open'?.34:.22) : .13
    stroke(0,.085,320,135,.004,.68)
    stroke(.006,end,630,2700,end*.34,.115)
    stroke(end*.39,end*.7,3100,790,.02,.065)
    stroke(end,.14,245,86,.005,turn?1.12:.53)
    stroke(end,.07,1100,370,.002,.14)
  } catch { /* Audio can be unavailable in embedded browsers. */ }
}
