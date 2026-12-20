import {lineup,lampTime,dropTime,wideTime} from './lineup.js'
import {gameOutput,paperMuted} from '../intro/paper.js'

// A switch closing, the resonance of its metal shade, and the drip on the grate.
function sound(){
  let bus
  function play(kind,pan=0){
    if(paperMuted()||document.hidden||!navigator.userActivation?.hasBeenActive)return
    const out=gameOutput()
    if(!out)return
    const ctx=out.context,t=ctx.currentTime
    if(!bus){bus=ctx.createGain();bus.connect(out)}
    const stereo=ctx.createStereoPanner()
    stereo.pan.value=pan;stereo.connect(bus)
    function tone(hz,end,duration,volume,type='sine',delay=0){
      const osc=ctx.createOscillator(),amp=ctx.createGain(),start=t+delay
      osc.type=type;osc.connect(amp).connect(stereo)
      osc.frequency.setValueAtTime(hz,start)
      osc.frequency.exponentialRampToValueAtTime(end,start+duration)
      amp.gain.setValueAtTime(0,start)
      amp.gain.linearRampToValueAtTime(volume,start+.006)
      amp.gain.exponentialRampToValueAtTime(.0001,start+duration)
      osc.start(start);osc.stop(start+duration)
    }
    if(kind==='drop'){
      tone(2560,1480,.022,.032,'triangle')
      tone(830,1170,.087,.068,'sine',.006)
      tone(816,1140,.15,.013,'sine',.064)
      tone(94,48,1.7,.084)
    }else if(kind==='switch'){
      tone(1430,172,.049,.072,'triangle')
      tone(424,177,.11,.079,'triangle',.03)
      tone(114,52,.74,.135)
    }else{
      tone(104,39,1.35,.215)
      tone(73,55,1.8,.09,'triangle')
      tone(96,51,.51,.16,'sine',.26)
    }
  }
  return {play,stop(){bus?.disconnect()}}
}

