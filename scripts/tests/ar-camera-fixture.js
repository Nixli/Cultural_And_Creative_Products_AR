// Injected before navigation by the Chromium test. The app runs the real
// getUserMedia permission flow and MindAR processes a controllable canvas stream.
(() => {
  const state = {
    showTarget: true, x: 0, y: 0, size: 232, hidden: false, deny: false,
    cameraRequests: 0, nativeStreams: [], streams: [], loads: [], renderTimes: [],
  }
  window.arFixture = state
  const media = navigator.mediaDevices
  const getUserMedia = media.getUserMedia.bind(media)
  media.getUserMedia = async (constraints) => {
    state.cameraRequests++
    if (state.deny) throw new DOMException('Fixture permission denial', 'NotAllowedError')
    const native = await getUserMedia(constraints)
    state.nativeStreams.push(native)
    native.getTracks().forEach(track => track.stop())

    const id = location.pathname.split('/')[2]
    const target = new Image()
    target.src = '/' + id + '/' + id + '-target.png'
    await target.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 480
    const ctx = canvas.getContext('2d')
    let x = state.x
    let y = state.y
    function draw() {
      x += Math.min(3, Math.max(-3, state.x - x))
      y += Math.min(3, Math.max(-3, state.y - y))
      ctx.fillStyle = '#485563'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      if (state.showTarget) {
        const width = state.size
        const height = width * target.height / target.width
        ctx.drawImage(target, 320 + x - width / 2, 240 + y - height / 2, width, height)
      }
    }
    draw()
    const stream = canvas.captureStream(30)
    const [track] = stream.getVideoTracks()
    state.streams.push(stream)
    const timer = setInterval(() => {
      if (track.readyState === 'ended') clearInterval(timer)
      else draw()
    }, 1000 / 30)
    return stream
  }
  Object.defineProperty(document, 'hidden', { get: () => state.hidden })
  state.setHidden = (hidden) => {
    state.hidden = hidden
    document.dispatchEvent(new Event('visibilitychange'))
  }
  document.addEventListener('pointermove', () => {
    if (state.measureRotation && state.rotationStart === undefined) {
      state.rotationStart = performance.now()
      state.rotationYaw = state.view?.yaw
    }
  }, true)
  state.observe = (scene, camera, renderer, scale) => {
    state.renders = (state.renders || 0) + 1
    const anchor = scene.getObjectByName('AR Anchor')
    const presentation = anchor?.children[0]
    const user = scene.getObjectByName('AR User Interaction')
    if (!user || (anchor && (!anchor.visible || !presentation.visible))) {
      state.view = undefined
      return
    }
    if (state.measure) state.renderTimes.push(performance.now())
    if (state.rotationStart !== undefined && state.rotationLatencyMs === undefined
      && user.rotation.y !== state.rotationYaw) state.rotationLatencyMs = performance.now() - state.rotationStart
    const [x, y, z] = anchor?.matrix.elements.slice(12, 15) ?? [0, 0, -camera.position.z]
    const projection = camera.projectionMatrix.elements
    state.view = {
      yaw: user.rotation.y, pitch: user.rotation.x,
      zoom: scale,
      size: anchor ? user.scale.x * presentation.scale.x : camera.position.z,
      anchor: [x, y, z],
      center: [-x * projection[0] / z, -y * projection[5] / z],
      version: user.getObjectByName('QiniandianRoot')?.userData.detail || 'original',
      hotspotCount: user.getObjectByName('Hotspots')?.children.length || 0,
      calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      camera: camera.position.toArray(), mode: anchor ? 'ar' : 'free',
    }
    state.scene = scene
    state.camera = camera
    state.renderer = renderer
  }
  state.hotspotTimes = []
  state.observeHotspots = (elapsed) => {
    if (state.measure) state.hotspotTimes.push(elapsed)
  }
})()
