<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from './Icon.vue'

const { theme } = defineProps({ theme: { type: Object, required: true } })
const emit = defineEmits(['close'])
const dialog = ref(null)
const screen = ref(null)
const video = ref(null)
const phase = ref('permission')
const errorText = ref('')
let attempt, stream

const messages = {
  permission: ['等待相机授权', '请在浏览器提示中允许使用相机。'],
  loading: [`正在加载${theme.title}`, '马上就可以扫描冰箱贴。'],
  scanning: [`对准${theme.title}冰箱贴`, '让整张图进入取景框，尽量避开反光。'],
  tracked: [`已识别 · ${theme.title}`, '移动手机，模型会跟随图案的位置。'],
  recenter: ['已识别 · 请移到中央', '保持冰箱贴完整可见，模型会再次出现。'],
}
const notice = computed(() => phase.value === 'error'
  ? ['现在无法开启 AR', errorText.value]
  : messages[phase.value])

function stopCamera() {
  attempt?.abort()
  stream?.getTracks().forEach(track => track.stop())
  stream = undefined
  if (video.value) video.value.srcObject = null
}

async function requestCamera() {
  stopCamera()
  const lifetime = new AbortController()
  attempt = lifetime
  const { signal } = lifetime
  phase.value = 'permission'

  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    phase.value = 'error'
    errorText.value = '请用 Safari 或 Chrome 直接打开 HTTPS 页面。你可以返回继续浏览展览。'
    return
  }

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
    video.value.srcObject = stream
    phase.value = 'loading'
    await video.value.play()
    const { mountImageAr } = await import('./image-ar.js')
    if (signal.aborted) return
    await mountImageAr({
      theme, video: video.value, container: screen.value, signal,
      onState: (state) => { phase.value = state },
    })
  } catch (error) {
    if (signal.aborted) return
    stopCamera()
    phase.value = 'error'
    if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') {
      errorText.value = '浏览器未授予相机权限。可在网站设置中允许使用相机后重试。'
    } else if (error?.name === 'NotFoundError') {
      errorText.value = '当前设备没有可用相机。你仍可返回展览查看 SVG 和热点。'
    } else if (error?.name === 'NotReadableError' || error?.name === 'AbortError') {
      errorText.value = '相机可能正被占用。关闭其他相机应用后再试。'
    } else {
      errorText.value = 'AR 资源或图形环境未能启动。你可以重试，或返回浏览展览。'
    }
  }
}

onMounted(() => {
  dialog.value.showModal()
  requestCamera()
})
onBeforeUnmount(stopCamera)
</script>

<template>
  <dialog ref="dialog" class="ar-dialog" aria-labelledby="ar-title" @cancel.prevent="emit('close')">
    <div ref="screen" class="ar-screen">
      <video ref="video" muted autoplay playsinline class="camera-video" aria-hidden="true"></video>
    </div>
    <header class="ar-top">
      <h2 id="ar-title">{{ theme.title }} AR</h2>
      <button class="close-ar" type="button" aria-label="退出 AR" autofocus @click="emit('close')">
        <Icon name="close" />
      </button>
    </header>
    <div v-if="phase === 'scanning' || phase === 'recenter'" class="scan-window" aria-hidden="true">
      <i v-for="corner in 4" :key="corner"></i>
    </div>
    <section class="ar-notice" role="status" :data-phase="phase">
      <h3>{{ notice[0] }}</h3>
      <p>{{ notice[1] }}</p>
      <button v-if="phase === 'error'" type="button" class="text-link retry-ar" @click="requestCamera">重试相机</button>
    </section>
  </dialog>
</template>
