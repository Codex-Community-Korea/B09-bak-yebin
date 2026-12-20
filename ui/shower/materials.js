import {panelFinish} from '../world/steelwork.js'
import * as T from 'three'
import {PI,sin,cos,abs} from './kit.js'

function makeMaps({rnd,texture}){
  // Four scales of continuous, tileable noise. RGB = mineral stains, fine grain, streaks.
  const noise=texture(1024,1024,(c,w,h)=>{
    const img=c.createImageData(w,h),a=img.data
    const layers=[8,32,128,512].map(n=>Float32Array.from({length:n*n},rnd))
    function sample(layer,x,y){
      const data=layers[layer],n=8<<(2*layer)
      x*=n;y*=n
      let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
      u=u*u*(3-2*u);v=v*v*(3-2*v)
      const I=(i+1)%n,J=(j+1)%n
      return (data[j*n+i]*(1-u)+data[j*n+I]*u)*(1-v)+(data[J*n+i]*(1-u)+data[J*n+I]*u)*v
    }
    for(let j=0,t=0;j<h;j++)for(let i=0;i<w;i++){
      let x=i/w,y=j/h,f=sample(2,x,y),b=sample(3,x,y)
      a[t++]=110*sample(0,x,y)+76*sample(1,x,y)+48*f+21*b
      a[t++]=100*b+130*rnd()+25*f
      a[t++]=120*sample(2,x,y*.0625)+70*sample(1,x,y*.0625)+65*b
      a[t++]=255
    }
    c.putImageData(img,0,0)
  },true)
  // Light strips and the two high windows in the specular environment.
  const data=new Float32Array(256*128*4)
  for(let j=0,i=0;j<128;j++)for(let x=0;x<256;x++){
    const a=2*PI*x/256,h=j/128,bar=h>.69&&h<.73&&abs(sin(3*a))<.48
    const win=h>.525&&h<.642&&cos(a*6)>.37&&sin(82*a)<.76
    const l=h<.47?.054:h<.5?.018:.27
    data[i++]=bar?7:win?1.7:l;data[i++]=bar?6:win?3:l*1.16;data[i++]=bar?5:win?4:l*1.2;data[i++]=1
  }
  const env=new T.DataTexture(data,256,128,T.RGBAFormat,T.FloatType)
  env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
  const fleck=texture(512,512,(c,w,h)=>{
    c.fillStyle='#eeeeec';c.fillRect(0,0,w,h)
    for(let i=0;i<26000;i++){
      c.fillStyle=rnd()>.5?'#29251f21':'#ffffff6c'
      c.fillRect(rnd()*w,rnd()*h,1+rnd()*1.6,rnd()*2)
    }
    for(let i=0;i<70;i++){c.fillStyle='#463a2c20';c.fillRect(rnd()*w,rnd()*h,4+rnd()*59,.8)}
  })
  const woodTex=texture(1024,512,(c,w,h)=>{
    const img=c.createImageData(w,h),a=img.data
    for(let j=0,i=0;j<h;j++)for(let x=0;x<w;x++){
      const v=j+.012*x+5*sin(.009*x+j*.016)+4*sin(.008*x-j*.056)
      const f=sin(v*.27)+.47*sin(v*1.8)+.41*sin(v*.07)
      const val=10*f+16*rnd()+8*sin(v*3.9)-27*(sin(v*.4)>.93)
      const edge=Math.min(x,w-x,j,h-j)
      const worn=(edge<10*rnd()+5*f?31:0)
      a[i++]=134+val+worn;a[i++]=76+val+worn;a[i++]=44+val*.84+worn;a[i++]=255
    }
    c.putImageData(img,0,0)
    for(let i=0;i<270;i++){c.fillStyle=rnd()<.5?'#fadd9970':'#48220457';c.fillRect(w*rnd(),h*rnd(),rnd()*73,.9)}
  })
  const fabric=texture(512,512,(c,w,h)=>{
    c.fillStyle='#d9d5c9';c.fillRect(0,0,w,h)
    for(let j=0;j<h;j+=3)for(let i=0;i<w;i+=3){
      c.fillStyle=rnd()>.45?'#ffffffbd':'#8f806763'
      c.fillRect(i+rnd(),j+rnd(),2,2.3)
    }
  })
  fabric.repeat.set(3.3,1.48)
  return {noise,env,fleck,woodTex,fabric}
}

