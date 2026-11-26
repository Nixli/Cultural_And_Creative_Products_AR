const bearing = Math.PI / 10
const sin = Math.sin(bearing)
const cos = Math.cos(bearing)
export function project([x, z, h]) {
  return [606 + x * cos - z * sin, 476 - h + (x * sin + z * cos) * .24]
}

const interpolate = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t)
export const xy = point => point.map(value => value.toFixed(2)).join(' ')
export const stroke = (...points) => `M${points.map(xy).join('L')}`
export const surface = (...points) => `${stroke(...points)}Z`

export function foldedPlan(width, depth, bevel, elevation) {
  return [
    [-width + bevel, depth], [width - bevel, depth],
    [width, depth - bevel], [width, -depth + bevel],
    [width - bevel, -depth], [-width + bevel, -depth],
    [-width, -depth + bevel], [-width, depth - bevel],
  ].map(([x, z]) => [x, z, elevation])
}

function edges(plan) {
  return plan.map((a, index) => [a, plan[(index + 1) % plan.length]])
}

const visible = [7, 2, 1, 0]
const visibleMaterials = ['front-shadow', 'side', 'fold', 'front']

function cubic(a, b, c, d, t) {
  const left = interpolate(interpolate(a, b, t), interpolate(b, c, t), t)
  const right = interpolate(interpolate(b, c, t), interpolate(c, d, t), t)
  return interpolate(left, right, t)
}

function curvedPanel(ridgeStart, ridgeEnd, start, end, fall, type, detail = 1) {
  const shoulderA = interpolate(start, end, .17)
  const shoulderB = interpolate(start, end, .83)
  shoulderA[2] -= fall
  shoulderB[2] -= fall
  const projectedRidgeA = project(ridgeStart)
  const projectedRidgeB = project(ridgeEnd)
  const a = project(start), b = project(end)
  const controls = [project(shoulderA), project(shoulderB)]
  const eave = `M${xy(a)}C${controls.map(xy).join(' ')} ${xy(b)}`
  const flankA = project(interpolate(ridgeStart, start, .50).map((n, i) => i === 2 ? n - 4 : n))
  const flankB = project(interpolate(ridgeEnd, end, .50).map((n, i) => i === 2 ? n - 4 : n))
  const contour = `${eave}Q${xy(flankB)} ${xy(projectedRidgeB)}L${xy(projectedRidgeA)}Q${xy(flankA)} ${xy(a)}Z`

  const ribPaths = [], jointPaths = [], ends = [], drops = [], rafters = []
  const count = Math.max(5, Math.min(57, Math.round(Math.hypot(b[0]-a[0], b[1]-a[1]) * detail / 4.6)))
  for (let i = 1; i < count; i++) {
    const t = i/count
    const ridge = interpolate(projectedRidgeA, projectedRidgeB, t)
    const foot = cubic(a, controls[0], controls[1], b, t)
    const bend = interpolate(flankA, flankB, t)
    ribPaths.push(`M${xy(ridge)}Q${xy(bend)} ${xy(foot)}`)
    const sign = (i % 2) * .13
    for (const fraction of [.31 + sign, .65 + sign, .85]) {
      const [x, y] = interpolate(interpolate(ridge,bend,fraction), interpolate(bend,foot,fraction), fraction)
      jointPaths.push(stroke([x - .98,y + .17], [x + .98,y - .17]))
    }
    const [x, y] = foot
    ends.push(`M${xy([x-.88,y+.9])}q.88-1.49 1.76 0-.88 1.6-1.76 0Z`)
    if (i % 2 === 0) {
      drops.push(`M${xy([x-1,y+2])}l1 2.1L${xy([x+1,y+2])}Z`)
      rafters.push(stroke([x,y+3.1],[x+(t-.5)*3.5,y+5.9]))
    }
  }

  const lower = ([x,y]) => [x,y+5.6]
  const thickness = `${eave}L${xy(lower(b))}C${controls.map(lower).reverse().map(xy).join(' ')} ${xy(lower(a))}Z`
  const middle = (a[0]+b[0])*.5
  const under = ([x,y], i) => [x + (middle-x)*.12, y+(i===1 ? 11.8 : 9.9)]
  const innerA = under(a,0), innerB = under(b,0)
  const innerControls = controls.map(point=>under(point,1))
  const soffit = `${eave}L${xy(innerB)}C${[...innerControls].reverse().map(xy).join(' ')} ${xy(innerA)}Z`
  const innerEave = `M${xy(innerA)}C${innerControls.map(xy).join(' ')} ${xy(innerB)}`
  return {
    type, contour, eave, thickness, soffit, innerEave, ridge:stroke(projectedRidgeA,projectedRidgeB),
    hips: `M${xy(a)}Q${xy(flankA)} ${xy(projectedRidgeA)}M${xy(b)}Q${xy(flankB)} ${xy(projectedRidgeB)}`,
    ribs:ribPaths.join(''), joints:jointPaths.join(''), ends:ends.join(''), drops:drops.join(''), rafters:rafters.join(''),
    tips:[a,b],
  }
}

