<script setup>
import HongyaRoof from './HongyaRoof.vue'

const props = defineProps({
  block: { type: Object, required: true },
  prefix: { type: String, required: true },
})
const paint = part => `url(#${props.prefix}-${part})`
const use = part => `#${props.prefix}-${part}`
</script>

<template>
  <g :data-block="block.id" :data-zone="block.region" :opacity="block.distance === 'far' ? .86 : 1">
    <g data-part="hongya-timber" fill="none" stroke-linejoin="round">
      <path :d="block.head" stroke="#2d2528" stroke-width="7"/>
      <path :d="block.support + block.brace" stroke="#211e26" stroke-width="6.7"/>
      <path :d="block.support" stroke="#775139" stroke-width="4.2"/>
      <path :d="block.brace" stroke="#644534" stroke-width="3.5"/>
      <path :d="block.support + block.brace" transform="translate(-1.2 -.5)" stroke="#b77e51" stroke-width=".9" opacity=".72"/>
      <path :d="block.head" stroke="#996243" stroke-width="3.2"/>
      <path :d="block.caps" stroke="#9a8876" stroke-width="2.45"/>
    </g>

    <g v-for="story in block.floors" :key="story.index" :data-floor="story.index + 1">
      <g v-for="(face, side) in [story.side, story.front]" :key="side">
        <path :d="face.floor" :fill="paint(side === 0 ? 'timber-side' : 'timber')" stroke="#282127" stroke-width="1.25"/>
        <g data-part="hongya-windows">
          <use v-for="window in face.windows" :key="window.transform" :href="use(`window-${window.type}`)"
            :transform="window.transform" :style="{ '--window-light': window.brightness.toFixed(2) }"/>
        </g>
        <g data-part="hongya-timber" fill="none" stroke-linejoin="round">
          <path :d="face.shadows" stroke="#241f26" stroke-width="3.8"/>
          <path :d="face.columns" :stroke="side === 0 ? '#6d4736' : '#875637'" stroke-width="3.3"/>
          <path v-if="face.grain" :d="face.grain" stroke="#c38d66" stroke-width=".61" opacity=".61"/>
          <path :d="face.beams" stroke="#36272a" stroke-width="4.3"/>
          <path :d="face.beams" transform="translate(0 -.78)" stroke="#936248" stroke-width="1.18"/>
        </g>
        <g v-if="face.balcony" data-part="hongya-balconies">
          <path :d="face.balcony.slab" fill="#80523a" stroke="#332628" stroke-width="1.6"/>
          <path :d="face.balcony.face" fill="#332527" opacity=".49"/>
          <g fill="none">
            <path :d="face.balcony.rungs" stroke="#b47b4d" stroke-width="1.12"/>
            <path :d="face.balcony.panels" stroke="#d3975d" stroke-width=".54"/>
            <path :d="face.balcony.handrail" stroke="#301f23" stroke-width="3.15"/>
            <path :d="face.balcony.handrail" stroke="#b67b4e" stroke-width="1.05"/>
            <path :d="face.balcony.trim" stroke="#5e3a2c" stroke-width="4.45"/>
            <path :d="face.balcony.trim" stroke="#a95f3b" stroke-width="1.16"/>
            <path v-if="story.lamps > .6" :d="face.balcony.trim" stroke="#e9a661" stroke-width=".94"
              stroke-dasharray="14 3 5 2" :opacity="story.lamps * .81" data-emission=""/>
          </g>
        </g>
        <g v-if="face.lanterns.length" data-part="hongya-lanterns">
          <use v-for="lantern in face.lanterns" :key="lantern" :href="use('red-lantern')" :transform="lantern"/>
        </g>
      </g>
    </g>

    <template v-for="story in [...block.floors].reverse()" :key="story.index">
      <HongyaRoof v-if="story.roof" :roof="story.roof" :prefix="prefix" :clip="`${prefix}-${block.id}-roof-${story.index}`"/>
    </template>
  </g>
</template>
