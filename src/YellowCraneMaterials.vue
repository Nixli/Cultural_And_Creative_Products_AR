<script setup>
const props = defineProps({ prefix: { type: String, required: true } })
const id = part => `${props.prefix}-${part}`
const use = part => `#${id(part)}`
const paint = part => `url(#${id(part)})`
const roofTones = {
  'gold-central':['#ae6e37','#d89543','#f2cb7d','#a9773c'],
  'gold-front':['#9e6636','#c7853d','#e5b765','#9c6537'],
  'gold-left':['#ae7947','#ca8b46','#e6af5f','#986136'],
  'gold-fold':['#8c623d','#b1773d','#d39e55','#835534'],
  'gold-side':['#72513b','#97613a','#b68348','#745135'],
  'gold-rear':['#745740','#94704b','#b68a51','#66513a'],
}
const wallTones = {
  front:['#56312e','#a0523d','#b76548'], side:['#302731','#633c35','#77503c'],
  fold:['#4a302f','#834637','#986448'], 'front-shadow':['#443332','#795344','#ac7551'],
}
</script>

<template>
  <defs>
    <linearGradient v-for="(stops,part) in roofTones" :id="id(part)" :key="part" x1=".1" y1="0" x2=".68" y2="1">
      <stop v-for="(color,i) in stops" :key="color" :offset="[0,.38,.79,1][i]" :stop-color="color"/>
    </linearGradient>
    <linearGradient v-for="(stops,tone) in wallTones" :id="id('wall-'+tone)" :key="tone" x1="0" y1="0" x2=".19" y2="1">
      <stop v-for="(color,i) in stops" :key="color" :offset="[0,.65,1][i]" :stop-color="color"/>
    </linearGradient>
    <linearGradient :id="id('roof-edge')" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#8b603b"/><stop offset=".45" stop-color="#624731"/><stop offset="1" stop-color="#343735"/>
    </linearGradient>
    <linearGradient :id="id('soffit')" x1=".05" y1=".1" x2=".66" y2="1">
      <stop stop-color="#718065"/><stop offset=".59" stop-color="#465f53"/><stop offset="1" stop-color="#333e3b"/>
    </linearGradient>
    <linearGradient :id="id('gold-metal')" x1=".05" y1=".08" x2=".95" y2=".66">
      <stop stop-color="#a16836"/><stop offset=".26" stop-color="#ffdd9a"/><stop offset=".46" stop-color="#d5a255"/>
      <stop offset=".73" stop-color="#9d6537"/><stop offset="1" stop-color="#674431"/>
    </linearGradient>
    <linearGradient :id="id('tile-end')">
      <stop stop-color="#e8bd77"/><stop offset=".59" stop-color="#c89155"/><stop offset="1" stop-color="#977048"/>
    </linearGradient>
    <linearGradient :id="id('wood-trim')">
      <stop stop-color="#844532"/><stop offset=".35" stop-color="#bc7952"/><stop offset="1" stop-color="#643a33"/>
    </linearGradient>
    <g :id="id('window-casing')">
      <path d="M0 0h32v28H0Z" fill="#31272a" stroke="#553530" stroke-width="1.05"/>
      <path d="M1.3 1.2h29.4v25.2H1.3Z" :fill="paint('wood-trim')" stroke="#cb9462" stroke-width=".72"/>
      <path d="M3.1 3h25.8v21.6H3.1Z" fill="#2a2729" stroke="#593c36" stroke-width=".92"/>
      <path d="M3.6 4h24.8v3.2H3.6Z" fill="#3a332e"/>
      <path d="M0 27h32" stroke="#c49164" stroke-width="1"/>
    </g>
    <g :id="id('window-screen')" fill="none">
      <path d="M4 8h24M4 21h24m-21-13v13m6-13v13m6-13v13m6-13v13M7 8l3 4 3-4m0 0 3 4 3-4m0 0 3 4 3-4m-18 13 3-4 3 4m0 0 3-4 3 4m0 0 3-4 3 4" stroke="#805d45" stroke-width=".84"/>
      <path d="M4 13h24m-24 3h24" stroke="#b98555" stroke-width=".59"/>
    </g>
    <g :id="id('lattice')">
      <use :href="use('window-casing')"/><use :href="use('window-screen')"/>
    </g>
    <g :id="id('door')">
      <use :href="use('window-casing')"/>
      <path d="M4 6h24v13H4Z" fill="#44332e"/>
      <use :href="use('window-screen')"/>
      <path d="M16 4v23m-10-4h7v3H6Zm13 0h7v3h-7Z" fill="none" stroke="#b27951" stroke-width="1.12"/>
      <path d="M14 20v2m4-2v2" stroke="#dcad71" stroke-width=".7"/>
    </g>
    <g :id="id('screen')">
      <use :href="use('window-casing')"/>
      <path d="M4 9h24m-12 0v15M6 11h8v10H6Zm12 0h8v10h-8ZM8 13h4v6H8Zm12 0h4v6h-4Z" fill="none" stroke="#8a6348" stroke-width=".9"/>
      <path d="M8 6h16m-7 4v13" stroke="#b78055" stroke-width=".57"/>
    </g>
    <g :id="id('side-window')">
      <use :href="use('window-casing')"/>
      <path d="M8 4v20m8-20v20m8-20v20M4 9h24M4 19h24M8 9l8 9 8-9" fill="none" stroke="#805f4d" stroke-width="1.06"/>
    </g>
    <g :id="id('entry')">
      <use :href="use('window-casing')"/>
      <path d="M2.6 7h26.8v19H2.6Z" fill="#221f26" stroke="#9b6849" stroke-width=".95"/>
      <path d="M3 7.5l7 2.2v13.6l-7 2.2Zm26 0-7 2.2v13.6l7 2.2Z" :fill="paint('wood-trim')" stroke="#925c41" stroke-width=".65"/>
      <path d="M4.6 11l4 1m-4 5.1 4 .5m-4 4.6 4-.4m18.8-10.8-4 1m4 5.1-4 .5m4 4.6-4-.4M11 24.6h10" stroke="#c68b58" stroke-width=".69"/>
    </g>
    <g :id="id('dougong')" stroke-linejoin="round">
      <path d="M0 0h32v5l-4 5-5 1 3 3-5 3-1 8h-8l-1-8-5-3 3-3-5-1-4-5Z" fill="#3a3933" stroke="#33312b" stroke-width="1"/>
      <path d="M1 2h30l-1 2-6 2-3 5H11L8 6 2 4ZM6 10h20l-1 2-5 2-2 4h-4l-2-4-5-2Z" fill="#577064" stroke="#a18a61" stroke-width="1"/>
      <path d="M10 16h12l-1 3-3 1v5h-4v-5l-3-1Z" fill="#3f605a" stroke="#a59163" stroke-width=".8"/>
      <path d="M3 3h7m12 0h7m-18 9h3m5 0h3m-9 12h6" stroke="#d2ab72" stroke-width=".82"/>
    </g>
    <g :id="id('sparrow')" stroke-linejoin="round">
      <path d="M-6 0h44v6h-7q-4 0-5 5 0 9-10 16-10-7-10-16-1-5-5-5h-7Z" fill="#674033" stroke="#4d322e" stroke-width="1.2"/>
      <path d="M-3 3h38M1 6q8 1 9 9 2 6 6 9 4-3 6-9 1-8 9-9m-18 14q-.8-3 2-4 .4-2-2-3m6 7q.8-3-2-4-.4-2 2-3" fill="none" stroke="#b49867" stroke-width="1.15"/>
    </g>
    <g :id="id('beam')">
      <path d="M0 1h32v26H0Z" fill="#3b524a" stroke="#523f35" stroke-width="1.75"/>
      <path d="M1.1 4h29.8v19.5H1.1Z" fill="#47695c" stroke="#a38b62" stroke-width="1.07"/>
      <path d="M4 15q5-6 9-2t3 0q4-4 11 2m-23 3h24M11 9h11m-9 5 3-3 3 3-3 3Z" fill="none" stroke="#c8a670" stroke-width="1.22"/>
    </g>
    <g :id="id('balustrade')" stroke-linejoin="round">
      <path d="M0 6h32v20H0Zm4 5v10h7v-2H8v-4h7v8h2v-8h7v4h-3v2h7V11h-8v3h-8v-3Z"
        fill="#81503c" fill-rule="evenodd" stroke="#50352e" stroke-width="1"/>
      <path d="M1 5h30v3H1Zm0 20h30v2H1Z" fill="#c2845c"/>
      <path d="M.7 3h2.2v24H.7Zm28.4 0h2.2v24h-2.2Z" fill="#945940"/>
      <path d="M1 4h30M3 24h26" stroke="#e1ae79" stroke-width=".55"/>
    </g>
    <g :id="id('curl')">
      <path d="M-6 1q5-.9 7.6-3.3l2-4.9q1 3 .2 5.8L8-2Q5 .1.6 2.5Z"
        :fill="paint('gold-metal')" stroke="#775034" stroke-width=".71"/>
      <path d="M-.4 1.1q3-2.5 4-6.1" fill="none" stroke="#e4b36d" stroke-width=".57"/>
    </g>
  </defs>
</template>