export function materials(k,scene,width=9,depth=5.6,outdoors=false){
  const {mat,texture}=k
  const {noise,env,fleck,woodTex,fabric}=k.surfaceMaps(makeMaps)
  scene.environment=env;scene.environmentIntensity=.26
  // Pre-filter the luminaires on the ceiling plane. Intersect a reflected
  // view ray with that plane, perturbing only the waxed parts of the floor.
  function ceilingReflections(material,lamps){
    const scale=54
    const map=texture(Math.ceil(width*scale),Math.ceil(depth*scale),(c,W,H)=>{
      c.fillStyle='black';c.fillRect(0,0,W,H)
      for(const {x,z,warm,angle,power} of lamps){
        if(!power)continue
        c.save();c.translate(x*scale,z*scale);c.rotate(-angle)
        c.fillStyle=warm?'#ff9945':'#9edfff'
        c.globalCompositeOperation='lighter'
        for(let j=0;j<10;j++){
          const blur=j*j*.55
          c.globalAlpha=Math.min(1,power*.22)*.23/(1+j*.41)
          c.fillRect(-34-blur,-5-blur,68+2*blur,10+2*blur)
        }
        c.restore()
      }
    },true)
    map.wrapS=map.wrapT=T.ClampToEdgeWrapping
    map.flipY=false;material.userData.strips=map
  }
  function arch(color,size=0,kind='wall'){
    const m=mat(color,size?.37:.86)
    m.customProgramCacheKey=()=>[kind,size,width,depth,outdoors,!!m.userData.strips].join()
    m.onBeforeCompile=shader=>{
      shader.uniforms.stain={value:noise}
      if(m.userData.strips)shader.uniforms.strips={value:m.userData.strips}
      shader.vertexShader='varying vec3 xyz;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n xyz=(modelMatrix*vec4(position,1.)).xyz;')
      const flat=kind==='floor'||kind==='ceiling'
      shader.fragmentShader='varying vec3 xyz; uniform sampler2D stain,strips;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        vec2 uvw=${flat?'xyz.xz':'vec2(xyz.x+xyz.z,xyz.y)'};
        vec3 broad=texture2D(stain,uvw*.074).rgb;
        vec3 grime=texture2D(stain,uvw*.31+vec2(uvw.y*.083,uvw.x*.032)+.16*broad.rr).rgb;
        vec3 grain=texture2D(stain,uvw*1.52).rgb;
        float wall=min(min(xyz.x,${width.toFixed(3)}-xyz.x),min(xyz.z,${depth.toFixed(3)}-xyz.z));
        float border=${flat?'wall':`min(min(xyz.y,3.28-xyz.y),max(min(xyz.x,${width.toFixed(3)}-xyz.x),min(xyz.z,${depth.toFixed(3)}-xyz.z)))`};
        float damp=1.-smoothstep(0.,.55,xyz.y);
        float dirt=grime.r*.46+grime.b*.15+grain.g*.11+.28*broad.r;
        float occl=.51+.49*smoothstep(-.08,.46,border);
        float mineral=smoothstep(.53,.79,dirt+.077*damp-.024);
        diffuseColor.rgb*=occl*(1.16-.4*dirt+.19*(grain.g-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.092,.068,.034),min(.58,mineral*.44));
        float relief=grain.g*.00024+grime.r*.002;
        ${!flat&&!size?`
          // Gloss enamel below the handrail, porous limewash above it.
          float band=1.-smoothstep(1.35,1.37,xyz.y);
          float seal=exp(-8.*abs(xyz.y-1.36))+exp(-10.*abs(xyz.y-.14));
          float chips=smoothstep(.68,.76,grain.r*.48+grain.g*.18+grime.r*.34+.105*seal);
          float drag=texture2D(stain,uvw*vec2(.24,3.6)).r;
          float rub=smoothstep(.68,.76,drag*.68+grain.r*.32)*band;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.154,.118),chips*.64+rub*.23);
          diffuseColor.rgb*=1.-seal*(.22+.29*grime.r);
          relief-=chips*.00083+rub*.00031;
          roughnessFactor=mix(.89,.43+.26*grime.r+.16*chips,band);
        `:''}
        ${size?`
          vec2 tileUV=uvw/${size.toFixed(3)};
          vec2 cell=floor(tileUV),d=abs(fract(tileUV)-.5);
          float var=fract(sin(dot(mod(cell,128.),vec2(41.83,17.27)))*1434.7);
          float edge=(.5-max(d.x,d.y))*${size.toFixed(3)}+grain.r*.001-.0005;
          float aa=min(length(fwidth(uvw))*.37,.005);
          float glaze=smoothstep(.00125-aa,.0027+aa,edge);
          float chip=(1.-smoothstep(.001,.009,edge))*smoothstep(.64,.79,grain.r);
          diffuseColor.rgb*=.83+var*.31;
          diffuseColor.rgb=mix(vec3(.084,.099,.091)*occl,diffuseColor.rgb,glaze*(1.-chip));
          roughnessFactor=mix(.84,clamp(.22+.27*grime.r+.12*(grain.g-.5)+.14*mineral,.18,.68),glaze);
          relief+=.0014*smoothstep(.0007,.006+aa,edge)-.0008*chip;
        `:`relief+=grain.g*.00042;`}
        ${kind==='floor'?`
          float polish=smoothstep(.29,.71,.44*broad.r+.31*grime.r+.25*grain.r);
          ${m.userData.strips?`
            vec3 sight=normalize(xyz-cameraPosition);
            vec2 hit=xyz.xz+sight.xz*3.03/max(.045,-sight.y);
            hit+=.26*(grain.rg-.5)+.58*(grime.rr-.5);
            vec3 glint=texture2D(strips,hit/vec2(${width.toFixed(3)},${depth.toFixed(3)})).rgb;
            float f=.024+.36*pow(1.-abs(sight.y),3.);
            totalEmissiveRadiance+=glint*f*(.12+1.53*polish)*${size?'glaze':'.41'};
          `:''}
          ${outdoors?`
            float wet=smoothstep(.49,.56,grime.r*.33+broad.r*.44+grain.r*.13+grain.g*.1);
            roughnessFactor=mix(.74,.26,wet*.84);
            diffuseColor.rgb*=.98-.26*wet;
            relief+=grain.r*.0013;
          `:''}
        `:''}
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);
        float det=dot(dx,r1);
        normal=normalize(max(abs(det),1e-12)*normal-sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2));
      `)
    }
    return m
  }
  const surfaces={noise,arch,ceilingReflections,
    steel:mat(0xa5b5bc,.48,.76,{map:fleck,roughnessMap:fleck,bumpMap:fleck,bumpScale:.00019}),chrome:mat(0xd3dee3,.18,.87,{map:fleck}),
    dark:mat(0x2b393a,.44,.54,{map:fleck}),rubber:mat(0x252624,.77,0,{map:fleck}),
    ivory:mat(0xeee6cd,.37,.06,{map:fleck}),blue:mat(0x436569,.52,.24,{map:fleck,roughnessMap:fleck,bumpMap:fleck,bumpScale:.00016}),
    wood:mat(0xffffff,.42,0,{map:woodTex,bumpMap:woodTex,bumpScale:.0013}),
    terry:mat(0xfffdf4,.97,0,{map:fabric,bumpMap:fabric,bumpScale:.0016,side:T.DoubleSide}),
    porcelain:mat(0xe4e7dc,.21), brass:mat(0xae7943,.4,.65,{map:fleck}),
    wall:arch(0xd2ceba),jade:arch(0x56938c,.15),trim:arch(0x245356,.15),
    floor:arch(0x77817e,.2,'floor'), ceiling:arch(0xb1b5a6,0,'ceiling')}
  panelFinish(k,surfaces)
  return surfaces
}
