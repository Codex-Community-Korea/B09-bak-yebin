import * as T from 'three'
import {createBloom} from './bloom.js'
import {character} from '../cast/model.js'

const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep
// Cosine acceleration at both ends, steady travel in the middle.
function travel(t){
  const ramp=.32
  const u=Math.min(t,1-t)
  const s=u<ramp?(u-Math.sin(Math.PI*u/ramp)*ramp/Math.PI)/2:u-ramp/2
  return t<.5?s/(1-ramp):1-s/(1-ramp)
}
const geometric=(a,b,t)=>a*(b/a)**t
const spacing=1.5
export const lampTime=i=>2.06+i*.395
export const dropTime=.43,wideTime=4.1
const metal=new T.Color(0x526466)

// The water, rebound and smaller beads share a slowed clock. The cold light
// reflected in the water breaks up as the surface tilts under the impact.
function drainWater(mesh,z){
  const x=.223,level=.0022
  const age={value:0}
  const reflection=`
    vec3 reflected(vec3 n,vec3 p){
      vec3 r=reflect(normalize(p-cameraPosition),n);
      vec2 q=r.xy/max(.16,-r.z);
      float light=exp(-pow(abs((q.y-.74)*3.6),4.))*exp(-pow(abs((q.x-.12)*1.9),4.));
      light*=.3+.7*smoothstep(.12,.38,abs(fract(q.x*5.7+.31)-.5));
      float glint=pow(max(0.,dot(r,normalize(vec3(-.05,.62,-.8)))),76.);
      return vec3(.34,.68,.94)*(light*.65+glint*2.5);
    }`
  const water=mesh(new T.PlaneGeometry(.68,.56,256,208),new T.ShaderMaterial({
    uniforms:{age},transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 p,slope;
      uniform float age;
      float bell(float d){return exp(-d*d);}
      float heightAt(float r,float t,float theta){
        // The rebound lands again 0.143 simulated seconds after impact.
        float back=max(0.,t-.143);
        float wave=r-.34*back;
        float d=r-.46*t;
        float h=-.003*bell(r/.007)*bell((t-.009)/.009)
          +.012*bell(r/.0045)*bell((t-.035)/.014)
          +.006*bell((r-.009-.21*t)/.003)*bell((t-.012)/.01)*(.82+.18*cos(theta*8.))
          +.00028*smoothstep(0.,.009,back)*exp(-14.*back)*cos(wave*305.)*bell(wave/.016)
          +.00085*exp(-5.*t-7.*r)*cos(d*232./(1.+1.7*t))*bell(d/(.012+.22*t));
        return h*smoothstep(0.,.004,t);
      }
      void main(){
        vec2 v=position.xy*(.24+.76*abs(position.xy)/vec2(.34,.28));
        float r=length(v);
        float t=max(age,0.);
        float theta=atan(v.y,v.x+.00001);
        float h=heightAt(r,t,theta);
        float dh=(heightAt(r+.0003,t,theta)-heightAt(r-.0003,t,theta))/.0006;
        slope=vec3(-v.x,0.,v.y)*dh/max(r,.0001);
        p=(modelMatrix*vec4(v,h,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 p,slope;
      uniform mat4 modelMatrix;
      uniform float age;
      ${reflection}
      void main(){
        vec2 v=p.xz-modelMatrix[3].xz+vec2(.013,.028);
        float edge=length(v*vec2(4.18,5.83))
          +.065*sin(v.x*34.+v.y*18.)+.043*sin(v.y*67.-v.x*29.)
          +.019*sin(v.x*123.+v.y*93.);
        float wet=(1.-smoothstep(.966,1.,edge))*(1.-smoothstep(.28,.52,age));
        vec3 n=normalize(slope+vec3(0.,1.,0.));
        float fresnel=.042+.958*pow(1.-max(0.,dot(n,normalize(cameraPosition-p))),5.);
        vec3 tint=vec3(.003,.013,.019)+reflected(n,p)*(fresnel+.037);
        vec3 ray=reflect(normalize(p-cameraPosition),n);
        float sky=pow(max(0.,dot(ray,normalize(vec3(.205,.76,-.75)))),390.);
        tint+=vec3(.37,.72,.88)*sky*smoothstep(.014,.08,length(slope));
        tint+=vec3(.06,.13,.16)*smoothstep(.95,.984,edge)*max(0.,-v.y*4.);
        gl_FragColor=vec4(tint,wet*.68);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }),x,level,z+.073)
  water.rotation.x=-Math.PI/2
  const bead=new T.SphereGeometry(1,24,16)
  const liquid=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 p,n;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        n=vec3(vec4(normalMatrix*normal,0.)*viewMatrix);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 p,n;
      ${reflection}
      void main(){
        vec3 N=normalize(n);
        float edge=1.-max(0.,dot(N,normalize(cameraPosition-p)));
        float shine=pow(max(0.,dot(N,normalize(vec3(-.54,.71,.45)))),23.);
        vec3 c=vec3(.014,.054,.071)+reflected(N,p)+vec3(.66,.92,1.)*(shine*2.+edge*edge*.62);
        gl_FragColor=vec4(c,.73+.27*edge);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const drop=mesh(bead,liquid,x,1,z+.073)
  const spray=Array.from({length:7},(_,i)=>{
    const beadlet=mesh(bead,liquid,x,level,z+.073)
    beadlet.scale.setScalar(i===0?.0018:.00072+i*.00007)
    return beadlet
  })
  return t=>{
    const u=age.value=(t-dropTime)*.43
    water.visible=u<.52
    drop.visible=u<0
    drop.position.y=level+.0037-3.16*u-4.905*u*u
    drop.scale.set(.0035,.0049+.005*u,.0035)
    spray.forEach((b,i)=>{
      const s=u-(i===0?.035:.009),v=i===0?.43:.32+.15*Math.sin(i*3.8)
      const y=(i===0?.011:.004)+s*(v-4.905*s)
      const r=i===0?s*.03:.01+s*(.19+.12*Math.cos(i*2.3))
      b.visible=s>0&&y>0
      if(b.visible)b.position.set(x+r*Math.sin(i*2.4),level+y,z+.073+r*Math.cos(i*2.4))
    })
  }
}

function stage(scene){
  function mesh(geometry,mat,x,y,z){
    const obj=new T.Mesh(geometry,mat)
    obj.position.set(x,y,z)
    scene.add(obj)
    return obj
  }
  const cube=new T.BoxGeometry()
  function box(mat,x,y,z,w,h,d){
    const m=mesh(cube,mat,x,y,z)
    m.scale.set(w,h,d)
    return m
  }
  const iron=new T.MeshStandardMaterial({color:metal,metalness:.49,roughness:.33})
  const black=new T.MeshStandardMaterial({color:0x101b20,roughness:.54})
  const nickel=new T.MeshStandardMaterial({color:0xa8b4ac,metalness:.43,roughness:.29})
  // Glazed tiles. The pale edges and recessed grout share the same height field.
  const tile=document.createElement('canvas')
  tile.width=tile.height=512
  const g=tile.getContext('2d')
  g.fillStyle='#323232';g.fillRect(0,0,512,512)
  for(let i=0;i<16;i++){
    const x=i%4*128,y=Math.floor(i/4)*128
    const level=181+Math.random()*24
    g.fillStyle='#777';g.beginPath();g.roundRect(x+1,y+1,126,126,4);g.fill()
    g.fillStyle='rgb('+level+','+level+','+level+')'
    g.beginPath();g.roundRect(x+3,y+3,122,122,3);g.fill()
  }
  const pixels=g.getImageData(0,0,512,512)
  for(let i=0;i<pixels.data.length;i+=4){
    const grain=(Math.random()-.5)*19
    for(let j=0;j<3;j++)pixels.data[i+j]+=grain
  }
  g.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(tile)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(14,14);map.anisotropy=8
  const glaze=new T.MeshPhysicalMaterial({map,color:0x45555a,bumpMap:map,bumpScale:.01,roughness:.52,specularIntensity:.14})
  const floor=mesh(new T.PlaneGeometry(16.8,16.8),glaze,0,0,0)
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true

  const drainZ=2.1
  box(nickel,0,.003,drainZ,.295,.007,.295)
  box(black,0,.007,drainZ,.26,.002,.26)
  for(let j=-6;j<=6;j++)box(nickel,j*.02,.009,drainZ,.009,.004,.26)
  box(iron,0,.01,drainZ,.26,.004,.015)
  for(const x of [-.139,.139])for(const z of [-.139,.139]){
    mesh(new T.CylinderGeometry(.005,.006,.003,12),iron,x,.007,drainZ+z)
    box(black,x,.009,drainZ+z,.007,.001,.0015).rotation.y=x*5
  }
  const water=drainWater(mesh,drainZ)
  const cold=new T.PointLight(0xa1ddff,0,2)
  cold.position.set(-.28,.57,1.8);scene.add(cold)
  // The barred openings disappear into the haze during the push in.
  const glass=new T.MeshBasicMaterial({color:0x315056})
  for(const x of [-4.8,-1.6,1.6,4.8]){
    box(glass,x,1.89,-4.7,2.7,2.02,.05)
    for(let j=-6;j<=6;j++)box(black,x+j*.209,1.88,-4.56,.038,2.15,.1)
    for(const y of [.88,1.49,2.42,2.9])box(iron,x,y,-4.51,2.81,.058,.14)
  }
  for(const y of [.73,.81,3])box(iron,0,y,-4.46,14,.04,.12)
  const wire=new T.CylinderGeometry(.009,.009,3,10)
  const hood=new T.LatheGeometry([[.01,.24],[.069,.23],[.074,.15],[.18,.08],[.242,.022],[.248,0],[.237,-.01],[.06,.127]].map(([x,y])=>new T.Vector2(x,y)),48)
  const lens=new T.CylinderGeometry(.222,.212,.019,48)
  const glow=document.createElement('canvas')
  glow.width=glow.height=256
  const pen=glow.getContext('2d'),gradient=pen.createRadialGradient(128,128,0,128,128,128)
  for(const [r,a] of [[0,1],[.55,.82],[.83,.37],[1,0]])gradient.addColorStop(r,'rgba(255,255,255,'+a+')')
  pen.fillStyle=gradient;pen.fillRect(0,0,256,256)
  const soft=new T.CanvasTexture(glow)
  function lamp(x){
    const pool=mesh(new T.PlaneGeometry(1.93,1.92),new T.MeshBasicMaterial({
      map:soft,color:0xffebb1,transparent:true,blending:T.AdditiveBlending,depthWrite:false
    }),x,.001,-.04)
    pool.rotation.x=-Math.PI/2;pool.renderOrder=1
    const shadow=mesh(new T.PlaneGeometry(.81,.68),new T.MeshBasicMaterial({
      color:0x031013,map:soft,transparent:true,opacity:.87,depthWrite:false
    }),x,.002,.04)
    shadow.rotation.x=-Math.PI/2;shadow.renderOrder=2
    mesh(wire,black,x,4.29,.54)
    mesh(hood,iron,x,2.78,.54)
    const bulb=mesh(lens,new T.MeshBasicMaterial(),x,2.78,.54)
    const spot=new T.SpotLight(0xffe0b5,0,4,.52,.6,1.65)
    spot.position.set(x-.53,2.83,1.1);spot.target.position.set(x+.22,.68,-.25)
    spot.castShadow=true;spot.shadow.mapSize.set(1024,1024)
    spot.shadow.camera.near=.25;spot.shadow.normalBias=.002;spot.shadow.bias=-.00026
    scene.add(spot,spot.target)
    // Feather the light shaft where the beam leaves the shade.
    const beam=mesh(new T.CylinderGeometry(.205,.94,2.78,48,1,true),new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{strength:{value:0}},
      vertexShader:`varying float v;varying float edge;
        void main(){v=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);
        edge=dot(normalize(normalMatrix*normal),normalize(-p.xyz));gl_Position=projectionMatrix*p;}`,
      fragmentShader:`varying float v;varying float edge;uniform float strength;
        void main(){gl_FragColor=vec4(1.,.87,.67,strength*pow(max(edge,0.),1.6)*(.019*v+.083*pow(v,9.)));}`
    }),x,1.39,.27)
    beam.rotation.x=.19
    return strength=>{
      bulb.material.color.setRGB(.013+3.6*strength,.018+2.46*strength,.016+1.26*strength)
      beam.material.uniforms.strength.value=strength
      pool.material.opacity=.083*strength
      spot.intensity=5.75*strength
    }
  }
  function drip(t){
    cold.intensity=1.35*(1-smooth(t,.76,1.65))
    water(t)
  }
  return {lamp,drip}
}

export function lineup(people,portraits){
  const renderer=new T.WebGLRenderer({antialias:true})
  const canvas=renderer.domElement
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.toneMapping=T.ACESFilmicToneMapping
  const bloom=createBloom()
  const frame=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4})
  const screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const finish=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{pic:{value:frame.texture},glow:{value:bloom.texture}},
    depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D pic,glow;
      void main(){
        vec3 light=texture2D(glow,st).rgb;
        vec3 colour=texture2D(pic,st).rgb+.41*light/(1.+light);
        gl_FragColor=vec4(colour,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  finish.frustumCulled=false
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.045,32)
  scene.background=new T.Color(0x050b0e)
  scene.fog=new T.FogExp2(0x071218,.102)
  const {lamp,drip}=stage(scene)
  scene.add(new T.HemisphereLight(0xb3e9ff,0x8f6755,.47))
  const rim=new T.DirectionalLight(0x8cdfff,3.3)
  rim.position.set(3.2,.53,-2.3)
  const fill=new T.DirectionalLight(0xffd4aa,0)
  fill.position.set(3,1.2,4)
  scene.add(rim,fill)
  const actors=people.map((p,i)=>{
    const model=character(portraits[p.id],{lineup:true})
    const x=(i-1.5)*spacing
    model.position.x=x
    model.rotation.y=[.19,-.11,.13,-.19][i]
    scene.add(model)
    const head=model.getObjectByName('Head')
    const face=head.userData.bindFace()
    const colours=new Map()
    model.traverse(o=>{
      if(o.material?.color)colours.set(o.material.color,o.material.color.clone())
    })
    const blink=amount=>head.userData.lids.forEach(set=>set(amount))
    blink(0)
    return {x,model,head,face,colours,blink,light:lamp(x),eye:model.userData.eye,last:0,level:1}
  })
  let width,height,lastPose,ratio
  function resize(){
    if(width===innerWidth&&height===innerHeight&&ratio===devicePixelRatio)return
    ratio=devicePixelRatio
    width=innerWidth;height=innerHeight
    renderer.setDrawingBufferSize(width,height,Math.min(ratio,1.5,Math.sqrt(2300000/(width*height))))
    frame.setSize(canvas.width,canvas.height)
    camera.aspect=width/height
    camera.clearViewOffset()
  }
  resize()
  function draw({time,intro,index,focus,hot,ending,revealTime=time,still}){
    const actor=actors[index]
    const lift=travel(T.MathUtils.clamp((intro-.55)/2.12,0,1))
    const close=travel(focus)
    const widthFit=Math.max(7.28,4.46*camera.aspect)
    const distance=widthFit/1.28
    const eye=actor?.eye||1.8,x=actor?.x||0
    const approach=ending?(still?1:smooth(revealTime,0,2.55)):0
    // Tilt independently of the retreat so the first few centimetres of
    // travel near the grate don't consume most of the vertical rotation.
    const wideZ=distance+.42*(1-smooth(intro,2.48,wideTime))
    const startZ=mix(3.2,wideZ,lift)
    const pitch=mix(Math.atan2(.732,1.09),Math.atan2(.24,wideZ),lift)
    const startY=mix(.74,1.56,lift)
    const wideField=mix(.78,1.28,lift)/camera.aspect
    const portraitField=Math.max(.426,.68/camera.aspect)
    const portraitZ=2.47-.52*approach
    const field=geometric(wideField,portraitField,close)
    const cameraZ=geometric(startZ,portraitZ,close)
    // Scale the remaining lateral offset by the visible width at the
    // eye plane. All four faces then follow the same screen-space ease.
    const span=(cameraZ-.22)*field
    const wideWeight=(1-close)*span/((startZ-.22)*wideField)
    const portraitWeight=close*span/((portraitZ-.22)*portraitField)
    const pan=1-wideWeight
    const range=cameraZ-.15*close
    const yaw=x*.048*close
    const targetX=x*pan
    const aimY=eye-(eye-startY+startZ*Math.tan(pitch))*wideWeight-(.165-.085*approach)*portraitWeight
    camera.position.set(targetX-yaw*range,mix(startY,eye-.031,pan),cameraZ)
    camera.lookAt(targetX,aimY,.15*close)
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(field/2))
    camera.setViewOffset(width,height,-width*.193*close,0,width,height)
    drip(intro)
    scene.fog.density=mix(.112,.235,close)
    rim.intensity=mix(4.3,3.1,close)
    fill.intensity=mix(.86,1.05,close)*smooth(intro,2.08,3.28)
    actors.forEach((a,i)=>{
      const chosen=index===i
      const lightOn=smooth(intro,lampTime(i),lampTime(i)+.09)
      const target=hot<0?1:hot===i?1.5:.53
      a.level=still?target:mix(a.level,target,.22)
      const isolate=smooth(focus,0,.58)
      a.light(lightOn*mix(a.level,chosen?1.17:0,isolate))
      const brightness=mix(.06,1,lightOn)*(chosen?1:1-isolate)
      for(const [colour,base] of a.colours)colour.copy(base).multiplyScalar(brightness)
      const look=chosen?smooth(focus,.15,.93):0
      const down=chosen&&ending?(still?1:smooth(revealTime,1.3,2.5))*close:0
      const breath=still?0:Math.sin(time*(1.13+i*.21)+i)*.012
      a.head.rotation.set(mix([.14,.08,.245,.045][i],.008,look)+breath+.16*down,
        mix([.01,-.12,-.24,.09][i],-a.model.rotation.y-yaw,look),
        [0,-.061,.049,-.024][i]*(1-look*.83),'YXZ')
      a.face.update(down>.12?['분노','걱정','슬픔','침울'][i]:'',time*1000,still||!ending&&focus===0)
      const blink=still?a.face.lid:a.face.lid+(1-a.face.lid)*(1-smooth(Math.abs((time+i*1.72)%(4.81+i*.39)-1.8),.009,.112))
      if(blink!==a.last){a.blink(blink);a.last=blink}
      a.model.visible=close<.97||chosen
    })
    renderer.shadowMap.needsUpdate=lastPose!==focus||ending&&time<2.65
    lastPose=focus
    renderer.setRenderTarget(frame)
    renderer.render(scene,camera)
    bloom.draw(renderer,frame)
    renderer.setRenderTarget(null)
    renderer.render(finish,screen)
  }
  function dispose(){
    scene.traverse(o=>{
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
      o.shadow?.dispose()
    })
    bloom.dispose();frame.dispose()
    finish.material.dispose();finish.geometry.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  // Upload every character and its shadow before the first camera move.
  draw({time:0,intro:wideTime,index:-1,focus:0,hot:-1,ending:false,still:true})
  return {canvas,draw,resize,dispose,spacing:()=>spacing/Math.max(7.28,4.46*camera.aspect)}
}
