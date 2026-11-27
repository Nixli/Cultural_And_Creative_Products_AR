import { Box3, Group, Matrix4, Quaternion, Vector3 } from 'three'
import { createModelPose, modelPresentationAngle } from './model-pose.js'
const BASE_FRAME = { side: .88, top: .76, bottom: .69 }
const DETAIL_FRAME = { side: 2.1, top: 1.85, bottom: 1.85 }

function centeredCorners(box, center) {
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

// Solve each clip-space inequality for a uniform scale about the tracked center.
function fitModel(matrix, corners, maximum, frame) {
  const m = matrix.elements
  const centerX = m[12], centerY = m[13], centerW = m[15]
  const left = frame.side * centerW + centerX, right = frame.side * centerW - centerX
  const top = frame.top * centerW - centerY, bottom = frame.bottom * centerW + centerY
  const near = centerW - 15
  if (Math.min(left, right, top, bottom, near) <= 0) return 0

  let scale = maximum
  for (const [x, y, z] of corners) {
    const dx = x * m[0] + y * m[4] + z * m[8]
    const dy = x * m[1] + y * m[5] + z * m[9]
    const dw = x * m[3] + y * m[7] + z * m[11]
    scale = constrain(left, -dx - frame.side * dw, scale)
    scale = constrain(right, dx - frame.side * dw, scale)
    scale = constrain(top, dy - frame.top * dw, scale)
    scale = constrain(bottom, -dy - frame.bottom * dw, scale)
    scale = constrain(near, -dw, scale)
  }
  return scale * .98
}

export function createArModelTransform(model, options, initial) {
  const presentation = new Group()
  presentation.name = 'AR Presentation'
  const interaction = new Group()
  interaction.name = 'AR User Interaction'
  const bounds = new Box3().setFromObject(model)
  const center = bounds.getCenter(new Vector3())
  const dimensions = bounds.getSize(new Vector3())
  const corners = centeredCorners(bounds, center)
  const largest = Math.max(dimensions.x, dimensions.y, dimensions.z)
  if (!(largest > 0 && Number.isFinite(largest))) throw new Error('Invalid AR model bounds')
  const maximum = .92 / largest
  model.position.sub(center)
  interaction.add(model)
  presentation.add(interaction)
  presentation.visible = false

  const anchorRotation = new Quaternion()
  const projected = new Matrix4()
  const userRotation = new Matrix4()
  const front = modelPresentationAngle(options)
  const initialPose = initial ?? { yaw: 0, pitch: 0, scale: options.initialArScale ?? options.defaultScale }
  const pose = createModelPose(interaction, options, initialPose)
  let baseScale = 0
  let needsFit = false

  function suspend() {
    pose.stopMotion()
    presentation.visible = false
    baseScale = 0
    needsFit = false
  }

  function fit(anchor, camera, dt, reducedMotion) {
    anchor.getWorldQuaternion(anchorRotation)
    presentation.quaternion.copy(anchorRotation).invert().multiply(front)
    presentation.scale.setScalar(1)
    presentation.updateWorldMatrix(false, false)
    projected.multiplyMatrices(camera.projectionMatrix, presentation.matrixWorld)
    const limit = fitModel(projected, corners, maximum, BASE_FRAME)
    const threshold = options.enabled && !presentation.visible ? .095 : .08
    if (limit <= threshold) {
      suspend()
      return false
    }

    baseScale = !baseScale || baseScale >= limit || reducedMotion
      ? limit
      : baseScale + (limit - baseScale) * (1 - Math.exp(-15 * dt))
    needsFit = limit - baseScale > .0005

    let fitScale = baseScale
    const userScale = pose.userScale
    if (interaction.rotation.x || interaction.rotation.y || userScale !== 1) {
      userRotation.makeRotationFromQuaternion(interaction.quaternion)
      projected.multiply(userRotation)
      const requestedScale = baseScale * userScale
      const safeScale = fitModel(projected, corners, Infinity, DETAIL_FRAME)
      fitScale = Math.min(requestedScale, safeScale) / userScale
    }
    presentation.scale.setScalar(fitScale)
    presentation.visible = fitScale > 0
    return presentation.visible
  }

  function containsPoint(x, y) {
    if (!presentation.visible) return false
    const m = projected.elements
    const scale = presentation.scale.x * pose.userScale
    let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity
    for (const [cx, cy, cz] of corners) {
      const w = m[15] + scale * (cx * m[3] + cy * m[7] + cz * m[11])
      const screenX = (m[12] + scale * (cx * m[0] + cy * m[4] + cz * m[8])) / w
      const screenY = (m[13] + scale * (cx * m[1] + cy * m[5] + cz * m[9])) / w
      left = Math.min(left, screenX)
      right = Math.max(right, screenX)
      top = Math.max(top, screenY)
      bottom = Math.min(bottom, screenY)
    }
    return x >= left && x <= right && y >= bottom && y <= top
  }

  return {
    ...pose,
    presentation,
    get userScale() { return pose.userScale },
    get animating() { return pose.animating || needsFit },
    suspend, fit, containsPoint,
  }
}
