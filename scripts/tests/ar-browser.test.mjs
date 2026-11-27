import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { testPhaseThree } from './ar-phase3-cases.mjs'

const [chromePath, outputArg, mode] = process.argv.slice(2)
if (!chromePath || typeof WebSocket === 'undefined') {
  throw new Error('Run with Node 22+ or Node 20 --experimental-websocket, and pass the Chromium executable')
}
const project = fileURLToPath(new URL('../../', import.meta.url))
const output = resolve(outputArg ?? join(project, '.qa', 'ar-phase2'))
const fixture = await readFile(new URL('./ar-camera-fixture.js', import.meta.url), 'utf8')
const profile = await mkdtemp(join(tmpdir(), 'qiniandian-ar-test-'))
let dropPreferredModel = false
let dropDetailModel = false
const vite = await createServer({
  root: project,
  optimizeDeps: { include: ['three/addons/environments/RoomEnvironment.js', 'three-mesh-bvh'] },
  server: { host: '127.0.0.1', port: 0, hmr: false },
  plugins: [{
    name: 'ar-browser-observation',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if ((dropPreferredModel && request.url === '/qiniandian/qiniandian-v2.glb')
          || (dropDetailModel && request.url === '/qiniandian/qiniandian-v2-hd.glb')) response.writeHead(404).end()
        else next()
      })
    },
    transform(code, id) {
      if (id.endsWith('/src/model-resource.js')) {
        return code
          .replace('const data = buffers.get(url)', 'const started = performance.now(); const cached = buffers.has(url); const data = buffers.get(url)')
          .replace('return { model, url }', "window.arFixture?.loads.push({ url, bytes: data.byteLength, cached, ms: performance.now() - started }); return { model, url }")
      }
      if (!/\/src\/(image-ar|model-viewer)\.js$/.test(id)) return
      const scale = id.endsWith('/model-viewer.js') ? 'control.userScale' : 'transform.userScale'
      return code.replace(/(hotspots\.update\([^\n]+\))/, `const hotspotStart = performance.now()
        $1
        window.arFixture?.observeHotspots(performance.now() - hotspotStart)
        window.arFixture?.observe(scene, camera, renderer, ${scale})`)
    },
  }],
})
await vite.listen()
const address = 'http://127.0.0.1:' + vite.httpServer.address().port
const chrome = spawn(chromePath, [
  '--headless=new', '--remote-debugging-port=0', '--disable-background-networking', '--disable-extensions',
  '--no-first-run', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox',
  '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required',
  '--user-data-dir=' + profile, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true })

let socket

