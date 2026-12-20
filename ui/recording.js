const cuts=[
 ['18:40','세 명 퇴실'],['18:41','배사장 입실'],['18:43','문주임 입실'],
 ['18:44','벤치'],['18:45','차기사 입실'],['18:47','벤치'],['18:48','막내 입실'],
 ['18:54','막내 퇴실'],['18:55:02','배사장 입실'],['18:55:08','배사장 퇴실'],['18:55','문주임과 차기사 진입']
]
export function recording(id,btn){
  return `<section class="deck" data-feed="${id}">
    <div class="monitor"><img alt="복도 04 녹화 화면">
      <b>복도 04</b><output></output>
      ${id===11?btn('obtain:12','벤치 확대','bench')+btn('obtain:13','샤워실 문','threshold'):''}
    </div>
    <div class="transport">${btn('prevCut','◀','','aria-label="이전 장면"')}${btn('play','재생')}${btn('nextCut','▶','','aria-label="다음 장면"')}
    <input type="range" min="0" aria-label="주요 장면"><span></span></div>
  </section>`
}
export function mountRecording(deck){
  const id=Number(deck.dataset.feed)
  const frames=id===13?[8,9,10]:id===12?[3,4,5,7]:cuts.map((_,i)=>i)
  const slider=deck.querySelector('input'),play=deck.querySelector('[data-do=play]')
  let i=0,timer
  slider.max=frames.length-1
  function stop(){clearInterval(timer);timer=null;play.textContent='재생'}
  function show(n){
    i=Math.max(0,Math.min(frames.length-1,n))
    slider.value=i
    const frame=frames[i],[time,label]=cuts[frame]
    const img=deck.querySelector('img')
    img.src='./ui/recording/rec'+frame+'.jpg'
    img.alt=label
    deck.querySelector('output').textContent=time
    deck.querySelector('.transport span').textContent='장면 '+(i+1)+' / '+frames.length
    if(i===frames.length-1)stop()
  }
  slider.oninput=()=>{stop();show(+slider.value)}
  deck.querySelector('[data-do=prevCut]').onclick=()=>{stop();show(i-1)}
  deck.querySelector('[data-do=nextCut]').onclick=()=>{stop();show(i+1)}
  play.onclick=()=>{
    if(timer)return stop()
    if(i===frames.length-1)show(0)
    play.textContent='정지'
    timer=setInterval(()=>{if(deck.isConnected&&deck.closest('dialog[open]'))show(i+1);else stop()},1550)
  }
  show(0)
}
