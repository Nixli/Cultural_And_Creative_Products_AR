import assert from 'node:assert/strict'
import test from 'node:test'
import { BoxGeometry, Group, Mesh, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { createArModelTransform } from '../../src/ar-model-transform.js'
import { themes } from '../../src/themes.js'

const settings = themes.qiniandian.arInteraction
const radians = Math.PI / 180
const close = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`)

function setup(options = settings, initial) {
  const model = new Group()
  const mesh = new Mesh(new BoxGeometry(1, .4, .96))
  mesh.position.y = .2
  const hotspot = new Group()
  hotspot.position.set(0, .3, .2)
  model.add(mesh, hotspot)
  const transform = createArModelTransform(model, options, initial)
  const anchor = new Group()
  anchor.position.z = -615
  anchor.scale.setScalar(350)
  anchor.add(transform.presentation)
  const camera = new PerspectiveCamera(45, .52, 10, 100000)
  const user = transform.presentation.children[0]
  function fit() {
    const visible = transform.fit(anchor, camera, 1 / 60, true)
    user.updateWorldMatrix(true, false)
    return visible
  }
  assert.ok(fit())
  return { transform, user, anchor, camera, model, hotspot, fit }
}

test('the first Qiniandian acquisition starts facing forward at 2.5×', () => {
  const { transform, user, anchor, fit } = setup()
  const expected = new Vector3(0, -Math.sin(10 * radians), Math.cos(10 * radians))
  assert.deepEqual(transform.getPose(), { yaw: 0, pitch: 0, scale: 2.5 })
  close(new Vector3(0, 0, 1).transformDirection(user.matrixWorld).distanceTo(expected), 0)
  anchor.rotation.set(.16, .24, .53)
  assert.ok(fit())
  close(new Vector3(0, 0, 1).transformDirection(user.matrixWorld).distanceTo(expected), 0)
  const saved = { yaw: .3, pitch: -.12, scale: 1.2 }
  assert.deepEqual(setup(settings, saved).transform.getPose(), saved)
})

test('one viewport width is one full revolution and multiple turns wrap continuously', () => {
  const { transform, user } = setup()
  const initial = user.quaternion.clone()
  transform.rotate(320, 0, 640, 480)
  close(user.quaternion.angleTo(initial), Math.PI)
  transform.rotate(321, 0, 640, 480)
  assert.ok(user.quaternion.angleTo(initial) < .01)
  for (let turn = 0; turn < 20; turn++) transform.rotate(640, 0, 640, 480)
  close(user.rotation.y, 2 * Math.PI / 640)
})

test('pitch is bounded and yaw preserves the tilted architectural axis', () => {
  const { transform, user } = setup()
  transform.rotate(0, 10000, 640, 480)
  close(user.rotation.x, 55 * radians)
  const up = new Vector3(0, 1, 0).applyQuaternion(user.quaternion)
  transform.rotate(160, 0, 640, 480)
  close(up.distanceTo(new Vector3(0, 1, 0).applyQuaternion(user.quaternion)), 0)
  transform.rotate(0, -10000, 640, 480)
  close(user.rotation.x, -20 * radians)
  close(user.rotation.z, 0)
})

test('anchor updates move the pivot and leave the user orientation and zoom intact', () => {
  const { transform, user, anchor, camera, hotspot, fit } = setup()
  transform.rotate(210, 31, 640, 480)
  transform.setScale(1.6)
  assert.ok(fit())
  const orientation = user.quaternion.clone()
  const worldAngle = user.getWorldQuaternion(new Quaternion())
  const initialPoint = hotspot.getWorldPosition(new Vector3())
  anchor.position.set(62, -10, -735)
  anchor.rotation.set(.16, .24, .53)
  assert.ok(fit())
  close(user.quaternion.angleTo(orientation), 0)
  close(user.getWorldQuaternion(new Quaternion()).angleTo(worldAngle), 0)
  close(user.getWorldPosition(new Vector3()).distanceTo(anchor.position), 0)
  assert.ok(hotspot.getWorldPosition(new Vector3()).distanceTo(initialPoint) > 30)
  assert.ok(transform.containsPoint(...new Vector3().copy(anchor.position).project(camera).toArray()))
  close(transform.userScale, 1.6)
})

test('zoom can pass the default frame while clip safety and recenter preserve user intent', () => {
  const { transform, user, anchor, fit } = setup()
  transform.reset()
  assert.ok(fit())
  const defaultSize = transform.presentation.scale.x
  assert.equal(transform.setScale(99), 2.5)
  assert.ok(fit())
  assert.ok(transform.presentation.scale.x * user.scale.x > defaultSize * 1.55)
  assert.equal(transform.setScale(-3), .6)
  assert.ok(fit())
  close(transform.presentation.scale.x * user.scale.x, defaultSize * .6)
  transform.setScale(2.1)
  transform.rotate(140, 15, 640, 480)
  const angle = user.quaternion.clone()
  anchor.position.x = 1000
  assert.equal(fit(), false)
  assert.equal(transform.presentation.visible, false)
  anchor.position.x = 0
  assert.ok(fit())
  close(transform.userScale, 2.1)
  close(user.quaternion.angleTo(angle), 0)
})

test('inertia is frame-rate independent and stops on suspension or reset', () => {
  const a = setup()
  const b = setup()
  a.transform.startMotion(2)
  b.transform.startMotion(2)
  for (let frame = 0; frame < 6; frame++) a.transform.advance(1 / 30)
  for (let frame = 0; frame < 12; frame++) b.transform.advance(1 / 60)
  close(a.user.rotation.y, b.user.rotation.y)
  a.transform.suspend()
  assert.equal(a.transform.animating, false)
  const suspended = a.user.rotation.y
  a.transform.advance(.25)
  close(a.user.rotation.y, suspended)
  b.transform.rotate(64, 30, 640, 480)
  b.transform.setScale(1.6)
  b.transform.reset()
  close(b.user.quaternion.angleTo(new Quaternion()), 0)
  close(b.transform.userScale, 1)
  assert.equal(b.transform.animating, false)
})

test('the neutral transform keeps the old non-interactive themes on their own models', () => {
  for (const id of ['daguanlou', 'hongyadong', 'huanghelou']) {
    assert.equal(themes[id].model, `/${id}/${id}.glb`)
    assert.equal(themes[id].arInteraction.enabled, false)
    const { user, transform } = setup(themes[id].arInteraction)
    assert.equal(user.scale.x, 1)
    assert.equal(transform.presentation.visible, true)
  }
})
