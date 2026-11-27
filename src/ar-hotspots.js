import { Raycaster, Vector3, Vector4 } from 'three'
import { acceleratedRaycast, MeshBVH } from 'three-mesh-bvh'

const OCCLUSION_MS = 115
const RADIUS = 22
const CAPTION_WIDTH = 100

export function resolveHotspots(model, spots) {
  return spots.flatMap((spot) => {
    if (spot.ar.enabled === false) return []
    const node = model.getObjectByName(spot.ar.nodeName)
    if (!node) {
      console.warn('3D hotspot skipped: missing GLB node', spot.ar.nodeName)
      return []
    }
    return [{ spot, node, visible: null, clearCount: 0, hidden: true }]
  })
}

export function createHotspotLayer(model, spots, overlay, requestRender) {
  const records = resolveHotspots(model, spots)
  const byId = new Map(records.map(record => [record.spot.id, record]))
  const meshes = []
  const ownedTrees = new Set()
  const isOpaque = material => !material.transparent || material.opacity >= .96
  if (records.length) model.traverse((part) => {
    if (!part.isMesh || !part.visible) return
    const materials = [part.material].flat()
    if (!materials.some(isOpaque)) return
    const geometry = part.geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    const triangles = (geometry.index?.count ?? geometry.attributes.position.count) / 3
    if (triangles >= 600 && !geometry.boundsTree && !part.isSkinnedMesh) {
      geometry.boundsTree = new MeshBVH(geometry, { indirect: true })
      ownedTrees.add(geometry)
    }
    meshes.push({ mesh: part, opaque: materials.every(isOpaque) })
  })
  const elements = new Map(Array.from(overlay?.querySelectorAll('[data-ar-hotspot]') ?? [],
    element => [element.dataset.arHotspot, element]))
  for (const record of records) record.element = elements.get(record.spot.id)
  const direction = new Vector3(), cameraPosition = new Vector3(), modelScale = new Vector3()
  const world = new Vector3(), projected = new Vector3()
  const viewport = new Vector4(), scissor = new Vector4()
  const ray = new Raycaster()
  const intersections = [], candidates = [], placed = [], captions = []
  const savedMaterials = new Map()
  const highlights = new Map()
  const chrome = Array.from(overlay?.closest('dialog')?.querySelectorAll('[data-model-chrome]') ?? [])
  let enabled = true, allowedIds, selected, nextProbe = 0, timer, canvas, frameWidth, frameHeight
  let offsetX = 0, offsetY = 0, top = 0, bottom = Infinity

  function hide(record) {
    if (!record.hidden && record.element) record.element.hidden = true
    record.hidden = true
  }

  function clear() {
    clearTimeout(timer)
    timer = undefined
    nextProbe = 0
    for (const record of records) {
      hide(record)
      record.visible = null
      record.clearCount = 0
    }
  }

  function measure() {
    if (!canvas || !overlay) return
    const bounds = overlay.getBoundingClientRect()
    const rect = canvas.getBoundingClientRect()
    offsetX = rect.left - bounds.left
    offsetY = rect.top - bounds.top
    frameWidth = rect.width
    frameHeight = rect.height
    top = offsetY
    bottom = offsetY + frameHeight
    for (const element of chrome) {
      const bar = element.getBoundingClientRect()
      if (!bar.height) continue
      if (element.dataset.modelChrome === 'top') top = Math.max(top, bar.bottom - bounds.top)
      else bottom = Math.min(bottom, bar.top - bounds.top)
    }
    requestRender()
  }

  const observer = overlay && records.length ? new ResizeObserver(measure) : null
  if (observer) {
    observer.observe(overlay)
    chrome.forEach(element => observer.observe(element))
  }

  function restoreMaterials() {
    for (const [mesh, material] of savedMaterials) mesh.material = material
    for (const material of highlights.values()) material.dispose()
    savedMaterials.clear()
    highlights.clear()
  }

  function highlight(material) {
    if (highlights.has(material)) return highlights.get(material)
    const copy = material.clone()
    if (copy.emissive) {
      copy.emissive.setHex(0xffb968)
      copy.emissiveIntensity = .27
    }
    highlights.set(material, copy)
    return copy
  }

  function select(id) {
    if (id === selected) return
    selected = id
    restoreMaterials()
    const record = byId.get(id)
    for (const name of record?.spot.ar.highlightNodes ?? []) {
      const component = model.getObjectByName(name)
      if (!component) console.warn('3D highlight skipped: missing GLB node', name)
      component?.traverse((mesh) => {
        if (!mesh.isMesh || savedMaterials.has(mesh)) return
        savedMaterials.set(mesh, mesh.material)
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map(highlight) : highlight(mesh.material)
      })
    }
    requestRender()
  }

  function blocked(distance) {
    ray.far = distance
    for (const { mesh, opaque: solid } of meshes) {
      ray.firstHitOnly = solid
      if (mesh.geometry.boundsTree) acceleratedRaycast.call(mesh, ray, intersections)
      else mesh.raycast(ray, intersections)
      const opaque = intersections.some(hit => {
        const material = Array.isArray(mesh.material) ? mesh.material[hit.face.materialIndex] : mesh.material
        return isOpaque(material)
      })
      intersections.length = 0
      if (opaque) return true
    }
    return false
  }

  function update(renderer, camera, time, visible, zoom) {
    if (!enabled || !visible) {
      clear()
      return
    }
    if (!records.length || !overlay) return
    if (canvas !== renderer.domElement) {
      canvas = renderer.domElement
      measure()
    }
    if (!frameWidth || !frameHeight) return
    renderer.getViewport(viewport)
    if (renderer.getScissorTest()) renderer.getScissor(scissor)
    else scissor.copy(viewport)
    cameraPosition.setFromMatrixPosition(camera.matrixWorld)
    model.getWorldScale(modelScale)
    const tolerance = modelScale.x * .0045
    const probe = time >= nextProbe
    candidates.length = 0
    for (const record of records) {
      if (!record.element || (allowedIds && !allowedIds.has(record.spot.id))) continue
      world.setFromMatrixPosition(record.node.matrixWorld)
      projected.copy(world).project(camera)
      const x = viewport.x + (projected.x + 1) * viewport.z / 2
      const y = viewport.y + (projected.y + 1) * viewport.w / 2
      record.x = offsetX + x
      record.y = offsetY + frameHeight - y
      if (projected.z < -1 || projected.z > 1 || Math.abs(projected.x) >= 1 || Math.abs(projected.y) >= 1
        || x < scissor.x || x > scissor.x + scissor.z || y < scissor.y || y > scissor.y + scissor.w
        || x < RADIUS || x > frameWidth - RADIUS || record.y < top + RADIUS || record.y > bottom - RADIUS) {
        record.visible = null
        record.clearCount = 0
        hide(record)
        continue
      }
      if (probe || record.visible === null) {
        direction.subVectors(world, cameraPosition)
        const length = direction.length()
        ray.set(cameraPosition, direction.multiplyScalar(1 / length))
        if (blocked(length - tolerance)) {
          record.visible = false
          record.clearCount = 0
        } else if (record.visible === null || ++record.clearCount >= 2) {
          record.visible = true
        }
      }
      if (record.visible) candidates.push(record)
      else hide(record)
    }
    if (probe) nextProbe = time + OCCLUSION_MS
    clearTimeout(timer)
    timer = undefined
    if (!probe || records.some(record => record.clearCount === 1 && !record.visible)) {
      timer = setTimeout(requestRender, Math.max(0, nextProbe - time) + 2)
    }
    candidates.sort((a, b) => Number(b.spot.id === selected) - Number(a.spot.id === selected)
      || b.spot.ar.priority - a.spot.ar.priority)
    placed.length = 0
    captions.length = 0
    for (const record of candidates) {
      const gap = record.hidden ? 43 : 40
      if (placed.some(other => Math.abs(other.x - record.x) < gap && Math.abs(other.y - record.y) < gap)) {
        hide(record)
      } else {
        placed.push(record)
      }
    }
    for (const record of placed) {
      const { x, y, element } = record
      const limit = zoom >= 1.35 ? 4 : 3
      let side = ''
      if (captions.length < limit) {
        for (const sign of [1, -1]) {
          const left = x + (sign === 1 ? 20 : -20 - CAPTION_WIDTH)
          const right = left + CAPTION_WIDTH
          if (left < offsetX + 4 || right > offsetX + frameWidth - 4) continue
          if (placed.some(other => other !== record && Math.abs(other.y - y) < 31
            && other.x + RADIUS > left && other.x - RADIUS < right)) continue
          if (captions.some(other => Math.abs(other.y - y) < 28 && other.right > left && other.left < right)) continue
          captions.push({ x, y, left, right })
          side = sign === 1 ? 'right' : 'left'
          break
        }
      }
      element.dataset.caption = side
      element.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`
      element.hidden = false
      record.hidden = false
    }
  }

  return {
    ids: [...byId.keys()],
    getNode: id => byId.get(id)?.node,
    update, clear, select, measure,
    setEnabled(value, ids) {
      enabled = value
      allowedIds = ids ? new Set(ids) : undefined
      clear()
      requestRender()
    },
    dispose() {
      observer?.disconnect()
      clear()
      restoreMaterials()
      for (const geometry of ownedTrees) delete geometry.boundsTree
    },
  }
}
