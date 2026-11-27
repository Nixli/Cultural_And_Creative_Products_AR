import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { Group } from 'three'
import { resolveHotspots } from '../../src/ar-hotspots.js'
import { createModelPose, FOCUS_SECONDS } from '../../src/model-pose.js'
import { themes } from '../../src/themes.js'

const theme = themes.qiniandian
const modelDirectory = new URL('../../public/qiniandian/', import.meta.url)

async function glbNodes(name) {
  const bytes = await readFile(new URL(name, modelDirectory))
  assert.equal(bytes.subarray(0, 4).toString(), 'glTF')
  const length = bytes.readUInt32LE(12)
  return JSON.parse(bytes.subarray(20, 20 + length)).nodes
}

test('the eight configured anchors and highlight nodes exist in both unchanged GLBs', async () => {
  const metadata = JSON.parse(await readFile(new URL('qiniandian-v2-hotspots.json', modelDirectory), 'utf8'))
  assert.equal(theme.hotspots.length, 3)
  assert.equal(theme.arSpots.length, 8)
  assert.ok(theme.hotspots.every(spot => theme.arSpots.includes(spot)))
  for (const filename of ['qiniandian-v2.glb', 'qiniandian-v2-hd.glb']) {
    const nodes = await glbNodes(filename)
    const map = new Map(nodes.map(node => [node.name, node]))
    for (const spot of theme.arSpots) {
      const { nodeName, highlightNodes } = spot.ar
      const anchor = map.get(nodeName)
      const recorded = metadata.hotspots.find(item => item.node === nodeName)
      assert.ok(anchor && recorded)
      assert.equal(anchor.mesh, undefined)
      assert.ok(anchor.translation.every((value, i) => Math.abs(value - recorded.localPosition[i]) < 1e-6))
      assert.ok(highlightNodes.every(name => map.has(name)))
    }
  }
})

test('missing or disabled hotspot nodes never become interactive', t => {
  const model = new Group()
  const landmark = new Group()
  landmark.name = theme.arSpots[0].ar.nodeName
  model.add(landmark)
  const warn = t.mock.method(console, 'warn', () => {})
  const active = resolveHotspots(model, theme.arSpots)
  assert.deepEqual(active.map(item => item.spot.id), ['finial'])
  assert.equal(warn.mock.callCount(), 7)
  assert.deepEqual(resolveHotspots(model, [{ ...theme.arSpots[0], ar: { ...theme.arSpots[0].ar, enabled: false } }]), [])
})

test('focus takes the shortest rotation across the wrap boundary and can be interrupted', () => {
  const model = new Group()
  const pose = createModelPose(model, theme.arInteraction, { yaw: -Math.PI + .05, pitch: 0, scale: 1 })
  pose.focus({ azimuthDegrees: -162.5, elevationDegrees: 24, scale: 1.5 }, false)
  pose.advance(FOCUS_SECONDS / 2)
  assert.ok(Math.abs(pose.getPose().yaw) > 3.0)
  assert.ok(pose.getPose().scale > 1 && pose.getPose().scale < 1.5)
  const stopped = pose.getPose()
  pose.stopMotion()
  pose.advance(1)
  assert.deepEqual(pose.getPose(), stopped)
  pose.focus({ azimuthDegrees: 0, elevationDegrees: 70, scale: 5 }, true)
  assert.equal(pose.getPose().yaw, .25)
  assert.equal(pose.getPose().scale, theme.arInteraction.maxScale)
  assert.equal(pose.animating, false)
})
