// Room bounds and label centres in the A-01 drawing's 1000 × 580 viewBox.
const zones=[
  [745,30,225,140,843,93], [320,170,650,80,676,226],
  [430,30,180,140,528,92], [20,30,275,540,181,309],
  [625,340,145,135,691,399], [823,380,147,190,896,510],
  [320,30,110,140,382,110], [610,30,135,140,684,92],
  [345,340,200,193,479,415]
]
// Each doorway joins the main corridor or its south branch.
const doors=[[895,154],[505,200],[572,154],[255,267],[640,403],[840,505],[350,154],[705,154],[530,463]]
function path(from,to){
  const [x,y]=doors[from],[a,b]=doors[to]
  const south=n=>[4,5,8].includes(n)
  const approach=(n,u,v)=>south(n)?[585,v]:[u,200]
  const points=[[x,y],approach(from,x,y)]
  if(south(from)!==south(to))points.push([585,200])
  points.push(approach(to,a,b),[a,b])
  return points.join(' ')
}
const pos=(x,y)=>`left:${x/10}%;top:${y/5.8}%`

export function floorPlan(state,rooms,adjacent,people,icon,back){
  const current=state.room
  const routes=zones.map(([x,y,w,h,cx,cy],n)=>{
    const p=people.find(person=>person.room===n)
    const here=n===current,via=!here&&!state.visited.includes(n)&&!adjacent[current].includes(n)
    const action=here?'현재 위치':via?'복도 경유':state.visited.includes(n)?'바로 이동':'이동'
    return `<button class="destination${here?' current':''}" data-room="${n}" ${via?'aria-pressed="false"':'data-do="move:'+n+'"'}
      style="${pos(x,y)};width:${w/10}%;height:${h/5.8}%"
      aria-label="${rooms[n]} ${p?p.name+' ':''}${action}" ${here?'disabled aria-current="location"':''}>
      <span style="left:${(cx-x)*100/w}%;top:${(cy-y)*100/h}%">${rooms[n]}
      ${p?`<small>${icon('people')}${p.name}</small>`:''}
      ${via?'<em>복도 경유</em>':''}</span></button>`
  })
  const restricted=[376,489,682,797,912].map((x,i)=>`<span style="${pos(x,295)}">${5-i}호실</span>`)
  const lines=doors.map(([x,y],n)=>`<polyline data-path="${n}" points="${path(current,n)}"/><circle cx="${x}" cy="${y}" r="3"/>`)
  const [x,y]=doors[current]
  return `<section class="blueprint">
    <div class="plan-title"><b>백암교도소　2수용동 평면도</b><span>지상 1층　 /　 A-01</span>
      <button data-do="back" class="square" aria-label="${back?'이전':'닫기'}">${icon(back?'back':'close')}</button></div>
    <div class="plan">
      <svg viewBox="0 0 1000 580" aria-hidden="true">
        <path d="M255 267V200H895V154M350 200V154M572 200V154M705 200V154M585 200V505H840M585 403H640M585 463H530"/>
        ${lines.join('')}
        <g transform="translate(${x} ${y})" class="location"><circle r="10"/><path d="M-4-5 6 0-4 5-2 0Z"/></g>
      </svg>
      ${restricted.join('')}<span style="${pos(604,302)}">철문</span>
      ${routes.join('')}
    </div>
    <div class="plan-key"><strong>현재 위치　${rooms[current]}</strong>
      <span>${icon('people')}심문 대상</span><span>출입 제한</span>
      <span role="status">다녀온 곳은 바로 이동할 수 있습니다.</span>
      <button class="via-hall" data-do="move:1" hidden>복도로 이동 ${icon('next')}</button></div>
  </section>`
}

export function traceRoute(plan,rooms){
  let active,selected
  function highlight(room){
    const line=room&&plan.querySelector('[data-path="'+room.dataset.room+'"]')
    if(active===line)return
    active?.classList.remove('lit')
    active=line
    active?.classList.add('lit')
  }
  plan.onpointerover=plan.onfocusin=e=>highlight(e.target.closest('.destination:enabled')||selected)
  plan.onpointerleave=plan.onfocusout=()=>highlight(selected)
  plan.onclick=e=>{
    const room=e.target.closest('.destination[aria-pressed]')
    if(!room)return
    selected?.setAttribute('aria-pressed','false')
    selected=room
    selected.setAttribute('aria-pressed','true')
    highlight(selected)
    const key=plan.nextElementSibling
    const name=rooms[room.dataset.room]
    key.querySelector('[role=status]').textContent='복도에서 지도를 다시 열어 '+name+'을 선택하세요.'
    key.querySelector('.via-hall').hidden=false
  }
}
