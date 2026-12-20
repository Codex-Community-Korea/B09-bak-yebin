import * as T from 'three'
import {createBloom} from '../bloom.js'

// Only the current room runs postprocessing. Share full-size MSAA
// buffers so walking across the threshold never reallocates them.
const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
const frame=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:depth,samples:4})
const bloom=createBloom()
const haze=new T.WebGLRenderTarget(1,1,{format:T.RGFormat,type:T.HalfFloatType,depthBuffer:false})
const contact=haze.clone()
const silhouette=new T.WebGLRenderTarget(1,1,{format:T.RedFormat,depthBuffer:false})
const maskScene=new T.Scene()
maskScene.matrixWorldAutoUpdate=false
maskScene.background=new T.Color(0)
maskScene.overrideMaterial=new T.ShaderMaterial({
  side:T.DoubleSide,depthWrite:false,depthTest:false,
  uniforms:{sceneDepth:{value:depth}},
  vertexShader:`
    void main(){
      vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*p;
    }`,
  fragmentShader:`
    uniform sampler2D sceneDepth;
    void main(){
      ivec2 p=ivec2(gl_FragCoord.xy);
      float z=texelFetch(sceneDepth,p,0).r;
      // Allow for subpixel differences between the MSAA scene and the mask on steep folds.
      float bias=max(.000003,.006*(1.-z));
      if(gl_FragCoord.z>z+bias){
        float across=max(texelFetchOffset(sceneDepth,p,0,ivec2(-1,0)).r,texelFetchOffset(sceneDepth,p,0,ivec2(1,0)).r);
        float along=max(texelFetchOffset(sceneDepth,p,0,ivec2(0,-1)).r,texelFetchOffset(sceneDepth,p,0,ivec2(0,1)).r);
        if(gl_FragCoord.z>max(across,along)+bias)discard;
      }
      gl_FragColor=vec4(1.);
    }`
})

// Reuse the world transforms just drawn. Never reparent the prop or outline its floor shadow.
function drawSilhouette(renderer,eye,prop,size){
  silhouette.setSize(size.x,size.y)
  const shadows=[]
  prop.traverseVisible(o=>{if(o.userData.contact){shadows.push(o);o.visible=false}})
  maskScene.children.push(prop)
  try{
    renderer.setRenderTarget(silhouette)
    renderer.render(maskScene,eye)
  }finally{
    maskScene.children.length=0
    for(const o of shadows)o.visible=true
  }
}

