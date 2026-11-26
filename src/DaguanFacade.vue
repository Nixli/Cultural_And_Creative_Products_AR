<script setup>
import { daguanStoreys } from './daguanGeometry.js'
import { daguanMiddlePlaque, daguanPlaque } from './daguanPlaque.js'
import DaguanCouplet from './DaguanCouplet.vue'
const props=defineProps({prefix:{type:String,required:true}})
const name=part=>`${props.prefix}-${part}`
const paint=part=>`url(#${name(part)})`
const use=part=>`#${name(part)}`
</script>

<template>
  <defs>
    <clipPath :id="name('round-window-clip')"><circle r="17.8"/></clipPath>
    <g :id="name('round-window')">
      <circle r="23.6" fill="#eee1c1" stroke="#aa9c80" stroke-width=".9"/>
      <circle r="20.4" fill="#6c4b3e" stroke="#c49b71" stroke-width=".9"/>
      <circle r="17.9" fill="#433332" stroke="#604538" stroke-width="1.05"/>
      <path d="M-21-21H21V21H-21Z" :fill="paint('diamond-lattice')" :clip-path="paint('round-window-clip')"/>
      <path d="M-15.3 8.6A17.8 17.8 0 0 1 11.8-13.1" fill="none" stroke="#cf9c70" stroke-width=".92"/>
    </g>
  </defs>
  <g data-part="dgl-white-wall">
    <path d="M435 260q168 10 330-1v110l-23 5H435Z" :fill="paint('plaster')" stroke="#aa9883" stroke-width="1.2"/>
    <path d="M751 261l14-2v110l-14 5Z" fill="#9f957c" opacity=".45"/>
    <path d="M437 272q174 12 313 1v7q-163 9-313-2Z" fill="#7f705c" opacity=".30"/>
    <path d="M436 302q148 1 310 0m-310 58q156 2 314 0" fill="none" stroke="#bcb295" stroke-width=".70" opacity=".81"/>
    <path d="M435 364H751v10H435Z" :fill="paint('stone-shadow')" stroke="#998d73" stroke-width="1"/>
    <g data-part="dgl-round-windows">
      <use v-for="x in [483,717]" :key="x" :href="use('round-window')" :transform="`translate(${x} 324)`" data-part="dgl-round-window"/>
    </g>
  </g>

  <g data-part="dgl-entrance">
    <path d="M541 289H660V370H541Z" fill="#80604c" opacity=".50" transform="translate(2 1.5)"/>
    <rect x="541" y="287" width="118" height="82" :fill="paint('wood')" stroke="#774d3b" stroke-width="1.39"/>
    <rect x="548" y="294" width="103" height="72" :fill="paint('entrance-dark')" stroke="#533a34" stroke-width="1.2"/>
    <path d="M576 295h6v68h-6Zm43 0h5v68h-5ZM553 365l18-8h56l18 8Z" fill="#3f3e34" stroke="#433c34" stroke-width=".84"/>
    <path d="M587 320h24v38h-24Z" fill="#292a2b" opacity=".52"/>
    <g v-for="x in [549,631]" :key="x" :transform="`translate(${x} 293)`">
      <path d="M0 0h19v73H0Z" fill="#774b40" stroke="#aa6d4e" stroke-width="1.13"/>
      <path d="M2.6 2h13.8v42H2.6Z" fill="#3e3431" stroke="#c0885d" stroke-width=".78"/>
      <path d="M2.8 2.7h13.4v40.8H2.8Z" :fill="paint('diamond-lattice')"/>
      <path d="M2.7 48h13.6v19.6H2.7Zm2 2h9.6v15.2H4.7Z" fill="none" stroke="#b88c63" stroke-width=".84"/>
      <path d="M6 59q-1.3-3.8 3.5-4 4.5-.1 3.1 3.8-1.4 2-3.8 2.1" fill="none" stroke="#c09b71" stroke-width=".77"/>
    </g>
    <path d="M542 286H658v6H542Zm0 80h116v3H542Z" fill="#a16a50" stroke="#613e35" stroke-width="1"/>
    <path d="M547 291v72m106-72v72M545 289h110" fill="none" stroke="#d19465" stroke-width="1"/>
    <DaguanCouplet/>
    <g data-part="dgl-plaque" transform="translate(548 264)">
      <title>大觀樓</title>
      <path d="M0 1h104v26H0Z" fill="#493732" opacity=".71" transform="translate(1.3 1.7)"/>
      <rect width="104" height="26" rx=".9" :fill="paint('red-plaque')" stroke="#684031" stroke-width="1.27"/>
      <path d="M3 2.8h98v20.4H3Zm2 2h94v16.5H5Z" fill="none" stroke="#dda965" stroke-width=".74"/>
      <path d="M8 5.5q1.5 3.4 5.5 2.2M96 5.5q-1.5 3.4-5.5 2.2M8 20q1.5-3.4 5.5-2.2M96 20q-1.5-3.4-5.5-2.2" fill="none" stroke="#dbac72" stroke-width=".87"/>
      <path v-for="(glyph,i) in daguanPlaque" :key="glyph.character" :data-character="glyph.character" :d="glyph.outline"
        :transform="`translate(${16+24.5*i} 2.6)`" fill="#efc77f"/>
    </g>
  </g>

  <g data-part="dgl-timber">
    <path d="M513 79l7 1 2 89-4 1Zm171 1 6-1-5 91-4-1ZM433 120l6 1 11 122-5 1Zm329 3 5-1-10 124-5-1Z"
      :fill="paint('wood')" stroke="#714c41" stroke-width=".66"/>
    <path d="M435.1 127l11.1 102m318.5-98-10.4 103m-238-149 4.1 72m168.5-70-4.6 72" fill="none" stroke="#d18a60" stroke-width=".74" opacity=".63"/>
    <g v-for="storey in daguanStoreys" :key="storey.name" :data-part="`dgl-${storey.name}-windows`">
      <path :d="`M${storey.left} ${storey.top}H${storey.right}V${storey.floor}H${storey.left}Z`"
        :fill="paint('panel-wall')" stroke="#603b34" stroke-width="1.2"/>
      <use v-for="[x,y,w,h,style] in storey.windows" :key="x" :href="use('window-'+style)"
        :transform="`translate(${x} ${y}) scale(${w/32} ${h/40})`"/>
      <rect v-for="x in storey.columns" :key="x" :x="x-2.5" :y="storey.top" width="5.3" :height="storey.floor-storey.top"
        :fill="paint('wood')" stroke="#78463a" stroke-width=".71"/>
      <path :d="`M${storey.left} ${storey.floor-4}H${storey.right}`" stroke="#c18a64" stroke-width="1.42"/>
    </g>
    <g data-part="dgl-supplementary-plaques" fill="#36302e" stroke="#ae8a58" stroke-width="1.2">
      <g data-part="dgl-middle-plaque" transform="translate(569 192)">
        <title>拔浪千層</title>
        <rect width="62" height="13" rx=".7"/>
        <path d="M1.35 1.35h59.3v10.3H1.35Z" fill="none" stroke="#d2a46b" stroke-width=".47"/>
        <path v-for="(glyph,i) in daguanMiddlePlaque" :key="glyph.character" :data-character="glyph.character" :d="glyph.outline"
          :transform="`translate(${10+11.9*i} 2.45)`" fill="#e9bb76" stroke="none"/>
      </g>
      <rect x="499" y="193" width="7" height="39" rx=".6"/>
      <rect x="694" y="193" width="7" height="39" rx=".6"/>
      <path d="M502.5 198v28m195-28v28"
        fill="none" stroke="#c7a66c" stroke-width=".65"/>
    </g>
  </g>
</template>
