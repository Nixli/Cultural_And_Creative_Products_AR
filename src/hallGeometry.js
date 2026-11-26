const rightAngle = Math.PI / 2

export function pointOnRing({ radius, y, depth }, angle) {
  return [radius * Math.sin(angle), y + depth * Math.cos(angle)]
}

const coordinates = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`

export function frontArc({ radius, y, depth }, reverse = false) {
  const edge = reverse ? -radius : radius
  const sweep = Number((depth < 0) !== reverse)
  return `A${radius} ${Math.abs(depth)} 0 0 ${sweep} ${edge} ${y}`
}

export function ringLine(ring) {
  return `M${-ring.radius} ${ring.y}${frontArc(ring)}`
}

export function ringBand(top, bottom) {
  return `${ringLine(top)}L${bottom.radius} ${bottom.y}${frontArc(bottom, true)}Z`
}

function tangent(points, index) {
  const previous = points[index - 1] ?? points[index]
  const next = points[index + 1] ?? points[index]
  return [(next[0] - previous[0]) / 6, (next[1] - previous[1]) / 6]
}

function profileCurve(points) {
  return points.slice(1).map((end, index) => {
    const start = points[index]
    const [sx, sy] = tangent(points, index)
    const [ex, ey] = tangent(points, index + 1)
    return `C${coordinates([start[0] + sx, start[1] + sy])} ${coordinates([end[0] - ex, end[1] - ey])} ${coordinates(end)}`
  }).join('')
}

function tileJoint(ring, from, to) {
  return `M${coordinates(pointOnRing(ring, from))}L${coordinates(pointOnRing(ring, to))}`
}

function interpolateRing(profile, position) {
  const index = Math.floor(position)
  const start = profile[index]
  const end = profile[index + 1]
  const fraction = position - index
  return Object.fromEntries(Object.entries(start).map(([key, value]) =>
    [key, value + (end[key] - value) * fraction]))
}

function prepareRoof({ level, rows, tiles, brackets }) {
  const profile = rows.map(([radius, y, depth]) => ({ radius, y, depth }))
  const crest = profile[0]
  const rim = profile.at(-1)
  const left = profile.map(ring => pointOnRing(ring, -rightAngle))
  const right = [...profile].reverse().map(ring => pointOnRing(ring, rightAngle))
  const outline = `M${coordinates(left[0])}${profileCurve(left)}${frontArc(rim)}${profileCurve(right)}${frontArc(crest, true)}Z`

  const ribs = [[], [], []]
  const joints = []
  const ends = []
  const hooks = []
  const rafters = []
  const pitch = Math.PI / tiles
  const jointRings = [0, 1].map(stagger => profile.slice(0, -1).flatMap((_, row) => {
    const first = { ring: interpolateRing(profile, row + (stagger ? .33 : .62)), span: .39 }
    return row < profile.length - 2
      ? [first, { ring: interpolateRing(profile, row + (stagger ? .77 : .20)), span: .33 }]
      : [first]
  }))
  for (let i = 0; i < tiles; i++) {
    const angle = -rightAngle + (i + .5) * pitch
    const compression = Math.cos(angle)
    const line = profile.map(ring => pointOnRing(ring, angle))
    const size = Math.min(2.1, .45 + compression * rim.radius * pitch * .28)
    ribs[Math.min(2, Math.floor(compression * 3))].push(`M${coordinates(line[0])}${profileCurve(line)}`)
    const [x, y] = line.at(-1).map(value => Number(value.toFixed(2)))
    ends.push(`M${x - size} ${y + 3.5}a${size} 2.1 0 1 0 ${size * 2} 0a${size} 2.1 0 1 0 ${-size * 2} 0Z`)
    hooks.push(`M${x - size * .9} ${y + 5}q${size * .9} 3 ${size * 1.8} 0l${-size * .9} 3.1Z`)
    rafters.push(`M${x} ${y + 9}l${(-x * .105).toFixed(1)} 10`)
    for (const { ring, span } of jointRings[i % 2]) {
      joints.push(tileJoint(ring, angle - pitch * span, angle + pitch * span))
    }
  }
  const shift = (dy, shrink = 0) => ({ ...rim, radius: rim.radius - shrink, y: rim.y + dy })
  return {
    level, rim, outline, ribs: ribs.map(group => group.join('')), joints: joints.join(''),
    rimLine: ringLine(rim), trimLine: ringLine(shift(3, 1)), lip: ringBand(rim, shift(8, 2)),
    underside: ringBand(shift(7, 2), shift(23, rim.radius * .19)),
    innerLine: ringLine(shift(19, rim.radius * .15)),
    ends: ends.join(''), hooks: hooks.join(''), rafters: rafters.join(''), brackets,
  }
}

export const hallRoofs = [
  {
    level: 'upper', tiles: 105, brackets: 19,
    rows: [[3, 117, -1], [19, 137, -6], [48, 160, -12], [87, 184, -20], [118, 195, -24], [140, 201, -26]],
  },
  {
    level: 'middle', tiles: 119, brackets: 23,
    rows: [[103, 245, -10], [113, 251, -13], [132, 261, -16], [155, 272, -21], [185, 282, -25]],
  },
  {
    level: 'lower', tiles: 139, brackets: 29,
    rows: [[137, 307, -12], [150, 313, -15], [171, 324, -19], [198, 339, -24], [222, 351, -27]],
  },
].map(prepareRoof)

export function aroundFront(count, range = 1.45) {
  return Array.from({ length: count }, (_, index) => (index / (count - 1) * 2 - 1) * range)
}

export function roundPlacement(ring, angle) {
  const [x, y] = pointOnRing(ring, angle)
  const skew = Math.atan(-ring.depth / ring.radius * Math.tan(angle)) * 180 / Math.PI
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) skewY(${skew.toFixed(2)}) scale(${(.24 + .76 * Math.cos(angle)).toFixed(3)} 1)`
}
