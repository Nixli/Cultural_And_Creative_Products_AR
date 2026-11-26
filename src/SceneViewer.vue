<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import HallArt from './HallArt.vue'
import PavilionArt from './PavilionArt.vue'
import HongyaArt from './HongyaArt.vue'
import YellowCraneArt from './YellowCraneArt.vue'
import Icon from './Icon.vue'

const DaguanArt = defineAsyncComponent(() => import('./DaguanArt.vue'))
const props = defineProps({ theme: { type: Object, required: true } })

const frame = ref(null)
const illustration = ref(null)
const back = ref(null)
const detailTitle = ref(null)
const active = shallowRef(null)
const overview = ref(true)
const showing = ref(false)
const camera = shallowRef([0, 0, 1200, 590])
const aspect = ref(1200 / 590)
const viewBox = computed(() => camera.value.join(' '))
const compositing = ref(false)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let observer, animation, svgMove, finishMove, trigger

function targetView() {
  const height = active.value
    ? 590 / active.value.zoom
    : Math.max(props.theme.overviewHeight ?? 590, (props.theme.overviewWidth ?? 0) / aspect.value)
  const width = height * aspect.value
  const [x, y] = active.value?.focus ?? props.theme.overviewCenter ?? [600, 295]
  return [x - width / 2, y - height / 2, width, height]
}

function finishCamera() {
  animation = undefined
  const done = finishMove
  finishMove = undefined
  done?.()
}

function interpolateView(start, end, progress) {
  return start.map((value, index) => value + (end[index] - value) * progress)
}

function cancelMove() {
  cancelAnimationFrame(animation)
  if (!svgMove) return
  const { player, start, end } = svgMove
  const progress = player.effect.getComputedTiming().progress ?? 0
  const viewProgress = progress * start[2] / ((1 - progress) * end[2] + progress * start[2])
  camera.value = interpolateView(start, end, viewProgress)
  svgMove = undefined
  player.cancel()
  compositing.value = false
}

function moveDetailedScene(start, end, duration) {
  const left = Math.min(start[0], end[0])
  const top = Math.min(start[1], end[1])
  const width = Math.max(start[0] + start[2], end[0] + end[2]) - left
  const height = Math.max(start[1] + start[3], end[1] + end[3]) - top
  const baseWidth = Math.max(width, height * aspect.value)
  const base = [left, top, baseWidth, baseWidth / aspect.value]
  const { clientWidth, clientHeight } = illustration.value

  function transformFor(view) {
    const x = (base[0] - view[0]) * clientWidth / view[2]
    const y = (base[1] - view[1]) * clientHeight / view[3]
    return `translate(${x}px, ${y}px) scale(${base[2] / view[2]})`
  }

  // Composite the transition over a viewBox that covers both views, then commit
  // the destination viewBox so the final architectural detail is fully sharp.
  camera.value = base
  compositing.value = true
  const player = illustration.value.animate(
    [{ transform: transformFor(start) }, { transform: transformFor(end) }],
    { duration, easing: 'ease-in-out', fill: 'both' },
  )
  svgMove = { player, start, end }
  player.onfinish = () => {
    if (svgMove?.player !== player) return
    camera.value = end
    svgMove = undefined
    player.cancel()
    compositing.value = false
    finishCamera()
  }
}

function moveCamera(done) {
  cancelMove()
  finishMove = done
  const end = targetView()
  if (reducedMotion.matches) {
    camera.value = end
    finishCamera()
    return
  }
  const start = camera.value
  const duration = active.value ? 510 : 430
  if (props.theme.detailedSvg && illustration.value?.animate) {
    moveDetailedScene(start, end, duration)
    return
  }
  const startTime = performance.now()
  function step(now) {
    const t = Math.min((now - startTime) / duration, 1)
    const eased = (1 - Math.cos(t * Math.PI)) / 2
    camera.value = interpolateView(start, end, eased)
    if (t < 1) animation = requestAnimationFrame(step)
    else finishCamera()
  }
  animation = requestAnimationFrame(step)
}

