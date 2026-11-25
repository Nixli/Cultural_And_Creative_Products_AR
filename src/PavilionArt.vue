<script setup>
import { computed } from 'vue'

const props = defineProps({ landmark: { type: String, required: true } })
const lake = computed(() => props.landmark === 'daguanlou')
const tiers = computed(() => lake.value
  ? [[168, 88, 51, 70], [238, 127, 44, 84], [322, 183, 52, 109]]
  : [[133, 79, 45, 55], [188, 93, 32, 62], [250, 111, 35, 67], [317, 132, 38, 77], [394, 164, 42, 45]])
const trees = [[80, 408, 1.75], [166, 423, 1.34], [272, 419, 1.22], [392, 419, .86],
  [792, 420, .88], [876, 420, 1.3], [988, 416, 1.54], [1112, 421, 1.67]]
</script>

<template>
  <g>
    <defs>
      <linearGradient id="pavilion-sky" x2="0" y2="1">
        <stop :stop-color="lake ? '#2b5f62' : '#212e49'"/>
        <stop offset=".69" :stop-color="lake ? '#a7b397' : '#c77d64'"/>
        <stop offset="1" :stop-color="lake ? '#e6cf97' : '#edbb7c'"/>
      </linearGradient>
      <radialGradient id="pavilion-light">
        <stop stop-color="#fff1ba" stop-opacity=".62"/><stop offset="1" stop-color="#ffdb9d" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="pavilion-water" x2=".15" y2="1">
        <stop :stop-color="lake ? '#628e7d' : '#666779'"/>
        <stop offset="1" :stop-color="lake ? '#193f47' : '#252f48'"/>
      </linearGradient>
      <linearGradient id="pavilion-roof" x2=".15" y2="1">
        <stop :stop-color="lake ? '#8b8252' : '#fde293'"/>
        <stop offset=".58" :stop-color="lake ? '#635844' : '#b27637'"/>
        <stop offset="1" :stop-color="lake ? '#a58458' : '#e5ae54'"/>
      </linearGradient>
      <linearGradient id="pavilion-wood">
        <stop stop-color="#482e31"/><stop offset=".47" stop-color="#af5d4b"/><stop offset="1" stop-color="#642e29"/>
      </linearGradient>
      <pattern id="pavilion-lattice" width="11" height="13" patternUnits="userSpaceOnUse">
        <rect width="11" height="13" fill="#3c3330"/>
        <path d="M0 0H11V13M5.5 0V13M0 7H11M0 9H11" fill="none" stroke="#a57b4f" stroke-width=".7" opacity=".86"/>
      </pattern>
      <g id="pavilion-tree">
        <path d="M0 9q4-53-1-77m1 74q-2-27-18-51m19 25 16-28" fill="none" stroke="#283e38" stroke-width="4"/>
        <path d="M-37-37q-20-15 2-26-8-12 14-17 11-20 25-11 22-6 29 13 21 1 18 18 8 16-12 22-24 6-37-1-19 11-39 2Z" fill="currentColor"/>
        <path d="M-34-62q16-14 29-12 18-14 36 2m-63 21q17-10 24-5m19-5q11-7 29-3" fill="none" stroke="#dbd59b" opacity=".23" stroke-width="2.1"/>
      </g>
    </defs>
    <rect width="1200" height="590" fill="url(#pavilion-sky)"/>
    <ellipse :cx="lake ? 316 : 836" cy="260" rx="305" ry="220" fill="url(#pavilion-light)"/>
    <circle :cx="lake ? 316 : 836" :cy="lake ? 207 : 244" :r="lake ? 32 : 49" fill="#fce5a7" :opacity="lake ? .64 : .78"/>
    <g class="svg-clouds" fill="none" stroke="#ffebbc" stroke-linecap="round">
      <path d="M24 138q139-18 221 4t177 0m303-25q115-23 195-3t212-10M45 200q119-15 203-1m533-20q138-11 219 1t166-8" opacity=".28" stroke-width="3.5"/>
      <path d="M89 145h138m597-19h195M80 253h153m688 31h153" opacity=".42"/>
    </g>
    <path d="M0 337q75-18 144-65 21-14 51-8 80 18 131 49 48 21 115 17 96-16 150-10 55 1 131-23 56-18 106 8 78 35 136 12 49-24 111-63 54-20 125 8v166H0Z" :fill="lake ? '#598073' : '#806976'" opacity=".77"/>
    <path d="M0 364q106-64 178-56 43 18 91 28 108 11 181 17 66 4 123-21 66-30 146 12 56 27 153 4 94-17 164-65 105 12 164 61v116H0Z" :fill="lake ? '#3f695d' : '#52566a'"/>
    <g v-if="!lake" fill="#665668">
      <rect v-for="n in 28" :key="n" :x="(n < 15 ? 32 : 537) + n * 23" :y="339 - n % 4 * 13" :width="12 + n % 3 * 3" :height="29 + n % 4 * 13"/>
      <path d="M4 383Q174 330 369 357M27 385Q182 359 347 370" fill="none" stroke="#db9a71" opacity=".62" stroke-width="2"/>
    </g>
    <rect y="409" width="1200" height="181" fill="url(#pavilion-water)"/>
    <g class="svg-water" stroke-linecap="round" fill="none" :stroke="lake ? '#cbdba5' : '#e7ad7f'">
      <path v-for="n in 27" :key="n" :d="`M${(n * 81) % 1100} ${437 + (n * 17) % 141}h${22 + n % 7 * 9}`" :opacity=".17 + n % 6 * .06" :stroke-width="n % 4 === 0 ? 2.5 : 1.1"/>
    </g>
    <path v-if="!lake" d="M57 590q149-100 276-131 142-54 275-29 147-9 246 50 122 59 281 110" fill="#344b4a" stroke="#646052" stroke-width="3"/>
    <path v-else d="M0 412q158-23 269-9 53 12 180 0 177-10 318 5 151-1 214-12 143-1 219 16l-12 36q-116-8-230 4-165 20-243 1-95-20-213-4-228 23-502-12Z" fill="#355e50"/>
    <g class="svg-trees" :style="{ color: lake ? '#416f56' : '#465b4a' }">
      <use v-for="[x,y,size] in trees" :key="x" href="#pavilion-tree" :transform="`translate(${x} ${y}) scale(${size})`"/>
    </g>
    <g v-if="lake" fill="none" stroke-linecap="round" class="svg-reflection">
      <path d="M475 465h255M492 478h214m-147 11h124m-168 12h184m-204 11h174m-110 12h136m-110 11h82m-95 15h43" stroke="#d5a47b" stroke-width="5" opacity=".37"/>
      <path d="M523 481h72m-37 13h154m-197 29h85m24 4h80m-141 28h97" stroke="#ead1a0" stroke-width="1.8" opacity=".64"/>
    </g>
    <g :transform="lake ? 'translate(0 -5)' : ''">
      <path d="M401 429 456 413h287l53 16-4 28H408Z" fill="#b6a385" stroke="#665846" stroke-width="2"/>
      <path d="M398 428h404l-10 13H408ZM431 411h337l14 12H417Z" fill="#dfc8a2"/>
      <path d="M423 444h358v9H423" fill="#927d62"/>
      <path v-for="n in 7" :key="n" :d="`M${551 - n * 3} ${431 + 4 * n}h${98 + n * 6}l4 4H${547 - n * 3}Z`" :fill="n % 2 ? '#baa686' : '#e4cc9d'"/>
      <g v-if="!lake" fill="none" stroke="#dfc9a6" stroke-width="2.8">
        <path d="M412 432v-15l118-1v15m139 0v-15l118 1v15M412 423l118-1m139 0 118 1"/>
        <path v-for="n in 9" :key="n" :d="`M${410 + n * 13} 416v15m${249} -15v15`"/>
      </g>
    </g>
    <g v-for="([y, width, rise, floor], index) in tiers" :key="y" :transform="`translate(600 ${y})`">
      <path :d="`M${-width * .78} -3H${width * .69}L${width * .79} 9V${floor-2}H${-width*.79}V8Z`" :fill="lake && index === 2 ? '#ded0ae' : 'url(#pavilion-wood)'"/>
      <path :d="`M${width*.60} -2l${width*.19} 10v${floor-10}H${width*.60}Z`" fill="#2f2630" opacity=".69"/>
      <g v-for="bay in (index < 1 ? 3 : 5)" :key="bay" :transform="`translate(${(bay - (index < 1 ? 2 : 3)) * width * (index < 1 ? .38 : .27)} 0)`">
        <circle v-if="lake && index === 2 && bay % 2" cy="63" r="13" fill="url(#pavilion-lattice)" stroke="#a36b43" stroke-width="3"/>
        <rect v-else :x="-width*.077" :y="floor*.28" :width="width*.154" :height="floor*.62" fill="url(#pavilion-lattice)" stroke="#a16b47" stroke-width="1.5"/>
        <path :d="`M${-width*.13} 9V${floor-3}`" stroke="#7b402f" stroke-width="4.5"/>
        <path :d="`M${-width*.135} 12V${floor-8}`" stroke="#d28762" stroke-width="1.15"/>
      </g>
      <g v-if="lake && index === 2" fill="#492e28" stroke="#b89958" stroke-width="1">
        <rect x="-10" y="39" width="21" height="61" fill="#4f3028"/>
        <rect x="-49" y="31" width="9" height="66" rx="1"/><rect x="40" y="31" width="9" height="66" rx="1"/>
        <path v-for="n in 7" :key="n" :d="`M-47 ${34 + n*7}h5m84 0h5`" stroke="#e2b86a" stroke-width="1.5"/>
      </g>
      <path :d="`M${-width} -8Q${-width*.72} 6 ${-width*.39} ${-rise*.52}L${-width*.24} ${-rise}Q0 ${-rise*.89} ${width*.24} ${-rise}L${width*.42} ${-rise*.47}Q${width*.75} 4 ${width} -12Q${width*.89} 5 ${width*.56} 8H${-width*.57}Q${-width*.88} 6 ${-width} -8Z`" fill="url(#pavilion-roof)" stroke="#342829" stroke-width="2.4"/>
      <g fill="none" :stroke="lake ? '#d1b781' : '#ffe0a0'" stroke-width=".85" opacity=".61">
        <path v-for="n in 15" :key="n" :d="`M${(n-8)*width*.026} ${-rise*.86}Q${(n-8)*width*.047} ${-rise*.24} ${(n-8)*width*.105} 3`"/>
      </g>
      <path :d="`M${-width+1} -8Q${-width*.84} 6 ${-width*.55} 7H${width*.56}Q${width*.88} 6 ${width-1} -12`" fill="none" :stroke="lake ? '#dcb178' : '#f5ca70'" stroke-width="3.5"/>
      <path :d="`M${-width*.81} 9H${width*.79}`" stroke="#472b2c" stroke-width="4"/>
      <path :d="`M${-width*.71} 14H${width*.66}`" stroke="#c19364" stroke-dasharray="4 3" stroke-width="2"/>
      <g v-if="!index">
        <path :d="`M${-width*.31} ${-rise-2}Q${-width*.25} ${-rise+6} 0 ${-rise+2}Q${width*.25} ${-rise+6} ${width*.31} ${-rise-2}`" fill="none" stroke="#ddbd76" stroke-width="3.6"/>
        <path :d="`M0 ${-rise+2}v-16m-5 5h10`" stroke="#f0cd83" stroke-width="2.5" class="svg-gold"/>
      </g>
    </g>
    <g v-if="!lake" fill="#2e4340">
      <path d="M0 555q96 4 165-19 62-23 146-15-38 8-70 19 139-37 173-18-25 16-92 30 71-14 129-18l-35 56H0Zm1200 1q-132-1-214-18-36-11-92-23 57 22 77 32-142-34-174-23l55 66h348Z"/>
      <path d="M0 569q137-17 217-26m730 9q126 18 253 16" fill="none" stroke="#829067" opacity=".48" stroke-width="3"/>
    </g>
  </g>
</template>
