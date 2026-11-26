<script setup>
const props = defineProps({
  level: { type: Object, required: true },
  prefix: { type: String, required: true },
})
const paint = part => `url(#${props.prefix}-${part})`
const clip = i => `${props.prefix}-roof-${props.level.id}-${i}`
const tileMaterial = { front:'gold-front', central:'gold-central', fold:'gold-fold',
  'left-fold':'gold-left', side:'gold-side', rear:'gold-rear' }
</script>

<template>
  <g :data-part="`yhl-roof-level-${level.id}`">
    <path :d="level.roofArt.cap" :fill="paint('gold-rear')" stroke="#72492f" stroke-width="1"/>
    <g v-for="(panel,i) in level.roofArt.panels" :key="i" :data-plane="panel.type">
      <defs><clipPath :id="clip(i)"><path :d="panel.contour"/></clipPath></defs>
      <template v-if="panel.type !== 'rear'">
        <path :d="panel.soffit" :fill="paint('soffit')" stroke="#4e4033" stroke-width=".75"/>
        <path :d="panel.innerEave" fill="none" stroke="#78846a" stroke-width=".69" opacity=".76"/>
      </template>
      <path :d="panel.thickness" :fill="paint('roof-edge')" stroke="#50372f" stroke-width=".9"/>
      <path :d="panel.contour" :fill="paint(tileMaterial[panel.type])" stroke="#66452f" stroke-width=".92"/>
      <g data-part="yhl-roof-tiles" :clip-path="`url(#${clip(i)})`" fill="none">
        <path :d="panel.ribs" stroke="#6f462e" stroke-width="1.59" opacity=".69"/>
        <path :d="panel.ribs" transform="translate(-.59 -.34)" stroke="#ffdb95" stroke-width=".65"
          :opacity="panel.type==='rear' ? .38 : .78"/>
        <path :d="panel.joints" stroke="#774731" stroke-width=".54" opacity=".7"/>
      </g>
      <path :d="panel.hips" fill="none" stroke="#865633" stroke-width="2"/>
      <path :d="panel.hips" transform="translate(0 -.85)" fill="none" stroke="#e8aa5d" stroke-width=".83"/>
      <path :d="panel.ridge" fill="none" stroke="#75452c" stroke-width="1.21"/>
      <path :d="panel.eave" fill="none" stroke="#724a33" stroke-width="2.2"/>
      <path :d="panel.eave" transform="translate(0 -.5)" fill="none" stroke="#eabe77" stroke-width=".81"/>
      <path :d="panel.drops" fill="#754f39"/>
      <path :d="panel.ends" :fill="paint('tile-end')" stroke="#875537" stroke-width=".29"/>
      <path :d="panel.rafters" fill="none" stroke="#a58355" stroke-width=".73"/>
    </g>
    <use v-for="tip in level.roofArt.tips" :key="tip" :href="`#${prefix}-curl`" :transform="tip"/>
  </g>
</template>
