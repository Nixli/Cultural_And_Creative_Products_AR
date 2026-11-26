<script setup>
const props = defineProps({
  roof: { type: Object, required: true },
  prefix: { type: String, required: true },
})
const paint = (name) => `url(#${props.prefix}-${name})`
</script>

<template>
  <g :id="`${prefix}-roof-${roof.level}`" :data-part="`qnd-roof-${roof.level}`">
    <defs>
      <clipPath :id="`${prefix}-clip-${roof.level}`">
        <path :d="roof.outline"/>
      </clipPath>
    </defs>
    <g data-part="qnd-roof-tiles">
      <path :d="roof.outline" :fill="paint('glaze')" stroke="#162c54" stroke-width="1.4"/>
      <g :clip-path="paint(`clip-${roof.level}`)" fill="none">
        <path v-for="(ribs, i) in roof.ribs" :key="i" :d="ribs" stroke="#101e3e" :stroke-width="1 + i * .78" opacity=".8"/>
        <path v-for="(ribs, i) in roof.ribs" :key="i" :d="ribs" :stroke="paint('tile')" :stroke-width=".53 + i * .56"/>
        <path :d="roof.ribs[2]" transform="translate(-.38)" stroke="#9baecd" stroke-width=".37" opacity=".43"/>
        <path :d="roof.joints" stroke="#0c2145" stroke-width=".58" opacity=".52"/>
      </g>
    </g>
    <g data-part="qnd-roof-eaves">
      <path :d="roof.lip" :fill="paint('rim')" stroke="#222633" stroke-width=".75"/>
      <path :d="roof.rimLine" fill="none" :stroke="paint('tile')" stroke-width="1.5"/>
      <path :d="roof.hooks" fill="#8b503d" stroke="#422d2f" stroke-width=".36"/>
      <path :d="roof.ends" :fill="paint('tile-ends')" :stroke="paint('rim')" stroke-width=".5"/>
      <path :d="roof.trimLine" fill="none" stroke="#d0ad6d" stroke-width=".65" opacity=".83"/>
    </g>
  </g>
</template>
