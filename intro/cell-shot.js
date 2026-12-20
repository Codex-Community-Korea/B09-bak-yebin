import * as T from 'three'
import {buildWorld} from '../ui/world/index.js'

const {sin,cos}=Math
const ease=T.MathUtils.smoothstep
const mix=T.MathUtils.lerp
const end=3.65

// Two optical planes. Keep the main game's lighting and contact shadows intact
// behind the moving inspection grille, with no change to the playable doorway.
function focusPull(){
  const near=new T.WebGLRenderTarget(1,1,{samples:2})
  const size=new T.Vector2()
  const screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const uniforms={bars:{value:near.texture},room:{value:null},radius:{value:new T.Vector2()},amount:{value:0}}
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D bars,room;
      uniform vec2 radius;
      uniform float amount;
      vec4 defocus(sampler2D layer, float r){
        vec4 v=texture2D(layer,st);
        if(r<.04)return v;
        vec2 dir=vec2(1.,0.);
        for(int i=1;i<=16;i++){
          dir=mat2(-.737,.675,-.675,-.737)*dir;
          v+=texture2D(layer,st+dir*radius*r*sqrt(float(i)/16.));
        }
        return v/17.;
      }
      void main(){
        vec4 edge=defocus(bars,amount);
        vec3 farColor=defocus(room,.43*(1.-min(1.,amount*1.5))).rgb;
        // The gameplay resolve already encoded the room for the display.
        vec3 bg=sRGBTransferEOTF(vec4(farColor,1.)).rgb;
        gl_FragColor=vec4(edge.rgb+(1.-edge.a)*bg,1.);
        #include <colorspace_fragment>
      }`
  }))
  quad.frustumCulled=false
  return {
    draw(renderer,door,eye,t){
      renderer.getDrawingBufferSize(size)
      const w=size.x,h=size.y
      if(!uniforms.room.value||near.width!==w||near.height!==h){
        near.setSize(w,h)
        uniforms.room.value?.dispose()
        uniforms.room.value=new T.FramebufferTexture(w,h)
      }
      renderer.copyFramebufferToTexture(uniforms.room.value)
      uniforms.radius.value.set(.013*h/w,.013)
      uniforms.amount.value=ease(t,.8,2.55)
      renderer.setRenderTarget(near)
      renderer.setClearAlpha(0)
      renderer.render(door,eye)
      renderer.setClearAlpha(1)
      renderer.setRenderTarget(null)
      renderer.render(quad,screen)
    },
    dispose(){
      uniforms.room.value?.dispose()
      near.dispose()
      quad.geometry.dispose()
      quad.material.dispose()
    }
  }
}

export function cellShot(door){
  const room=buildWorld(2)
  const lights=room.scene.children.filter(o=>o.isLight)
  const sun=lights.find(o=>o.isDirectionalLight)
  const lamps=lights.filter(o=>o.isPointLight&&o.position.y>2.8)
  const lamp=lamps.find(o=>o.color.r>o.color.b)
  const task=lights.find(o=>o.isSpotLight)
  // The high window throws the bars' shadows across the bunks. The original
  // tungsten fixture separates the locker fronts from the blue light outside.
  sun.position.set(1.35,10.2,-7.6)
  sun.target.position.set(4.23,0,2.56)
  sun.color.set(0x99cfff)
  sun.intensity=6.5
  room.scene.environmentIntensity=.18
  for(const l of lamps)l.intensity=1.12
  lights.find(o=>o.isHemisphereLight).intensity=.22
  const bounce=new T.PointLight(0xffb469,1.15,2.25)
  bounce.position.set(3.87,1.23,4.55)
  room.scene.add(bounce)
  task.intensity=6.5
  task.color.set(0xffd39f)
  // A searchlight crosses the four bedrolls from the high window.
  const sweep=new T.SpotLight(0xc6e6ff,0,6.5,.24,.91,2)
  sweep.position.set(3.35,2.56,.19)
  room.scene.add(sweep,sweep.target)
  // Dust drifts through the narrow band of light above the bedding.
  const grains=[]
  let seed=88
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<188;i++){
    const z=.72+random()*1.55
    grains.push(2.02+random()*2.89+.28*z,2.61+random()*.10-z,z)
  }
  const motes=new T.Points(
    new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(grains,3)),
    new T.ShaderMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      uniforms:{clock:{value:0},beam:{value:new T.Vector3()},power:{value:0},height:{value:0}},
      vertexShader:`
        uniform float clock,power,height;
        uniform vec3 beam;
        varying float light;
        void main(){
          vec3 p=position;
          p.xy+=.06*vec2(sin(clock*.73+p.z*22.),cos(clock*.64+p.x*19.));
          vec3 dir=normalize(p-vec3(3.35,2.56,.19));
          float spark=smoothstep(.97,1.,dot(dir,beam))*power;
          light=(.06+.12*(.5+.5*cos(clock*1.5+p.x*81.)))+.56*spark;
          vec4 eye=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*eye;
          gl_PointSize=height*(.009+.009*spark)/-eye.z;
        }`,
      fragmentShader:`
        varying float light;
        void main(){
          float r=length(gl_PointCoord-.5);
          gl_FragColor=vec4(.72,.88,1.,light*(1.-smoothstep(.04,.48,r)));
        }`
    })
  )
  room.scene.add(motes)
  const eye=new T.PerspectiveCamera(52,1,.055,40)
  const grille=new T.PerspectiveCamera(38,1,.025,38)
  const size=new T.Vector2()
  let focus
  function draw(renderer,time,t,detail,x,y,menu,travel){
    renderer.getDrawingBufferSize(size)
    const w=size.x,h=size.y,aspect=w/h,vertical=aspect<=1
    const push=ease(t,.25,end+.55)
    // Go through the aperture before lowering the lens toward the bunks.
    const dolly=menu*ease(t,2.3,end+.8)
    const dx=(1-detail)*(vertical?0:mix(.209,.15,push)+.055*dolly)+.093*travel
    const dy=vertical?.177:mix(.055,.015,push)-.032*dolly+.09*detail
    const reach=.24+.44*detail
    const drift=(.087+.14*dolly)*sin(time*.34)
    const aimX=3.87+drift+x*reach-.07*dolly
    const aimY=.91+.03*cos(time*.42)-y*reach*.48-.24*dolly+.17*detail
    eye.position.set(5.64-.30*push+drift+x*reach-.69*dolly-.37*travel,
      1.61+.025*push-y*.09-.69*dolly,5.29-.095*push-.55*dolly)
    eye.lookAt(aimX,mix(1.48,aimY,push),1.45)
    const base=60-6*dolly+9*detail
    eye.fov=mix(43,Math.max(base,T.MathUtils.radToDeg(2*Math.atan(.48/aspect))),push)
    eye.setViewOffset(w,h,-w*dx,h*dy,w,h)
    lamp.intensity=1.6+2.9*ease(t,.87,1.24)+.07*sin(time*2.2)
    const phase=.5+.5*sin(time*.72-1.35)
    const power=dolly*ease(phase,.025,.22)*(1-ease(phase,.78,.98))
    sweep.target.position.set(1.55+4.1*phase,.22,2.32)
    sweep.intensity=47*power
    const dust=motes.material.uniforms
    dust.clock.value=time
    dust.power.value=power
    dust.beam.value.subVectors(sweep.target.position,sweep.position).normalize()
    dust.height.value=h
    // Pull focus off the number plates and onto the bedding in close view.
    room.draw(renderer,eye,detail>.002?mix(6,2.75,detail):0)

    if(t>=end){
      focus?.dispose()
      focus=null
      return
    }
    // The lens passes between the two bars at x=.007 and x=.44.
    const advance=ease(t,.57,end)
    const start=vertical?Math.max(6,4.31/aspect):Math.max(4.85,6.7/aspect)
    const z=mix(start,.05,advance)
    grille.position.set(.22+.21*(1-advance),.095*(1-advance),z)
    grille.lookAt(.22*advance,0,0)
    grille.setViewOffset(w,h,-w*dx,h*dy,w,h)
    door.tick(time,t)
    focus??=focusPull()
    focus.draw(renderer,door.scene,grille,t)
  }
  return {id:0,draw,release(){focus?.dispose();focus=null}}
}
