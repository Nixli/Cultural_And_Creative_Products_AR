<script setup>
import { onMounted, ref, watch } from 'vue'
import Icon from './Icon.vue'

const props = defineProps({ spot: { type: Object, required: true } })
defineEmits(['close', 'locate'])
const title = ref()
const focus = () => title.value?.focus({ preventScroll: true })
onMounted(focus)
watch(() => props.spot.id, focus, { flush: 'post' })
</script>

<template>
  <article class="ar-detail" aria-labelledby="ar-detail-title">
    <header>
      <h3 id="ar-detail-title" ref="title" tabindex="-1">{{ spot.label }}</h3>
      <button class="ar-detail-close" type="button" aria-label="关闭建筑详情" @click="$emit('close')">
        <Icon name="close" />
      </button>
    </header>
    <p>{{ spot.description }}</p>
    <footer>
      <a class="text-link" :href="spot.source" target="_blank" rel="noopener noreferrer">{{ spot.sourceName }}</a>
      <button class="ar-action" type="button" @click="$emit('locate')">定位观察</button>
    </footer>
  </article>
</template>
