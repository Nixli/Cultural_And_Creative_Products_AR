<script setup>
import { useId } from 'vue'
import HallPlatform from './HallPlatform.vue'
import HallRoof from './HallRoof.vue'
import HallTimber from './HallTimber.vue'
import { hallRoofs } from './hallGeometry.js'

const prefix = `qnd-${useId()}`
const refId = (name) => `${prefix}-${name}`
const paint = (name) => `url(#${refId(name)})`
const use = (name) => `#${refId(name)}`
const roofOrder = [...hallRoofs].reverse()
</script>

<template>
  <g>
    <defs>
      <linearGradient :id="refId('sky')" x1=".35" y1="0" x2=".55" y2="1">
        <stop stop-color="#23354d"/><stop offset=".67" stop-color="#69808a"/><stop offset="1" stop-color="#c4ae8f"/>
      </linearGradient>
      <radialGradient :id="refId('daylight')">
        <stop stop-color="#fbe0a5" stop-opacity=".68"/><stop offset=".47" stop-color="#d2aa83" stop-opacity=".27"/><stop offset="1" stop-color="#c4a487" stop-opacity="0"/>
      </radialGradient>
      <linearGradient :id="refId('ground-light')" x1=".18" y1="0" x2=".42" y2="1">
        <stop stop-color="#948777"/><stop offset=".5" stop-color="#677477"/><stop offset="1" stop-color="#44535b"/>
      </linearGradient>
      <radialGradient :id="refId('contact')">
        <stop stop-color="#1e292c" stop-opacity=".72"/><stop offset=".72" stop-color="#29373e" stop-opacity=".36"/><stop offset="1" stop-color="#344049" stop-opacity="0"/>
      </radialGradient>
      <linearGradient :id="refId('glaze')" x1=".11" y1="0" x2=".64" y2="1">
        <stop stop-color="#293956"/><stop offset=".23" stop-color="#3b5990"/><stop offset=".53" stop-color="#24467f"/><stop offset=".81" stop-color="#1d386b"/><stop offset="1" stop-color="#14274c"/>
      </linearGradient>
      <linearGradient :id="refId('tile')" x1="-223" y1="150" x2="227" y2="365" gradientUnits="userSpaceOnUse">
        <stop stop-color="#7389a9"/><stop offset=".42" stop-color="#5375a8"/><stop offset=".75" stop-color="#405f96"/><stop offset="1" stop-color="#2c4472"/>
      </linearGradient>
      <linearGradient :id="refId('rim')">
        <stop stop-color="#805232"/><stop offset=".3" stop-color="#603b34"/><stop offset=".7" stop-color="#3d2c2c"/><stop offset="1" stop-color="#252b35"/>
      </linearGradient>
      <linearGradient :id="refId('tile-ends')">
        <stop stop-color="#d0ac6a"/><stop offset=".31" stop-color="#b79059"/><stop offset=".71" stop-color="#946448"/><stop offset="1" stop-color="#68524c"/>
      </linearGradient>
      <linearGradient :id="refId('soffit')">
        <stop stop-color="#493c34"/><stop offset=".37" stop-color="#3d332e"/><stop offset=".77" stop-color="#232d32"/><stop offset="1" stop-color="#202930"/>
      </linearGradient>
      <linearGradient :id="refId('shadow-wood')" x1="0" y1="0" x2=".38" y2="1">
        <stop stop-color="#272b2c"/><stop offset=".7" stop-color="#5f4037"/><stop offset="1" stop-color="#3f2f30"/>
      </linearGradient>
      <linearGradient :id="refId('painted-wood')">
        <stop stop-color="#315f65"/><stop offset=".25" stop-color="#22636e"/><stop offset=".56" stop-color="#20536a"/><stop offset="1" stop-color="#153747"/>
      </linearGradient>
      <linearGradient :id="refId('body')">
        <stop stop-color="#7e382e"/><stop offset=".23" stop-color="#a25343"/><stop offset=".72" stop-color="#743b37"/><stop offset="1" stop-color="#542f32"/>
      </linearGradient>
      <linearGradient :id="refId('column')">
        <stop stop-color="#72332d"/><stop offset=".28" stop-color="#c57a5c"/><stop offset=".45" stop-color="#a64d41"/><stop offset=".88" stop-color="#682c2a"/><stop offset="1" stop-color="#50272b"/>
      </linearGradient>
      <linearGradient :id="refId('stone-top')">
        <stop stop-color="#eee1ca"/><stop offset=".38" stop-color="#d4c7b2"/><stop offset="1" stop-color="#aab0ad"/>
      </linearGradient>
      <linearGradient :id="refId('stone-face')">
        <stop stop-color="#c4b296"/><stop offset=".27" stop-color="#ac9d8b"/><stop offset=".75" stop-color="#8b8a85"/><stop offset="1" stop-color="#707b7e"/>
      </linearGradient>
      <linearGradient :id="refId('stone-edge')">
        <stop stop-color="#f5e9ce"/><stop offset=".43" stop-color="#d9cbb3"/><stop offset=".78" stop-color="#b8ad99"/><stop offset="1" stop-color="#9a958b"/>
      </linearGradient>
      <linearGradient :id="refId('ramp')" x1=".1" y1="0" x2=".95" y2="1">
        <stop stop-color="#d9caab"/><stop offset=".55" stop-color="#beaf98"/><stop offset="1" stop-color="#b8ad9b"/>
      </linearGradient>
      <linearGradient :id="refId('gold')" x1=".02" y1=".14" x2="1" y2=".52">
        <stop stop-color="#976134"/><stop offset=".23" stop-color="#dfaf64"/><stop offset=".36" stop-color="#ffe1a0"/><stop offset=".58" stop-color="#c19954"/><stop offset=".82" stop-color="#916234"/><stop offset="1" stop-color="#634729"/>
      </linearGradient>
      <linearGradient :id="refId('plaque-blue')" x1=".15" y1="0" x2=".92" y2="1">
        <stop stop-color="#284b83"/><stop offset=".47" stop-color="#1b3769"/><stop offset="1" stop-color="#142b54"/>
      </linearGradient>
      <pattern :id="refId('door-lattice')" width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 2h2V0m4 0v2h2M0 6h2v2m4 0V6h2M2 2l4 4m0-4L2 6M4 0v2m0 4v2M0 4h2m4 0h2" fill="none" stroke="#b98857" stroke-width=".66"/>
      </pattern>
      <g :id="refId('bracket')" stroke-linejoin="round">
        <path d="M-12 5h24l-3 6-4 1 2 4-2 1v7H-5v-7l-3-2 2-3-4-1Z" fill="#242b2a" stroke="#171f22" stroke-width=".8"/>
        <path d="M-11 6h22l-1 2-4 1-2 3h-8l-2-3-4-1ZM-8 11H8L7 13Q4 13 3 17H-3q-1-4-4-4Z" fill="#456b64" stroke="#a18c67" stroke-width=".52"/>
        <path d="M-6 16H6l-1 2-2 1-1 5H-2l-1-5-2-1Z" fill="#34545d" stroke="#7a8c7a" stroke-width=".49"/>
        <path d="M-10.4 7.3Q-2 11.1 1 17.7M10.4 7.3Q2 11.1-1 17.7" fill="none" stroke="#728077" stroke-width=".58"/>
        <path d="M-2 6H2v11l-1 4h-2l-1-4Z" fill="#2f5363" stroke="#ba9a62" stroke-width=".52"/>
        <path d="M-8 7h4m8 0h4M-5 13h2m6 0h2M-3 24h6" stroke="#d3ae6d" stroke-width=".52"/>
      </g>
      <g :id="refId('panel-frame')">
        <rect x="-15" y="2" width="30" height="13.5" rx="1.1" fill="#2c7477" stroke="#a78d56" stroke-width=".73"/>
        <path d="M-13 3.6H13l-1.8 2.4v5.5l1.8 2.4h-26l1.8-2.4V6Z" fill="#244b67" stroke="#c6a369" stroke-width=".58"/>
        <path d="M-14 4.5v7m28-7v7m-26 2.5h5m14 0h5" stroke="#83b39b" stroke-width=".55"/>
      </g>
      <g :id="refId('lotus-panel')">
        <use :href="use('panel-frame')"/>
        <circle cy="8.7" r="3.25" fill="#53888b" stroke="#cba66c" stroke-width=".62"/>
        <path d="M0 5.6q2.3 1 0 3.1-2.3-2.1 0-3.1Zm0 6.2q-2.3-1 0-3.1 2.3 2.1 0 3.1ZM-10 9q3.9-3.5 6.4 0-2.5 3.5-6.4 0Zm20 0q-3.9-3.5-6.4 0 2.5 3.5 6.4 0Z" fill="#b9a369"/>
      </g>
      <g :id="refId('scroll-panel')">
        <use :href="use('panel-frame')"/>
        <path d="M-10 9q3-4 6-1 2 2 4 .7Q2 7 4 8q3-3 6 1-3-1-4 1.3-2 2.4-6-.5-4 2.9-6 .5-1-2.3-4-1.3Z" fill="#bfa26b"/>
        <path d="M-8 6.8q1.8-1.8 3.7 0m8.6 0q1.9-1.8 3.7 0m-12 4.8h8" fill="none" stroke="#9bc2a3" stroke-width=".6"/>
      </g>
      <g :id="refId('dragon-panel')">
        <use :href="use('panel-frame')"/>
        <path d="M-9 10q3 1.7 5-.6t-.6-2q-1 .3 0 1.2m.6.8Q0 5 2.2 8.1t4.5.4q1.7-2 2.8-.4l-.6 1.3-1.4-.3-1 1.7M1 8 2 5.7m-1 4.1 1.1 2m5.4-4.4.6-1.2" fill="none" stroke="#d1af66" stroke-width=".72" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-9 6.7h2m-2 5.1h2m13 .1h3" stroke="#88a794" stroke-width=".5"/>
      </g>
      <g :id="refId('door')">
        <path d="M-22 0H22V62H-22Z" fill="#512e2c" stroke="#bb7752" stroke-width="1.4"/>
        <path d="M-19 4h38v12h-38Z" fill="#743f31" stroke="#c89758" stroke-width="1"/>
        <path d="M-17 6h34v8h-34Z" :fill="paint('door-lattice')"/>
        <path d="M-18 19H18V51H-18Z" fill="#382c2d" stroke="#c89758" stroke-width=".85"/>
        <path d="M-18 19H18V51H-18Z" :fill="paint('door-lattice')"/>
        <path d="M0 18v34m-17 2h34v6h-34Zm-3-35v33m40-33v33" fill="none" stroke="#b18155" stroke-width="1"/>
        <path d="M-19 62h38" stroke="#d3a679" stroke-width="1.45"/>
      </g>
      <g :id="refId('open-door')">
        <use :href="use('door')"/>
        <path d="M-19 18h38v43h-38Z" fill="#281f23" stroke="#9b583f" stroke-width=".9"/>
        <path d="M-19 19l8 4v31l-8 6Zm38 0-8 4v31l8 6Z" fill="#653b32" stroke="#b78358" stroke-width=".75"/>
        <path d="M-9 23H9V57H-9ZM-21 60h42v3h-42Z" fill="#201e23"/>
        <path d="M-14 58h28m-18-14v6m5-6v6" stroke="#a58060" stroke-width=".64" opacity=".52"/>
      </g>
      <g :id="refId('cypress')">
        <path d="M-4 3Q-1-34 1-67L4 2Z" fill="#313b38"/>
        <path d="M-37-7q-15-17 9-28-7-12 10-23 1-16 12-20 3-13 7-17 10 10 9 21 12 6 15 20 21 12 13 25 10 11 0 21-17 9-32 1-22 8-43 0Z" fill="#344d4b"/>
        <path d="M-29-16q11-8 19-5 11-11 26-3-9-13-24-10-11 2-21 18Zm15-36q6-5 15-21-1 18 12 28-13-8-27-7Z" fill="#7f8370" opacity=".39"/>
      </g>
      <g :id="refId('plaque-scroll')" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M0 0q1.1-3 3-2.3 2.3.7 1.1 2-1 1-2-.1m2.1 0q1.9-1.7 3-1 1.1.8.2 1.9-1 .8-1.8.1" stroke="#f4d289" stroke-width=".88"/>
        <path d="M1.2-1.1h1.7m.7 2.6h2.9" stroke="#a1753d" stroke-width=".57"/>
      </g>
    </defs>

    <g :id="refId('background')" data-part="qnd-background">
      <rect x="-800" y="-500" width="2800" height="1600" :fill="paint('sky')"/>
      <ellipse cx="345" cy="317" rx="641" ry="395" :fill="paint('daylight')"/>
      <g class="svg-clouds" fill="none" stroke-linecap="round">
        <path d="M-141 211q133-10 204-34 128-39 231-19m465-41q127-23 250 3 129 18 294-6M102 234q68-14 142-9m602-46q83 7 126 0t110-11" stroke="#e5d0af" stroke-width="2.5" opacity=".42"/>
        <path d="M-180 217q165 1 260-30 158-42 217-24m467-39q127-22 224 2l63 3" stroke="#ecdbc1" stroke-width=".85" opacity=".58"/>
      </g>
      <path d="M-700 421q202-47 328-51 188-35 291-6 129 22 218-12 79-30 132-16 88 19 128 21 79-14 167 6 76 17 156-12t166 1q96 41 188 0 95-33 185-20l520 55v210H-700Z" fill="#56686b" opacity=".61"/>
      <path d="M-700 423q198-7 357-38 217-29 340 1 132 48 263 20 118-11 190-6 140 12 240 1 142 3 218-17 123-59 292-14 165 30 342-13l310 30v215H-700Z" fill="#4a6061" opacity=".7"/>
      <g class="svg-trees" opacity=".9">
        <use :href="use('cypress')" transform="translate(99 447) scale(1.27)"/>
        <use :href="use('cypress')" transform="translate(167 450) scale(.97)"/>
        <use :href="use('cypress')" transform="translate(230 444) scale(.66)"/>
        <use :href="use('cypress')" transform="translate(971 447) scale(.89)"/>
        <use :href="use('cypress')" transform="translate(1041 451) scale(1.23)"/>
        <use :href="use('cypress')" transform="translate(1120 450) scale(1.01)"/>
      </g>
    </g>

    <g :id="refId('ground')" data-part="qnd-ground">
      <path d="M-800 444H2000V1000H-800Z" :fill="paint('ground-light')"/>
      <path d="M-800 466H2000m-2800 23H2000m-2800 29H2000m-2800 40H2000m-2800 53H2000M-320 667l675-224m-210 224 284-224m39 224 66-224m190 224-64-224m376 224-267-224m626 224-562-224" fill="none" stroke="#ded2b7" stroke-width=".83" opacity=".34"/>
      <path d="M486 674l95-230h41l95 230Z" fill="#d6c3a3" opacity=".2"/>
      <ellipse cx="620" cy="534" rx="356" ry="43" :fill="paint('contact')"/>
    </g>

    <g :id="refId('building')" data-part="qnd-building" transform="translate(600 0)">
      <HallPlatform :prefix="prefix">
        <g v-for="roof in roofOrder" :key="roof.level">
          <HallTimber :roof="roof" :prefix="prefix"/>
          <HallRoof :roof="roof" :prefix="prefix"/>
        </g>
        <g :id="refId('golden-finial')" data-part="qnd-golden-finial">
          <path d="M-23 122q3-5 6-7l3-9q14 3 28 0l3 9 6 7q-23 8-46 0Z" :fill="paint('glaze')" stroke="#233d62" stroke-width=".9"/>
          <path d="M-18 116q18 5 36 0m-30-4q12 3 24 0m-25-4q13 4 26 0" fill="none" stroke="#819db9" stroke-width="1" opacity=".87"/>
          <ellipse cy="105" rx="11.5" ry="2.8" fill="#452e24"/>
          <path d="M-10 105l3.8-7.8h12.4L10 105q-10 3.8-20 0Z" :fill="paint('gold')" stroke="#614428" stroke-width=".76"/>
          <path d="M-6.5 98v-4.9h13V98q-7 2.2-13 0Z" :fill="paint('gold')" stroke="#76522d" stroke-width=".75"/>
          <path d="M-5.1 93.5c.8-3.8-2.7-6.1-5.2-11.7-3.2-7.4.3-13.6 10.3-13.9 10 .3 13.5 6.5 10.3 13.9-2.5 5.6-6 7.9-5.2 11.7Q0 96-5.1 93.5Z" :fill="paint('gold')" stroke="#705032" stroke-width=".9"/>
          <path class="svg-gold" d="M-8.5 78q.8-7.1 8.8-7.1m-8 14.1q1.6 3.3 4.4 5.3m-2.1 9.1q4.6 1.1 10.8-.1" fill="none" stroke="#ffe4a8" stroke-width="1.0" stroke-linecap="round"/>
          <path d="M6 77q2 5.8-4 13.5" fill="none" stroke="#835c39" stroke-width=".76" opacity=".65"/>
        </g>
        <g :id="refId('plaque')" data-part="qnd-plaque" transform="translate(0 175)" stroke-linejoin="round">
          <title>祈年殿</title>
          <path d="M-19 3Q0-2 19 3l-2.2 54L0 61l-17-4Z" fill="#242831" opacity=".7" transform="translate(2 2)"/>
          <path d="M-20 0Q0-2.6 20 0l-2.7 55.8Q0 59-17.3 55.8Z" :fill="paint('gold')" stroke="#695232" stroke-width=".87"/>
          <path d="M-15 4Q0 1.9 15 4l-1.8 48.4Q0 54.5-13.2 52.4Z" :fill="paint('plaque-blue')" stroke="#e8bd75" stroke-width="1.24"/>
          <path d="M-12.9 6Q0 4.4 12.9 6l-1.6 44Q0 52-11.3 50Z" fill="none" stroke="#b38650" stroke-width=".51"/>
          <use v-for="n in 6" :key="'left'+n" :href="use('plaque-scroll')" :transform="`translate(${-17.8+n*.22} ${1+n*7.4}) rotate(89) scale(.78)`"/>
          <use v-for="n in 6" :key="'right'+n" :href="use('plaque-scroll')" :transform="`translate(${18.8-n*.20} ${1+n*7.4}) rotate(94) scale(.78)`"/>
          <path d="M-10 2q3 1.8 9.5-.6Q5 4.2 9.9 2M-13 54q5 1.8 9 .1 4 2 8 0 4 1.7 9.5-.2" fill="none" stroke="#fae1a2" stroke-width=".81"/>
          <!-- Original outline lettering drawn in the exhibit, kept as a separate replaceable group. -->
          <g data-part="qnd-plaque-lettering" fill="none" stroke="#edcb87" stroke-width="1.48" stroke-linecap="round">
            <path d="M5 2l2 2M2 6l7-.5q-2 4-7 8m4.5-3L6 20m.8-9.7 3 2.7m2.7-7.4q4.2-.4 7.4-2.3m-7.4 2.3q.4 10.9-3.5 14m4-10.7 8.3-.5m-4.1 1L17 20" transform="translate(-6.6 7) scale(.6)"/>
            <path d="M7.7 2q-1.5 4.1-5 7.4m4-3.8 14.2-.5M7.3 10.4l12.8-.4m-13 .6-.4 4.8m-4.6 1 20-.5M14 6l-.6 15" transform="translate(-7 22) scale(.62)"/>
            <path d="M3.5 3.3l.1 5.8Q3.5 16.8 1 19m3-15.6 8.7-.7-.4 4-8.2.2m1 3.5 8.1-.4M7 8.2l-.2 6m3.2-6-.1 5.9m-5.8.7 9.8-.4m-7.2 1.7Q6 18 3.3 19.6m7-4 3.1 2.2m1.9-14.6-.3 3.2-2 2.5m2.3-5.7 4.7-.3v4.9l2.3.1m-8.2 2.4 6.7-.3q-1.3 5.9-7.7 9.4m1.9-8.1q3 6.6 7.3 8.4" transform="translate(-7 37.5) scale(.63)"/>
          </g>
        </g>
      </HallPlatform>
    </g>
  </g>
</template>
