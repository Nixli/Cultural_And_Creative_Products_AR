<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import HallArt from './HallArt.vue'
import PavilionArt from './PavilionArt.vue'
import HongyaArt from './HongyaArt.vue'
import Icon from './Icon.vue'

defineProps({ theme: { type: Object, required: true } })

const frame = ref(null)
const back = ref(null)
const detailTitle = ref(null)
const active = shallowRef(null)
const overview = ref(true)
const showing = ref(false)
const camera = shallowRef([0, 0, 1200, 590])
const aspect = ref(1200 / 590)
const viewBox = computed(() => camera.value.join(' '))
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let observer, animation, finishMove, trigger

function targetView() {
  const height = 590 / (active.value?.zoom ?? 1)
  const width = height * aspect.value
  const [x, y] = active.value?.focus ?? [600, 295]
  return [x - width / 2, y - height / 2, width, height]
}

function finishCamera() {
  animation = undefined
  const done = finishMove
  finishMove = undefined
  done?.()
}

function moveCamera(done) {
  cancelAnimationFrame(animation)
  finishMove = done
  const end = targetView()
  if (reducedMotion.matches) {
    camera.value = end
    finishCamera()
    return
  }
  const start = camera.value
  const startTime = performance.now()
  const duration = active.value ? 510 : 430
  function step(now) {
    const t = Math.min((now - startTime) / duration, 1)
    const eased = (1 - Math.cos(t * Math.PI)) / 2
    camera.value = start.map((value, i) => value + (end[i] - value) * eased)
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
    cancelAnimationFrame(animation)
    camera.value = targetView()
    finishCamera()
  })
  observer.observe(frame.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(animation)
})
</script>

<template>
  <section class="viewer" :aria-label="`${theme.title}全景与细节`" @keydown.esc="resetView">
    <div ref="frame" class="scene-frame">
      <svg class="scene-illustration" :viewBox="viewBox" role="img" :aria-label="theme.sceneLabel">
        <HallArt v-if="theme.id === 'qiniandian'" />
        <HongyaArt v-else-if="theme.id === 'hongyadong'" />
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
        <a class="text-link" :href="active.source" target="_blank" rel="noopener noreferrer">资料来源 · {{ active.sourceName }}</a>
      </article>
    </Transition>
  </section>
</template>
