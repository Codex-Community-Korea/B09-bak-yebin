import {MathUtils} from 'three'

// Vertical offsets in head coordinates, followed by the resting lid and gaze.
const poses={
  //      inner brow, tail, mouth corners, lid, downward gaze
  침울: [ .20,-.38,-.46,.12,.046],
  걱정: [1.65,-.38,-.82,.01,.008],
  분노: [-2.0, .84,-.22,.22,0],
  슬픔: [1.26,-1.16,-1.6,.24,.104]
}
const names=Object.keys(poses)

// Build the four shapes once, following the curved skin under the strokes.
// The lip wound belongs to the same mesh, so it stays attached as the lips bend.
export function expressionRig(features,surface,width,id){
  const mesh=features.children[0],geo=mesh.geometry,rest=geo.attributes.position
  // Yun already has high inner brows and a steep arch under his fringe.
  const shapes=Object.values(id==='yun'?{...poses,
    걱정:[1.08,-.38,-.82,.01,.008],
    분노:[-3.65,2.05,-.36,.19,0],
    슬픔:[.86,-1.16,-1.6,.24,.104]
  }:poses)
  geo.morphAttributes.position=shapes.map(([inner,outer,corner])=>{
    const shape=rest.clone()
    for(let i=0;i<rest.count;i++){
      const x=rest.getX(i),y=rest.getY(i),r=Math.abs(x)
      const t=MathUtils.clamp((r-2)/(id==='cha'?13.55:11.96),0,1)
      const dy=y>0?MathUtils.lerp(inner,outer,t):corner*(r/width)**2
      shape.setY(i,y+dy)
      shape.setZ(i,rest.getZ(i)+surface(x,y+dy)-surface(x,y))
    }
    return shape
  })
  mesh.updateMorphTargets()
  const weights=mesh.morphTargetInfluences,from=weights.slice()
  const face={lid:0,down:0,update}
  let target=-1,start=-Infinity
  function update(name,now,reduced){
    const next=names.indexOf(name)
    if(next!==target){
      target=next
      start=now
      weights.forEach((w,i)=>from[i]=w)
    }
    const t=reduced?1:MathUtils.smoothstep(now-start,0,280)
    face.lid=face.down=0
    for(let i=0;i<weights.length;i++){
      weights[i]=MathUtils.lerp(from[i],Number(i===target),t)
      face.lid+=weights[i]*shapes[i][3]
      face.down+=weights[i]*shapes[i][4]
    }
    return t<1
  }
  return face
}
