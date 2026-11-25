import {
  AmbientLight, Box3, DirectionalLight, Euler, Group, Matrix4, PerspectiveCamera,
  Quaternion, Scene, Vector3, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Controller } from 'mind-ar/dist/mindar-image.prod.js'

async function fetchBuffer(url, signal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error('Unable to load asset: ' + url)
  return response.arrayBuffer()
}

function disposeModel(model) {
  model.traverse((part) => {
    part.geometry?.dispose()
    if (part.material) {
      for (const material of Array.isArray(part.material) ? part.material : [part.material]) material.dispose()
    }
  })
}

function sampleCorners(box, center) {
  const corners = []
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) corners.push([x - center.x, y - center.y, z - center.z])
    }
  }
  return corners
}

function constrain(available, component, scale) {
  return component > 0 ? Math.min(scale, available / component) : scale
}

// Fit the model to the camera viewport without moving the tracked anchor.
function fitModel(matrix, corners, maximum) {
  const m = matrix.elements
  const centerX = m[12], centerY = m[13], centerW = m[15]
  const left = .88 * centerW + centerX, right = .88 * centerW - centerX
  const top = .76 * centerW - centerY, bottom = .69 * centerW + centerY
  const near = centerW - 15
  if (Math.min(left, right, top, bottom, near) <= 0) return 0

  let scale = maximum
  for (const [x, y, z] of corners) {
    const dx = x * m[0] + y * m[4] + z * m[8]
    const dy = x * m[1] + y * m[5] + z * m[9]
    const dw = x * m[3] + y * m[7] + z * m[11]
    scale = constrain(left, -dx - .88 * dw, scale)
    scale = constrain(right, dx - .88 * dw, scale)
    scale = constrain(top, dy - .76 * dw, scale)
    scale = constrain(bottom, -dy - .69 * dw, scale)
    scale = constrain(near, -dw, scale)
  }
  return scale * .98
}

export async function mountImageAr({ theme, video, container, signal, onState }) {
  const [targetData, modelData] = await Promise.all([
    fetchBuffer(theme.mind, signal), fetchBuffer(theme.model, signal),
  ])
  const { scene: model } = await new GLTFLoader().parseAsync(modelData, '')
  if (signal.aborted) {
    disposeModel(model)
    return
  }

  const scene = new Scene()
  const camera = new PerspectiveCamera()
  const anchor = new Group()
  anchor.matrixAutoUpdate = false
  anchor.visible = false
  const presentation = new Group()
  const bounds = new Box3().setFromObject(model)
  const center = bounds.getCenter(new Vector3())
  const dimensions = bounds.getSize(new Vector3())
  const corners = sampleCorners(bounds, center)
  model.position.sub(center)
  presentation.add(model)
  anchor.add(presentation)
  scene.add(anchor, new AmbientLight(0xb9ccec, 1.6))
  const light = new DirectionalLight(0xffe0b7, 2.7)
  light.position.set(-2, 3, 4)
  scene.add(light)

  const targetMatrix = new Matrix4()
  const projected = new Matrix4()
  const anchorRotation = new Quaternion()
  const displayAngle = new Quaternion().setFromEuler(new Euler(.39, -.25, 0, 'YXZ'))
  const maxScale = .92 / Math.max(dimensions.x, dimensions.y, dimensions.z)
  let renderer, controller, observer
  let state, scale = 0

  function updateState(next) {
    if (signal.aborted || state === next) return
    state = next
    onState(next)
  }

  function render() {
    if (signal.aborted || !renderer) return
    if (anchor.visible) {
      anchor.updateWorldMatrix(true, false)
      anchor.getWorldQuaternion(anchorRotation)
      presentation.quaternion.copy(anchorRotation).invert().multiply(displayAngle)
      presentation.scale.setScalar(1)
      presentation.updateWorldMatrix(false, false)
      projected.multiplyMatrices(camera.projectionMatrix, presentation.matrixWorld)
      const limit = fitModel(projected, corners, maxScale)
      presentation.visible = limit > .08
      if (presentation.visible) {
        scale = !scale || scale >= limit ? limit : scale + (limit - scale) * .22
        presentation.scale.setScalar(scale)
        updateState('tracked')
      } else {
        scale = 0
        updateState('recenter')
      }
    } else {
      scale = 0
      updateState('scanning')
    }
    renderer.render(scene, camera)
  }

  function resize() {
    const width = container.clientWidth, height = container.clientHeight
    if (signal.aborted || !width || !height) return
    video.width = video.videoWidth || controller.inputWidth
    video.height = video.videoHeight || controller.inputHeight
    const rotated = video.width === controller.inputHeight && video.height === controller.inputWidth
    const cover = Math.max(width / video.width, height / video.height)
    camera.projectionMatrix.fromArray(controller.getProjectionMatrix())
    const projection = camera.projectionMatrix.elements
    const [x, y] = rotated ? [projection[5], projection[0]] : [projection[0], projection[5]]
    projection[0] = x * video.width * cover / width
    projection[5] = y * video.height * cover / height
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    renderer.setSize(width, height, false)
    render()
  }

  function dispose() {
    observer?.disconnect()
    video.removeEventListener('resize', resize)
    controller?.dispose()
    if (renderer) {
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
    disposeModel(model)
  }

  signal.addEventListener('abort', dispose, { once: true })
  try {
    // MindAR's frame loader reads the HTML attributes, while videoWidth and
    // videoHeight are the intrinsic dimensions of the negotiated camera stream.
    video.width = video.videoWidth
    video.height = video.videoHeight
    renderer = new WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.className = 'ar-canvas'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    container.appendChild(renderer.domElement)
    controller = new Controller({
      inputWidth: video.videoWidth,
      inputHeight: video.videoHeight,
      maxTrack: 1,
      onUpdate({ type, worldMatrix, targetIndex }) {
        if (signal.aborted) return
        if (type === 'updateMatrix' && targetIndex === 0) {
          anchor.visible = worldMatrix !== null
          if (worldMatrix) anchor.matrix.fromArray(worldMatrix).multiply(targetMatrix)
        }
        if (type === 'processDone') render()
      },
    })
    const { dimensions: targetDimensions } = controller.addImageTargetsFromBuffer(targetData)
    if (targetDimensions.length !== 1) throw new Error('Expected one image target')
    const [width, height] = targetDimensions[0]
    targetMatrix.makeScale(width, width, width).setPosition(width / 2, height / 2, 0)
    controller.dummyRun(video)
    observer = new ResizeObserver(resize)
    observer.observe(container)
    video.addEventListener('resize', resize)
    resize()
    controller.processVideo(video)
  } catch (error) {
    signal.removeEventListener('abort', dispose)
    dispose()
    throw error
  }
}
