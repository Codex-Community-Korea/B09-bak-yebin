import {filmPlaying} from './music/score.js'
import {paperMuted,togglePaper} from '../intro/paper.js'

// The subtitles and sound cues share the film's clock, including on slow machines.
export function opening(audio,complete,film='discovery'){
  const truth=film==='truth'
  const screen=document.createElement('dialog')
  screen.className='opening'
  screen.setAttribute('aria-label',truth?'사건의 전말':'백암교도소 살인사건 오프닝')
  screen.innerHTML=`<video playsinline preload="auto" aria-label="${truth?'백암교도소 살인사건의 전말':'공동 샤워실에서 왕만복을 발견한 저녁'}"></video>
    <div>${truth?'<button class="pause" type="button">일시 정지</button><button class="sound" type="button">소리 켜기</button>':''}
    <button class="skip" type="button">건너뛰기 <kbd>Esc</kbd></button></div>`
  const video=screen.querySelector('video')
  const skip=screen.querySelector('.skip')
  const pause=screen.querySelector('.pause'),sound=screen.querySelector('.sound')
  let resume=false
  function finish(){
    if(!screen.open)return
    document.removeEventListener('visibilitychange',visibility)
    screen.close()
    video.pause()
    video.removeAttribute('src')
    video.load()
    screen.remove()
    filmPlaying(false)
    audio?.dim(false)
    complete()
  }
  function volume(mute){
    video.muted=mute
    if(sound)sound.textContent=mute?'소리 켜기':'소리 끄기'
  }
  async function play(){
    try{await video.play()}
    catch(error){
      if(!screen.open||error.name==='AbortError')return
      if(error.name==='NotAllowedError'&&!video.muted){
        volume(true)
        return play()
      }
      finish()
    }
  }
  function visibility(){
    if(document.hidden){
      resume=!video.paused
      video.pause()
    }else if(resume)play()
  }
  function toggle(){
    if(!truth&&video.muted&&!paperMuted())volume(false)
    if(video.paused)play()
    else video.pause()
  }
  if(truth){
    sound.onclick=()=>{
      if(paperMuted()===video.muted)togglePaper()
      volume(!video.muted)
    }
    video.onplay=()=>{pause.textContent='일시 정지'}
    video.onpause=()=>{pause.textContent='재생'}
    pause.onclick=toggle
  }
  video.onerror=skip.onclick=finish
  video.onended=()=>{
    if(!screen.open)return
    finish()
    // The last question already fades to black in the film. Reveal the scene
    // and briefing together after closing the dialog restores the hidden HUD.
    if(!truth&&!document.querySelector('dialog[open]')){
      document.body.animate([{opacity:0},{opacity:1}],{
        delay:reduced?0:100,duration:reduced?180:850,
        easing:'cubic-bezier(.35,0,.28,1)',fill:'backwards'
      })
    }
  }
  video.onclick=toggle
  screen.oncancel=e=>{e.preventDefault();finish()}
  screen.onkeydown=e=>{
    e.stopPropagation()
    if(truth&&['ArrowLeft','ArrowRight'].includes(e.code)&&Number.isFinite(video.duration)){
      e.preventDefault()
      video.currentTime=Math.max(0,Math.min(video.duration,video.currentTime+(e.code==='ArrowLeft'?-10:10)))
    }
    if(e.code==='Space'&&e.target===screen){
      e.preventDefault()
      if(!e.repeat)toggle()
    }
  }
  document.body.append(screen)
  screen.showModal()
  screen.focus({preventScroll:true})
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!truth&&!reduced){
    // Shader compilation can delay 'playing'. Keep the fade on the film's clock.
    const controls=screen.querySelector('div')
    controls.animate([{opacity:0},{opacity:1}],{delay:480,duration:300,fill:'backwards'})
    video.ontimeupdate=()=>{
      controls.classList.toggle('fading',video.duration-video.currentTime<.8)
    }
    video.addEventListener('playing',()=>{
      const elapsed=video.currentTime*1000
      if(elapsed<650)video.animate([{opacity:0},{opacity:1}],{duration:650,delay:-elapsed,easing:'ease-out'})
    },{once:true})
  }
  filmPlaying(true)
  audio?.dim(true)
  volume(paperMuted())
  document.addEventListener('visibilitychange',visibility)
  video.src=truth?'./intro/truth.mp4':'./intro/discovery.mp4'
  if(reduced){
    if(pause)pause.textContent='재생'
    video.currentTime=1
  }else if(document.hidden)resume=true
  else play()
}
