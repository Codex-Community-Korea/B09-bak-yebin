import {paperMuted} from '../intro/paper.js'
const pad=t=>String(Math.floor(t)).padStart(2,'0')
const duration=t=>pad(t/60)+':'+pad(t%60)
const clock=t=>'18:'+duration(48*60+t)
const tracks={
  34:['dispatch',8,[[0,'18:55:11'],[4.5,'뒷소리']]],
  51:['original',26,[[0,'처음'],[5,'00:05'],[9,'전송 시작점'],[15,'00:15'],[20,'00:20']]],
  57:['sent',17,[[0,'처음'],[6.6,'00:06.6'],[11,'00:11']]],
  62:['call',372,[0,21,32,99,339,341,364].map(t=>[t,clock(t)])]
}
// Peaks of the actual dispatch audio in 50 ms windows.
const peaks=[16,16,15,15,3,2,2,2,21,35,41,43,40,36,34,16,14,50,50,40,22,16,2,23,53,56,6,3,4,7,12,49,79,73,74,31,10,24,25,19,16,4,3,3,3,3,3,3,3,2,3,3,3,3,3,9,27,48,47,34,15,64,66,86,87,74,34,48,60,45,27,21,85,62,88,84,23,33,21,51,80,72,30,6,2,3,3,2,3,3,3,3,3,4,7,68,51,24,15,6,40,60,85,79,69,78,88,88,17,11,43,61,88,86,54,26,19,65,88,35,57,53,66,80,59,19,17,24,34,14,4,3,3,3,3,3,2,4,64,81,82,38,25,32,28,13,8,17,60,55,25,16,4,3,2,17,14,9,7,4]
export function player(id){
  const [name,len,marks]=tracks[id]
  const audio=id===34,silent=id===62
  const src='./ui/records/'+name
  const body=audio?'<audio preload="auto"></audio><div class="wave">'+peaks.map(v=>'<i style="height:'+Math.max(2,v)+'%"></i>').join('')+'</div>':
    '<video playsinline preload="auto" poster="'+(silent?'./ui/records/60':src)+'.jpg" src="'+src+'.mp4"></video>'
  const title=audio?'2수용동　/　의료 지원 요청':silent?'화면 녹화　/　무음':id===51?'카메라　/　촬영 원본':'메시지　/　6142'
  return `<section class="playback" data-track="${id}"><div class="device-label">${title}<span>${audio?'접수 18:55:11':silent?'':'동영상'}</span></div>
    <div class="footage">${body}${silent?'<div class="record-band"></div>':''}<output aria-live="off"></output></div>
    ${id===51?'<div class="splice"><span>앞 9초</span><span>전송본 17초</span></div>':''}
    <div class="scrub"><button data-run>재생</button><input aria-label="재생 위치" type="range" min="0" max="${len}" step="0.05" value="0"><time></time>
    <button data-speed>1배속</button>${silent?'':'<button data-volume></button>'}</div>
    <div class="markers">${marks.map(([t,n])=>'<button data-at="'+t+'">'+n+'</button>').join('')}${id===51?'<button data-switch>전송본과 대조</button>':''}</div></section>`
}
export function mountPlayer(deck,ready){
  const find=s=>deck.querySelector(s)
  const id=+deck.dataset.track,[name,len]=tracks[id]
  const m=find('video,audio'),play=find('[data-run]'),slider=find('input'),volume=find('[data-volume]'),swap=find('[data-switch]')
  let cut=false,originalSeen=false,copySeen=false
  m.muted=id===62||paperMuted()
  function refresh(){
    const t=m.currentTime||0,offset=cut?9:0
    slider.value=t
    find('time').textContent=duration(t)+' / '+duration(len-offset)
    play.textContent=m.paused?'재생':'일시정지'
    if(volume)volume.textContent=m.muted?'소리 켜기':'음소거'
    const caption=find('output')
    if(id===62)find('.record-band').textContent=clock(t)+'　　 ◎ 화면 기록 중 '+duration(t)
    else if(id===34){
      find('.wave').style.setProperty('--played',t/len*100+'%')
      caption.textContent=t<.24?'':t<2.5?'2동 끝 샤워실.':t<4.46?'의식 없는 사람 하나.':t<6.72?'의료 지원 요청합니다.':''
      if(t>=4.5&&t<7.8)caption.textContent+=(caption.textContent?'\n':'')+'[뒤쪽 남자] 저쪽 끝 잡아, 빨리 풀어!'
    }else{
      const sec=t+(id===57?9:offset)
      caption.textContent=sec>=5&&sec<7.8?'대호야, 살려 줘!':sec>=20.3&&sec<23.4?'그만, 그만. 이 깨지겠다!':''
    }
    if(m.seeking||m.readyState<2)return
    if(id===51){
      if(cut)copySeen=true
      else if(t>0&&t<=9)originalSeen=true
      if(originalSeen&&copySeen)ready()
    }else if(id===34?t>=4.5:id===57?t>=6.55:t>0)ready()
  }
  function failed(){find('output').textContent='재생할 수 없습니다. 수집 후 기록을 열어 내용을 확인하세요.';ready()}
  function toggle(){
    if(m.paused)m.play().catch(e=>{if(e.name!=='AbortError')failed()})
    else m.pause()
  }
  function seek(t){if(slider.disabled)return;m.currentTime=Math.max(0,Math.min(t,+slider.max));refresh()}
  for(const ev of ['play','pause','ended','timeupdate','seeked','loadedmetadata','loadeddata'])m.addEventListener(ev,refresh)
  m.onerror=failed
  // The static server streams ranges for video only. Buffer the eight-second clip for seeking.
  if(id===34){
    play.disabled=true
    slider.disabled=true
    fetch('./ui/records/dispatch.mp3').then(r=>r.blob()).then(blob=>{
      if(!deck.isConnected)return
      m.src=URL.createObjectURL(blob)
      m.onloadeddata=()=>{play.disabled=slider.disabled=false;URL.revokeObjectURL(m.src)}
    }).catch(failed)
  }
  play.onclick=toggle
  find('.footage').onclick=e=>{
    if(id!==34)return toggle()
    const box=e.currentTarget.getBoundingClientRect()
    seek(len*(e.clientX-box.left)/box.width)
  }
  slider.oninput=()=>seek(+slider.value)
  if(volume)volume.onclick=()=>{m.muted=!m.muted;refresh()}
  find('[data-speed]').onclick=e=>{
    const speeds=[1,.75,.5,1.5,2]
    m.playbackRate=speeds[(speeds.indexOf(m.playbackRate)+1)%speeds.length]
    e.currentTarget.textContent=m.playbackRate+'배속'
  }
  for(const b of deck.querySelectorAll('[data-at]'))b.onclick=()=>{m.pause();seek(+b.dataset.at-(cut?9:0))}
  if(swap)swap.onclick=()=>{
    m.pause()
    const at=m.currentTime+(cut?9:-9)
    cut=!cut
    const file='./ui/records/'+(cut?'sent':name)
    m.poster=file+'.jpg'
    m.src=file+'.mp4'
    slider.max=cut?17:26
    deck.classList.toggle('trimmed',cut)
    find('.device-label').firstChild.textContent=cut?'메시지　/　6142':'카메라　/　촬영 원본'
    swap.textContent=cut?'원본으로 대조':'전송본과 대조'
    for(const b of deck.querySelectorAll('[data-at]')){
      b.disabled=cut&&+b.dataset.at<9
      if(+b.dataset.at>9)b.textContent=duration(+b.dataset.at-(cut?9:0))
    }
    m.playbackRate=1
    find('[data-speed]').textContent='1배속'
    seek(at)
  }
  deck.onkeydown=e=>{
    if(e.target===slider)return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(m.currentTime+(e.key==='ArrowRight'?1:-1))}
  }
  refresh()
}
