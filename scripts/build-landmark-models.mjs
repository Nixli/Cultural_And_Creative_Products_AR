import { writeFile } from 'node:fs/promises'
import { BoxGeometry, CylinderGeometry, BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial } from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// GLTFExporter uses the browser FileReader API to assemble the binary blob.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend()
    })
  }
}

const palette = {
  plaster: '#e1c9a6', stone: '#aa9886', cliff: '#514649', bark: '#673833',
  vermilion: '#ad4433', darkWood: '#4e2a2b', window: '#3b3032', gold: '#d6a045',
  brass: '#ad773e', ochreTile: '#ad824b', ridgeTile: '#c9a45f',
  goldRidge: '#e9b655', roofShadow: '#3c3037', amber: '#e0a15c',
}

function workshop() {
  const meshes = new Map()

  function add(material, geometry) {
    const triangles = geometry.index ? geometry.toNonIndexed() : geometry
    triangles.deleteAttribute('uv')
    if (!meshes.has(material)) meshes.set(material, [])
    meshes.get(material).push(triangles)
  }

  function box(material, x, y, z, width, height, depth, yaw = 0) {
    const geometry = new BoxGeometry(width, height, depth)
    geometry.rotateY(yaw)
    add(material, geometry.translate(x, y, z))
  }

  function disc(material, x, y, z, radius, depth) {
    const geometry = new CylinderGeometry(radius, radius, depth, 16)
    geometry.rotateX(Math.PI / 2)
    add(material, geometry.translate(x, y, z))
  }

  // The rings taper a rectangular roof into a short ridge. Extra elevation at the
  // eave corners gives the folded roofline on every approach to the marker.
  function roof(material, x, y, z, width, depth, height) {
    const perimeter = [
      [-1, -.82], [-.8, -1], [0, -1], [.8, -1], [1, -.82], [1, 0],
      [1, .82], [.8, 1], [0, 1], [-.8, 1], [-1, .82], [-1, 0],
    ]
    const profile = [[1, 1, 0], [.91, .87, .10], [.69, .59, .42], [.49, .29, .73], [.38, .07, 1]]
    const rings = profile.map(([length, breadth, rise], i) => perimeter.map(([a, b]) => [
      x + a * length * width / 2,
      y + height * (rise + Math.abs(a * b) * (i < 2 ? .16 : .035)),
      z + b * breadth * depth / 2,
    ]))
    const points = []
    function quad(a, b, c, d) {
      points.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
    for (let j = 1; j < rings.length; j++) {
      for (let i = 0; i < perimeter.length; i++) {
        const next = (i + 1) % perimeter.length
        quad(rings[j - 1][next], rings[j - 1][i], rings[j][i], rings[j][next])
      }
    }
    const ridge = rings.at(-1)
    quad(ridge[3], ridge[1], ridge[9], ridge[7])
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
    geometry.computeVertexNormals()
    add(material, geometry)

    if (material !== 'roofShadow') {
      const tiles = []
      for (const edgeStart of [1, 4, 7, 10]) {
        for (let i = 0; i < 16; i++) {
          const t = (i + .5) / 16
          function along(ring, position) {
            const segment = Math.floor(position * 2)
            const fraction = position * 2 - segment
            const from = ring[(edgeStart + segment) % perimeter.length]
            const to = ring[(edgeStart + segment + 1) % perimeter.length]
            return from.map((value, axis) =>
              value + (to[axis] - value) * fraction + (axis === 1 ? .0016 : 0))
          }
          for (let level = 1; level < rings.length - 1; level++) {
            const bottom = rings[level - 1]
            const top = rings[level]
            const a = along(bottom, t + .010)
            const b = along(bottom, t - .010)
            const c = along(top, t - .010)
            const d = along(top, t + .010)
            tiles.push(...a, ...b, ...c, ...a, ...c, ...d)
          }
        }
      }
      const ridges = new BufferGeometry()
      ridges.setAttribute('position', new Float32BufferAttribute(tiles, 3))
      ridges.computeVertexNormals()
      add(material === 'gold' ? 'goldRidge' : 'ridgeTile', ridges)
    }

    const edge = rings[0]
    for (let i = 0; i < edge.length; i++) {
      const [ax, ay, az] = edge[i]
      const [bx, by, bz] = edge[(i + 1) % edge.length]
      box('brass', (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2,
        Math.hypot(bx - ax, bz - az), .007, .01, -Math.atan2(bz - az, bx - ax))
    }
    box('brass', x, y + height * 1.006, z, width * .39, .009, depth * .069)
    box('roofShadow', x, y - .008, z, width * .883, .016, depth * .875)
  }

  function group() {
    const result = new Group()
    for (const [name, parts] of meshes) {
      const material = new MeshStandardMaterial({
        name, color: palette[name], roughness: .82,
        ...(name === 'amber' && { emissive: '#ec9c40', emissiveIntensity: .30 }),
      })
      const mesh = new Mesh(mergeGeometries(parts), material)
      mesh.name = name
      result.add(mesh)
    }
    return result
  }
  return { box, disc, roof, group }
}

function pavilion(isLake) {
  const { box, disc, roof, group } = workshop()
  const widths = isLake ? [.83, .59, .43] : [.71, .61, .53, .45, .38]
  const floorHeight = isLake ? [.215, .162, .147] : [.139, .135, .125, .118, .114]
  const roofDepth = isLake ? .66 : .9
  box('stone', 0, .035, 0, .97, .07, .82)
  box('plaster', 0, .076, 0, .92, .026, .77)
  for (let i = 0; i < 6; i++) {
    box(i % 2 ? 'stone' : 'plaster', 0, .078 - i * .01, .385 + i * .019, .25 + i * .015, .016, .06)
  }
  for (const side of [-1, 1]) {
    box('plaster', side * .329, .119, .355, .217, .013, .018)
    for (let i = 0; i < 7; i++) {
      box('plaster', side * (.222 + i * .035), .109, .355, .011, .05, .019)
    }
  }

  let floor = .085
  for (const [level, width] of widths.entries()) {
    const rise = floorHeight[level]
    const wall = width * .72
    const depth = wall * roofDepth
    const base = isLake && level === 0
    box(base ? 'plaster' : 'vermilion', 0, floor + rise / 2, 0, wall, rise, depth)
    for (const side of [-1, 1]) {
      const front = side * (depth / 2 + .004)
      const edge = side * (wall / 2 + .004)
      for (let bay = -2; bay <= 2; bay++) {
        const x = bay * wall * .183
        if (base && Math.abs(bay) === 2) {
          disc('brass', x, floor + rise * .51, front, .029, .013)
          disc('window', x, floor + rise * .51, front + side * .009, .022, .009)
        } else {
          box('window', x, floor + rise * .51, front, wall * .121, rise * .57, .013)
          for (const rung of [-1, 0, 1]) {
            box('brass', x, floor + rise * (.5 + rung * .13), front + side * .008, wall * .105, .005, .006)
          }
        }
        box('bark', x + wall * .078, floor + rise / 2, front, .015, rise, .02)
        box('window', edge, floor + rise * .53, x * roofDepth, .014, rise * .53, depth * .107)
        box('bark', edge, floor + rise / 2, (x + wall * .078) * roofDepth, .020, rise, .015)
      }
      box('brass', 0, floor + rise * .85, front, wall, .012, .025)
      box('brass', edge, floor + rise * .85, 0, .024, .012, depth)
    }
    if (base) {
      for (const x of [-.09, .09]) box('darkWood', x, floor + rise * .5, depth / 2 + .022, .021, rise * .68, .009)
    }
    const roofY = floor + rise
    roof(isLake ? 'ochreTile' : 'gold', 0, roofY, 0, width, width * roofDepth, isLake ? .102 : .09)
    floor = roofY + .049
  }
  box('brass', 0, floor + .063, 0, .023, .051, .021)
  return group()
}

function hongya() {
  const { box, roof, group } = workshop()
  box('stone', 0, .027, 0, 1.40, .054, .59)
  const rows = [
    { z: -.17, y: .24, x: .15, count: 4, width: .22, height: .083, levels: 4 },
    { z: .01, y: .13, x: -.12, count: 4, width: .28, height: .080, levels: 4 },
    { z: .17, y: .048, x: -.05, count: 5, width: .244, height: .072, levels: 3 },
  ]
  for (const { z, y, x, count, width, height, levels } of rows) {
    for (let i = 0; i < count; i++) {
      const center = x + (i - (count - 1) / 2) * width
      const base = y + i * .025
      const depth = .175 + i % 2 * .025
      box('cliff', center, base / 2, z - .052, width * 1.012, base, depth * .86)
      for (let post = -2; post <= 2; post++) {
        box('bark', center + post * width * .17, base / 2, z + depth / 2, .013, base + .012, .017)
      }
      for (let level = 0; level < levels - (i % 3 === 0 ? 1 : 0); level++) {
        const bottom = base + height * level
        const frontage = width * (.85 - level * .04)
        box('darkWood', center, bottom + height * .5, z, frontage, height, depth)
        for (let bay = -2; bay <= 2; bay++) {
          const at = center + bay * frontage * .181
          box('amber', at, bottom + height * .52, z + depth / 2 + .005, frontage * .112, height * .56, .01)
          box('bark', at, bottom + height * .53, z + depth / 2 + .013, .006, height * .57, .006)
        }
        box('amber', center, bottom + height * .12, z + depth / 2 + .012, frontage, .006, .009)
        box('vermilion', center, bottom + height * .17, z + depth / 2 + .011, frontage, .008, .011)
        roof('roofShadow', center, bottom + height, z, frontage * 1.16, depth * 1.25, height * .36)
      }
    }
  }
  return group()
}

const exporter = new GLTFExporter()
const landmarks = {
  daguanlou: pavilion(true),
  hongyadong: hongya(),
  huanghelou: pavilion(false),
}
for (const [id, model] of Object.entries(landmarks)) {
  model.name = id
  const data = await exporter.parseAsync(model, { binary: true })
  await writeFile(new URL(`../public/${id}/${id}.glb`, import.meta.url), Buffer.from(data))
  console.log(id, 'GLB', data.byteLength, 'bytes')
}
