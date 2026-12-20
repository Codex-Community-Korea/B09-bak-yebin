import * as T from 'three'
import {PI} from '../shower/kit.js'

// The inspection plate, catch and mail flap all travel with the door leaf.
export function hatch(k,m,p,barred,label){
  const {box,rod,ball,ring}=k
  const {blue,steel,chrome,dark,rubber,brass}=m
  const tint=label.includes('독')||label.includes('상 담')?0x91b1c3:0xffd295
  const light=k.basic(tint,1.18)
  // Wired safety glass. The upper corners are shadowed by the rebate.
  light.map=m.wired
  box(p,light,0,1.61,.068,.75,.325,.009)
  for(const s of [-1,1]){
    box(p,steel,0,1.61+s*.193,.072,.861,.032,.023,.004)
    box(p,steel,s*.414,1.61,.072,.033,.362,.023,.004)
    for(let i=-2;i<=2;i++)rod(p,chrome,[i*.195,1.61+s*.192,.082],[i*.195,1.61+s*.192,.089],.008,.007,6)
    box(p,blue,0,1.11+s*.096,.034,.482,.02,.016,.003)
    box(p,dark,s*.239,1.11,.035,.023,.205,.021,.004)
    box(p,steel,s*.178,1.015,.047,.077,.061,.021,.004)
    rod(p,chrome,[s*.178-.046,1.015,.061],[s*.178+.046,1.015,.061],.012)
    for(let j=0;j<3;j++)box(p,dark,s*(.155+.022*j),1.015,.061,.002,.025,.024)
  }
  for(const y of [.928,1.097])ball(p,chrome,-.438,y,.061,.006,.006,.003)
  box(p,dark,0,1.11,.032,.46,.175,.008)
  box(p,blue,0,1.11,.039,.441,.153,.01,.005)
  box(p,steel,0,1.191,.054,.195,.04,.026,.004)
  box(p,dark,0,1.19,.071,.113,.026,.014,.003)
  rod(p,brass,[-.438,.965,.066],[-.438,.965,.072],.011)
  box(p,rubber,-.438,.965,.073,.003,.014,.002)
  ring(p,steel,-.438,1.045,.069,.033,.005)
  if(barred)for(const y of [.29,1.32,2.213])box(p,dark,0,y,.097,1.11,.036,.041,.004)
}

