import { AmbientLight, DirectionalLight, Group, Matrix4, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { Controller } from 'mind-ar/dist/mindar-image.prod.js'
import { createArModelTransform } from './ar-model-transform.js'
import { useArGestures } from './useArGestures.js'
import { createHotspotLayer } from './ar-hotspots.js'
import { disposeModel, fetchBuffer, loadModel } from './model-resource.js'

// MindAR 1.2.5 stops its worker in dispose(), but retains instance-owned tensors.
function releaseTracker(controller, unfinishedInput) {
  controller.dispose()
  if (unfinishedInput) {
    controller.worker.terminate()
    unfinishedInput.dispose()
  }
  controller.onUpdate = null
  const tracker = controller.tracker
  for (const tensors of [tracker?.featurePointsListT, tracker?.imagePixelsListT, tracker?.imagePropertiesListT]) {
    tensors?.forEach((tensor) => tensor.dispose())
  }
  for (const tensors of Object.values(controller.cropDetector?.detector?.tensorCaches ?? {})) {
    for (const tensor of Object.values(tensors)) tensor.dispose()
  }
  const pixelBuffer = controller.inputLoader?.tempPixelHandle
  if (pixelBuffer) globalThis._tfengine?.backend?.disposeData(pixelBuffer.dataId)
}

function warmTracker(controller, video) {
  // The detector keeps its reusable tensors. Dispose transient warm-up allocations
  // that MindAR 1.2.5 creates outside its own scopes.
  const engine = globalThis._tfengine
  engine?.startScope('AR tracker warm-up')
  try {
    controller.dummyRun(video)
  } finally {
    engine?.endScope()
  }
}

export async function mountImageAr(options) {
  const { theme, signal, buffers = new Map() } = options
  // Load both assets concurrently and release a decoded model if the target fails.
  const target = fetchBuffer(theme.mind, signal)
  const modelPromise = loadModel(theme, signal, buffers)
  let model
  try {
    const assets = await Promise.all([target, modelPromise])
    const targetData = assets[0]
    const { url } = assets[1]
    model = assets[1].model
    if (signal.aborted) {
      disposeModel(model)
      return
    }
    return startTracking({ ...options, model, targetData, url })
  } catch (error) {
    // Either side may fail before the GLTFLoader has finished decoding.
    if (!model) modelPromise.then(({ model: loaded }) => disposeModel(loaded), () => {})
    throw error
  }
}

function startTracking({ theme, video, container, overlay, signal, pose, onState, onZoom, onError,
  onHotspots, onSelect, model, targetData, url }) {
  const scene = new Scene()
  const camera = new PerspectiveCamera()
  const anchor = new Group()
  anchor.name = 'AR Anchor'
  anchor.matrixAutoUpdate = false
  anchor.visible = false
  scene.add(anchor, new AmbientLight(0xb9ccec, 1.6))
  const light = new DirectionalLight(0xffe0b7, 2.7)
  light.position.set(-2, 3, 4)
  scene.add(light)

  const options = theme.arInteraction
  const targetMatrix = new Matrix4()
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let transform, hotspots, gestures, renderer, observer, controller, currentInput, releaseTimer
  let state, frame = null, lastFrame, reportedScale

  function updateState(next) {
    if (signal.aborted || state === next) return
    state = next
    gestures?.setEnabled(next === 'tracked')
    onState(next)
  }

  function requestRender() {
    if (!signal.aborted && !document.hidden && frame === null) frame = requestAnimationFrame(render)
  }

  function render(time) {
    frame = null
    if (signal.aborted || document.hidden) return
    const dt = lastFrame === undefined ? 1 / 60 : Math.min(.05, (time - lastFrame) / 1000)
    lastFrame = time
    if (anchor.visible) {
      transform.advance(dt, motion.matches)
      updateState(transform.fit(anchor, camera, dt, motion.matches) ? 'tracked' : 'recenter')
    } else {
      transform.suspend()
      updateState('scanning')
    }
    renderer.render(scene, camera)
    hotspots.update(renderer, camera, time, state === 'tracked', transform.userScale)
    reportScale()
    if (transform.animating) requestRender()
  }

  function setScale(value) {
    if (state !== 'tracked' || signal.aborted || document.hidden) return
    transform.setScale(value)
    reportScale()
    requestRender()
  }

  function reportScale() {
    if (reportedScale === transform.userScale) return
    reportedScale = transform.userScale
    onZoom(reportedScale)
  }

  function zoomBy(factor) {
    gestures?.cancel()
    setScale(transform.userScale * factor)
  }

  function reset() {
    if (state !== 'tracked' || signal.aborted || document.hidden) return
    gestures?.cancel()
    transform.reset()
    reportScale()
    requestRender()
  }

  function doubleTap(clientX, clientY) {
    const rect = container.getBoundingClientRect()
    const x = (clientX - rect.left) / rect.width * 2 - 1
    const y = 1 - (clientY - rect.top) / rect.height * 2
    if (!transform.containsPoint(x, y)) return
    transform.stopMotion()
    setScale(transform.userScale > options.defaultScale * 1.12 ? options.defaultScale : options.quickScale)
  }

  function resize() {
    const width = container.clientWidth, height = container.clientHeight
    if (signal.aborted || !width || !height) return
    const sourceWidth = video.videoWidth || controller.inputWidth
    const sourceHeight = video.videoHeight || controller.inputHeight
    const rotated = (sourceWidth > sourceHeight) !== (controller.inputWidth > controller.inputHeight)
    // MindAR uses these attributes to draw into its fixed-size tracking input.
    video.width = rotated ? controller.inputHeight : controller.inputWidth
    video.height = rotated ? controller.inputWidth : controller.inputHeight
    const cover = Math.max(width / sourceWidth, height / sourceHeight)
    camera.projectionMatrix.fromArray(controller.getProjectionMatrix())
    const projection = camera.projectionMatrix.elements
    const x = projection[rotated ? 5 : 0]
    const y = projection[rotated ? 0 : 5]
    projection[0] = x * sourceWidth * cover / width
    projection[5] = y * sourceHeight * cover / height
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    renderer.setSize(width, height, false)
    hotspots?.measure()
    requestRender()
  }

  function visibilityChanged() {
    if (document.hidden) {
      anchor.visible = false
      transform.suspend()
      hotspots.clear()
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      lastFrame = undefined
      updateState('scanning')
    } else {
      requestRender()
    }
  }

  function finishTracking() {
    clearTimeout(releaseTimer)
    releaseTracker(controller, currentInput)
    currentInput = undefined
  }

  function dispose() {
    signal.removeEventListener('abort', dispose)
    if (frame !== null) cancelAnimationFrame(frame)
    observer?.disconnect()
    gestures?.dispose()
    hotspots?.dispose()
    controller?.stopProcessVideo()
    // An unfinished match can still request a tracking update from the worker.
    // Let the current iteration dispose its input before closing that worker.
    if (currentInput) releaseTimer = setTimeout(finishTracking, 1500)
    else if (controller) finishTracking()
    if (renderer) {
      renderer.domElement.removeEventListener('webglcontextlost', contextLost)
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
    disposeModel(model, scene.environment)
  }

  function contextLost() {
    if (!signal.aborted) onError(new Error('AR WebGL context lost'))
  }

  signal.addEventListener('abort', dispose, { once: true })
  try {
    transform = createArModelTransform(model, options, pose)
    anchor.add(transform.presentation)
    hotspots = createHotspotLayer(model, theme.arSpots ?? [], overlay, requestRender)
    renderer = new WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.className = 'ar-canvas'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.addEventListener('webglcontextlost', contextLost, { signal })
    container.appendChild(renderer.domElement)
    controller = new Controller({
      inputWidth: video.videoWidth,
      inputHeight: video.videoHeight,
      maxTrack: 1,
      onUpdate({ type, worldMatrix, targetIndex }) {
        if (type === 'processDone') {
          currentInput = undefined
          if (signal.aborted) finishTracking()
          return
        }
        if (signal.aborted || document.hidden || type !== 'updateMatrix' || targetIndex !== 0) return
        anchor.visible = worldMatrix !== null
        if (worldMatrix) anchor.matrix.fromArray(worldMatrix).multiply(targetMatrix)
        requestRender()
      },
    })
    controller.worker.addEventListener('error', contextLost, { signal })
    const { dimensions: targetDimensions } = controller.addImageTargetsFromBuffer(targetData)
    if (targetDimensions.length !== 1) throw new Error('Expected one image target')
    const [width, height] = targetDimensions[0]
    targetMatrix.makeScale(width, width, width).setPosition(width / 2, height / 2, 0)
    resize()
    warmTracker(controller, video)
    const loadInput = controller.inputLoader.loadInput.bind(controller.inputLoader)
    controller.inputLoader.loadInput = (input) => {
      currentInput = loadInput(input)
      return currentInput
    }
    if (options.enabled) {
      gestures = useArGestures(container, {
        rotate(dx, dy) {
          const delta = transform.rotate(dx, dy, container.clientWidth, container.clientHeight)
          requestRender()
          return delta
        },
        currentScale: () => transform.userScale,
        setScale,
        doubleTap,
        select: onSelect,
        startMotion(speed) {
          if (!motion.matches) transform.startMotion(speed)
          if (transform.animating) requestRender()
        },
        stopMotion: transform.stopMotion,
      })
      window.addEventListener('blur', gestures.cancel, { signal })
    }
    observer = new ResizeObserver(resize)
    observer.observe(container)
    video.addEventListener('resize', resize, { signal })
    document.addEventListener('visibilitychange', visibilityChanged, { signal })
    onHotspots?.(hotspots.ids, url)
    updateState('scanning')
    controller.processVideo(video)
    return {
      zoomBy, reset, getPose: transform.getPose,
      setHotspotsEnabled: hotspots.setEnabled,
      select(id) {
        transform.stopMotion()
        hotspots.select(id)
      },
      locate(spot) {
        if (state !== 'tracked' || !hotspots.getNode(spot.id)) return
        gestures?.cancel()
        transform.focus(spot.ar, motion.matches)
        requestRender()
      },
    }
  } catch (error) {
    dispose()
    throw error
  }
}
