<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import HallArt from './HallArt.vue'
import PavilionArt from './PavilionArt.vue'
import HongyaArt from './HongyaArt.vue'
import YellowCraneArt from './YellowCraneArt.vue'
import Icon from './Icon.vue'
import { useSvgCamera } from './useSvgCamera.js'
import { useSvgGestures } from './useSvgGestures.js'

const DaguanArt = defineAsyncComponent(() => import('./DaguanArt.vue'))
const props = defineProps({ theme: { type: Object, required: true } })

const frame = ref(null)
const illustration = ref(null)
const back = ref(null)
const detailTitle = ref(null)
const active = shallowRef(null)
const showing = ref(false)
const mode = ref('overview')
const markersEnabled = ref(true)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const camera = useSvgCamera(props.theme, illustration, reducedMotion)
const { viewBox, zoom, maxZoom, moving } = camera
const gestures = useSvgGestures(frame, {
  begin: beginFree, transform: camera.transform, flushInput: camera.flushInput,
})
const { events, dragging, interacting } = gestures
const zoomText = computed(() => Number(zoom.value.toFixed(2)) + '×')
const markersVisible = computed(() => markersEnabled.value && !moving.value)
const visibleMarkers = computed(() => {
  if (!markersVisible.value) return []
  return props.theme.hotspots.flatMap(spot => {
    const [x, y] = camera.markerPosition(spot.anchor)
    if (x < 0 || x > 100 || y < 0 || y > 100) return []
    return [{ spot, style: { left: x + '%', top: y + '%' } }]
  })
})
let observer, lastWidth, lastHeight, trigger

function beginFree() {
  if (mode.value === 'free') return
  camera.stop()
  mode.value = 'free'
  markersEnabled.value = false
  if (!showing.value) active.value = null
}

function showDetail(spot) {
  showing.value = true
  nextTick(() => {
    if (mode.value !== 'hotspot' || active.value !== spot) return
    detailTitle.value?.focus({ preventScroll: true })
    detailTitle.value?.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' })
  })
}

function inspect(spot, event) {
  gestures.cancel()
  trigger = event.currentTarget
  mode.value = 'hotspot'
  markersEnabled.value = false
  showing.value = false
  active.value = spot
  if (trigger.classList.contains('marker')) {
    nextTick(() => {
      if (mode.value === 'hotspot' && active.value === spot && !showing.value) back.value?.focus({ preventScroll: true })
    })
  }
  camera.moveTo(camera.hotspotView(spot), 510, () => showDetail(spot))
}

function resetView(event) {
  gestures.cancel()
  const focusTarget = trigger?.classList.contains('marker')
    ? frame.value?.parentElement.querySelector('.hotspot-list [aria-pressed="true"]')
    : trigger
  const restoreFocus = event?.type === 'keydown'
  trigger = undefined
  active.value = null
  showing.value = false
  mode.value = 'overview'
  markersEnabled.value = true
  camera.moveTo(camera.overview.value, 430, () => {
    if (restoreFocus) nextTick(() => {
      if (mode.value === 'overview') (focusTarget ?? back.value)?.focus({ preventScroll: true })
    })
  })
}

function stepZoom(factor) {
  gestures.cancel()
  beginFree()
  const center = [.5, .5]
  camera.transform(center, center, factor)
}

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (!width || !height || (width === lastWidth && height === lastHeight)) return
    lastWidth = width
    lastHeight = height
    const pendingHotspot = mode.value === 'hotspot' && moving.value && active.value
    gestures.cancel()
    camera.resize(width, height, mode.value, active.value)
    if (pendingHotspot) showDetail(pendingHotspot)
  })
  observer.observe(frame.value)
  window.addEventListener('blur', gestures.cancel)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('blur', gestures.cancel)
  gestures.cancel()
  camera.stop()
})
</script>

<template>
  <section class="viewer" :data-theme="theme.id" :data-camera-mode="mode" :data-detailed-svg="theme.detailedSvg ? '' : null"
    :aria-label="`${theme.title}全景与细节`" @keydown.esc="resetView">
    <div ref="frame" class="scene-frame" :class="{ 'scene-dragging': dragging }" v-on="events">
      <svg ref="illustration" class="scene-illustration" :class="{ 'scene-illustration-moving': moving || interacting }"
        :viewBox="viewBox" role="img" :aria-label="theme.sceneLabel">
        <HallArt v-if="theme.id === 'qiniandian'" />
        <HongyaArt v-else-if="theme.id === 'hongyadong'" />
        <YellowCraneArt v-else-if="theme.id === 'huanghelou'" />
        <DaguanArt v-else-if="theme.id === 'daguanlou'" />
        <PavilionArt v-else :landmark="theme.id" />
      </svg>
      <div class="scene-texture" aria-hidden="true"></div>
      <div class="scene-top" aria-hidden="true">
        <span class="scene-caption">
          <span class="scene-hint-desktop">滚轮缩放 · 拖动探索</span>
          <span class="scene-hint-touch">双指缩放 · 拖动探索</span>
        </span>
      </div>
      <Transition>
        <div v-show="markersVisible" :inert="!markersVisible" class="markers">
          <button v-for="{ spot, style } in visibleMarkers" :key="spot.id" type="button" class="marker"
            :class="'marker-' + spot.side" :style="style"
            :aria-label="'近看' + spot.label" @click="inspect(spot, $event)">
            <span class="marker-dot" aria-hidden="true"></span>
            <span class="marker-caption">{{ spot.label }}</span>
          </button>
        </div>
      </Transition>
      <div class="scene-controls" role="group" aria-label="场景浏览控制" data-scene-control>
        <span class="scene-scale" :aria-label="'当前缩放倍率 ' + zoomText">{{ zoomText }}</span>
        <button type="button" data-action="zoom-in" aria-label="放大" :disabled="!moving && zoom >= maxZoom - .001"
          @click="stepZoom(1.35)"><Icon name="plus" /></button>
        <button type="button" data-action="zoom-out" aria-label="缩小" :disabled="!moving && zoom <= 1.001"
          @click="stepZoom(1 / 1.35)"><Icon name="minus" /></button>
        <button ref="back" type="button" class="scene-back" data-action="overview" aria-label="返回全景"
          @click="resetView"><Icon name="overview" /><span>全景</span></button>
        <button type="button" data-action="markers" aria-label="显示热点标记" :aria-pressed="markersEnabled"
          @click="markersEnabled = !markersEnabled"><Icon name="markers" /></button>
      </div>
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
