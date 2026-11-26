<script setup>
const props = defineProps({
  level: { type: Object, required: true },
  prefix: { type: String, required: true },
})
const paint = part => `url(#${props.prefix}-${part})`
const use = part => `#${props.prefix}-${part}`
const part = tone => tone==='front' ? 'yhl-front-facade' : tone==='side' ? 'yhl-side-facade' : 'yhl-corner-facade'
</script>

<template>
  <g>
    <g v-if="level.id > 1" data-part="yhl-balcony-deck">
      <path :d="level.balconyDeck" fill="#9c785f" stroke="#534334" stroke-width="1.1"/>
      <path v-for="(edge,i) in level.balconyEdge" :key="i" :d="edge" :fill="i < 2 ? '#65564a' : '#b39978'" stroke="#654f3e" stroke-width=".68"/>
    </g>
    <g v-for="face in level.facade" :key="face.index" :data-part="part(face.tone)">
      <path :d="face.wall" :fill="paint('wall-'+face.tone)" stroke="#422b29" stroke-width="1"/>
      <g data-part="yhl-windows" :opacity="face.tone==='side' ? .82 : 1">
        <use v-for="bay in face.windows" :key="bay.matrix" :href="use(bay.style)" :transform="bay.matrix"/>
      </g>
      <g data-part="yhl-columns" fill="none" stroke-linecap="round">
        <path :d="face.pillars" stroke="#351f24" :stroke-width="level.id===1 ? 6.8 : 5.4"/>
        <path :d="face.pillars" transform="translate(-.45)" :stroke="face.tone==='front' ? '#a3503b' : '#713831'"
          :stroke-width="level.id===1 ? 5.2 : 4.3"/>
        <path :d="face.pillars" transform="translate(-1.37)" stroke="#d98f64" stroke-width=".72" opacity=".67"/>
        <path :d="face.bases" stroke="#a39885" stroke-width="2.33"/>
      </g>
      <path :d="face.beam" stroke="#403631" stroke-width="6.4" fill="none"/>
      <path :d="face.lower" stroke="#582f2c" stroke-width="2.9" fill="none"/>
      <g data-part="yhl-painted-beams" :opacity="face.tone==='side' ? .76 : 1">
        <use v-for="band in face.painted" :key="band" :href="use('beam')" :transform="band"/>
      </g>
      <g data-part="yhl-brackets">
        <use v-for="bracket in face.brackets" :key="bracket" :href="use('dougong')" :transform="bracket"/>
      </g>
    </g>
    <g v-if="level.colonnade.length" data-part="yhl-portico">
      <g v-for="face in level.colonnade" :key="face.index">
        <path :d="face.beam" stroke="#483b31" stroke-width="8.8"/>
        <path :d="face.beam" transform="translate(0 1.4)" stroke="#507062" stroke-width="1.18"/>
        <path :d="face.pillars" stroke="#4e2d2b" stroke-width="9" stroke-linecap="round"/>
        <path :d="face.pillars" transform="translate(-1)" :stroke="face.tone==='front' ? '#a55c45' : '#86503d'"
          stroke-width="6.1" stroke-linecap="round"/>
        <path :d="face.pillars" transform="translate(-3.2)" stroke="#e4a172" stroke-width=".91" opacity=".69"/>
        <path :d="face.bases" stroke="#5c5146" stroke-width="4.2" stroke-linecap="round"/>
        <path :d="face.bases" transform="translate(0 -1.1)" stroke="#cab7a0" stroke-width="2.26" stroke-linecap="round"/>
        <g data-part="yhl-brackets">
          <use v-for="bracket in face.brackets" :key="bracket" :href="use('sparrow')" :transform="bracket"/>
        </g>
      </g>
    </g>
    <g v-if="level.railing.length" data-part="yhl-balconies">
      <g v-for="face in level.railing" :key="face.index" :opacity="face.tone==='side' ? .78 : 1">
        <use v-for="panel in face.rail" :key="panel" :href="use('balustrade')" :transform="panel"/>
      </g>
    </g>
  </g>
</template>
