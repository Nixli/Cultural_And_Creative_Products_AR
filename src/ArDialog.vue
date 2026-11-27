<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from './Icon.vue'
import ArHotspots from './ArHotspots.vue'
import ArDetailPanel from './ArDetailPanel.vue'

const { theme } = defineProps({ theme: { type: Object, required: true } })
const emit = defineEmits(['close'])
const dialog = ref(null)
const screen = ref(null)
const video = ref(null)
const overlay = ref(null)
const mode = ref('ar')
const phase = ref('permission')
const errorText = ref('')
const settings = theme.arInteraction
const zoom = ref(settings.defaultScale)
const interactive = computed(() => settings.enabled && ['tracked', 'viewing'].includes(phase.value))
const hasViewer = Boolean(theme.detailModel || theme.arSpots.length)
const hasScanned = ref(false)
const hotspotsEnabled = ref(true)
const showAllArHotspots = ref(false)
const hasFeaturedHotspots = computed(() => mode.value === 'ar' && Boolean(settings.featuredHotspotIds?.length))
const hotspotMode = computed(() => {
  if (!hotspotsEnabled.value) return 'off'
  return hasFeaturedHotspots.value && !showAllArHotspots.value ? 'featured' : 'all'
})
const displayedHotspotIds = computed(() => hotspotMode.value === 'featured' ? settings.featuredHotspotIds : undefined)
const hotspotAction = computed(() => {
  if (!hasFeaturedHotspots.value) return '显示三维热点'
  if (hotspotMode.value === 'off') return '热点已隐藏，点击显示精选'
  return hotspotMode.value === 'featured' ? '当前显示精选热点，点击显示全部' : '当前显示全部热点，点击隐藏'
})
const hotspotModeText = { featured: '精选', all: '全部', off: '隐藏' }
const validIds = ref([])
const selectedId = ref('')
const loadedUrl = ref('')
const qualityFallback = ref(false)
const detailQuality = computed(() => loadedUrl.value === theme.detailModel)
const available = computed(() => theme.arSpots.filter(spot => validIds.value.includes(spot.id)))
const activeSpot = computed(() => interactive.value && hotspotsEnabled.value
  ? available.value.find(spot => spot.id === selectedId.value) : undefined)
const zoomLabel = computed(() => `${Number(zoom.value.toFixed(2))}×`)
const buffers = new Map()
let attempt, stream, controls, pose, trigger, preferredFreeDetail

const messages = {
  permission: ['等待相机授权', '请在浏览器提示中允许使用相机。'],
  loading: [`正在加载${theme.title}`, '马上就可以扫描冰箱贴。'],
  scanning: [`对准${theme.title}冰箱贴`, '让整张图进入取景框，尽量避开反光。'],
  tracked: [`已识别 · ${theme.title}`, '移动手机，模型会跟随图案的位置。'],
  recenter: ['已识别 · 请移到中央', '保持冰箱贴完整可见，模型会再次出现。'],
  viewing: ['自由3D观赏', ''],
}
const notice = computed(() => phase.value === 'error'
  ? [mode.value === 'ar' ? '现在无法开启 AR' : '暂时无法显示模型', errorText.value]
  : phase.value === 'loading' && mode.value === 'free'
    ? [`正在加载${theme.title}`, '模型加载后即可自由观赏。']
    : messages[phase.value])

function rememberPose() {
  pose = controls?.getPose() ?? pose
}

function stopCamera() {
  attempt?.abort()
  attempt = undefined
  stream?.getTracks().forEach(track => track.stop())
  stream = undefined
  controls = undefined
  if (video.value) {
    video.value.pause()
    video.value.srcObject = null
  }
}

function cameraFailed(error, signal) {
  if (signal.aborted) return
  rememberPose()
  stopCamera()
  phase.value = 'error'
  if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') {
    errorText.value = '浏览器未授予相机权限。可在网站设置中允许使用相机后重试。'
  } else if (error?.name === 'NotFoundError') {
    errorText.value = '当前设备没有可用相机。你仍可返回展览查看 SVG 和热点。'
  } else if (error?.name === 'NotReadableError' || error?.name === 'AbortError') {
    errorText.value = '相机已断开或被其他应用占用，请重试。'
  } else {
    errorText.value = 'AR 资源或图形环境未能启动。你可以重试，或返回浏览展览。'
  }
}

