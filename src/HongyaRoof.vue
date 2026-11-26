<script setup>
const props = defineProps({
  roof: { type: Object, required: true },
  prefix: { type: String, required: true },
  clip: { type: String, required: true },
})
const paint = part => `url(#${props.prefix}-${part})`
</script>

<template>
  <g :data-roof="roof.type" data-part="hongya-roofs">
    <defs><clipPath :id="clip"><path :d="roof.silhouette + roof.side"/></clipPath></defs>
    <path :d="roof.silhouette" :fill="paint('roof')" stroke="#252329" stroke-width="1.05"/>
    <path :d="roof.side" :fill="paint('roof-side')" stroke="#28262d" stroke-width="1"/>
    <path v-if="roof.gable" :d="roof.gable" fill="#4d352e" stroke="#32282b" stroke-width="1"/>
    <path v-if="roof.gableTimber" :d="roof.gableTimber" fill="none" stroke="#ac7951" stroke-width="1"/>
    <g :clip-path="`url(#${clip})`" fill="none">
      <path :d="roof.ribs" stroke="#26252d" stroke-width="1.23" opacity=".89"/>
      <path :d="roof.ribs" transform="translate(-.61 -.2)" stroke="#a37652" stroke-width=".55" opacity=".65"/>
      <path v-if="roof.seams" :d="roof.seams" stroke="#c3925d" stroke-width=".42" opacity=".63"/>
    </g>
    <path :d="roof.rafters" fill="none" stroke="#ac704c" stroke-width="1.65"/>
    <path :d="roof.crest" fill="none" stroke="#aa805f" stroke-width="1" opacity=".81"/>
    <path :d="roof.rim" fill="none" stroke="#392a2a" stroke-width="4.2" stroke-linecap="round"/>
    <path :d="roof.rim" fill="none" stroke="#986446" stroke-width="1.5" stroke-linecap="round"/>
    <g v-if="roof.lamps > .49" data-part="hongya-lights" data-emission="" fill="none"
       :opacity="roof.lamps" stroke-linecap="round">
      <path :d="roof.rim" stroke="#e2773d" stroke-width="7" opacity=".13"/>
      <path :d="roof.rim" stroke="#d98448" stroke-width="3.45" opacity=".45"/>
      <path :d="roof.rim" stroke="#f1b16a" stroke-width="1.68"/>
      <path :d="roof.rim" stroke="#ffdb92" stroke-width=".64"/>
      <path :d="roof.rim" stroke="#fff0ad" stroke-width="1.26" stroke-dasharray=".45 3.8" opacity=".76"/>
    </g>
  </g>
</template>
