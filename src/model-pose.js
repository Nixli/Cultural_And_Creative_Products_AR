import { Euler, Quaternion } from 'three'

const TURN = 2 * Math.PI
const RAD = Math.PI / 180
const DRAG = 9
export const FOCUS_SECONDS = .52
const presentationYaw = options => (options.presentationYawDegrees ?? (-.25 / RAD)) * RAD
const presentationPitch = options => (options.presentationPitchDegrees ?? (.39 / RAD)) * RAD

export function modelPresentationAngle(options) {
  return new Quaternion().setFromEuler(new Euler(presentationPitch(options), presentationYaw(options), 0, 'YXZ'))
}
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
export const wrapAngle = angle => angle - TURN * Math.round(angle / TURN)
export const smoothStep = progress => progress * progress * (3 - 2 * progress)

export function createModelPose(group, options, initial, scaleModel = true) {
  const minPitch = options.minPitchDegrees * RAD
  const maxPitch = options.maxPitchDegrees * RAD
  let yaw = 0, pitch = 0, scale = options.defaultScale, yawSpeed = 0, tween

  function apply() {
    // Fixed presentation-space pitch after the model-local vertical yaw.
    group.rotation.set(pitch, yaw, 0, 'XYZ')
    if (scaleModel) group.scale.setScalar(scale)
  }

  function setPose(pose) {
    yaw = wrapAngle(pose.yaw)
    pitch = clamp(pose.pitch, minPitch, maxPitch)
    scale = clamp(pose.scale, options.minScale, options.maxScale)
    apply()
  }

  function stopMotion() {
    yawSpeed = 0
    tween = undefined
  }

  function reset() {
    stopMotion()
    setPose({ yaw: 0, pitch: 0, scale: options.defaultScale })
    return scale
  }

  if (initial) setPose(initial)

  return {
    get userScale() { return scale },
    get animating() { return yawSpeed !== 0 || Boolean(tween) },
    getPose: () => ({ yaw, pitch, scale }),
    rotate(dx, dy, width, height) {
      const delta = dx / width * TURN * options.rotationSensitivity
      setPose({ yaw: yaw + delta, pitch: pitch + dy / height * Math.PI * options.rotationSensitivity, scale })
      return delta
    },
    setScale(value) {
      scale = clamp(value, options.minScale, options.maxScale)
      if (scaleModel) group.scale.setScalar(scale)
      return scale
    },
    startMotion(speed) {
      yawSpeed = options.damping && Math.abs(speed) >= .15 ? clamp(speed, -2.4, 2.4) : 0
    },
    stopMotion,
    focus(config, reduced) {
      stopMotion()
      // The camera sees the front from +Z. Rotate the model opposite the survey azimuth.
      const target = {
        yaw: -presentationYaw(options) - config.azimuthDegrees * RAD,
        pitch: clamp(config.elevationDegrees * RAD - presentationPitch(options), minPitch, maxPitch),
        scale: clamp(config.scale, options.minScale, options.maxScale),
      }
      if (reduced) setPose(target)
      else tween = { start: { yaw, pitch, scale }, target, offset: wrapAngle(target.yaw - yaw), elapsed: 0 }
    },
    advance(dt, reduced = false) {
      if (tween) {
        const { start, target, offset } = tween
        tween.elapsed += dt
        const progress = reduced ? 1 : Math.min(1, tween.elapsed / FOCUS_SECONDS)
        const t = smoothStep(progress)
        setPose({
          yaw: start.yaw + offset * t,
          pitch: start.pitch + (target.pitch - start.pitch) * t,
          scale: start.scale + (target.scale - start.scale) * t,
        })
        if (progress === 1) tween = undefined
      } else if (yawSpeed) {
        if (reduced) return stopMotion()
        const decay = Math.exp(-DRAG * dt)
        yaw = wrapAngle(yaw + yawSpeed * (1 - decay) / DRAG)
        yawSpeed *= decay
        if (Math.abs(yawSpeed) < .04) stopMotion()
        apply()
      }
    },
    reset,
  }
}
