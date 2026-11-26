// The front elevation recedes left; the returning elevation recedes right.
// Both use shared vanishing points, including the street-level masonry.
const westVanishing = [8, 400]
const eastVanishing = [1460, 392]
export const coord = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`
export const line = (...points) => `M${points.map(coord).join('L')}`
export const polygon = (...points) => `${line(...points)}Z`

export function project([x, y], u, depth, height) {
  const right = depth * .78
  const elevated = y - height
  const west = -u / (x - westVanishing[0])
  const east = right / (eastVanishing[0] - x)
  return [
    x + u + right,
    elevated + (westVanishing[1] - elevated) * west + (eastVanishing[1] - elevated) * east,
  ]
}

function combinePaths(parts) {
  return parts.join('')
}

function lerp(a, b, t) {
  return a.map((value, i) => value + (b[i] - value) * t)
}

export function openingMatrix(left, right, top) {
  return `matrix(${[(right[0]-left[0])/30,(right[1]-left[1])/30,
    (left[0]-top[0])/26,(left[1]-top[1])/26,top[0],top[1]].map(n => n.toFixed(4)).join(' ')})`
}

const forms = {
  gable: { rise: .69, inset: .015, tail: .45, curl: 1.7, over: 7 },
  hip: { rise: .54, inset: .15, tail: .53, curl: 4.8, over: 8 },
  corner: { rise: .58, inset: .19, tail: .47, curl: 7.8, over: 13 },
  shed: { rise: .31, inset: .01, tail: .92, curl: .9, over: 5 },
  porch: { rise: .52, inset: .12, tail: .50, curl: 3.4, over: 6 },
  crown: { rise: .75, inset: .20, tail: .57, curl: 5.2, over: 6 },
}

function crossGable(p, width, depth, height, lamps, distant) {
  const eave = distant ? 3.4 : 6.5
  const rise = Math.min(27,width*.29)
  const left = p(-width-eave,-eave,height+.8)
  const right = p(eave,-eave,height+.8)
  const back = p(eave,depth+eave,height+.6)
  const summit = p(-width*.50,-eave,height+rise)
  const ridgeEnd = p(-width*.50,depth+eave,height+rise)
  const side = polygon(summit,right,back,ridgeEnd)
  const gable = polygon(left,summit,right)
  const rim = line(left,summit,right,back)
  const beam = p(-width*.50,-eave,height+3)
  const ribs = [], rafters = []
  for (let i = 1; i < 13; i++) {
    const t = i/13
    const edge = lerp(right,back,t), top = lerp(summit,ridgeEnd,t)
    ribs.push(line(top,edge))
    rafters.push(line(edge,[edge[0]-1.6,edge[1]+2.4]))
  }
  const gableTimber = line(left,summit,right,left) + line(summit,beam) +
    line(lerp(left,right,.23),lerp(summit,beam,.45),lerp(left,right,.77)) +
    line(lerp(left,summit,.38),lerp(right,summit,.38))
  return { silhouette:gable, side, gable, gableTimber, rim, crest:line(summit,ridgeEnd),
    ribs:combinePaths(ribs), seams:'', rafters:combinePaths(rafters), lamps, type:'cross-gable' }
}

export function roofGeometry(p, width, depth, height, type, lamps, distant = false) {
  if (type === 'cross-gable') return crossGable(p,width,depth,height,lamps,distant)
  const { rise, inset, tail, curl, over } = forms[type]
  const e = over * (distant ? .67 : 1)
  const high = height + Math.min(26, Math.max(7, depth * rise * .51))
  const low = (u, z) => p(u, z, height - 2)
  const left = p(-width-e, -e, height + curl)
  const right = p(e, -e, height + curl)
  const far = p(e, depth+e, height + curl * .75)
  const ridgeL = p(-width + width * inset, depth * tail, high)
  const ridgeR = p(-width * inset, depth * tail, high)
  const q1 = low(-width*.83, -e), q2 = low(-width*.19, -e)
  const s1 = low(e, depth*.20), s2 = low(e, depth*.76)
  const frontLine = `M${coord(left)}C${coord(q1)} ${coord(q2)} ${coord(right)}`
  const sideLine = `M${coord(right)}C${coord(s1)} ${coord(s2)} ${coord(far)}`
  const silhouette = `${frontLine}L${coord(ridgeR)} ${coord(ridgeL)}Z`
  const side = `${sideLine}L${coord(ridgeR)}Z`
  const rim = `M${coord(left)}C${coord(q1)} ${coord(q2)} ${coord(right)}C${coord(s1)} ${coord(s2)} ${coord(far)}`
  const ribs = [], seams = [], rafters = []
  const count = Math.max(8, Math.round(width / (distant ? 6 : 4)))
  for (let i = 1; i < count; i++) {
    const f = i / count
    const u = -width-e + (width+2*e) * f
    const a = lerp(ridgeL, ridgeR, f)
    const b = low(u, -e)
    const shoulder = lerp(a, b, .48)
    ribs.push(`M${coord(a)}Q${coord([shoulder[0]+1.4,shoulder[1]-2.4])} ${coord(b)}`)
    rafters.push(line(b, p(u,-e+3,height-5.4)))
    if (!distant && i % 2) {
      const at = lerp(a,b,.62 + (i % 3) * .066)
      seams.push(line([at[0]-1.4,at[1]],[at[0]+1.5,at[1]-.3]))
    }
  }
  for (let i = 1; i < Math.max(7, Math.round(depth / 4)); i++) {
    const t = i / Math.max(7, Math.round(depth / 4))
    const a = lerp(ridgeR,lerp(right,far,t),.27)
    const b = low(e,-e+(depth+2*e)*t)
    ribs.push(line(a,b))
  }
  const crest = line(ridgeL,ridgeR)
  const gable = type === 'gable' ? polygon(right, ridgeR, far, p(0,depth,height-3)) : null
  const gableTimber = gable ? line(p(0,-e,height-1),ridgeR,p(0,depth+e,height-1)) +
    line(p(0,depth*.5,height-1),ridgeR) : null
  return { silhouette, side, rim, crest, gable, gableTimber, ribs: combinePaths(ribs),
    seams: combinePaths(seams), rafters: combinePaths(rafters), lamps, type }
}

function elevation(p, from, span, h, top, story, side, distant) {
  const at = (t, y) => side ? p(0,t,y) : p(t,0,y)
  const floor = polygon(at(from,h),at(from+span,h),at(from+span,top),at(from,top))
  const count = Math.max(2, Math.round(span / (story.type === 'shop' ? 27 : distant ? 20 : 25)))
  const beams = line(at(from,h+2),at(from+span,h+2)) + line(at(from,top-3),at(from+span,top-3))
  const columns = [], shadows = [], grain = [], balconyRungs = [], balconyPanels = [], windows = [], lanterns = []
  for (let bay = 0; bay <= count; bay++) {
    const x = from + bay * span/count
    const p1 = at(x,h), p2 = at(x,top)
    columns.push(line(p1,p2))
    shadows.push(line([p1[0]+1.26,p1[1]],[p2[0]+1.26,p2[1]]))
    if (!distant && bay % 2 === 0) {
      grain.push(line([p1[0]-.72,p1[1]-1],[p2[0]-.72,p2[1]+4]))
    }
    if (bay === count) continue
    const delta = span/count
    const bottom = h + Math.max(4,(top-h)*.16)
    const peak = top - Math.max(5,(top-h)*.20)
    const start = x + delta*.12
    const end = x + delta*.88
    const options = {
      gallery: ['lattice','dark','open','lattice'],
      house: ['shutter','lattice','dark','door','lattice'],
      shop: ['shop','door','shop','dark'],
      open: ['open','dark','open','lattice'],
    }[story.type]
    const type = options[(bay + story.index + (side ? 2 : 0)) % options.length]
    windows.push({
      type, transform: openingMatrix(at(start,bottom),at(end,bottom),at(start,peak)),
      brightness: [1,.33,.98,.63,.48][(bay * 3 + story.index + (side ? 3 : 0)) % 5] * story.lamps,
    })
    if (!distant && (bay + story.index) % 4 === 0 && story.lamps > .68) {
      const [lx,ly] = at(x+delta*.91,top-7)
      lanterns.push(`translate(${lx.toFixed(2)} ${ly.toFixed(2)}) scale(${side ? .72 : .83})`)
    }
  }
  if (story.deck) {
    const handrail = h + 10
    const deck = (t,y) => side ? p(story.deck,t,y) : p(t,-story.deck,y)
    for (let i = 0; i <= count*3; i++) {
      const x = from + i*span/(count*3)
      balconyRungs.push(line(deck(x,h+1),deck(x,handrail)))
      if (!distant && i % 3 === 0 && i !== count*3) {
        const w = span/(count*3)
        balconyPanels.push(line(deck(x,h+4),deck(x+w,h+8),deck(x+w*2,h+4)))
      }
    }
    const balcony = {
      face: polygon(deck(from,h),deck(from+span,h),deck(from+span,handrail),deck(from,handrail)),
      slab: polygon(at(from,h+1),at(from+span,h+1),deck(from+span,h),deck(from,h)),
      trim: line(deck(from,h-3),deck(from+span,h-3)),
      handrail: line(deck(from,handrail),deck(from+span,handrail)),
      rungs: combinePaths(balconyRungs), panels: combinePaths(balconyPanels),
    }
    return { floor, windows, beams, columns: combinePaths(columns), shadows: combinePaths(shadows),
      grain: combinePaths(grain), lanterns, balcony }
  }
  return { floor, windows, beams, columns: combinePaths(columns), shadows: combinePaths(shadows),
    grain: combinePaths(grain), lanterns, balcony:null }
}

export function prepareBuilding(block) {
  const distant = block.distance === 'far'
  const p = (u, v, h) => project(block.origin,u,v,h)
  let base = block.stilts
  const floors = block.floors.map(([height,type,deck,roof,lamps,inset=0], index) => {
    // Setbacks shift the floor's outside corner in the same perspective space.
    const l = (u,v,h) => p(u-inset*.25,v+inset*.38,h)
    const width = block.width - inset, depth = block.depth - inset*.6
    const story = { type, deck, lamps, index }
    const top = base + height
    const front = elevation(l,-width,width,base,top,story,false,distant)
    const side = elevation(l,0,depth,base,top,story,true,distant)
    const eaves = roof ? roofGeometry(l,width,depth,top-1,roof,lamps,distant) : null
    base = top
    return { ...story, front, side, roof:eaves }
  })
  const support = [], brace = [], caps = []
  const span = block.width / Math.max(2, Math.round(block.width / 36))
  for (let i = 0; i <= Math.round(block.width/span); i++) {
    const x = i * span - block.width
    const foot = p(x,-6,0)
    const top = p(x,-6,block.stilts+3)
    support.push(line(foot,top))
    caps.push(line([foot[0]-3.1,foot[1]],[foot[0]+3.1,foot[1]]))
    if (i && block.stilts > 8) {
      brace.push(line(p(x-span,-6,block.stilts-1),p(x,-6,block.stilts*.29)))
    }
  }
  for (const z of [0,block.depth*.53,block.depth]) {
    support.push(line(p(0,z,0),p(0,z,block.stilts+3)))
    if (z && block.stilts > 8) brace.push(line(p(0,z,block.stilts-1),p(0,z-block.depth*.48,block.stilts*.24)))
  }
  return { ...block, floors, top:base, support:combinePaths(support), brace:combinePaths(brace),
    head:line(p(-block.width,-6,block.stilts),p(0,-6,block.stilts),p(0,block.depth,block.stilts)),
    caps:combinePaths(caps) }
}
