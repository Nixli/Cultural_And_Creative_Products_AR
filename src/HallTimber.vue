<script setup>
import { computed } from 'vue'
import { aroundFront, pointOnRing, ringBand, ringLine, roundPlacement } from './hallGeometry.js'

const props = defineProps({
  roof: { type: Object, required: true },
  prefix: { type: String, required: true },
})
const paint = (name) => `url(#${props.prefix}-${name})`
const asset = (name) => `#${props.prefix}-${name}`
const drums = {
  upper: { radius: 105, y: 225, depth: -15, height: 23, panelCount: 13, size: .84 },
  middle: { radius: 138, y: 304, depth: -15, height: 13, panelCount: 15, size: .87 },
  lower: { radius: 182, y: 374, depth: -19, height: 33, panelCount: 17, size: 1.12 },
}
const drum = computed(() => drums[props.roof.level])
const isLower = computed(() => props.roof.level === 'lower')
const lift = (ring, amount) => ({ ...ring, y: ring.y + amount })
const shell = computed(() => ringBand(
  { ...props.roof.rim, radius: drum.value.radius, y: props.roof.rim.y + 7 },
  lift(drum.value, drum.value.height - (isLower.value ? 9 : 0)),
))
const beamBand = computed(() => ringBand(drum.value, lift(drum.value, drum.value.height)))
const bandLines = computed(() => [2, 5, drum.value.height - 2].map(offset =>
  ringLine(lift(drum.value, offset))).join(''))
const bracketPositions = computed(() => {
  const rim = props.roof.rim
  const support = { ...rim, y: rim.y + 6, radius: rim.radius * .944 }
  return aroundFront(props.roof.brackets).map(angle =>
    `${roundPlacement(support, angle)} skewX(${(-Math.sin(angle) * 24).toFixed(1)})`)
})
const panels = computed(() => aroundFront(drum.value.panelCount).map((angle, index) => ({
  position: roundPlacement(lift(drum.value, 3), angle), index,
})))

const doorTop = { radius: 181, y: 394, depth: -15 }
const doorBottom = { radius: 180, y: 420, depth: 23 }
const lowerAngles = [-1.48, -1.24, -.95, -.68, -.41, -.142, .142, .41, .68, .95, 1.24, 1.48]
const entrance = lowerAngles.findIndex(angle => angle > 0) - 1
const doorBays = lowerAngles.slice(1).map((end, index) => {
  const start = lowerAngles[index]
  const [x1, y1] = pointOnRing(doorTop, start)
  const [x2, y2] = pointOnRing(doorTop, end)
  const [, bottom] = pointOnRing(doorBottom, (start + end) / 2)
  const x = (x1 + x2) / 2
  const y = (y1 + y2) / 2 + 1.6
  const shear = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI
  return {
    transform: `translate(${x} ${y}) skewY(${shear}) scale(${(x2 - x1) / 46} ${(bottom - y) / 62})`,
    open: index === entrance,
  }
})
const columns = lowerAngles.map((angle) => {
  const [x, y] = pointOnRing(doorTop, angle)
  const [, bottom] = pointOnRing(doorBottom, angle)
  const width = 3 + 8 * Math.cos(angle)
  return {
    x, y, bottom, width,
    paint: `M${x - width / 2} ${y}h${width}V${bottom}q${-width / 2} 3.4 ${-width} 0Z`,
  }
})
</script>

<template>
  <g>
    <g v-if="isLower" data-part="qnd-round-hall">
      <path :d="ringBand({ ...doorTop, y: 374 }, doorBottom)" :fill="paint('body')" stroke="#422b2b" stroke-width="1"/>
      <path :d="ringBand({ ...doorBottom, y: 415 }, { ...doorBottom, y: 424 })" fill="#65403a"/>
      <path :d="ringLine({ ...doorBottom, y: 423 })" fill="none" stroke="#ca9470" stroke-width="2.1"/>
      <g data-part="qnd-doors-windows">
        <use v-for="bay in doorBays" :key="bay.transform" :href="asset(bay.open ? 'open-door' : 'door')" :transform="bay.transform"/>
      </g>
      <g data-part="qnd-timber-columns">
        <g v-for="{x, y, bottom, width, paint: d} in columns" :key="x">
          <path :d="d" :fill="paint('column')" stroke="#702c29" stroke-width=".55"/>
          <path :d="`M${x - width * .28} ${y + 3}v${bottom - y - 6}`" stroke="#f0b291" stroke-width=".68" opacity=".61"/>
          <path :d="`M${x - width * .53} ${bottom - 3}q${width * .52} 3 ${width * 1.06} 0v5q${-width * .52} 3 ${-width * 1.06} 0Z`" :fill="paint('stone-edge')" stroke="#71594e" stroke-width=".48"/>
        </g>
      </g>
    </g>
    <path :d="shell" :fill="paint('shadow-wood')" stroke="#342a24" stroke-width=".85"/>
    <path :d="roof.underside" :fill="paint('soffit')" stroke="#292522" stroke-width="1.25"/>
    <g fill="none">
      <path :d="roof.rafters" stroke="#9a7549" stroke-width="1.35" opacity=".56"/>
      <path :d="roof.innerLine" stroke="#bea270" stroke-width=".8" opacity=".48"/>
    </g>
    <g data-part="qnd-dougong">
      <use v-for="position in bracketPositions" :key="position" :href="asset('bracket')" :transform="position"/>
    </g>
    <g data-part="qnd-painted-beams">
      <path :d="beamBand" :fill="paint('painted-wood')" stroke="#122d38" stroke-width="1"/>
      <path :d="bandLines" fill="none" stroke="#a89058" stroke-width=".74"/>
      <use v-for="{position,index} in panels" :key="position"
        :href="asset(['lotus-panel','scroll-panel','dragon-panel'][index % 3])"
        :transform="`${position} scale(1 ${isLower ? .94 : .64})`"/>
      <g v-if="isLower">
        <path :d="ringLine(lift(drum, 19))" fill="none" stroke="#c0a06a" stroke-width="1"/>
        <use v-for="{position,index} in panels" :key="position" :href="asset(index % 2 ? 'lotus-panel':'scroll-panel')"
          :transform="`${position} translate(0 16) scale(1 .70)`"/>
      </g>
    </g>
  </g>
</template>