async function requestCamera() {
  stopCamera()
  const lifetime = new AbortController()
  attempt = lifetime
  const { signal } = lifetime
  phase.value = 'permission'
  zoom.value = pose?.scale ?? settings.initialArScale ?? settings.defaultScale
  validIds.value = []
  loadedUrl.value = ''

  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    phase.value = 'error'
    errorText.value = '请用 Safari 或 Chrome 直接打开 HTTPS 页面。你可以返回继续浏览展览。'
    return
  }

  const player = video.value
  try {
    const acquired = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } },
    })
    if (signal.aborted) {
      acquired.getTracks().forEach(track => track.stop())
      return
    }
    stream = acquired
    const disconnected = () => cameraFailed(new DOMException('Camera disconnected', 'NotReadableError'), signal)
    stream.getVideoTracks().forEach(track => track.addEventListener('ended', disconnected, { signal }))
    player.addEventListener('error', disconnected, { signal })
    player.srcObject = stream
    phase.value = 'loading'
    await player.play()
    if (signal.aborted) return
    const { mountImageAr } = await import('./image-ar.js')
    if (signal.aborted) return
    const session = await mountImageAr({
      theme, video: player, container: screen.value, signal,
      overlay: overlay.value, buffers, pose,
      onState(state) {
        phase.value = state
        if (state === 'tracked') hasScanned.value = true
      },
      ...modelEvents,
      onError: (error) => cameraFailed(error, signal),
    })
    if (!signal.aborted) connect(session)
  } catch (error) {
    cameraFailed(error, signal)
  }
}

const modelEvents = {
  onZoom(scale) { zoom.value = scale },
  onHotspots(ids, url) {
    validIds.value = ids
    loadedUrl.value = url
  },
  onSelect(id) { openDetail(id) },
}

function connect(session) {
  controls = session
  controls.setHotspotsEnabled(hotspotsEnabled.value, displayedHotspotIds.value)
  controls.select(selectedId.value)
}

function preferDetail() {
  return Boolean(theme.detailModel && !window.matchMedia('(pointer: coarse)').matches
    && (navigator.deviceMemory ?? 4) >= 8 && !navigator.connection?.saveData
    && (!navigator.connection?.effectiveType || navigator.connection.effectiveType === '4g'))
}

async function startFree(detail) {
  rememberPose()
  stopCamera()
  mode.value = 'free'
  phase.value = 'loading'
  validIds.value = []
  loadedUrl.value = ''
  qualityFallback.value = false
  const lifetime = new AbortController()
  attempt = lifetime
  const { signal } = lifetime
  function viewerFailed() {
    if (signal.aborted) return
    stopCamera()
    phase.value = 'error'
    errorText.value = '模型或图形环境未能启动。'
  }
  try {
    const { mountModelViewer } = await import('./model-viewer.js')
    if (signal.aborted) return
    const session = await mountModelViewer({
      theme, container: screen.value, overlay: overlay.value, signal, buffers, pose, detail,
      ...modelEvents, onError: viewerFailed,
    })
    if (signal.aborted) return
    connect(session)
    qualityFallback.value = detail && !detailQuality.value
    preferredFreeDetail = detailQuality.value
    phase.value = 'viewing'
  } catch {
    viewerFailed()
  }
}

function enterFree() {
  startFree(preferredFreeDetail ?? preferDetail())
}

async function returnToAr() {
  rememberPose()
  stopCamera()
  mode.value = 'ar'
  phase.value = 'permission'
  await nextTick()
  if (dialog.value?.open && mode.value === 'ar') requestCamera()
}

function openDetail(id, element) {
  if (!interactive.value || !hotspotsEnabled.value || !validIds.value.includes(id)) return
  trigger = element ?? Array.from(overlay.value.querySelectorAll('[data-ar-hotspot]'))
    .find(button => button.dataset.arHotspot === id)
  selectedId.value = id
  controls?.select(id)
}

function closeDetail(restore = true) {
  selectedId.value = ''
  controls?.select('')
  const wanted = trigger
  trigger = undefined
  if (restore) nextTick(() => {
    const button = wanted?.isConnected && !wanted.hidden ? wanted : dialog.value?.querySelector('[data-hotspot-toggle]')
    button?.focus({ preventScroll: true })
  })
}

function toggleHotspots() {
  if (hotspotMode.value === 'featured') {
    showAllArHotspots.value = true
  } else {
    hotspotsEnabled.value = !hotspotsEnabled.value
    if (hasFeaturedHotspots.value && hotspotsEnabled.value) showAllArHotspots.value = false
  }
  controls?.setHotspotsEnabled(hotspotsEnabled.value, displayedHotspotIds.value)
  if (!hotspotsEnabled.value) closeDetail(false)
}

function cancelDialog() {
  if (activeSpot.value) closeDetail()
  else emit('close')
}

function zoomBy(factor) {
  controls?.zoomBy(factor)
}

function resetModel() {
  controls?.reset()
  closeDetail(false)
}

