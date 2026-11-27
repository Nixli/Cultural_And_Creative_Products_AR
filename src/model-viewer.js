import { Box3, DirectionalLight, Group, HemisphereLight, PerspectiveCamera, PMREMGenerator,
  Scene, Vector2, Vector3, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createHotspotLayer } from './ar-hotspots.js'
import { createModelPose, FOCUS_SECONDS, modelPresentationAngle, smoothStep } from './model-pose.js'
import { disposeModel, loadModel } from './model-resource.js'
import { useArGestures } from './useArGestures.js'

export async function mountModelViewer({ theme, container, overlay, signal, buffers, pose, detail,
  onZoom, onSelect, onHotspots, onError }) {
  const { model, url } = await loadModel(theme, signal, buffers, detail)
  if (signal.aborted) {
    disposeModel(model)
    return
  }
  const options = theme.arInteraction
  const scene = new Scene()
  const camera = new PerspectiveCamera(38, 1, .015, 32)
  const orientation = new Group()
  const user = new Group()
  orientation.quaternion.copy(modelPresentationAngle(options))
  const bounds = new Box3().setFromObject(model)
  const center = bounds.getCenter(new Vector3())
  const size = bounds.getSize(new Vector3())
  model.position.sub(center)
  user.name = 'AR User Interaction'
  user.add(model)
  orientation.add(user)
  scene.add(orientation, new HemisphereLight(0xd7e9ff, 0x74625a, 1.1))
  const key = new DirectionalLight(0xffe4bd, 2.2)
  key.position.set(-2, 4, 3)
  scene.add(key)

  const control = createModelPose(user, options, pose, false)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const pan = new Vector2(), panFrom = new Vector2()
  const spotPosition = new Vector3()
  const tanFov = Math.tan(camera.fov * Math.PI / 360)
  let distance = 1, fitDistance = 1, verticalBias = .19, lastTime, frame = null, reportedScale
  let focusNode, focusTime = 0
  let renderer, observer, gestures, hotspots, environment

  function requestRender() {
    if (!signal.aborted && !document.hidden && frame === null) frame = requestAnimationFrame(render)
  }

  function render(time) {
    frame = null
    if (signal.aborted || document.hidden) return
    const dt = lastTime === undefined ? 1 / 60 : Math.min(.05, (time - lastTime) / 1000)
    lastTime = time
    control.advance(dt, motion.matches)
    if (focusNode) {
      focusTime += dt
      const progress = motion.matches ? 1 : Math.min(1, focusTime / FOCUS_SECONDS)
      focusNode.getWorldPosition(spotPosition)
      pan.set(spotPosition.x, spotPosition.y - size.y * .15).lerp(panFrom, 1 - smoothStep(progress))
      if (progress === 1) focusNode = undefined
    }
    distance = Math.max(size.length() * .60, fitDistance / control.userScale)
    const y = pan.y - distance * tanFov * verticalBias
    camera.position.set(pan.x, y, distance)
    camera.lookAt(pan.x, y, 0)
    renderer.render(scene, camera)
    hotspots.update(renderer, camera, time, true, control.userScale)
    if (reportedScale !== control.userScale) {
      reportedScale = control.userScale
      onZoom(reportedScale)
    }
    if (control.animating || focusNode) requestRender()
  }

  function stopMotion() {
    control.stopMotion()
    focusNode = undefined
  }

  function setScale(value) {
    control.setScale(value)
    requestRender()
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = container
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const span = Math.max(size.x, size.z)
    const landscape = camera.aspect > 1.15
    verticalBias = landscape ? .32 : .19
    const heightMargin = landscape ? .82 : .70
    fitDistance = Math.max(span * .59 / camera.aspect, (size.y + span * .48) * heightMargin) / tanFov + span * .31
    renderer.setSize(width, height, false)
    hotspots.measure()
    requestRender()
  }

  function visibilityChanged() {
    if (document.hidden) {
      gestures.cancel()
      hotspots.clear()
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      lastTime = undefined
    } else requestRender()
  }

  function contextLost() {
    if (!signal.aborted) onError(new Error('Free 3D WebGL context lost'))
  }

  function dispose() {
    signal.removeEventListener('abort', dispose)
    if (frame !== null) cancelAnimationFrame(frame)
    observer?.disconnect()
    gestures?.dispose()
    hotspots?.dispose()
    environment?.dispose()
    disposeModel(model)
    if (renderer) {
      renderer.domElement.removeEventListener('webglcontextlost', contextLost)
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }

  signal.addEventListener('abort', dispose, { once: true })
  try {
    hotspots = createHotspotLayer(model, theme.arSpots, overlay, requestRender)
    renderer = new WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.domElement.className = 'ar-canvas model-viewer-canvas'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.addEventListener('webglcontextlost', contextLost, { signal })
    container.appendChild(renderer.domElement)
    const room = new RoomEnvironment()
    const pmrem = new PMREMGenerator(renderer)
    try {
      environment = pmrem.fromScene(room, .04)
      scene.environment = environment.texture
      model.traverse((part) => {
        if (!part.isMesh) return
        for (const material of [part.material].flat()) {
          if (material.isMeshStandardMaterial) material.envMapIntensity = .62
        }
      })
    } finally {
      room.dispose()
      pmrem.dispose()
    }
    gestures = useArGestures(container, {
      rotate(dx, dy) {
        const result = control.rotate(dx, dy, container.clientWidth, container.clientHeight)
        requestRender()
        return result
      },
      pan(dx, dy) {
        const unitsPerPixel = 2 * distance * tanFov / container.clientHeight
        pan.x -= dx * unitsPerPixel
        pan.y += dy * unitsPerPixel
        pan.clampLength(0, Math.max(size.x, size.z) * .52)
        requestRender()
      },
      currentScale: () => control.userScale,
      setScale, stopMotion, select: onSelect,
      doubleTap() {
        setScale(control.userScale > options.defaultScale * 1.12 ? options.defaultScale : options.quickScale)
      },
      startMotion(speed) {
        if (!motion.matches) control.startMotion(speed)
        requestRender()
      },
    })
    gestures.setEnabled(true)
    observer = new ResizeObserver(resize)
    observer.observe(container)
    document.addEventListener('visibilitychange', visibilityChanged, { signal })
    window.addEventListener('blur', gestures.cancel, { signal })
    resize()
    onHotspots(hotspots.ids, url)
    return {
      getPose: control.getPose,
      zoomBy(factor) {
        gestures.cancel()
        setScale(control.userScale * factor)
      },
      reset() {
        gestures.cancel()
        control.reset()
        pan.set(0, 0)
        requestRender()
      },
      setHotspotsEnabled: hotspots.setEnabled,
      select(id) {
        stopMotion()
        hotspots.select(id)
      },
      locate(spot) {
        gestures.cancel()
        focusNode = hotspots.getNode(spot.id)
        if (!focusNode) return
        panFrom.copy(pan)
        focusTime = 0
        control.focus(spot.ar, motion.matches)
        requestRender()
      },
    }
  } catch (error) {
    dispose()
    throw error
  }
}
