<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { themes } from './themes.js'
import SceneViewer from './SceneViewer.vue'
import ArDialog from './ArDialog.vue'
import Icon from './Icon.vue'

const route = useRoute()
const theme = computed(() => Object.hasOwn(themes, route.params.themeId) ? themes[route.params.themeId] : null)
const isEntry = computed(() => route.path === '/')
const pageTitle = computed(() => theme.value?.title ?? (isEntry.value ? '请碰一碰展品' : '主题未找到'))
const showTargetCard = computed(() => theme.value && theme.value.showTargetCard !== false)
const arOpen = ref(false)
const openButton = ref(null)

watch(() => route.path, () => {
  arOpen.value = false
  document.title = pageTitle.value + ' · 山河入卷'
}, { immediate: true })

function closeAr() {
  arOpen.value = false
  nextTick(() => openButton.value?.focus({ preventScroll: true }))
}
</script>

<template>
  <div class="page">
    <header class="site-header">
      <span class="brand">
        <span class="seal"><Icon name="eaves" /></span>山河入卷
      </span>
      <a v-if="showTargetCard" href="#scan-image" class="header-link">识别图</a>
    </header>
    <main v-if="theme" :key="theme.id">
      <header class="introduction">
        <div>
          <p class="place">{{ theme.place }}</p>
          <h1>{{ theme.title }}</h1>
          <p class="theme-intro">{{ theme.intro }}</p>
        </div>
        <button ref="openButton" class="ar-button" type="button" @click="arOpen = true">
          <Icon name="scan" /> 打开 AR
        </button>
      </header>

      <SceneViewer :theme="theme" />

      <section v-if="showTargetCard" id="scan-image" class="scan-card" aria-labelledby="scan-title">
        <a :href="theme.target" target="_blank" rel="noopener" :aria-label="`在新窗口查看${theme.title}识别图`">
          <img :src="theme.target" :alt="`${theme.title}冰箱贴正面`" width="96" height="96" loading="lazy">
        </a>
        <div>
          <h2 id="scan-title">{{ theme.title }}识别图</h2>
          <p>对准冰箱贴正面，也可在另一块屏幕打开识别图进行测试。</p>
          <a class="text-link" :href="theme.target" target="_blank" rel="noopener">查看完整识别图</a>
        </div>
      </section>

      <ArDialog v-if="arOpen" :theme="theme" @close="closeAr" />
    </main>
    <main v-else class="empty">
      <h1>{{ pageTitle }}</h1>
      <p class="theme-intro">{{ isEntry ? '用手机靠近展品的 NFC 标签，按系统提示打开对应展览。' : '请重新读取展品的 NFC 标签。' }}</p>
    </main>
  </div>
</template>