onMounted(() => {
  dialog.value.showModal()
  requestCamera()
})
onBeforeUnmount(() => {
  stopCamera()
  buffers.clear()
})
</script>

<template>
  <dialog ref="dialog" class="ar-dialog" :data-mode="mode" aria-labelledby="ar-title" @cancel.prevent="cancelDialog">
    <div ref="screen" class="ar-screen" :data-interactive="interactive">
      <video v-show="mode === 'ar'" ref="video" muted autoplay playsinline class="camera-video" aria-hidden="true"></video>
      <div v-if="theme.arSpots.length" ref="overlay" class="ar-hotspots-layer">
        <ArHotspots :spots="theme.arSpots" :selected="selectedId" @select="openDetail" />
      </div>
    </div>
    <header class="ar-top" data-model-chrome="top">
      <h2 id="ar-title">{{ theme.title }} {{ mode === 'ar' ? 'AR' : '3D' }}</h2>
      <div class="ar-top-actions">
        <button v-if="mode === 'free'" class="ar-action" type="button" @click="returnToAr">返回 AR</button>
        <button v-else-if="hasViewer && hasScanned" class="ar-action" type="button" @click="enterFree">
          自由观赏
        </button>
        <button class="close-ar" type="button" aria-label="退出 AR" autofocus @click="emit('close')">
          <Icon name="close" />
        </button>
      </div>
    </header>
    <div v-if="mode === 'ar' && (phase === 'scanning' || phase === 'recenter')" class="scan-window" aria-hidden="true">
      <i v-for="corner in 4" :key="corner"></i>
    </div>
    <div class="ar-bottom" data-model-chrome="bottom">
    <ArDetailPanel v-if="activeSpot" :spot="activeSpot" @close="closeDetail()" @locate="controls?.locate(activeSpot)" />
    <section class="ar-notice" :data-phase="phase" :data-interactive="interactive">
      <div role="status">
        <h3>{{ notice[0] }}</h3>
        <p v-if="interactive && !activeSpot" class="ar-gesture-hint">
          <span class="ar-hint-pointer">拖动旋转 · 滚轮缩放</span>
          <span class="ar-hint-touch">单指旋转 · 双指缩放</span>
        </p>
        <p v-else-if="!interactive">{{ notice[1] }}</p>
      </div>
      <div v-if="settings.enabled" v-show="interactive" class="ar-controls" role="group" aria-label="AR 模型操控">
        <button type="button" aria-label="缩小模型" :disabled="!interactive || zoom <= settings.minScale" @click="zoomBy(1 / 1.2)">
          <Icon name="minus" />
        </button>
        <output aria-label="模型缩放倍率" aria-live="off">{{ zoomLabel }}</output>
        <button type="button" aria-label="放大模型" :disabled="!interactive || zoom >= settings.maxScale" @click="zoomBy(1.2)">
          <Icon name="plus" />
        </button>
        <button class="ar-reset" type="button" aria-label="复位模型" :disabled="!interactive" @click="resetModel">
          <Icon name="overview" />
          <span>复位</span>
        </button>
        <button v-if="validIds.length" data-hotspot-toggle type="button" :aria-label="hotspotAction"
          :data-hotspot-mode="hotspotMode" :aria-pressed="hasFeaturedHotspots ? undefined : hotspotsEnabled" @click="toggleHotspots">
          <Icon name="markers" /><span v-if="hasFeaturedHotspots">{{ hotspotModeText[hotspotMode] }}</span>
        </button>
        <button v-if="mode === 'free' && theme.detailModel" type="button" class="ar-quality" :aria-pressed="detailQuality"
          :aria-label="detailQuality ? '切换到标准模型' : '切换到高清模型'"
          @click="startFree(!detailQuality)">{{ detailQuality ? '高清' : '标准' }}</button>
      </div>
      <nav v-if="mode === 'free' && interactive && hotspotsEnabled && available.length && !activeSpot" class="ar-spot-list" aria-label="建筑细节">
        <button v-for="spot in available" :key="spot.id" class="ar-action" type="button"
          @click="openDetail(spot.id, $event.currentTarget)">{{ spot.label }}</button>
      </nav>
      <p v-if="mode === 'free' && qualityFallback" class="ar-quality-note" role="status">高清模型加载失败，已打开标准模型。</p>
      <button v-if="mode === 'ar' && phase === 'error'" type="button" class="text-link retry-ar" @click="requestCamera">重试相机</button>
      <button v-if="mode === 'free' && phase === 'error'" type="button" class="text-link retry-ar" @click="startFree(false)">重试模型</button>
    </section>
    </div>
  </dialog>
</template>
