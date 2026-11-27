import assert from 'node:assert/strict'
import { setTimeout as sleep } from 'node:timers/promises'

const motionFeature = value => ({ features: [{ name: 'prefers-reduced-motion', value }] })
const named = label => `button[aria-label="${label}"]`
const marker = id => `[data-ar-hotspot="${id}"]:not([hidden])`
const approx = (a, b, tolerance = .035) => assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`)

export async function testPhaseThree({ send, evaluate, until, phase, navigate, click, open, close,
  screenshot, initial, dropHd, dropAr }) {
  const view = () => evaluate('arFixture.view')
  const ready = (condition, label) => until(`arFixture.view && (${condition}) && arFixture.view`, label)
  const visible = id => `document.querySelector('${marker(id)}')`
  const buttonText = text => evaluate(`[...document.querySelectorAll('.ar-dialog button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}).click()`)
  const touch = (type, touchPoints = []) => send('Input.dispatchTouchEvent', { type, touchPoints })
  const point = (x, y, id = 1) => ({ x, y, id })
  async function drag(x0, y0, x1, y1) {
    await touch('touchStart', [point(x0, y0)])
    await touch('touchMove', [point(x1, y1)])
    await touch('touchEnd')
  }
  async function tapMarker(id) {
    const { x, y } = await evaluate(`(() => {
      const rect = ${visible(id)}.getBoundingClientRect()
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
    })()`)
    await touch('touchStart', [point(x, y)])
    await touch('touchEnd')
  }
  const reset = async () => {
    await click(named('复位模型'))
    return ready('arFixture.view.yaw === 0 && arFixture.view.pitch === 0 && arFixture.view.zoom === 1', 'Reset view')
  }
  function marks() {
    return evaluate(`[...document.querySelectorAll('.ar-hotspots button:not([hidden])')].map(button => {
      const { x, y, width, height } = button.getBoundingClientRect()
      return { id: button.dataset.arHotspot, x: x+width/2, y: y+height/2, caption: button.dataset.caption }
    })`)
  }
  async function projectionMatches(id, nodeName) {
    const error = await evaluate(`(() => {
      const world = arFixture.scene.getObjectByName('${nodeName}').getWorldPosition(arFixture.camera.position.clone())
      world.project(arFixture.camera)
      const box = arFixture.renderer.domElement.getBoundingClientRect()
      const marker = ${visible(id)}.getBoundingClientRect()
      return Math.hypot(box.x + box.width*(1+world.x)/2-marker.x-marker.width/2,
        box.y+box.height*(1-world.y)/2-marker.y-marker.height/2)
    })()`)
    assert.ok(error < 1, 'Marker drift in CSS pixels: ' + error)
    return error
  }
  async function sampleStart() {
    await evaluate('arFixture.renderTimes = []; arFixture.hotspotTimes = []; arFixture.measure = true')
  }
  async function sampleEnd() {
    const { frames, durations } = await evaluate(`arFixture.measure = false;
      ({ frames: arFixture.renderTimes, durations: arFixture.hotspotTimes })`)
    const sorted = durations.slice().sort((a, b) => a - b)
    return {
      frames: frames.length,
      fps: Number(((frames.length - 1) * 1000 / (frames.at(-1) - frames[0])).toFixed(1)),
      hotspotMillisecondsMedian: Number(sorted[Math.floor(sorted.length / 2)].toFixed(2)),
      hotspotMillisecondsP95: Number(sorted[Math.floor((sorted.length - 1) * .95)].toFixed(2)),
      hotspotMillisecondsMax: Number(sorted.at(-1).toFixed(2)),
    }
  }

  await until(`Boolean(${visible('finial')})`, 'Initial projected finial')
  const initialMarkers = await marks()
  assert.ok(initialMarkers.length >= 1 && initialMarkers.length <= 3)
  assert.ok(initialMarkers.every(item => ['finial', 'eaves', 'imperial-ramp'].includes(item.id)))
  assert.ok(initialMarkers.filter(item => item.caption).length <= 3)
  for (const a of initialMarkers) {
    for (const b of initialMarkers.filter(item => item.id !== a.id)) {
      assert.ok(Math.abs(a.x - b.x) >= 39 || Math.abs(a.y - b.y) >= 39)
    }
  }
  const projectionErrors = [await projectionMatches('finial', 'hotspot_finial')]
  await sampleStart()
  await sleep(2100)
  const arPerformance = await sampleEnd()
  await click('[data-hotspot-toggle]')
  await until("document.querySelector('[data-hotspot-toggle]').dataset.hotspotMode === 'all'", 'All hotspots selected')
  await until("[...document.querySelectorAll('[data-ar-hotspot]:not([hidden])')].some(button => !['finial', 'eaves', 'imperial-ramp'].includes(button.dataset.arHotspot))", 'More hotspots displayed')
  await reset()
  await until("Boolean(document.querySelector('[data-ar-hotspot=finial]:not([hidden])'))", 'Finial after reset')
  await evaluate(`arFixture.scene.getObjectByName('GoldenFinial').traverse(node => {
    if (node.isMesh && !arFixture.originalFinial) { arFixture.originalFinial = node.material; arFixture.finialMesh = node }
  })`)
  await tapMarker('finial')
  await until("document.querySelector('.ar-detail h3')?.textContent === '鎏金宝顶'", 'Touch opens detail')
  assert.equal((await view()).yaw, 0)
  assert.equal(await evaluate('arFixture.finialMesh.material !== arFixture.originalFinial'), true)
  assert.equal(await evaluate('arFixture.finialMesh.material.emissiveIntensity'), .27)
  await send('Emulation.setEmulatedMedia', motionFeature('no-preference'))
  await buttonText('定位观察')
  await ready('arFixture.view.zoom > 1.03 && arFixture.view.zoom < 1.55', 'Animated focus')
  await touch('touchStart', [point(47, 183)])
  const interrupted = (await view()).zoom
  await sleep(620)
  approx((await view()).zoom, interrupted, .04)
  await touch('touchEnd')
  assert.ok((await view()).zoom < 1.6)
  await send('Emulation.setEmulatedMedia', motionFeature('reduce'))
  await buttonText('定位观察')
  const located = await ready('arFixture.view.zoom === 1.65', 'Reduced-motion focus')
  approx(located.yaw, -10 * Math.PI / 180)
  await screenshot('02-ar-detail')
  await click(named('关闭建筑详情'))
  assert.equal(await evaluate('arFixture.finialMesh.material === arFixture.originalFinial'), true)
  await reset()
  const finialMark = (await marks()).find(mark => mark.id === 'finial')
  await drag(finialMark.x, finialMark.y, finialMark.x + 59, finialMark.y)
  await ready('arFixture.view.yaw > .85', 'Dragging from a hotspot rotates the model')
  assert.equal(await evaluate("Boolean(document.querySelector('.ar-detail'))"), false)
  await reset()
  console.log('AR hotspot selection, highlight restore, focus and interruption verified')

  for (let i = 0; i < 3; i++) await click(named('放大模型'))
  await drag(88, 270, 88, 195)
  await until(`Boolean(${visible('plaque')})`, 'South plaque visible after zoom and pitch')
  projectionErrors.push(await projectionMatches('plaque', 'hotspot_plaque'))
  await screenshot('03-ar-plaquefront')
  await drag(39, 211, 235.5, 211)
  await ready('Math.abs(Math.abs(arFixture.view.yaw)-Math.PI)<.04', 'AR rear view')
  await until(`!${visible('plaque')}`, 'Plaque occluded by model on rear')
  await screenshot('04-ar-plaquerear')
  await drag(39, 211, 235.5, 211)
  await until(`Boolean(${visible('plaque')}) && Math.abs(arFixture.view.yaw)<.04`, 'Plaque returns after full turn')
  const oldPlaque = (await marks()).find(mark => mark.id === 'plaque')
  await touch('touchStart', [point(120, 216, 1), point(245, 216, 2)])
  await touch('touchMove', [point(138, 216, 1), point(225, 216, 2)])
  await touch('touchEnd')
  await ready('arFixture.view.zoom < 1.4', 'AR pinch after full turn')
  assert.equal(await evaluate("Boolean(document.querySelector('.ar-detail'))"), false)
  const newPlaque = (await marks()).find(mark => mark.id === 'plaque')
  if (newPlaque) assert.ok(Math.hypot(oldPlaque.x - newPlaque.x, oldPlaque.y - newPlaque.y) > 1)
  await click('[data-hotspot-toggle]')
  await until("!document.querySelector('.ar-hotspots button:not([hidden])')", 'Hide all hotspots')
  await click('[data-hotspot-toggle]')
  await until("document.querySelectorAll('.ar-hotspots button:not([hidden])').length > 0", 'Restore markers')
  await evaluate('arFixture.showTarget = false')
  await phase('scanning')
  assert.equal((await marks()).length, 0)
  await evaluate('arFixture.showTarget = true')
  await phase('tracked')
  await until("document.querySelectorAll('.ar-hotspots button:not([hidden])').length > 0", 'Hotspots restored after reacquisition')
  await reset()
  await drag(55, 215, 79, 226)
  await click(named('放大模型'))
  const saved = await ready('arFixture.view.yaw > .3 && arFixture.view.zoom === 1.2', 'Saved AR pose')
  const firstVisible = (await marks())[0].id
  const selectionLabel = await evaluate(`${visible(firstVisible)}.getAttribute('aria-label')`)
  await click(marker(firstVisible))
  await evaluate('arFixture.arContext = arFixture.renderer.getContext()')
  await buttonText('自由观赏')
  await phase('viewing')
  const free = await ready('arFixture.view.mode === "free" && arFixture.view.zoom === 1.2', 'Free viewer rendered inherited pose')
  approx(free.yaw, saved.yaw)
  approx(free.pitch, saved.pitch)
  await until('arFixture.arContext.isContextLost() && globalThis._tfengine.memory().numTensors === 0', 'AR graphics and MindAR resources released')
  assert.equal(await evaluate("document.querySelector('video').srcObject === null"), true)
  assert.equal(await evaluate('arFixture.streams.every(s=>s.getTracks().every(t=>t.readyState==="ended"))'), true)
  assert.equal(await evaluate("document.querySelectorAll('.ar-canvas').length"), 1)
  assert.equal(await evaluate('arFixture.loads.at(-1).cached'), true)
  assert.equal(await evaluate("document.querySelector('.ar-detail h3').textContent"), selectionLabel)
  await click(named('关闭建筑详情'))
  await screenshot('05-free-standard')
  console.log('AR to free viewer, pose transfer and camera/MindAR disposal verified')

  await reset()
  await sampleStart()
  const fullTurn = 2 * Math.PI
  for (let segment = 1; segment <= 5; segment++) {
    await touch('touchStart', [point(40, 205)])
    for (let step = 1; step <= 8; step++) {
      await touch('touchMove', [point(40 + 98.25 * step / 8, 205)])
      await sleep(15)
    }
    await touch('touchEnd')
    const yaw = segment * fullTurn / 4 - fullTurn * Math.round(segment / 4)
    await ready(`Math.abs(Math.abs(arFixture.view.yaw)-${Math.abs(yaw)})<.05`, 'Free viewer quarter turn ' + segment)
  }
  const freePerformance = await sampleEnd()
  await touch('touchStart', [point(140, 218, 1), point(249, 218, 2)])
  await touch('touchMove', [point(108, 230, 1), point(260, 230, 2)])
  await touch('touchEnd')
  await ready('arFixture.view.zoom > 1.3 && Math.abs(arFixture.view.camera[0]) > .012', 'Free pinch zoom and pan')
  await buttonText('祈年殿牌匾')
  await until("document.querySelector('.ar-detail h3')?.textContent === '祈年殿牌匾'", 'Free viewer hotspot detail')
  await buttonText('定位观察')
  await ready('arFixture.view.zoom === 1.65 && Math.abs(arFixture.view.yaw)<.02', 'Free viewer focus')
  await until(`Boolean(${visible('plaque')})`, 'Free focus centers visible plaque')
  projectionErrors.push(await projectionMatches('plaque', 'hotspot_plaque'))
  await screenshot('06-free-focus')
  await click(named('关闭建筑详情'))
  await reset()
  for (let i = 0; i < 6; i++) await click(named('放大模型'))
  await touch('touchStart', [point(35, 170, 1), point(120, 170, 2)])
  await touch('touchMove', [point(287, 170, 1), point(372, 170, 2)])
  await touch('touchEnd')
  await until(`(() => {
    const world = arFixture.scene.getObjectByName('hotspot_finial').getWorldPosition(arFixture.camera.position.clone())
    return Math.abs(world.project(arFixture.camera).x) > 1 && !${visible('finial')}
  })()`, 'Off-screen hotspot hidden')
  await reset()

  dropHd(true)
  await click('.ar-quality')
  await until("Boolean(document.querySelector('.ar-quality-note'))", 'HD fallback notice')
  const standardFallback = await ready('arFixture.view.version === "ar"', 'HD fallback renders standard model')
  assert.equal(standardFallback.triangles, initial.triangles)
  dropHd(false)
  await click('.ar-quality')
  await phase('viewing')
  const hd = await ready('arFixture.view.version === "hd"', 'HD GLB rendered')
  assert.equal(hd.hotspotCount, 8)
  assert.equal(hd.triangles, 197332)
  assert.equal(await evaluate('arFixture.loads.at(-1).cached'), false)
  await screenshot('07-free-hd')
  const renders = await evaluate('arFixture.setHidden(true); arFixture.renders')
  await sleep(250)
  assert.equal(await evaluate('arFixture.renders'), renders)
  await evaluate('arFixture.setHidden(false)')
  await until(`arFixture.renders>${renders}`, 'Free viewer redraw after visibility return')
  await send('Emulation.setDeviceMetricsOverride', { width: 760, height: 393, deviceScaleFactor: 1, mobile: true })
  await until("document.querySelector('.ar-canvas').width === 760", 'Free viewer landscape')
  await screenshot('08-free-landscape')
  await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 760, deviceScaleFactor: 1, mobile: true })
  await evaluate('arFixture.showTarget = false; arFixture.freeContext = arFixture.renderer.getContext()')
  await buttonText('返回 AR')
  await phase('scanning')
  assert.equal(await evaluate('arFixture.cameraRequests'), 2)
  await until('arFixture.freeContext.isContextLost()', 'Free graphics released on return')
  assert.equal((await marks()).length, 0)
  await evaluate('arFixture.showTarget = true')
  await phase('tracked')
  await ready('arFixture.view.version === "ar"', 'Returned to AR base GLB')
  assert.equal(await evaluate('arFixture.loads.at(-1).cached'), true)
  await buttonText('自由观赏')
  await phase('viewing')
  await ready('arFixture.view.mode === "free" && arFixture.view.version === "hd"', 'Second free switch restores HD preference')
  assert.equal(await evaluate('arFixture.loads.at(-1).cached'), true)
  await evaluate('arFixture.lastContext = arFixture.renderer.getContext()')
  await close()
  await until('arFixture.lastContext.isContextLost() && globalThis._tfengine.memory().numTensors === 0', 'Close released viewer resources')
  console.log('Free rotation, pan, pinch, focus, HD fallback, orientation and repeat switching verified')

  const loads = await evaluate('arFixture.loads.map(({url, cached, ms, bytes}) => ({url, cached, ms: Number(ms.toFixed(1)), bytes}))')
  dropAr(true)
  const legacy = await open()
  assert.equal(legacy.version, 'original')
  assert.equal(legacy.hotspotCount, 0)
  assert.equal((await marks()).length, 0)
  assert.equal(await evaluate("Boolean(document.querySelector('[data-hotspot-toggle]'))"), false)
  await close()
  dropAr(false)

  const otherThemes = []
  for (const id of ['daguanlou', 'hongyadong', 'huanghelou']) {
    await navigate(id)
    assert.equal(await evaluate("document.querySelectorAll('.hotspot-list button').length"), 3)
    assert.ok(await evaluate("document.querySelector('.scene-frame svg').getBoundingClientRect().width > 0"))
    const other = await open()
    assert.equal(other.hotspotCount, 0)
    await close()
    otherThemes.push({ id, triangles: other.triangles, drawCalls: other.calls })
  }
  return {
    device: 'Headless desktop Chrome, SwiftShader, real MindAR with synthetic camera input',
    initialMarkers: initialMarkers.map(mark => mark.id),
    maxProjectionErrorCssPx: Number(Math.max(...projectionErrors).toFixed(3)),
    ar: { triangles: initial.triangles, drawCalls: initial.calls, ...arPerformance },
    freeInputSample: freePerformance,
    hd: { triangles: hd.triangles, drawCalls: hd.calls },
    fallback: { missingArAnchors: legacy.hotspotCount, triangles: legacy.triangles, hdFallbackTriangles: standardFallback.triangles },
    loads, otherThemes,
  }
}
