import * as T from 'three'

// Beyond the bars the opposite wing has a service gallery. Keep it out of
// the searchlight's depth map, which starts at the glazing.
export function nightExterior(k,m,scene){
  const {group,rod,box,plane,basic,mat}=k
  const roof=basic(0x182832),concrete=basic(0x334a56),recess=basic(0x112330)
  const glass=mat(0x749dac,.76,.125,{transparent:true,opacity:.15,depthWrite:false,
    roughnessMap:m.noise,bumpMap:m.noise,bumpScale:.001})
  const panes=[basic(0x6295ac,.5),basic(0xfac68b,1.12),basic(0xa7cbd3,.9),recess,recess]
  const sky=k.keep(new T.ShaderMaterial({
    depthWrite:false,side:T.BackSide,uniforms:{grain:{value:m.noise}},
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader:`varying vec3 dir;uniform sampler2D grain;
      void main(){
        vec3 d=normalize(dir);
        vec2 uv=d.xz/(.28+max(0.,d.y));
        vec2 q=uv*vec2(.28,.48);
        float a=texture2D(grain,q*.56).r;
        float b=texture2D(grain,q+vec2(a*.125)).r;
        float cloud=smoothstep(.35,.69,.48*a+.38*b+.14*texture2D(grain,q*4.1).r);
        float light=pow(max(0.,dot(d,normalize(vec3(-.65,.47,-.56)))),9.);
        vec3 sky=mix(vec3(.126,.203,.291),vec3(.006,.021,.058),smoothstep(-.14,.82,d.y));
        sky+=vec3(.205,.338,.485)*light;
        gl_FragColor=vec4(mix(sky,sky*.23+vec3(.018,.022,.028),cloud*.83),1.);
      }`
  }))
  const dome=k.mesh(scene,new T.SphereGeometry(43,24,12),sky)
  dome.frustumCulled=false;dome.castShadow=false;dome.renderOrder=-10
  dome.raycast=()=>{}
  return function windowBay(g,x,w,sill,head,phase){
    const h=head-sill,track=group(g,x,sill,-.104)
    plane(track,glass,0,h*.5,-.051,w,h)
    const frames=Math.ceil(w/1.22)
    for(let j=0;j<frames;j++){
      const a=-w/2+(j+.5)*w/frames,z=-.017*(j%2)
      for(const s of [-1,1]){
        box(track,m.blue,a+s*(w/frames-.022)/2,h/2,z,.024,h,.041)
        box(track,m.dark,a+s*(w/frames-.061)/2,h/2,z,.01,h,.022)
        box(track,m.blue,a,s<0?.045:h-.026,z,w/frames,.05,.058)
      }
      box(track,m.steel,a+w/frames*.5-.06,.27,z+.017,.033,.122,.031,.004)
    }
    // One continuous facade per side, even where two windows face it.
    if(g.userData.gallery)return
    g.userData.gallery=true
    const far=group(g,x,0,-10.8)
    box(far,concrete,0,1.65,0,46,6.9,.36)
    box(far,roof,0,5.116,.16,46,.18,.79)
    for(let i=-9;i<=9;i++){
      const u=i*2.31
      for(let j=0;j<2;j++){
        const y=1.19+j*2.86
        box(far,recess,u,y,.214,1.65,1.4,.09)
        const pane=panes[Math.abs((i*13+j*7+phase)%5)]
        box(far,pane,u,y,.27,1.51,1.18,.02)
        for(let t=-3;t<=3;t++)box(far,roof,u+t*.205,y,.31,t?.034:.089,1.28,.05)
        box(far,roof,u,y+.213,.31,1.61,.063,.066)
        box(far,roof,u,y-.72,.347,1.81,.078,.49)
      }
      if(i%3===0)rod(far,roof,[u-.96,-1,.37],[u-.96,5.1,.37],.081)
      rod(far,recess,[u,5,.19],[u,5.78,.19],.024)
    }
    for(const y of [5.45,5.74])rod(far,recess,[-22,y,.19],[22,y,.19],.024)
    for(let j=-4;j<=4;j++){
      const u=j*2.6
      rod(far,roof,[u,0,5.85],[u,3.2,5.85],.037)
      rod(far,roof,[u,3.2,5.85],[u,3.56,6.06],.026)
    }
    for(let j=0;j<4;j++)rod(far,roof,[-11,3.2+j*.11,5.85+j*.066],[11,3.2+j*.11,5.85+j*.066],.009)
  }
}