function inspect(hotspot, event) {
  if (active.value?.id === hotspot.id) return
  trigger = event.currentTarget
  overview.value = false
  showing.value = false
  active.value = hotspot
  nextTick(() => back.value?.focus({ preventScroll: true }))
  moveCamera(() => {
    showing.value = true
    nextTick(() => {
      detailTitle.value?.focus({ preventScroll: true })
      detailTitle.value?.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' })
    })
  })
}

function resetView() {
  if (!active.value) return
  active.value = null
  showing.value = false
  const last = trigger
  moveCamera(() => {
    overview.value = true
    nextTick(() => last?.focus({ preventScroll: true }))
  })
}

function markerPosition([x, y]) {
  const [left, top, width, height] = camera.value
  return { left: (x - left) / width * 100 + '%', top: (y - top) / height * 100 + '%' }
}

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (!width || !height) return
    const ratio = width / height
    if (Math.abs(aspect.value - ratio) < .0001) return
    aspect.value = ratio
    cancelMove()
    camera.value = targetView()
    finishCamera()
  })
  observer.observe(frame.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  cancelMove()
})
</script>

<template>
  <section class="viewer" :data-theme="theme.id" :data-detailed-svg="theme.detailedSvg ? '' : null"
    :aria-label="`${theme.title}全景与细节`" @keydown.esc="resetView">
    <div ref="frame" class="scene-frame">
      <svg ref="illustration" class="scene-illustration" :class="{ 'scene-illustration-moving': compositing }"
        :viewBox="viewBox" role="img" :aria-label="theme.sceneLabel">
        <HallArt v-if="theme.id === 'qiniandian'" />
        <HongyaArt v-else-if="theme.id === 'hongyadong'" />
        <YellowCraneArt v-else-if="theme.id === 'huanghelou'" />
        <DaguanArt v-else-if="theme.id === 'daguanlou'" />
        <PavilionArt v-else :landmark="theme.id" />
      </svg>
      <div class="scene-texture" aria-hidden="true"></div>
      <div class="scene-top">
        <button v-if="active" ref="back" type="button" class="scene-caption scene-back" @click="resetView">
          <Icon name="close" /> 返回全景
        </button>
        <span v-else class="scene-caption">点击标记，近看细节</span>
      </div>
      <Transition>
        <div v-show="overview" :inert="!overview" class="markers">
          <button v-for="spot in theme.hotspots" :key="spot.id" type="button" class="marker"
            :class="'marker-' + spot.side" :style="markerPosition(spot.anchor)"
            :aria-label="'近看' + spot.label" @click="inspect(spot, $event)">
            <span class="marker-dot" aria-hidden="true"></span>
            <span class="marker-caption">{{ spot.label }}</span>
          </button>
        </div>
      </Transition>
    </div>

    <nav class="hotspot-list" :aria-label="`${theme.title}细节`">
      <button v-for="spot in theme.hotspots" :key="spot.id" type="button" :aria-pressed="active?.id === spot.id"
        @click="inspect(spot, $event)">
        <Icon :name="spot.icon"/> {{ spot.label }}
      </button>
    </nav>

    <Transition>
      <article v-if="active && showing" class="detail">
        <h2 ref="detailTitle" tabindex="-1">{{ active.label }}</h2>
        <p>{{ active.description }}</p>
        <details v-if="active.couplet" class="dgl-couplet-reading">
          <summary>阅读完整长联</summary>
          <h3>上联</h3>
          <p data-verse="upper">{{ active.couplet.upper }}</p>
          <h3>下联</h3>
          <p data-verse="lower">{{ active.couplet.lower }}</p>
          <p class="dgl-couplet-edition">清 · {{ active.couplet.author }}。{{ active.couplet.versionNote }}</p>
        </details>
        <a class="text-link" :href="active.source" target="_blank" rel="noopener noreferrer">资料来源 · {{ active.sourceName }}</a>
      </article>
    </Transition>
  </section>
</template>