async function runInteractions({ send, evaluate, until, phase, navigate, click, open, close, screenshot, initial }) {
  const view = () => evaluate('window.arFixture.view')
  const approx = (a, b, tolerance = .035) => assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b}`)
  const waitView = (condition, label) => until(`arFixture.view && (${condition}) && arFixture.view`, label)
  const element = (label) => `button[aria-label="${label}"]`
  const reset = async () => {
    await click(element('复位模型'))
    return waitView('arFixture.view.yaw === 0 && arFixture.view.pitch === 0 && arFixture.view.zoom === 1', 'Reset user pose')
  }
  const rect = () => evaluate('document.querySelector(".ar-screen").getBoundingClientRect().toJSON()')
  const location = (box, x, y, id = 1) => ({ x: box.x + box.width * x, y: box.y + box.height * y, id })
  const touch = (type, touchPoints = []) => send('Input.dispatchTouchEvent', { type, touchPoints })
  const mouse = (type, point, extra = {}) => send('Input.dispatchMouseEvent', { type, x: point.x, y: point.y, ...extra })
  const rotation = async (box, x0, y0, x1, y1) => {
    await touch('touchStart', [location(box, x0, y0)])
    await touch('touchMove', [location(box, x1, y1)])
    await touch('touchEnd')
  }
  const gestureState = () => evaluate('arFixture.view && [arFixture.view.yaw, arFixture.view.pitch, arFixture.view.zoom]')
  const streamCount = () => evaluate('arFixture.streams.length')

  await click('[data-hotspot-toggle]')
  await click('[data-hotspot-toggle]')
  const overview = await reset()
  await evaluate('arFixture.measure = true')
  await sleep(2200)
  const times = await evaluate('arFixture.measure = false; arFixture.renderTimes')
  assert.ok(times.length > 5, 'Too few rendered frames for the sample')
  const headlessFps = (times.length - 1) * 1000 / (times.at(-1) - times[0])
  const [load] = await evaluate('arFixture.loads')
  assert.equal(load.url, '/qiniandian/qiniandian-v2.glb')

  const mobile = await rect()
  await evaluate('arFixture.measureRotation = true')
  await rotation(mobile, .20, .45, .45, .45)
  await waitView('Math.abs(arFixture.view.yaw - Math.PI / 2) < .04', 'First quarter turn')
  await screenshot('02-mobile-side')
  const rotationLatencyMs = await evaluate('arFixture.rotationLatencyMs')
  assert.ok(Number.isFinite(rotationLatencyMs))
  await rotation(mobile, .20, .45, .45, .45)
  await waitView('Math.abs(Math.abs(arFixture.view.yaw) - Math.PI) < .04', 'Rear view')
  await screenshot('03-mobile-rear')
  await rotation(mobile, .15, .45, .65, .45)
  await waitView('Math.abs(arFixture.view.yaw) < .05', 'Completed 360 degrees')
  await rotation(mobile, .2, .45, .45, .45)
  const turned = await waitView('Math.abs(arFixture.view.yaw - Math.PI / 2) < .05', 'Continued past 360 degrees')
  await evaluate('arFixture.x = 28')
  const moved = await waitView(`arFixture.view.anchor[0] > ${turned.anchor[0] + 65}`, 'Real MindAR target motion after rotation')
  approx(moved.yaw, turned.yaw)
  await rotation(mobile, .45, .25, .45, .65)
  const lookingDown = await waitView('arFixture.view.pitch > .90', 'Upper pitch limit')
  approx(lookingDown.pitch, 55 * Math.PI / 180)
  await rotation(mobile, .45, .65, .45, .20)
  const lookingUp = await waitView('arFixture.view.pitch < -.33', 'Lower pitch limit')
  approx(lookingUp.pitch, -20 * Math.PI / 180)
  await reset()
  console.log('Touch orbit, vertical limits and moving target verified')

  const outer = (x, id) => location(mobile, x, .46, id)
  await touch('touchStart', [outer(.45, 1)])
  await touch('touchMove', [outer(.50, 1)])
  const oneFinger = await waitView('arFixture.view.yaw > .2', 'Single finger drag before pinch')
  await touch('touchStart', [outer(.50, 1), outer(.60, 2)])
  approx((await view()).zoom, 1)
  await touch('touchMove', [outer(.43, 1), outer(.64, 2)])
  const pinch = await waitView('arFixture.view.zoom > 1.9', 'Pinch out')
  approx(pinch.yaw, oneFinger.yaw)
  assert.ok(pinch.size > moved.size * 1.35, 'Visible zoom must exceed the automatic fit size')
  await touch('touchMove', [outer(.32, 1), outer(.72, 2)])
  await waitView('arFixture.view.zoom === 2.5', 'Zoom maximum')
  assert.equal(await evaluate(`document.querySelector('${element('放大模型')}').disabled`), true)
  const third = location(mobile, .50, .25, 3)
  await touch('touchStart', [outer(.32, 1), outer(.72, 2), third])
  await touch('touchMove', [outer(.46, 1), outer(.49, 2), third])
  approx((await view()).zoom, 2.5)
  await touch('touchEnd', [third])
  approx((await view()).zoom, 2.5)
  await touch('touchMove', [outer(.474, 1), outer(.476, 2)])
  await waitView('arFixture.view.zoom === .6', 'Zoom minimum')
  assert.equal(await evaluate(`document.querySelector('${element('缩小模型')}').disabled`), true)
  const beforeSingle = (await view()).yaw
  await touch('touchEnd', [outer(.476, 2)])
  approx((await view()).yaw, beforeSingle)
  await touch('touchMove', [outer(.57, 1)])
  await waitView(`arFixture.view.yaw > ${beforeSingle + .45}`, 'Pinch to continuing single drag')
  await touch('touchCancel')
  await reset()

  await evaluate('arFixture.x = 0')
  await waitView('Math.abs(arFixture.view.center[0]) < .10', 'Return fixture to center before double tap')
  const tap = location(mobile, .50, .50)
  await touch('touchStart', [tap])
  await touch('touchEnd')
  await touch('touchStart', [tap])
  await touch('touchEnd')
  const zoomed = await waitView('arFixture.view.zoom === 1.6', 'Touch double tap')
  await screenshot('04-mobile-zoom')
  await touch('touchStart', [tap])
  await touch('touchEnd')
  await touch('touchStart', [tap])
  await touch('touchEnd')
  await waitView('arFixture.view.zoom === 1', 'Second touch double tap restores 1×')

  await click(element('放大模型'))
  await rotation(mobile, .30, .42, .55, .42)
  await waitView('Math.abs(arFixture.view.yaw - Math.PI / 2) < .04 && arFixture.view.zoom === 1.2', 'Wait for applied user state')
  const saved = await gestureState()
  const beforeMove = await view()
  await evaluate('arFixture.x = -28; arFixture.y = 12')
  await waitView(`arFixture.view.anchor[0] < ${beforeMove.anchor[0] - 65}`, 'Real MindAR target motion after zoom')
  assert.deepEqual(await gestureState(), saved)
  await evaluate('arFixture.showTarget = false')
  await phase('scanning')
  await rotation(mobile, .25, .42, .67, .42)
  assert.equal(await evaluate(`document.querySelector('${element('复位模型')}').disabled`), true)
  await evaluate('arFixture.showTarget = true; arFixture.x = 0; arFixture.y = 0')
  await phase('tracked')
  assert.deepEqual(await gestureState(), saved)
  await evaluate('arFixture.x = 121')
  await phase('recenter')
  await evaluate('arFixture.x = 0')
  await phase('tracked')
  assert.deepEqual(await gestureState(), saved)
  console.log('Pinch transitions, touch double tap, true loss/reacquisition and recenter verified')

  const beforeHide = await evaluate('arFixture.setHidden(true); arFixture.renders')
  await phase('scanning')
  await sleep(280)
  assert.equal(await evaluate('arFixture.renders'), beforeHide)
  await evaluate('arFixture.setHidden(false)')
  await phase('tracked')
  assert.deepEqual(await gestureState(), saved)
  await send('Emulation.setDeviceMetricsOverride', { width: 760, height: 393, deviceScaleFactor: 1, mobile: true })
  await until("document.querySelector('.ar-screen')?.clientWidth === 760 && document.querySelector('.ar-canvas')?.width === 760", 'Landscape renderer resized')
  assert.deepEqual(await gestureState(), saved)
  await screenshot('05-mobile-landscape')
  await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 760, deviceScaleFactor: 1, mobile: true })
  await until("document.querySelector('.ar-canvas')?.width === 393", 'Portrait renderer resized')
  assert.deepEqual(await gestureState(), saved)
  await close()
  await until('globalThis._tfengine.memory().numTensors === 0', 'MindAR instance tensors disposed')

  await send('Emulation.setTouchEmulationEnabled', { enabled: false })
  await send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 870, deviceScaleFactor: 1, mobile: false })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
  await open()
  assert.deepEqual(await gestureState(), [0, 0, 2.5])
  await click('[data-hotspot-toggle]')
  await click('[data-hotspot-toggle]')
  await reset()
  const desktop = await rect()
  const center = location(desktop, .5, .5)
  const from = location(desktop, .3, .45)
  const to = location(desktop, .53, .48)
  await mouse('mousePressed', from, { button: 'left', buttons: 1, clickCount: 1 })
  await mouse('mouseMoved', to, { button: 'left', buttons: 1 })
  await mouse('mouseReleased', to, { button: 'left', clickCount: 1 })
  const dragYaw = .23 * 2 * Math.PI
  const coast = await waitView(`arFixture.view.yaw > ${dragYaw + .035} && arFixture.view.pitch > .05`, 'Desktop drag and short inertia')
  await sleep(680)
  const coastEnded = (await view()).yaw
  await sleep(150)
  approx((await view()).yaw, coastEnded, .005)
  assert.ok(coast.yaw >= dragYaw && coastEnded - dragYaw < .30, 'Inertia should stay bounded')
  await mouse('mouseWheel', center, { deltaX: 0, deltaY: -120 })
  await waitView('arFixture.view.zoom > 1.3', 'Desktop wheel')
  await evaluate(`document.querySelector('${element('复位模型')}').focus()`)
  assert.equal(await evaluate('document.activeElement.getAttribute("aria-label")'), '复位模型')
  const space = { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, nativeVirtualKeyCode: 32 }
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...space })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...space })
  await waitView('arFixture.view.yaw === 0 && arFixture.view.pitch === 0 && arFixture.view.zoom === 1', 'Keyboard reset')
  await mouse('mousePressed', center, { button: 'left', buttons: 1, clickCount: 1 })
  await mouse('mouseReleased', center, { button: 'left', clickCount: 1 })
  await mouse('mousePressed', center, { button: 'left', buttons: 1, clickCount: 2 })
  await mouse('mouseReleased', center, { button: 'left', clickCount: 2 })
  await waitView('arFixture.view.zoom === 1.6', 'Desktop native double click')
  await screenshot('06-desktop-zoom')
  assert.equal(await evaluate('arFixture.loads.length'), 2)
  assert.equal(await evaluate('arFixture.cameraRequests'), 2)
  await close()
  await until('globalThis._tfengine.memory().numTensors === 0', 'Second session tensors disposed')

  await evaluate('arFixture.deny = true')
  await click('.ar-button')
  await phase('error')
  assert.ok((await evaluate("document.querySelector('.ar-notice').textContent")).includes('未授予相机权限'))
  await evaluate('arFixture.deny = false')
  dropPreferredModel = true
  await click('.retry-ar')
  await phase('tracked')
  const fallback = await waitView("arFixture.view.version === 'original'", 'Previous GLB fallback')
  assert.equal(fallback.triangles, 15416)
  await evaluate('arFixture.streams.at(-1).getVideoTracks()[0].dispatchEvent(new Event("ended"))')
  await phase('error')
  assert.equal(await evaluate("document.querySelector('.ar-canvas')"), null)
  await close()
  dropPreferredModel = false
  const oldStreamCount = await streamCount()
  for (let cycle = 0; cycle < 3; cycle++) {
    await click('.ar-button')
    await close()
    await sleep(180)
  }
  assert.equal(await evaluate('arFixture.streams.every(s => s.getTracks().every(t => t.readyState === "ended"))'), true)
  await until('globalThis._tfengine.memory().numTensors === 0', 'Rapid open/close left no MindAR instance tensors')
  const streamsAfterRapidClose = await streamCount()
  console.log('Desktop controls, permission retry, fallback, disconnect and reopen verified')

  const otherThemes = []
  for (const id of ['daguanlou', 'hongyadong', 'huanghelou']) {
    await navigate(id)
    assert.equal(await evaluate("document.querySelector('.hotspot-list').querySelectorAll('button').length"), 3)
    assert.equal(await evaluate("document.querySelector('.scene-frame svg').getBoundingClientRect().width > 0"), true)
    const other = await open()
    assert.equal(await evaluate("document.querySelector('.ar-controls')"), null)
    assert.equal((await evaluate('arFixture.loads[0]')).url, `/${id}/${id}.glb`)
    await close()
    await until('globalThis._tfengine.memory().numTensors === 0', 'Legacy theme tensors disposed')
    otherThemes.push({ id, calls: other.calls, triangles: other.triangles, renderedWithMindAR: true })
  }

  return {
    testInput: 'Desktop Chrome native permission on a fake device, MindAR reading a controllable 640×480 canvas stream',
    appVersion: await send('Browser.getVersion'),
    qiniandian: {
      load: { ...load, ms: Number(load.ms.toFixed(1)) },
      triangles: initial.triangles, drawCalls: initial.calls, hotspotCount: initial.hotspotCount,
      renderedFps: Number(headlessFps.toFixed(1)), measuredFrames: times.length,
      sampleSeconds: Number(((times.at(-1) - times[0]) / 1000).toFixed(2)),
      rotationLatencyMs: Number(rotationLatencyMs.toFixed(1)),
      quickZoomSizeRatio: Number((zoomed.size / overview.size).toFixed(2)),
      fallbackTriangles: fallback.triangles, rapidCloseCameraStreams: streamsAfterRapidClose - oldStreamCount,
    },
    otherThemes,
  }
}

try {
  const endpoint = await new Promise((accept, reject) => {
    const timer = setTimeout(() => reject(new Error('Chromium did not start debugging')), 15000)
    chrome.on('error', reject)
    chrome.on('exit', code => reject(new Error('Chromium exited: ' + code)))
    chrome.stderr.on('data', data => {
      const match = data.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (match) {
        clearTimeout(timer)
        accept(match[1])
      }
    })
  })
  socket = new WebSocket(endpoint)
  await new Promise((accept, reject) => {
    socket.addEventListener('open', accept, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })
  let sequence = 0, sessionId
  const pending = new Map()
  const browserErrors = []
  socket.addEventListener('message', ({ data }) => {
    const response = JSON.parse(data)
    if (response.method === 'Runtime.exceptionThrown') {
      const detail = response.params.exceptionDetails
      browserErrors.push(detail.exception?.description ?? detail.text)
    }
    const resolveRequest = pending.get(response.id)
    if (resolveRequest) {
      pending.delete(response.id)
      resolveRequest(response)
    }
  })
  function send(method, params = {}) {
    const id = ++sequence
    return new Promise((accept, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id)
        reject(new Error('CDP timed out: ' + method))
      }, 35000)
      pending.set(id, ({ result, error }) => {
        clearTimeout(timer)
        if (error) reject(new Error(method + ': ' + error.message))
        else accept(result)
      })
      socket.send(JSON.stringify({ id, method, params, sessionId }))
    })
  }
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  ;({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }))
  await send('Runtime.enable')
  await send('Page.enable')
  await send('Page.addScriptToEvaluateOnNewDocument', { source: fixture })
  await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 760, deviceScaleFactor: 1, mobile: true })
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })

  async function evaluate(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
  async function until(expression, label, timeout = 24000) {
    const end = Date.now() + timeout
    do {
      const value = await evaluate(expression)
      if (value) return value
      await sleep(90)
    } while (Date.now() < end)
    throw new Error(label + ': ' + JSON.stringify(await evaluate(`({
      phase: document.querySelector('.ar-notice')?.dataset.phase,
      status: document.querySelector('.ar-notice')?.textContent,
      view: window.arFixture?.view, loads: window.arFixture?.loads, requests: window.arFixture?.cameraRequests,
      media: document.querySelector('video')?.videoWidth, tensors: globalThis._tfengine?.memory().numTensors,
    })`)) + '\n' + browserErrors.join('\n'))
  }
  function phase(value) {
    return until(`document.querySelector('.ar-notice')?.dataset.phase === '${value}'`, 'Expected AR phase ' + value, 45000)
  }
  async function navigate(id) {
    await send('Page.navigate', { url: address + '/themes/' + id + '/' })
    await until(`location.pathname.includes('/${id}/') && document.querySelector('.ar-button')?.isConnected`, 'Open ' + id)
  }
  async function click(selector) {
    await evaluate('document.querySelector(' + JSON.stringify(selector) + ').click()')
  }
  async function open() {
    await click('.ar-button')
    await phase('tracked')
    return until('window.arFixture.view', 'Wait for rendered model')
  }
  async function close() {
    await click('.close-ar')
    await until(`!document.querySelector('.ar-dialog') &&
      window.arFixture.streams.every(s => s.getTracks().every(t => t.readyState === 'ended'))`, 'Release camera and dialog')
  }
  async function screenshot(name) {
    const { data } = await send('Page.captureScreenshot', { format: 'png' })
    await writeFile(join(output, name + '.png'), Buffer.from(data, 'base64'))
  }

  await mkdir(output, { recursive: true })
  await navigate('qiniandian')
  assert.equal(await evaluate("document.querySelector('h1').textContent"), '祈年殿')
  const initial = await open()
  assert.equal(initial.version, 'ar')
  assert.equal(initial.zoom, 2.5)
  const front = await evaluate("Array.from(arFixture.scene.getObjectByName('AR User Interaction').matrixWorld.elements.slice(8,11))")
  assert.ok(Math.abs(front[0]) / Math.hypot(...front) < .001 && front[2] > 0)
  assert.equal(await evaluate("document.querySelector('[data-hotspot-toggle]').dataset.hotspotMode"), 'featured')
  const featured = await evaluate("[...document.querySelectorAll('[data-ar-hotspot]:not([hidden])')].map(marker => marker.dataset.arHotspot)")
  assert.ok(featured.length >= 1 && featured.every(id => ['finial', 'eaves', 'imperial-ramp'].includes(id)))
  assert.equal(initial.hotspotCount, 8)
  assert.equal(initial.triangles, 63648)
  assert.equal(initial.calls, 70)
  assert.equal(await evaluate('arFixture.nativeStreams.length'), 1)
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.ar-hint-touch')).display"), 'inline')
  await screenshot('01-mobile-front')
  console.log('Chrome fake camera + real MindAR acquired qiniandian-v2.glb', initial)
  if (mode === '--phase3') {
    const report = await testPhaseThree({ send, evaluate, until, phase, navigate, click, open, close,
      screenshot, initial, dropHd: value => { dropDetailModel = value }, dropAr: value => { dropPreferredModel = value } })
    assert.deepEqual(browserErrors, [], 'Uncaught browser errors')
    await writeFile(join(output, 'results.json'), JSON.stringify(report, null, 2) + '\n')
    console.log(JSON.stringify(report, null, 2))
  } else if (mode === '--smoke') {
    await close()
    await until('globalThis._tfengine.memory().numTensors === 0', 'MindAR instance tensors disposed')
    console.log('Camera tracks stopped and tracker tensors disposed after closing')
  } else {
    const report = await runInteractions({ send, evaluate, until, phase, navigate, click, open, close, screenshot, initial })
    assert.deepEqual(browserErrors, [], 'Uncaught browser errors')
    await writeFile(join(output, 'results.json'), JSON.stringify(report, null, 2) + '\n')
    console.log(JSON.stringify(report, null, 2))
  }
} finally {
  socket?.close()
  chrome.kill()
  await vite.close()
}
