const DRAG_THRESHOLD = 6
const PINCH_THRESHOLD = 8
const TAP_TIME = 300
const TAP_DISTANCE = 28

export function useArGestures(element, handlers) {
  const lifetime = new AbortController()
  const pointers = new Map()
  let enabled = false
  let gesture
  let lastTap
  let lastTouchAt = -Infinity

  function pinchDistance() {
    const [a, b] = pointers.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  function rebase(time, allowTap = false, marker) {
    gesture = undefined
    if (pointers.size === 1) {
      const { x, y, panning } = pointers.values().next().value
      gesture = { x, y, time, startedAt: time, allowTap, marker, panning, dragging: false, speed: 0 }
    } else if (pointers.size === 2) {
      const [a, b] = pointers.values()
      gesture = { distance: pinchDistance(), scale: handlers.currentScale(), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    }
  }

  function release(id) {
    if (element.hasPointerCapture(id)) element.releasePointerCapture(id)
  }

  function cancel() {
    const ids = [...pointers.keys()]
    pointers.clear()
    gesture = undefined
    lastTap = undefined
    ids.forEach(release)
    handlers.stopMotion()
  }

  function pointerDown(event) {
    if (!enabled || event.defaultPrevented || pointers.has(event.pointerId)) return
    const panning = Boolean(handlers.pan && (event.button === 2 || event.shiftKey))
    if (event.button !== 0 && !panning) return
    handlers.stopMotion()
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, panning })
    element.setPointerCapture(event.pointerId)
    if (event.pointerType !== 'mouse') lastTouchAt = event.timeStamp
    if (pointers.size > 1) lastTap = undefined
    const marker = !panning && pointers.size === 1 ? event.target.closest?.('[data-ar-hotspot]') : null
    rebase(event.timeStamp, pointers.size === 1 && event.pointerType !== 'mouse', marker)
  }

  function pointerMove(event) {
    const pointer = pointers.get(event.pointerId)
    if (!pointer) return
    pointer.x = event.clientX
    pointer.y = event.clientY
    if (pointers.size === 2) {
      const distance = pinchDistance()
      if (gesture.distance < PINCH_THRESHOLD) {
        if (distance >= PINCH_THRESHOLD) rebase(event.timeStamp)
        return
      }
      handlers.setScale(gesture.scale * distance / gesture.distance)
      if (handlers.pan) {
        const [a, b] = pointers.values()
        const x = (a.x + b.x) / 2
        const y = (a.y + b.y) / 2
        handlers.pan(x - gesture.x, y - gesture.y)
        gesture.x = x
        gesture.y = y
      }
    } else if (pointers.size === 1) {
      const dx = pointer.x - gesture.x
      const dy = pointer.y - gesture.y
      if (!gesture.dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      let yawDelta = 0
      if (gesture.panning) handlers.pan(dx, dy)
      else yawDelta = handlers.rotate(dx, dy)
      const speed = yawDelta * 1000 / Math.max(8, event.timeStamp - gesture.time)
      gesture.speed = gesture.dragging ? gesture.speed * .34 + speed * .66 : speed
      gesture.dragging = true
      gesture.x = pointer.x
      gesture.y = pointer.y
      gesture.time = event.timeStamp
      lastTap = undefined
    }
  }

  function pointerUp(event) {
    if (!pointers.has(event.pointerId)) return
    if (pointers.size === 1 && gesture.dragging && event.timeStamp - gesture.time <= 90) {
      handlers.startMotion(gesture.speed)
    } else if (pointers.size === 1 && !gesture.dragging
      && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < DRAG_THRESHOLD) {
      if (gesture.marker) {
        if (gesture.marker.isConnected && !gesture.marker.hidden) handlers.select?.(gesture.marker.dataset.arHotspot)
        lastTap = undefined
      } else if (gesture.allowTap && event.timeStamp - gesture.startedAt <= TAP_TIME) {
        const tap = { x: event.clientX, y: event.clientY, time: event.timeStamp }
        if (lastTap && tap.time - lastTap.time <= TAP_TIME
          && Math.hypot(tap.x - lastTap.x, tap.y - lastTap.y) <= TAP_DISTANCE) {
          handlers.doubleTap(tap.x, tap.y)
          lastTap = undefined
        } else {
          lastTap = tap
        }
      }
    }
    if (event.pointerType !== 'mouse') lastTouchAt = event.timeStamp
    pointers.delete(event.pointerId)
    release(event.pointerId)
    rebase(event.timeStamp)
  }

  function pointerInterrupted(event) {
    if (!pointers.delete(event.pointerId)) return
    release(event.pointerId)
    lastTap = undefined
    handlers.stopMotion()
    rebase(event.timeStamp)
  }

  function wheel(event) {
    if (!enabled) return
    event.preventDefault()
    if (pointers.size) return
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1
    const pixels = Math.max(-160, Math.min(160, event.deltaY * unit))
    handlers.stopMotion()
    handlers.setScale(handlers.currentScale() * Math.exp(-pixels * .0025))
  }

  function doubleClick(event) {
    if (!enabled || event.button !== 0) return
    event.preventDefault()
    if (event.target.closest?.('[data-ar-hotspot]')) return
    if (event.sourceCapabilities?.firesTouchEvents || event.timeStamp - lastTouchAt < 450) return
    handlers.doubleTap(event.clientX, event.clientY)
  }

  const { signal } = lifetime
  element.addEventListener('pointerdown', pointerDown, { signal })
  element.addEventListener('pointermove', pointerMove, { signal })
  element.addEventListener('pointerup', pointerUp, { signal })
  element.addEventListener('pointercancel', pointerInterrupted, { signal })
  element.addEventListener('lostpointercapture', pointerInterrupted, { signal })
  element.addEventListener('wheel', wheel, { signal, passive: false })
  element.addEventListener('dblclick', doubleClick, { signal })
  if (handlers.pan) element.addEventListener('contextmenu', event => event.preventDefault(), { signal })
  return {
    setEnabled(value) {
      if (enabled && !value) cancel()
      enabled = value
    },
    cancel,
    dispose() {
      lifetime.abort()
      cancel()
    },
  }
}
