<script setup>
const props=defineProps({prefix:{type:String,required:true},roof:{type:Object,required:true}})
const paint=part=>`url(#${props.prefix}-${part})`
const clip=`${props.prefix}-tiles-${props.roof.level}`
const frieze={
  upper:{y:118,x:[520,544,568,592,616,640,664],w:.61},
  middle:{y:183,x:[499,529,559,619,649,679],w:.76},
  lower:{y:254,x:[440,472,504,536,568,600,632,664,696,728],w:.80},
}[props.roof.level]
const use=part=>`#${props.prefix}-${part}`
</script>

<template>
  <g :data-part="`dgl-roof-${roof.level}`">
    <defs><clipPath :id="clip"><path :d="roof.contour"/></clipPath></defs>
    <path :d="roof.soffit" :fill="paint('roof-soffit')" stroke="#4f332e" stroke-width="1.1"/>
    <g data-part="dgl-rafters" fill="none">
      <path :d="roof.wood" stroke="#4b2c28" stroke-width="2.05" opacity=".85"/>
      <path :d="roof.woodGlint" stroke="#aa6247" stroke-width=".72" opacity=".83"/>
    </g>
    <path :d="roof.contour" :fill="paint('glaze-'+roof.level)" stroke="#925738" stroke-width="1"/>
    <g data-part="dgl-roof-tiles" :clip-path="`url(#${clip})`">
      <path :d="roof.wing" fill="#8d4534" opacity=".33"/>
      <g fill="none">
        <path :d="roof.tile" stroke="#854631" stroke-width="2.04" opacity=".83"/>
        <path :d="roof.tile" stroke="#c58556" stroke-width="1.22" transform="translate(-.31)"/>
        <path :d="roof.tile" stroke="#fed39c" stroke-width=".65" transform="translate(-.67 -.2)" opacity=".74"/>
        <path :d="roof.seams" stroke="#7f4d39" stroke-width=".61" opacity=".63"/>
      </g>
    </g>
    <path :d="roof.edge" :fill="paint('tile-end')" stroke="#7c4b37" stroke-width=".84"/>
    <path :d="roof.back" fill="none" stroke="#925437" stroke-width="1.65"/>
    <path :d="roof.back" transform="translate(0 -.64)" fill="none" stroke="#e3a876" stroke-width=".76"/>
    <path :d="roof.drops" fill="#683d31"/>
    <path :d="roof.caps" fill="#e8b278" stroke="#976043" stroke-width=".43"/>
    <path :d="roof.front" transform="translate(0 -.38)" stroke="#edbe8a" fill="none" stroke-width=".85"/>
    <g data-part="dgl-painted-beams">
      <use v-for="x in frieze.x" :key="x" :href="use('painted-bay')"
        :transform="`translate(${x} ${frieze.y}) scale(${frieze.w} .63)`"/>
      <use v-for="x in frieze.x" :key="'b'+x" :href="use('bracket')"
        :transform="`translate(${x} ${frieze.y+.9}) scale(.66)`"/>
    </g>
    <use :href="`#${prefix}-ridge-tip`" :transform="`translate(${roof.left.join(' ')}) scale(-1 1)`"/>
    <use :href="`#${prefix}-ridge-tip`" :transform="`translate(${roof.right.join(' ')})`"/>
    <g v-if="roof.level==='upper'" data-part="dgl-finial" transform="translate(600 88)">
      <path d="M-11 1q2.3-4.2 6-4.5h10q3.7.3 6 4.5l-11 2Z" :fill="paint('gilt')" stroke="#815035" stroke-width=".64"/>
      <path d="M-6.3-3v-3.9l2.1-.7v-4.8l1.1-.9v-4.6l2 .1L0-23l1.4 5h2v4.6l1.2.9v4.9l1.7.7V-3Z"
        fill="#a9664c" stroke="#754835" stroke-width=".78"/>
      <path d="M-7.2-6.8h14.4l-2.1 1.4H-5.3Zm2-5.5h10.4l-1.7 1.6h-7Zm.59-5.18h9.2l-1.5 1.58h-6.2Z" :fill="paint('gilt')" stroke="#9d6948" stroke-width=".43"/>
      <path d="M-1.4-16.8v7.5m-4.2 5.1h2.7m.1 4.3h5.2" stroke="#e4bb83" stroke-width=".65" fill="none"/>
      <use :href="`#${prefix}-ridge-tip`" transform="translate(-42 -1) scale(.53)"/>
      <use :href="`#${prefix}-ridge-tip`" transform="translate(40 1) scale(-.50 .50)"/>
    </g>
  </g>
</template>