// Trace the exterior light against its own static shadow map, stopping at the first surface.
// Denoise contact shadows independently of the full-resolution scene colour.
export function optics(k,scene,flood,density=1){
  const size=new T.Vector2()
  const params={centre:new T.Vector2(),outline:0,maskTex:silhouette.texture,ao:contact.texture,density,subject:0,lifted:0,pic:frame.texture,zbuf:depth,glow:bloom.texture,scatter:haze.texture,shadowTex:null,
    shadowFromEye:new T.Matrix4(),inv:new T.Matrix4(),px:new T.Vector2()}
  const uniforms=Object.fromEntries(Object.entries(params).map(([k,value])=>[k,{value}]))
  const quad=new T.Mesh(k.keep(new T.PlaneGeometry(2,2)))
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
  quad.frustumCulled=false
  function pass(fragment){
    return k.keep(new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
      vertexShader:'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 coord;
      uniform mat4 inv,shadowFromEye;
      uniform sampler2D pic,zbuf,ao,glow,scatter,shadowTex;
      uniform float density,subject,lifted;
      uniform vec2 px,centre;
      #include <common>
      #include <packing>
      vec3 pointAt(vec2 p){
        vec4 v=inv*vec4(p*2.-1.,texture2D(zbuf,p).r*2.-1.,1.);
        return v.xyz/v.w;
      }
      float jitter(){return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));}
      `+fragment}))
  }
  const air=pass(`
    void main(){
      vec3 v=pointAt(coord);
      vec3 start=shadowFromEye[3].xyz;
      vec3 stride=mat3(shadowFromEye)*v/36.;
      vec3 pos=start+jitter()*stride;
      float l=0.;
      for(int i=0;i<36;i++){
        vec2 inside=min(pos.xy,1.-pos.xy);
        l+=step(0.,min(inside.x,inside.y))*step(pos.z,unpackRGBAToDepth(texture2D(shadowTex,pos.xy)));
        pos+=stride;
      }
      float distanceM=length(v);
      gl_FragColor=vec4(l*min(distanceM,6.)/36.,-v.z,0.,1.);
    }`)
  const occlusion=pass(`
    vec3 tangentAt(vec2 uv,vec3 p,vec2 d){
      vec3 a=pointAt(uv+d)-p,b=p-pointAt(uv-d);
      return abs(a.z)<abs(b.z)?a:b;
    }
    void main(){
      // Snap to a depth sample and use the neighbour closest in depth on each axis
      // so a rail in front of a wall does not inherit the wall normal.
      vec2 uv=(floor(gl_FragCoord.xy)*2.+.5)*px;
      vec3 p=pointAt(uv);
      vec3 dx=tangentAt(uv,p,vec2(px.x,0.));
      vec3 dy=tangentAt(uv,p,vec2(0.,px.y));
      vec3 n=normalize(cross(dx,dy));
      float occ=0.;
      float a=jitter()*6.283;
      vec2 ray=vec2(cos(a),sin(a));
      float reach=clamp(.113/(-p.z*px.y),14.,114.);
      for(int j=1;j<=16;j++){
        float t=float(j)/16.;
        vec3 diff=pointAt(uv+ray*(1.5+t*t*reach)*px)-p;
        float dist=length(diff);
        occ+=max(0.,dot(diff,n)/(dist+.0001)-.082)*(1.-smoothstep(.018,.28,dist));
        ray=mat2(-.737,.675,-.675,-.737)*ray;
      }
      gl_FragColor=vec4(min(.69,occ*.128),-p.z,0.,1.);
    }`)
  const resolve=pass(`
    uniform sampler2D maskTex;
    uniform float outline;
    vec3 highlight(vec3 color){
      float inside=texture2D(maskTex,coord).r;
      float rim=0.,light=0.;
      for(int i=0;i<12;i++){
        float a=float(i)*.5235988;
        vec2 d=vec2(cos(a),sin(a))*px*outline;
        rim+=texture2D(maskTex,coord+d*1.45).r;
        light+=texture2D(maskTex,coord+d*3.4).r+texture2D(maskTex,coord+d*6.).r*.45;
      }
      float coverage=(rim+inside*2.)/14.;
      float line=smoothstep(.09,.35,min(coverage,1.-coverage));
      float glow=abs(smoothstep(.19,.81,coverage)-light/17.4);
      color+=vec3(1.,.64,.21)*glow*.87;
      return mix(color,vec3(1.,.91,.64),line*.95);
    }
    // Reject light sampled behind a nearer silhouette (faces, bars, chair).
    float shaft(vec2 uv,float z){
      vec2 fog=texture2D(scatter,uv).rg;
      return fog.r*(1.-.76*(1.-smoothstep(1.6,5.,z))*smoothstep(.06,.4+.04*z,fog.g-z));
    }
    float shadow(float z){
      vec2 sum=vec2(0.);
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 d=vec2(x,y);
        vec2 sampleAO=texture2D(ao,coord+d*px*2.).rg;
        float weight=(1.-smoothstep(.004,.018+.012*z,abs(sampleAO.y-z)))/(1.+dot(d,d));
        sum+=vec2(sampleAO.x,1.)*weight;
      }
      return sum.x/max(.1,sum.y);
    }
    void main(){
      vec3 p=pointAt(coord);
      float mist=shaft(coord,-p.z)*.32;
      for(int i=0;i<6;i++){
        float a=float(i)*1.047;
        mist+=shaft(coord+vec2(cos(a),sin(a))*px*3.5,-p.z)*(.68/6.);
      }
      // Focus shifts only during an inspection. The item itself is drawn
      // afterwards at native resolution. Keep the entire speaking face sharp.
      float blur=max(lifted*5.8,subject>0.?5.6*smoothstep(.35,1.8,-p.z-subject):0.);
      float radius=blur*clamp(1./(900.*px.y),.8,1.6);
      vec3 color=texture2D(pic,coord).rgb;
      if(blur>.25){
        float weight=1.;
        for(int j=0;j<14;j++){
          float a=float(j)*2.4;
          vec2 q=coord+vec2(cos(a),sin(a))*px*radius*sqrt((float(j)+1.)/14.);
          float w=subject>0.?smoothstep(.22,.47,-pointAt(q).z-subject):1.;
          color+=w*texture2D(pic,q).rgb;
          weight+=w;
        }
        color/=weight;
      }
      color*=1.-shadow(-p.z)/(1.+.37*blur);
      float face=subject>0.?1.-smoothstep(.24,.59,-p.z-subject):0.;
      color+=vec3(.026,.054,.078)*mist*density*(1.-.52*face);
      vec3 halo=texture2D(glow,coord).rgb;
      // Let a small source bloom strongly, but retain contrast on lit paper.
      color+=halo*(1.16-.82*face-.44*lifted)/(1.+halo*1.55);
      float lum=dot(color,vec3(.2126,.7152,.0722));
      color=mix(vec3(lum),color,.93);
      color*=mix(vec3(.95,1.025,1.048),vec3(1.06,1.01,.943),smoothstep(.053,.7,lum));
      // Offset the optical centre towards the speaker in the split view.
      vec2 d=(coord-centre)*vec2(2.08,1.65);
      float edge=smoothstep(.065,1.66,dot(d,d));
      float shade=edge*(.65-.23*face-.12*lifted);
      color*=1.18*(1.-shade*vec3(1.04,1.,.94));
      color+=vec3(.002,.003,.004);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      if(outline>0.)gl_FragColor.rgb=highlight(gl_FragColor.rgb);
      gl_FragColor.rgb+=(jitter()-.5)/255.;
    }`)
  return (renderer,eye,subject=0,lifted=0,prop=null)=>{
    // Follow the camera shift throughout a push-in, including the return.
    const view=eye.view
    params.centre.set(.5,.5)
    if(view?.enabled)params.centre.set(.5-.82*view.offsetX/view.width,.5+.82*view.offsetY/view.height)
    uniforms.subject.value=subject
    uniforms.lifted.value=lifted
    renderer.getDrawingBufferSize(size)
    frame.setSize(size.x,size.y);haze.setSize(Math.ceil(size.x/3),Math.ceil(size.y/3))
    contact.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2))
    params.px.set(1/size.x,1/size.y)
    renderer.setRenderTarget(frame);renderer.render(scene,eye)
    uniforms.outline.value=prop?renderer.getPixelRatio():0
    if(prop)drawSilhouette(renderer,eye,prop,size)
    params.inv.copy(eye.projectionMatrixInverse)
    params.shadowFromEye.multiplyMatrices(flood.shadow.matrix,eye.matrixWorld)
    uniforms.shadowTex.value=flood.shadow.map.texture
    quad.material=air;renderer.setRenderTarget(haze);renderer.render(quad,camera)
    quad.material=occlusion;renderer.setRenderTarget(contact);renderer.render(quad,camera)
    bloom.draw(renderer,frame)
    quad.material=resolve;renderer.setRenderTarget(null);renderer.render(quad,camera)
  }
}
