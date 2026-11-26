const center = 600
const interpolate = (a,b,t) => a.map((n,i)=>n+(b[i]-n)*t)
const point = ([x,y])=>`${x.toFixed(2)} ${y.toFixed(2)}`
const line = (a,b)=>`M${point(a)}L${point(b)}`
const curve = points=>`C${points.slice(1).map(point).join(' ')}`

function sample(points,t) {
  const [a,b,c,d] = points
  return interpolate(interpolate(interpolate(a,b,t),interpolate(b,c,t),t),
    interpolate(interpolate(b,c,t),interpolate(c,d,t),t),t)
}

export function prepareRoof({ level, half, ridgeWidth, crest, tip, belly, fall, rightLift, ribs }) {
  const hill = belly-tip
  const left = [center-half,tip], right = [center+half,tip+rightLift], mid=[center,belly]
  const frontL=[left,[center-half*.86,tip+hill*.58],[center-half*.35,belly-2],mid]
  const frontR=[mid,[center+half*.39,belly+1],[center+half*.92,tip+hill*.53],right]
  const ridgeL=[center-ridgeWidth,crest], ridgeR=[center+ridgeWidth,crest+rightLift*.33]
  const backL=[left,[left[0]+half*.17,left[1]+hill*.44],[ridgeL[0]-half*.18,crest-2],ridgeL]
  const backMid=[ridgeL,[center-ridgeWidth*.39,crest+4],[center+ridgeWidth*.4,crest+4],ridgeR]
  const backR=[ridgeR,[ridgeR[0]+half*.18,crest-3],[right[0]-half*.11,right[1]+hill*.43],right]
  const front = `M${point(left)}${curve(frontL)}${curve(frontR)}`
  const back = `M${point(left)}${curve(backL)}${curve(backMid)}${curve(backR)}`
  const contour = `${back}${curve([...frontR].reverse())}${curve([...frontL].reverse())}Z`
  const lowerEdge = ([x,y]) => [x,y+5.2+(1-Math.abs(x-center)/half)*1.5]
  const edge = `${front}L${point(lowerEdge(right))}${curve([...frontR].reverse().map(lowerEdge))}${curve([...frontL].reverse().map(lowerEdge))}Z`
  const inside = ([x,y])=>[center+(x-center)*.679,belly+fall+(y-belly)*.10]
  const soffit = `${front}L${point(inside(right))}${curve([...frontR].reverse().map(inside))}${curve([...frontL].reverse().map(inside))}Z`
  const patterns = { seams:[],tile:[],caps:[],drops:[],wood:[],woodGlint:[] }
  for(let j=1;j<ribs;j++) {
    const t=j/ribs
    const foot=t<=.5 ? sample(frontL,t*2) : sample(frontR,t*2-1)
    const ridge=t<.29 ? sample(backL,t/.29) : t>.71 ? sample(backR,(t-.71)/.29)
      : sample(backMid,(t-.29)/.42)
    const bend=interpolate(ridge,foot,.52)
    bend[1]-=3.6
    patterns.tile.push(`M${point(ridge)}Q${point(bend)} ${point(foot)}`)
    for(const f of [.32,.61,.82]) {
      const at=f + (j % 2 ? .055 : 0)
      const [x,y]=interpolate(interpolate(ridge,bend,at),interpolate(bend,foot,at),at)
      patterns.seams.push(line([x-1.34,y+.35],[x+1.34,y-.28]))
    }
    const [x,y]=foot, r=Math.min(1.68,.61+Math.sin(t*Math.PI)*1.05)
    patterns.caps.push(`M${point([x-r,y+1.9])}q${point([r,-2.6])} ${point([r*2,0])}q${point([r*-1,3])} ${point([r*-2,0])}Z`)
    if(j%2===0) {
      patterns.drops.push(`M${point([x-r,y+3.6])}l${point([r,2])} ${point([r,-2])}Z`)
      patterns.wood.push(line([x,y+4.6],inside(foot)))
      patterns.woodGlint.push(line([x-.47,y+5.1],inside([x-.52,y])))
    }
  }
  const wing = `M${point(right)}${curve([...backR].reverse())}L${point([ridgeR[0]+15,crest+11])}Q${point([right[0]-half*.22,tip+14])} ${point(right)}Z`
  return {level,front,back,edge,contour,soffit,wing,left,right,ridgeL,ridgeR,
    ...Object.fromEntries(Object.entries(patterns).map(([key,segments])=>[key,segments.join('')]))}
}

export const daguanRoofs = [
  { level:'lower', half:241, ridgeWidth:111, crest:214, tip:186, belly:249, fall:15, rightLift:4, ribs:103 },
  { level:'middle', half:177, ridgeWidth:76, crest:144, tip:110, belly:172, fall:20, rightLift:2.2, ribs:83 },
  { level:'upper', half:121, ridgeWidth:47, crest:85, tip:54, belly:110, fall:17, rightLift:2.8, ribs:61 },
].map(prepareRoof)

export const daguanStoreys = [
  { name:'upper', left:518, right:682, top:111, floor:170, columns:[520,564,600,636,680],
    windows:[[526,128,32,35,'lattice'],[568,129,30,34,'open'],[604,129,29,34,'screen'],[640,127,31,36,'lattice']] },
  { name:'middle', left:496, right:704, top:173, floor:244, columns:[497,537,600,663,703],
    windows:[505,528,552,576,600,623,647,671].map((x,i)=>[x,199,21.4,42,i%4===1?'screen':'lattice']) },
]