function prepareRoof(level) {
  const { body, roof } = level
  const [x,z,cut] = body
  const [over, rise, lift, reach, crown] = roof
  const bottom = level.eaves
  const eaves = foldedPlan(x+over,z+over,cut+over*.67,bottom+lift*1.25)
  const ridges = foldedPlan(x*crown,z*crown,cut*crown,bottom+rise)
  const farAndNear = [6,5,4,3,7,2,1,0]
  const types = ['front','fold','side','rear','rear','rear','rear','left-fold']
  const panels = farAndNear.map(i => curvedPanel(ridges[i], ridges[(i+1)%8], eaves[i], eaves[(i+1)%8],
    lift * (i===0 ? 1.21 : .99), types[i], i>2 && i<7 ? .6 : 1))
  // The central bay projects from the outer ring. It has its own upswept
  // eave, rafters and tile direction, like the smaller roofs in the line art.
  const span = (x + over - (cut + over*.67)) * (level.id===1 ? 1.16 : .92)
  const extension = z + over + reach
  const front = curvedPanel(
    [-span*.69,z*crown+reach*.20,bottom+rise+1.5],
    [span*.69,z*crown+reach*.20,bottom+rise+1.5],
    [-span,extension,bottom+lift*1.72], [span,extension,bottom+lift*1.72],
    lift*1.65,'central',1.21,
  )
  panels.push(front)
  const tips = [panels[4].tips[0], panels[6].tips[1], front.tips[0], front.tips[1]]
    .map(([px,py], i) => `translate(${xy([px,py])}) scale(${i % 2 === 0 ? -1 : 1} 1)`)
  return { panels, tips, cap:surface(...ridges.map(project)) }
}

export function frameOn(a, b, start, end, down, height) {
  const location = (t, h) => project([...interpolate(a,b,t).slice(0,2),h])
  const origin = location(start, down + height)
  const right = location(end, down + height)
  const bottom = location(start, down)
  const transform = [(right[0]-origin[0])/32,(right[1]-origin[1])/32,
    (bottom[0]-origin[0])/28,(bottom[1]-origin[1])/28,...origin]
  return `matrix(${transform.map(n=>n.toFixed(4)).join(' ')})`
}

function bayCount(index, levelId) {
  if (index===0) return levelId===1 ? 5 : 4
  if (index===2) return levelId===1 ? 4 : 3
  return 1
}

function projectedFaces(plan, height, level) {
  return visible.map((index, tone) => {
    const [a,b] = edges(plan)[index]
    const start = a[2]
    const top = start + height
    const p = (t,h) => project([...interpolate(a,b,t).slice(0,2),h])
    const span = bayCount(index,level.id)
    const left = p(0,start), right = p(1,start)
    const wall = surface(left,right,p(1,top),p(0,top))
    const windows = [], brackets = [], columns = [], painted = []
    for (let i=0;i<span;i++) {
      const at = i/span, next = (i+1)/span
      const style = level.id === 1 && index === 0 && i === 2 ? 'entry'
        : index===2 ? 'side-window' : ['lattice','door','screen'][(i + level.id + index + 1)%3]
      const windowY = start + (level.id===1 ? 6 : 5)
      const windowH = height - (level.id===1 ? 17 : 16)
      windows.push({ style, matrix:frameOn(a,b,at+.096/span,next-.096/span,windowY,windowH) })
      painted.push(frameOn(a,b,at+.034/span,next-.034/span,top-10,7.4))
      brackets.push(frameOn(a,b,at-.105/span,at+.105/span,top-12.1,12.4))
      columns.push(p(at,start))
    }
    columns.push(p(1,start))
    const colTop = columns.map(([x,y])=>[x,y-height])
    const pillars = columns.map((p1,i)=>stroke(p1,colTop[i])).join('')
    const bases = columns.map(([x,y])=>stroke([x-2.75,y-.5],[x+2.75,y-.5])).join('')
    const beam = stroke(p(0,top-3.4),p(1,top-3.4))
    const lower = stroke(left,right)
    return { tone:visibleMaterials[tone], wall, windows, brackets, painted, pillars, bases, beam, lower, index }
  })
}

export function prepareLevel(level) {
  const height = level.eaves - level.floor + 1.3
  const [x,z,k] = level.body
  const porch = level.id===1
  const shell = foldedPlan(x,z,k,level.floor)
  const facade = projectedFaces(porch ? foldedPlan(x*.71,z*.7,k*.61,level.floor) : shell,height,level)
  const colonnade = porch ? projectedFaces(shell,height,level) : []
  const balcony = foldedPlan(x+10,z+9,k+4,level.floor+1)
  const balconyEdges = edges(balcony)
  const railing = level.id>1 ? visible.map((index,tone)=>{
    const [a,b] = balconyEdges[index]
    const count = bayCount(index,level.id)
    const rail = Array.from({length:count},(_,i)=>frameOn(a,b,i/count,(i+1)/count,level.floor+2,9.8))
    return { index, tone:visibleMaterials[tone], rail }
  }) : []
  const balconyEdge = visible.map(i => {
    const [a,b] = balconyEdges[i]
    return surface(project(a),project(b),project([b[0],b[1],b[2]-4.1]),project([a[0],a[1],a[2]-4.1]))
  })
  return { ...level, facade, colonnade, railing, balconyDeck:surface(...balcony.map(project)), balconyEdge,
    roofArt:prepareRoof(level) }
}
