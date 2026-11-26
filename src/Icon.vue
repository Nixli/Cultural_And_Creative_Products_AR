<script setup>
defineProps({ name: { type: String, required: true } })
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true">
    <g v-if="name === 'eaves'">
      <path d="M12 3.5c-1 2.8-3 4.5-6.5 5.6h13c-3.5-1.1-5.5-2.8-6.5-5.6Z"/>
      <path d="M7.2 9.2v1.5l-3 2.4h15.6l-3-2.4V9.2M6.2 13.2v1.5L3 17.2h18l-3.2-2.5v-1.5M7 17.2v2.3m10-2.3v2.3M5 20.5h14"/>
    </g>
    <g v-else-if="name === 'finial'"><path d="M12 3.3v2.4m-2.7 4.8v3h5.4v-3c1.8-2.3.2-4.8-2.7-4.8s-4.5 2.5-2.7 4.8ZM8 13.5h8m-4 0c-1.6 2.4-4 4-7.2 5.1h14.4c-3.2-1.1-5.6-2.7-7.2-5.1Z"/></g>
    <g v-else-if="name === 'terrace'"><path d="M8 6h8v4h3v4h3v4H2v-4h3v-4h3zm-3 8h14M8 10h8m-5.5 4v4m3-4v4"/></g>
    <g v-else-if="name === 'scan'"><path d="M3.5 8V5.5a2 2 0 0 1 2-2H8m8 0h2.5a2 2 0 0 1 2 2V8m0 8v2.5a2 2 0 0 1-2 2H16m-8 0H5.5a2 2 0 0 1-2-2V16"/><path d="m12 7 4.2 2.3v5.4L12 17l-4.2-2.3V9.3L12 7Zm0 5v5M7.8 9.3 12 12l4.2-2.7"/></g>
    <path v-else-if="name === 'plus'" d="M5 12h14M12 5v14"/>
    <path v-else-if="name === 'minus'" d="M5 12h14"/>
    <path v-else-if="name === 'overview'" d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 9h6v6H9z"/>
    <g v-else-if="name === 'markers'"><path d="M20 10c0 4.4-8 10.5-8 10.5S4 14.4 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.4"/></g>

    <path v-else-if="name === 'close'" d="m6 6 12 12M18 6 6 18"/>
  </svg>
</template>