export function ending(root,people,portraits,icon){
  const stage=lineup(people,portraits)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let frame,fx,mode,index,hover,focus,elapsed,intro,last,callbacks,seen=false
  let questionTime=0
  const pushSpeed=1/1.52,pullSpeed=1/1.18,brakeTime=.16
  let reversing=0,returnAt=null
  const find=s=>root.querySelector(s)
  const buttons=()=>[...root.querySelectorAll('.candidate')]
  const applyMode=value=>{mode=value;root.dataset.shot=value}
  function resize(){
    stage.resize()
    const space=stage.spacing()
    buttons().forEach((b,i)=>{
      b.style.left=(50+(i-1.5)*space*100)+'%'
      b.style.width=space*91+'%'
    })
  }
  function choose(i){
    if(mode!=='wide')return
    index=i
    const p=people[i]
    applyMode('push')
    find('.identity').textContent=p.name
    find('.alias').textContent=p.tag+'　/　'+(p.no==='직원'?'담당 교도관':p.no+'번')
    fx.play('seal')
  }
  function ask(){
    intro=wideTime
    questionTime=0
    applyMode('question')
    root.focus({preventScroll:true})
  }
  function advanceQuestion(){
    if(mode!=='question'||questionTime<.55)return
    applyMode('rise')
  }
  function wide(){
    index=hover=-1
    focus=0;intro=wideTime;seen=true;returnAt=null
    applyMode('wide')
    root.focus({preventScroll:true})
  }
  function back(){
    if(mode==='result'||mode==='reveal')return callbacks.next()
    if(mode==='intro')return ask()
    if(mode==='question'||mode==='rise')return advanceQuestion()
    if(mode==='wide')return callbacks.exit()
    if(mode==='push')reversing=brakeTime
    if(mode!=='pull'){applyMode('pull');hover=-1}
  }
  function tick(now){
    const dt=Math.max(0,Math.min(1/30,(now-last)/1000))
    last=now
    if(!document.hidden){
      elapsed+=dt
      const still=reduced.matches
      if(mode==='intro'){
        const before=intro
        intro+=dt
        if(before<dropTime&&intro>=dropTime)fx.play('drop')
        for(let i=0;i<4;i++){
          const t=lampTime(i)
          if(before<t&&intro>=t)fx.play('switch',(i-1.5)*.32)
        }
        if(intro>=wideTime||still)ask()
      }else if(mode==='question'){
        questionTime+=dt
        if(questionTime>=3.6)advanceQuestion()
      }else if(mode==='rise'){
        if(!find('.final-question h2').getAnimations().length)wide()
      }else if(mode==='push'){
        focus=still?1:Math.min(1,focus+dt*pushSpeed)
        if(focus===1){applyMode('close');find('.point').focus({preventScroll:true})}
      }else if(mode==='pull'){
        // Brake first if the player backs out during the push.
        reversing=Math.max(0,reversing-dt)
        const speed=-pullSpeed+(pullSpeed+pushSpeed)*reversing/brakeTime
        focus=still?0:Math.min(1,Math.max(0,focus+dt*speed))
        if(!focus)wide()
      }else if(mode==='reveal'&&(elapsed>=1.55||still)){
        applyMode('result');find('.continue').focus({preventScroll:true})
      }
      stage.draw({time:elapsed,revealTime:returnAt??elapsed,intro,index,focus,hot:hover,ending:returnAt!==null||mode==='reveal'||mode==='result',still})
    }
    frame=requestAnimationFrame(tick)
  }
  function start(options){
    callbacks=options
    const {result}=options
    const explanation={
      1:'“엄마, 계속 나 봤다고 해 줘.”\n\n왕만복의 목을 조른 윤진하는 전화를 끊기 전에 어머니에게 이렇게 부탁했다.',
      2:'배칠성이 두 번째로 샤워실에 들어갔다가 나오기까지 걸린 시간은 6초다. 그사이 의자까지 다녀올 수 있었을까?',
      3:'문기범이 샤워실에서 나온 건 18시 45분이다. 3분 뒤 영상에 왕만복이 윤진하의 고개를 돌리는 모습이 찍혔다.',
      4:'차대호가 샤워실을 나간 뒤인 18시 48분 32초, 왕만복이 윤진하의 고개를 돌리는 모습이 영상에 찍혔다.'
    }
    fx=sound()
    returnAt=!result&&(mode==='result'||mode==='reveal')&&!reduced.matches?elapsed:null
    reversing=0;hover=-1
    if(returnAt===null){
      index=people.findIndex(p=>p.id===result)
      focus=result?1:0;elapsed=0
    }
    intro=result||seen||reduced.matches?wideTime:0
    root.className='finale'
    root.dataset.page='report'
    root.setAttribute('aria-label',result?'지목 결과':'범인 지목')
    root.innerHTML=`
      <div class="shade"></div>
      <button class="leave">${icon('back')}수사 계속하기</button>
      <button class="skip">건너뛰기 ${icon('next')}</button>
      <div class="final-question" aria-live="polite">
        <h2>수사관님, 백암교도소 살인사건에서<br><strong>피해자 왕만복</strong>을 살해한 범인은 누구입니까?</h2>
      </div>
      <section class="cast-list" aria-label="범인으로 지목할 사람 선택">
        ${people.map(p=>`<button class="candidate" aria-label="${p.name} 선택">
          <span>${p.name}<small>${p.tag}</small></span></button>`).join('')}
      </section>
      <section class="decision" aria-live="polite">
        <div class="alias"></div><h2 class="identity"></h2>
        <button class="point">범인으로 지목 ${icon('next')}</button>
        <button class="reconsider">다시 고르기</button>
      </section>
      <section class="outcome" aria-live="polite">
        <h2>${result===1?'수사 종결':'지목을 재검토하세요'}</h2>
        <p>${explanation[result]||''}</p>
        <button class="continue">${result===1?'사건의 전말':'다시 지목하기'} ${icon('next')}</button>
      </section>`
    root.prepend(stage.canvas)
    if(!result&&!seen&&reduced.matches)ask()
    else applyMode(result?'reveal':returnAt!==null?'pull':seen?'wide':'intro')
    if(result)fx.play('seal')
    buttons().forEach((b,i)=>{
      b.onclick=()=>choose(i)
      b.onpointerenter=b.onfocus=()=>{hover=i}
      b.onpointerleave=b.onblur=()=>{if(hover===i)hover=-1}
    })
    find('.point').onclick=()=>callbacks.choose(people[index].id)
    find('.leave').onclick=options.exit
    find('.skip').onclick=ask
    find('.final-question').onclick=advanceQuestion
    find('.continue').onclick=options.next
    find('.reconsider').onclick=back
    if(!root.open)root.showModal()
    root.focus({preventScroll:true})
    resize();window.addEventListener('resize',resize)
    last=performance.now()
    frame=requestAnimationFrame(tick)
  }
  function key(e){
    if(e.repeat){e.preventDefault();return}
    if((mode==='intro'||mode==='question')&&['Enter',' '].includes(e.key)){
      e.preventDefault()
      return mode==='intro'?ask():advanceQuestion()
    }
    if(mode!=='wide')return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      const d=e.key==='ArrowLeft'?-1:1
      buttons()[hover<0?(d<0?3:0):(hover+d+4)%4].focus()
    }
  }
  function stop(){
    cancelAnimationFrame(frame)
    window.removeEventListener('resize',resize)
    fx?.stop()
    delete root.dataset.shot
  }
  return {start,stop,key,back,dispose:stage.dispose}
}
