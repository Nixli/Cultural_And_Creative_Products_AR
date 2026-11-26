<script setup>
import { plaqueGlyphs } from './yellowCranePlaque.js'
const props = defineProps({ prefix: { type: String, required: true } })
const gold = `url(#${props.prefix}-gold-metal)`
</script>

<template>
  <g data-part="yhl-finial" transform="translate(606 68)">
    <path d="M-20 1q3.2-2.8 7-4.2l3.4-4.8H9.6l3.4 4.8Q16.8-1.8 20 1 0 5-20 1Z"
      :fill="gold" stroke="#765032" stroke-width=".91"/>
    <path d="M-12.4-5q.6-4.5 3.9-6.2h17Q11.8-9.5 12.4-5Q0-1-12.4-5Z" :fill="gold" stroke="#674630" stroke-width=".84"/>
    <path d="M-8.2-11.2q.8-3.6 3.6-5.2-5.6-3.6-4-8.5 1.2-4.5 8.6-4.7 7.4.2 8.6 4.7 1.6 4.9-4 8.5 2.8 1.6 3.6 5.2Q0-8-8.2-11.2Z"
      :fill="gold" stroke="#6c4932" stroke-width=".8"/>
    <path d="M-3.1-29.3q-2.1-1.7-.7-4.7 1.2-2 2.5-2.9L0-42l1.3 5.1q1.3.9 2.5 2.9 1.4 3-.7 4.7Z"
      :fill="gold" stroke="#795137" stroke-width=".6"/>
    <path d="M-9-6.4q8 1.4 16-.3m-13-15q.9-4.9 5.2-5.1M-2-34l1.1-2.4"
      fill="none" stroke="#ffe6a9" stroke-width=".82" stroke-linecap="round"/>
  </g>
  <g data-part="yhl-plaque" transform="translate(553.5 129.2) skewY(4.45)">
    <title>黃鶴樓</title>
    <path d="M-4 1H63V26H-4Z" transform="translate(1.5 1.6)" fill="#302724" opacity=".73"/>
    <path d="M-3 0H61V24H-3Z" :fill="gold" stroke="#65452d" stroke-width=".8"/>
    <path d="M-.5 2.4H58.5V21.6H-.5Z" fill="#252526" stroke="#b0804a" stroke-width=".65"/>
    <path d="M.6 3.2h56.8v17.5H.6Z" fill="none" stroke="#d9a965" stroke-width=".52"/>
    <path d="M1 4q1.2 3.2 3.2.9M57 4q-1.2 3.2-3.2.9M1 19.2q1.2-3 3.2-.8m52.8.8q-1.2-3-3.2-.8"
      fill="none" stroke="#deab67" stroke-width=".81"/>
    <g fill="#edc27c" stroke="#c08a55" stroke-width=".09">
      <path v-for="(glyph,i) in plaqueGlyphs" :key="glyph.character" :d="glyph.outline"
        :data-character="glyph.character" :transform="`translate(${4+17.7*i} 4.45)`"/>
    </g>
  </g>
</template>
