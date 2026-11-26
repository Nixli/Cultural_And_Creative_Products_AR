import { computed, ref, shallowRef } from 'vue'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const interpolate = (from, to, t) => from.map((value, index) => value + (to[index] - value) * t)
const centered = ([x, y], width, height) => [x - width / 2, y - height / 2, width, height]

export function useSvgCamera(theme, illustration, reducedMotion) {
  const viewport = shallowRef({ width: 1200, height: 590 })
  const aspect = computed(() => viewport.value.width / viewport.value.height)
  const overview = computed(() => {
    const height = Math.max(theme.overviewHeight ?? 590, (theme.overviewWidth ?? 0) / aspect.value)
    return centered(theme.overviewCenter ?? [600, 295], height * aspect.value, height)
  })
  const camera = shallowRef(overview.value)
  const animationBase = shallowRef(null)
  const moving = ref(false)
  const viewBox = computed(() => (animationBase.value ?? camera.value).join(' '))
  const maxZoom = computed(() => theme.exploration?.maxZoom ?? 5)
  const zoom = computed(() => overview.value[2] / camera.value[2])
  let transition, pendingView, inputFrame

  function hotspotView(spot) {
    const height = Math.max(590 / spot.zoom, overview.value[3] / maxZoom.value)
    return centered(spot.focus, height * aspect.value, height)
  }

  function constrain([x, y, width, height]) {
    const [fullX, fullY, fullWidth, fullHeight] = overview.value
    const [left, top, right, bottom] = theme.exploration?.bounds ?? [0, 0, 1200, 590]
    const minX = Math.min(left, fullX)
    const minY = Math.min(top, fullY)
    const maxX = Math.max(right, fullX + fullWidth) - width
    const maxY = Math.max(bottom, fullY + fullHeight) - height
    const origin = [clamp(x, minX, maxX), clamp(y, minY, maxY)]
    let closest = origin
    let bestDistance = Infinity

    // Keep a portion of at least one architectural region in view, even in tall crops.
    for (const [areaLeft, areaTop, areaRight, areaBottom] of theme.exploration?.keepInView ?? []) {
      const overlapX = Math.min(width, areaRight - areaLeft) * .3
      const overlapY = Math.min(height, areaBottom - areaTop) * .3
      const lowX = Math.max(minX, areaLeft + overlapX - width)
      const lowY = Math.max(minY, areaTop + overlapY - height)
      const highX = Math.min(maxX, areaRight - overlapX)
      const highY = Math.min(maxY, areaBottom - overlapY)
      if (lowX > highX || lowY > highY) continue
      const nx = clamp(origin[0], lowX, highX)
      const ny = clamp(origin[1], lowY, highY)
      const distance = (nx - origin[0]) ** 2 + (ny - origin[1]) ** 2
      if (distance < bestDistance) {
        closest = [nx, ny]
        bestDistance = distance
      }
      if (distance === 0) break
    }
    return [...closest, width, height]
  }

  function flushInput() {
    cancelAnimationFrame(inputFrame)
    inputFrame = undefined
    if (!pendingView) return
    camera.value = pendingView
    pendingView = undefined
  }

  function transform(from, to, factor = 1) {
    const [x, y, width, height] = pendingView ?? camera.value
    const fullWidth = overview.value[2]
    const nextWidth = clamp(width / factor, fullWidth / maxZoom.value, fullWidth)
    const nextHeight = nextWidth / aspect.value
    pendingView = constrain([
      x + from[0] * width - to[0] * nextWidth,
      y + from[1] * height - to[1] * nextHeight,
      nextWidth, nextHeight,
    ])
    inputFrame ??= requestAnimationFrame(flushInput)
  }

  function stop() {
    flushInput()
    if (!transition) return
    const { player, start, end, frame } = transition
    transition = undefined
    cancelAnimationFrame(frame)
    if (player) {
      const progress = player.effect.getComputedTiming().progress ?? 0
      // CSS interpolates the scale in screen space. Recover the equivalent viewBox.
      const viewProgress = progress * start[2] / ((1 - progress) * end[2] + progress * start[2])
      camera.value = interpolate(start, end, viewProgress)
      player.cancel()
    }
    animationBase.value = null
    moving.value = false
  }

  function moveDetailedScene(run, finish, duration) {
    const { start, end } = run
    const left = Math.min(start[0], end[0])
    const top = Math.min(start[1], end[1])
    const width = Math.max(start[0] + start[2], end[0] + end[2]) - left
    const height = Math.max(start[1] + start[3], end[1] + end[3]) - top
    const baseWidth = Math.max(width, height * aspect.value)
    const { clientWidth, clientHeight } = illustration.value

    function transformFor(view) {
      const x = (left - view[0]) * clientWidth / view[2]
      const y = (top - view[1]) * clientHeight / view[3]
      return 'translate(' + x + 'px, ' + y + 'px) scale(' + baseWidth / view[2] + ')'
    }

    // Composite over a viewBox covering both views, then commit a sharp destination.
    animationBase.value = [left, top, baseWidth, baseWidth / aspect.value]
    run.player = illustration.value.animate(
      [{ transform: transformFor(start) }, { transform: transformFor(end) }],
      { duration, easing: 'ease-in-out', fill: 'both' },
    )
    run.player.onfinish = finish
  }

  function moveTo(end, duration, onDone) {
    stop()
    const start = camera.value
    if (reducedMotion.matches || start.every((value, i) => Math.abs(value - end[i]) < .001)) {
      camera.value = end
      onDone?.()
      return
    }

    const run = { start, end }
    transition = run
    moving.value = true
    function finish() {
      if (transition !== run) return
      transition = undefined
      camera.value = end
      animationBase.value = null
      moving.value = false
      run.player?.cancel()
      onDone?.()
    }

    if (theme.detailedSvg && illustration.value?.animate) {
      moveDetailedScene(run, finish, duration)
      return
    }
    const started = performance.now()
    function step(now) {
      if (transition !== run) return
      const t = Math.min((now - started) / duration, 1)
      if (t === 1) {
        finish()
        return
      }
      camera.value = interpolate(start, end, (1 - Math.cos(t * Math.PI)) / 2)
      run.frame = requestAnimationFrame(step)
    }
    run.frame = requestAnimationFrame(step)
  }

  function resize(width, height, mode, hotspot) {
    if (!width || !height || (width === viewport.value.width && height === viewport.value.height)) return
    stop()
    const [x, y, oldWidth, oldHeight] = camera.value
    const previousZoom = zoom.value
    viewport.value = { width, height }
    if (mode === 'free') {
      const fullWidth = overview.value[2]
      const nextWidth = fullWidth / clamp(previousZoom, 1, maxZoom.value)
      camera.value = constrain(centered([x + oldWidth / 2, y + oldHeight / 2], nextWidth, nextWidth / aspect.value))
    } else {
      camera.value = mode === 'hotspot' && hotspot ? hotspotView(hotspot) : overview.value
    }
  }

  function markerPosition([x, y]) {
    const [left, top, width, height] = camera.value
    return [(x - left) / width * 100, (y - top) / height * 100]
  }

  return { viewBox, overview, hotspotView, zoom, maxZoom, moving, moveTo, stop, transform, flushInput, resize, markerPosition }
}

