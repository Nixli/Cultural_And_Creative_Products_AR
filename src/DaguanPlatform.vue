<script setup>
const props=defineProps({prefix:{type:String,required:true}})
const id=part=>`${props.prefix}-${part}`
const paint=part=>`url(#${id(part)})`
const use=part=>`#${id(part)}`

const staircase = { treads:[], risers:[], edges:[] }
for(let i=0;i<9;i++) {
  const top=368+(i/9)**1.18*41
  const next=368+((i+1)/9)**1.18*41
  const seam=top+(next-top)*.68
  const width=94+(top-368)*.63
  const lip=94+(seam-368)*.63
  const bottom=94+(next-368)*.63
  staircase.treads.push(`M${600-width} ${top}H${600+width}L${600+lip} ${seam}H${600-lip}Z`)
  staircase.risers.push(`M${600-lip} ${seam}H${600+lip}L${600+bottom} ${next}H${600-bottom}Z`)
  staircase.edges.push(`M${600-lip} ${seam}H${600+lip}`)
}
</script>

<template>
  <defs>
    <g :id="id('stone-rail')">
      <path d="M0-14h30V0H0Zm4 2v7h7v-3H8v-4Zm12 0v4h-2v3h12v-7h-3v3h-4v-3Z"
        fill="#c3bca7" fill-rule="evenodd" stroke="#8c8878" stroke-width=".68"/>
      <path d="M0-14h30v2H0Zm0 11h30v2H0Z" fill="#e1d8bf"/>
      <path d="M.6-16v17m28.8-17v17" stroke="#918e7b" stroke-width="1.9"/>
      <path d="M-1-16v-2.5q1.7-3 3.5 0v2.5m25.1 0v-2.5q1.7-3 3.5 0v2.5" fill="#d6cfb8" stroke="#9a9685" stroke-width=".67"/>
    </g>
    <g :id="id('stone-lion')">
      <path d="M-12 0h23l3 5h-29Zm-2 5H14v7h-28Z" :fill="paint('granite')" stroke="#797766" stroke-width=".76"/>
      <path d="M-10 2Q-9-5-5-7Q-10-14-6-19q1.9-7 10-8 9 2 8 10 4 1 4 4l-3 3-3 1q2 5 2 12h-22Z"
        :fill="paint('granite')" stroke="#7f7c68" stroke-width=".9"/>
      <path d="M-5-18q-3-3-1-5 2-2 5 0 .7-4 3.5-4 3.4 1 3.3 4 3.5-1 4.5 1.7.4 3-2.8 4m-.7 2.5q4-1 6.6 1.2m-17.4 6q3.5-1.7 4.6-7m-5.3 16 1.6-8m8.1 8L8-7" fill="none" stroke="#888572" stroke-width=".85"/>
      <path d="M5-18.5h2m-8 15q6 3 9 0m-18 10h20" fill="none" stroke="#777563" stroke-width=".73"/>
    </g>
  </defs>
  <g data-part="dgl-platform">
    <path d="M432 363H766l48 35-13 19H396l-11-19Z" :fill="paint('granite')" stroke="#9b9784" stroke-width="1.22"/>
    <path d="M385 398h428l-12 19H396Z" :fill="paint('stone-shadow')" stroke="#8d8e7e" stroke-width=".78"/>
    <path d="M390 406h417M396 413h406m-400-37h396" fill="none" stroke="#8f8f7d" stroke-width=".89"/>
    <path d="M398 417h403m-409-18h415" fill="none" stroke="#e4dac0" stroke-width=".83" opacity=".79"/>
    <path d="M415 418v-12m22 7v-15m34 15v-13m265 13v-13m28 13v-13m29 11v-13" fill="none" stroke="#888a77" stroke-width=".69"/>
    <g data-part="dgl-platform-rails">
      <use v-for="x in [402,431,460,711,740,769]" :key="x" :href="use('stone-rail')" :transform="`translate(${x} 397)`"/>
    </g>
    <g data-part="dgl-stairs">
      <path :d="staircase.treads.join('')" :fill="paint('granite')"/>
      <path :d="staircase.risers.join('')" :fill="paint('stone-shadow')"/>
      <path :d="staircase.edges.join('')" stroke="#7d7e71" stroke-width=".77" fill="none"/>
      <path d="M498 372l-24 41h9l22-41Zm204 0 24 41h-9l-22-41Z" :fill="paint('granite')" stroke="#878777" stroke-width=".92"/>
      <path d="M502 371l-23 39m219-39 23 39" fill="none" stroke="#e2d9c0" stroke-width=".88" opacity=".76"/>
    </g>
    <g data-part="dgl-stone-lions">
      <use :href="use('stone-lion')" transform="translate(486 395) scale(.86)"/>
      <use :href="use('stone-lion')" transform="translate(714 395) scale(-.86 .86)"/>
    </g>
  </g>
</template>