// A separate coat of stove enamel for large moving panels. Wear is in UV
// space, so polished patches around the handle stay attached as it turns.
export function panelFinish(k,m){
  const finish=k.mat(0x365b5c,.47,.27,{map:m.blue.map})
  finish.onBeforeCompile=shader=>{
    shader.uniforms.rub={value:m.noise}
    shader.fragmentShader='uniform sampler2D rub;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      vec2 st=vMapUv;
      vec3 scuff=texture2D(rub,st*vec2(1.52,3.52)).rgb;
      vec3 big=texture2D(rub,st*.84).rgb;
      vec2 edge=min(st,1.-st)*vec2(1.,2.);
      float touch=1.-smoothstep(.025,.22,length((st-vec2(.159,.485))*vec2(1.,1.56)));
      float rim=1.-smoothstep(.002,.036,min(edge.x,edge.y));
      float kick=1.-smoothstep(.08,.29,st.y);
      float wear=smoothstep(.68,.807,scuff.r*.38+scuff.g*.19+big.r*.43+.16*rim+.058*kick+.045*touch);
      diffuseColor.rgb*=.79+.36*big.r+.19*scuff.b-.19*kick+.19*touch;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.24,.185),wear*.67);
      float roughnessFactor=clamp(.49+.18*(big.r-.5)-.148*touch-.117*rim+.16*wear,.21,.77);
    `)
  }
  m.panel=finish
  m.wired=k.texture(512,224,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,v] of [[0,'#59595b'],[.08,'#bbb7ae'],[.32,'#f7f3ed'],[.8,'#d8d7d3'],[1,'#70685f']])g.addColorStop(t,v)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.strokeStyle='#2b252566';c.lineWidth=1.1;c.beginPath()
    for(let i=-h;i<w+h;i+=17){
      c.moveTo(i,0);c.lineTo(i+h,h);c.moveTo(i,0);c.lineTo(i-h,h)
    }
    c.stroke()
  })
  m.wired.wrapS=m.wired.wrapT=T.ClampToEdgeWrapping
}

export function corridorFinish(b){
  const {k,m,root,trim}=b
  const {box,group,plane,rod,ball,ring}=k
  // Diffuse spill from the lit inspection panes, cut by the seven bars.
  // Only the diffused light reaches the tile. Keep the surface texture visible.
  const spill=k.texture(384,256,(c,w,h)=>{
    const field=c.createImageData(w,h)
    for(let j=0,i=0;j<h;j++)for(let u=0;u<w;u++){
      const z=j/h,x=(u/w-.5)*2.54/(1+z*.83)
      const edge=Math.max(0,Math.abs(x)-.291)
      const spread=.091+.184*z
      const footprint=Math.exp(-(edge*edge)/(spread*spread)-((z-.495)**2)/.054)
      const bars=.81-.19*Math.cos(x*2*PI/.104)
      const v=255*footprint*bars*Math.sin(z*PI)
      field.data.set([v,v,v,255],i);i+=4
    }
    c.putImageData(field,0,0)
  },true)
  const tint=[0xffa44d,0x84c9ff].map(color=>k.keep(new T.MeshBasicMaterial({
    color,map:spill,transparent:true,opacity:.082,depthWrite:false,blending:T.AdditiveBlending
  })))
  for(const [x,z,yaw,cold] of [[10.1,0,0,0],[15.4,0,0,1],[5.47,3.2,PI,0],[13.52,3.2,PI,0],[18,3.2,PI,0],[12.2,9.24,-PI/2,0]]){
    const frame=group(root,x,0,z,yaw)
    const pool=plane(frame,tint[cold],0,.003,1.234,2.54,2.12,-PI/2)
    pool.raycast=()=>{}
  }
  const line=k.texture(1024,64,(c,w,h)=>{
    let seed=19
    const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296)
    c.fillStyle='#e0b56c';c.fillRect(0,0,w,42);c.fillRect(0,52,w,9)
    c.globalCompositeOperation='destination-out'
    for(let i=0;i<1300;i++){
      c.globalAlpha=rand()
      c.fillRect(rand()*w,rand()*h,1+rand()**5*42,1+rand()**3*7)
    }
  })
  const stripe=k.mat(0xead6ad,.64,0,{map:line,alphaTest:.42,polygonOffset:true,polygonOffsetFactor:-1})
  function lane(x,z,len,angle){
    const g=group(root,x,0,z,angle)
    const paint=stripe.clone();k.keep(paint)
    paint.map=k.keep(line.clone());paint.map.repeat.x=len/2.9
    plane(g,paint,len/2,.0012,0,len,.048,-PI/2)
  }
  lane(0,.514,26,0);lane(9.51,2.689,9.51,PI);lane(26,2.689,14.31,PI)
  lane(9.51,2.689,11.31,-PI/2);lane(11.69,12.71,10.021,PI/2)
  lane(11.69,12.71,8.46,0);lane(20.15,14,10.64,PI)
  // Guard rail on the bare corner of the cross passage, with steel returns.
  for(const [x,z,len,a] of [[12.2,3.25,3.45,-PI/2],[13.11,12.2,6.936,0],[11.65,14.5,2.52,PI]]){
    const g=group(root,x,.89,z,a)
    k.curve(g,m.steel,[[0,0,0],[0,0,.069],[.046,0,.092],[len-.046,0,.092],[len,0,.069],[len,0,0]],.022,40)
    for(let j=0;j<=len;j+=1.1){
      rod(g,trim,[j,0,.01],[j,0,.09],.013)
      rod(g,m.steel,[j,0,0],[j,0,.017],.049)
    }
  }
  for(const [x,z,a] of [[12.2,3.2,0],[12.2,12.2,-PI/2],[9,3.2,PI/2]]){
    const edge=group(root,x,0,z,a)
    box(edge,m.steel,.038,.703,-.004,.084,1.23,.011)
    box(edge,m.steel,-.004,.703,.038,.011,1.23,.084)
    for(const y of [.224,1.207]){
      ball(edge,trim,.048,y,-.011,.005)
      ball(edge,trim,-.011,y,.048,.005)
    }
  }
  for(const z of [6.165,9.54]){
    const g=group(root,9.032,0,z,PI/2)
    const red=k.basic(0xff2711,2.1)
    rod(g,trim,[0,1.922,.005],[0,1.922,.055],.093)
    ball(g,red,0,1.922,.061,.066,.066,.056)
    for(let i=0;i<4;i++)ring(g,m.dark,0,1.922,.061+.012*i,.066-.003*i,.002)
    for(let j=-4;j<=4;j++)box(g,trim,.048*j,.709,.06,.029,.008,.004)
    box(g,m.steel,-.283,1.057,.062,.075,.205,.022,.008)
    for(const y of [.988,1.121])ball(g,m.chrome,-.283,y,.074,.006)
    for(const y of [.66,1.62])rod(g,m.dark,[-.354,y-.061,.056],[-.354,y+.061,.056],.011)
  }
}
