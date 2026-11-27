<script setup>
defineProps({
  spots: { type: Array, required: true },
  selected: { type: String, default: '' },
})
const emit = defineEmits(['select'])
</script>

<template>
  <div class="ar-hotspots" role="group" aria-label="建筑三维热点">
    <button v-for="spot in spots" :key="spot.id" type="button" hidden
      :data-ar-hotspot="spot.id" :aria-label="spot.label" :aria-pressed="selected === spot.id"
      @click="event => { if (event.detail === 0) emit('select', spot.id, event.currentTarget) }">
      <span class="ar-hotspot-dot" aria-hidden="true"></span>
      <span class="ar-hotspot-label" aria-hidden="true">{{ spot.label }}</span>
    </button>
  </div>
</template>
