import * as T from 'three'

// Keep the spread in proportion to the frame, even on a Retina display.
// Extract in linear light before tone mapping so each lamp keeps its own tint.
export function createBloom(){
  const target=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
  const down=Array.from({length:5},target),up=down.slice(1).map(target)
  const uniforms={source:{value:null},detail:{value:null},stepUV:{value:new T.Vector2()}}
  function filter(shader){
    return new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:false,
      vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`
        varying vec2 st;
        uniform sampler2D source,detail;
        uniform vec2 stepUV;
        vec3 tap(float x,float y){return texture2D(source,st+stepUV*vec2(x,y)).rgb;}
        `+shader})
  }
  const extract=filter(`
    vec3 bright(float x,float y){
      vec3 c=max(tap(x,y),vec3(0.));
      float l=dot(c,vec3(.2126,.7152,.0722));
      // Soft knee for reflections, gradual roll-off for subpixel glints.
      float soft=clamp(l-.24,0.,.72);
      float peak=max(soft*soft/1.44,l-.6);
      return c*(peak/(max(l,.0001)*(1.+peak*.095)));
    }
    void main(){
      gl_FragColor=vec4(.25*(bright(-1.,-1.)+bright(1.,-1.)+bright(-1.,1.)+bright(1.,1.)),1.);
    }`)
  const reduce=filter(`
    void main(){
      vec3 corners=tap(-1.,-1.)+tap(1.,-1.)+tap(-1.,1.)+tap(1.,1.);
      gl_FragColor=vec4(.5*tap(0.,0.)+.125*corners,1.);
    }`)
  const spread=filter(`
    void main(){
      vec3 center=tap(0.,0.);
      vec3 sides=tap(-1.,0.)+tap(1.,0.)+tap(0.,-1.)+tap(0.,1.);
      vec3 corners=tap(-1.,-1.)+tap(1.,-1.)+tap(-1.,1.)+tap(1.,1.);
      vec3 halo=(center*4.+sides*2.+corners)/16.;
      gl_FragColor=vec4(mix(texture2D(detail,st).rgb,halo,.82),1.);
    }`)
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),extract)
  quad.frustumCulled=false
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  function draw(renderer,frame){
    const height=Math.min(384,frame.height/2)
    const width=height*frame.width/frame.height
    function pass(material,src,dst,step){
      uniforms.source.value=src.texture
      uniforms.stepUV.value.set(step/src.width,step/src.height)
      quad.material=material
      renderer.setRenderTarget(dst)
      renderer.render(quad,camera)
    }
    for(let i=0;i<down.length;i++){
      const scale=1<<i
      down[i].setSize(Math.ceil(width/scale),Math.ceil(height/scale))
      if(i===0)pass(extract,frame,down[i],frame.height/height*.25)
      else pass(reduce,down[i-1],down[i],1.)
    }
    let src=down.at(-1)
    for(let i=up.length-1;i>=0;i--){
      const fine=down[i]
      up[i].setSize(fine.width,fine.height)
      uniforms.detail.value=fine.texture
      pass(spread,src,up[i],1.24)
      src=up[i]
    }
  }
  function dispose(){
    for(const resource of [...down,...up,quad.geometry,extract,reduce,spread])resource.dispose()
  }
  return {draw,texture:up[0].texture,dispose}
}
