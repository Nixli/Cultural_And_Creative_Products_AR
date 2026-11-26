import { ref } from 'vue'

const dragThreshold = 5
const doubleTapDelay = 320
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
const point = event => [event.clientX, event.clientY]
const onControl = event => event.target.closest?.('button, a, [data-scene-control]')

export function useSvgGestures(frame, { begin, transform, flushInput }) {
  const pointers = new Map()
  const interacting = ref(false)
  const dragging = ref(false)
  let bounds, downAt, markerStart, lastTap, lastTouchZoom = -Infinity, idleTimer

  function measure() {
    const el = frame.value
    const rect = el.getBoundingClientRect()
    return {
      x: rect.left + el.clientLeft, y: rect.top + el.clientTop,
      width: el.clientWidth, height: el.clientHeight,
    }
  }

  function fraction([x, y], rect) {
    return [(x - rect.x) / rect.width, (y - rect.y) / rect.height]
  }

  function refreshActivity() {
    interacting.value = true
    clearTimeout(idleTimer)
    idleTimer = setTimeout(() => {
      interacting.value = dragging.value
    }, 140)
  }

  function zoomAt(event, factor) {
    const at = fraction(point(event), measure())
    begin()
    transform(at, at, factor)
    refreshActivity()
  }

  function startDrag() {
    if (dragging.value) return
    begin()
    dragging.value = true
    interacting.value = true
    lastTap = undefined
  }

  function pointerdown(event) {
    const control = onControl(event)
    const touchMarker = event.pointerType === 'touch' && control?.classList.contains('marker')
    if (event.button !== 0 || (control && !touchMarker) || pointers.size === 2) return
    if (pointers.size && event.pointerType !== 'touch') return
    const at = point(event)
    if (!pointers.size) {
      bounds = measure()
      downAt = at
      markerStart = touchMarker ? event.pointerId : undefined
    }
    pointers.set(event.pointerId, at)
    if (pointers.size === 2) {
      // A finger may land on a marker during a pinch. Keep single taps on it intact.
      for (const id of pointers.keys()) frame.value.setPointerCapture(id)
      startDrag()
    } else if (!touchMarker) {
      frame.value.setPointerCapture(event.pointerId)
    }
  }

  function pointermove(event) {
    if (!pointers.has(event.pointerId)) return
    const at = point(event)
    if (pointers.size === 2) {
      const [a, b] = pointers.values()
      pointers.set(event.pointerId, at)
      const [nextA, nextB] = pointers.values()
      const span = Math.max(1, distance(a, b))
      const nextSpan = Math.max(1, distance(nextA, nextB))
      transform(fraction(midpoint(a, b), bounds), fraction(midpoint(nextA, nextB), bounds), nextSpan / span)
      return
    }
    if (!dragging.value && distance(downAt, at) < dragThreshold) return
    if (!dragging.value && markerStart === event.pointerId) {
      if (!frame.value.hasPointerCapture(event.pointerId)) frame.value.setPointerCapture(event.pointerId)
      return
    }
    const from = dragging.value ? pointers.get(event.pointerId) : downAt
    startDrag()
    pointers.set(event.pointerId, at)
    transform(fraction(from, bounds), fraction(at, bounds))
  }

  function release(id) {
    const el = frame.value
    if (el?.hasPointerCapture(id)) el.releasePointerCapture(id)
  }

  function finishPointer(event, cancelled = false) {
    if (!pointers.delete(event.pointerId)) return
    release(event.pointerId)
    if (pointers.size) {
      downAt = pointers.values().next().value
      return
    }
    flushInput()
    const wasDragging = dragging.value
    dragging.value = false
    interacting.value = false
    if (cancelled) lastTap = undefined
    const startedOnMarker = markerStart === event.pointerId
    markerStart = undefined
    if (cancelled || wasDragging || startedOnMarker || event.pointerType !== 'touch') return

    const at = point(event)
    if (distance(downAt, at) > dragThreshold) return
    const now = performance.now()
    if (lastTap && now - lastTap.time <= doubleTapDelay && distance(lastTap.at, at) <= 28) {
      lastTap = undefined
      lastTouchZoom = now
      zoomAt(event, 1.65)
    } else {
      lastTap = { at, time: now }
    }
  }

  function wheel(event) {
    if (onControl(event)?.closest('[data-scene-control]') || !event.deltaY) return
    event.preventDefault()
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? frame.value.clientHeight : 1
    const delta = Math.max(-350, Math.min(350, event.deltaY * units))
    zoomAt(event, 2 ** (-delta / 350))
  }

  function dblclick(event) {
    if (event.button !== 0 || onControl(event)) return
    event.preventDefault()
    if (event.sourceCapabilities?.firesTouchEvents || performance.now() - lastTouchZoom < doubleTapDelay) return
    zoomAt(event, 1.65)
  }

  function cancel() {
    const ids = [...pointers.keys()]
    pointers.clear()
    ids.forEach(release)
    markerStart = undefined
    clearTimeout(idleTimer)
    lastTap = undefined
    dragging.value = false
    interacting.value = false
    flushInput()
  }

  return {
    interacting, dragging, cancel,
    events: {
      pointerdown, pointermove, wheel, dblclick,
      pointerup: finishPointer,
      pointercancel: event => finishPointer(event, true),
      lostpointercapture: event => {
        if (event.target === frame.value || !frame.value?.hasPointerCapture(event.pointerId)) finishPointer(event, true)
      },
    },
  }
}

