<script setup>
import { daguanCouplet } from './daguanCouplet.js'

const boards = [
  { side:'lower', x:525, text:daguanCouplet.lower, label:'下联' },
  { side:'upper', x:661, text:daguanCouplet.upper, label:'上联' },
].map(({text,...board})=>{
  const characters = text.match(/\p{Script=Han}/gu)
  return { ...board, columns:[0,30,60].map(start=>characters.slice(start,start+30).join('')) }
})
</script>

<template>
  <g data-part="dgl-couplet">
    <g v-for="board in boards" :key="board.side" :data-side="board.side"
      :transform="`translate(${board.x} 283)`">
      <title>{{ board.label }}</title>
      <rect x="2.3" y="1.9" width="13.8" height="84.5" rx=".8" fill="#413b36" opacity=".53"/>
      <path d="M0 0h14v84H0Z" fill="#23365a" stroke="#514735" stroke-width=".74"/>
      <path d="M1.2 1.3h11.6v81.4H1.2Z" fill="#2b3f69" stroke="#917e60" stroke-width=".48"/>
      <path d="M.6 1.3v80.8m12.8-80.8v80.8" stroke="#b69960" stroke-width=".40" opacity=".64"/>
      <text v-for="(column,i) in board.columns" :key="i" :x="10.3-i*3.3" y="2.9" fill="#ebc886"
        font-family="var(--serif)" font-size="2.56" letter-spacing=".085" writing-mode="vertical-rl"
        text-orientation="upright">{{ column }}</text>
    </g>
  </g>
</template>
