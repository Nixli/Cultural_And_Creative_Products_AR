<script setup>
import { lightSources } from './hongyaBuildings.js'
import { line } from './hongyaGeometry.js'
const props = defineProps({ prefix: { type: String, required: true } })
const name = part => `${props.prefix}-${part}`
const fill = part => `url(#${name(part)})`
const use = part => `#${name(part)}`

const shore = x => 473 + (x-385)*.028
const metalPosts = []
const shortLines = []
for (let x = -660; x < 1900; x += 15) {
  metalPosts.push(line([x,shore(x)-2],[x,shore(x)-10]))
  if (x%2 === 0) shortLines.push(line([x+1,shore(x)-16],[x+8,shore(x+8)-16]))
}
const shoreline = (offset) => line([-780,shore(-780)+offset],[1950,shore(1950)+offset])

const tones = {
  amber: ['#bf7545','#df9b58','#edb779'],
  copper: ['#a05d4a','#c07c56','#dda171'],
  red: ['#844f55','#ad5b55','#d47765'],
  blue: ['#4e607d','#717c9a','#98aeae'],
}
const reflections = lightSources.map(({x,width,strength,tone}, i)=>{
  const bands = [[],[],[]]
  const start = shore(x)+6.7
  for (let j = 0; j < 32; j++) {
    const t = j / 31
    const y = start + t*(75 + 21*strength) + Math.sin(j*1.36+i)*1.38
    const half = (.18 + t*.53) * width
    const left = x - half + (Math.sin(j*1.22 + i*22) * (2 + t*8))
    const right = left + (1.5 + Math.abs(Math.sin(j*2.18 + i*6.2))*width*(.36+t*.45))
    bands[(j+i*2) % 3].push(line([left,y],[right,y - .32]))
  }
  return {x, strength, tone, shades:tones[tone], bands:bands.map(parts=>parts.join('')),
    halo: {cy:start+29,rx:width*.68,ry:35} }
})

const ripples = Array.from({length:51},(_,i)=>{
  const x = (i*137)%2080-365
  const y = Math.max(shore(x)+4, (i*37)%180+487)
  return line([x,y],[x+14+(i*9)%42,y+.4])
}).join('')
</script>

<template>
  <defs>
    <linearGradient :id="name('night')" x1="0" y1="-100" x2="0" y2="485" gradientUnits="userSpaceOnUse">
      <stop stop-color="#111a30"/><stop offset=".61" stop-color="#222c43"/><stop offset="1" stop-color="#465065"/>
    </linearGradient>
    <radialGradient :id="name('haze')">
      <stop stop-color="#ad7953" stop-opacity=".34"/><stop offset=".5" stop-color="#776578" stop-opacity=".15"/><stop offset="1" stop-color="#465164" stop-opacity="0"/>
    </radialGradient>
    <linearGradient :id="name('cliff')" x1="0" y1="0" x2=".26" y2="1">
      <stop stop-color="#242e39"/><stop offset=".64" stop-color="#33343b"/><stop offset="1" stop-color="#493936"/>
    </linearGradient>
    <linearGradient :id="name('river')" x1=".13" y1="0" x2=".24" y2="1">
      <stop stop-color="#292d42"/><stop offset=".33" stop-color="#202b43"/><stop offset="1" stop-color="#131e35"/>
    </linearGradient>
    <radialGradient :id="name('water-glow')">
      <stop stop-color="#ce8957" stop-opacity=".46"/><stop offset=".63" stop-color="#ad6551" stop-opacity=".16"/><stop offset="1" stop-color="#a0605a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient :id="name('road')" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#47404a"/><stop offset=".63" stop-color="#302c38"/><stop offset="1" stop-color="#242c39"/>
    </linearGradient>
    <g :id="name('streetlamp')">
      <path d="M0 1v-19q0-4 4-5h2" fill="none" stroke="#786a62" stroke-width="1.04"/>
      <path d="M-1.8 1h3.6M4.5-23h5l-1.1 2.15H5.3Z" fill="#9c8065" stroke="#5b4b49" stroke-width=".65"/>
      <ellipse cx="6.5" cy="-20" rx="10" ry="8" :fill="fill('amber-halo')" data-emission=""/>
      <path d="M5-21h3.7" stroke="#f8d89a" stroke-width="1.42" data-emission=""/>
    </g>
  </defs>
  <g data-part="hongya-sky">
    <rect x="-1000" y="-880" width="3240" height="2080" :fill="fill('night')"/>
    <ellipse cx="730" cy="286" rx="620" ry="375" :fill="fill('haze')"/>
    <g class="svg-clouds" fill="none" stroke-linecap="round">
      <path d="M-118 152q163-20 279-16t148-2m56 58q137-18 225-18m292-32q185-13 337 4m-255 54q82-7 181-6" stroke="#928a9d" stroke-width="4" opacity=".12"/>
      <path d="M77 203q118-9 175-6m62-61q76-7 158-6m431 20q146-18 231-5m56 39h91" stroke="#b5a5a9" stroke-width=".9" opacity=".26"/>
    </g>
    <path d="M-840 385q201-63 363-37 190 6 242-22 207-52 327-29 173 37 249 20 189-44 336-48 176-36 329 57 144 8 219-14 178-38 369-28l520 101v248H-840Z" fill="#293348" opacity=".62"/>
    <path d="M-840 409q184-63 309-23 163 46 397-27 200-55 309-37 95 9 200 48 210 16 354-34 176-94 347 16 165 35 298-15 117-20 267 4l540 68v220H-840Z" fill="#242f40"/>
    <path d="M56 415v-48h16v48m10 0v-35h16v35m13 0v-60h20v60m6 0v-43h17v43m8 0v-28h15v28m815-6v-72h18v72m8 0v-89h21v89m13 0v-72h20v72m13 0v-49h17v46" fill="#344050" opacity=".79"/>
  </g>
  <g data-part="hongya-cliff">
    <path d="M105 441q65-21 121-33l52-39 53 8 40-33 47 5 62-47 70 5 59-54 68 15 67-58 79 25 47-12 37 22 49-28 15 27 17 6 25 29 28 5 20 19 21 35 46 13 17 12 46 9 29 10 27 1 55 64H105Z" :fill="fill('cliff')" stroke="#353744" stroke-width="1.6"/>
    <path d="M223 431q83-33 150-36l68-28 65-1 56-37 92-26m231 11 64-33 38 20 37 1 36 46m-117-21 49 19 24 40 62 16m-174-69 23 44 61 44m-169-60 79 40 43 20M230 402l62-9 36-37m150-28 15-18 58-3" fill="none" stroke="#61514b" stroke-width="1.9" opacity=".53"/>
    <path d="M955 303l31 5-15 17-35 10 6-13Zm20 42 25-4 26 17-20 25-34-17Zm-34 41 14-17 22 20-13 21-21-4Zm-85-72 29 14-10 15-34-12Z" fill="#4b413c" opacity=".7"/>
    <path d="M934 292q-21-19-6-27 2-12 14-7-1-20 17-15 14-9 18 7 13 1 13 14 17 8 4 21-28 8-60 7Zm60 42q-14-14 6-25-3-13 16-12 6-10 21 1 15 1 15 11 13 5 13 19-46 13-71 6Z" fill="#29373a"/>
    <path d="M954 307l18-5 14 6m-46 44 40-14 34 10m-70 62 38-11 41 8 60 16m-18-42 21 9 34 7m-180-131 2 12m23-27 4 17m39 44 4-13m13 13 6 14" fill="none" stroke="#7f6654" stroke-width=".98" opacity=".48"/>
    <ellipse cx="914" cy="384" rx="137" ry="85" :fill="fill('amber-halo')" opacity=".5" data-emission=""/>
  </g>
  <g data-part="hongya-river">
    <path d="M-780 438L1950 516V1900H-780Z" :fill="fill('river')"/>
    <g data-part="hongya-reflections" data-emission="">
      <ellipse v-for="pool in reflections" :key="'pool'+pool.x" :cx="pool.x" v-bind="pool.halo"
        :fill="fill('water-glow')" :opacity="pool.strength * (pool.tone === 'blue' ? .26 : .72)"/>
      <g class="svg-reflection" fill="none" stroke-linecap="round">
        <g v-for="pool in reflections" :key="pool.x" :opacity="pool.strength">
          <path v-for="(band,i) in pool.bands" :key="i" :d="band" :stroke="pool.shades[i]"
            :stroke-width="1.65 - i*.43" :opacity=".48-i*.085"/>
        </g>
      </g>
    </g>
    <path class="svg-water" :d="ripples" stroke="#90a4b6" stroke-width=".72" fill="none" opacity=".32" stroke-linecap="round"/>
  </g>
  <g data-part="hongya-river-road">
    <path :d="`${shoreline(-23)}L1950 ${shore(1950)+5} -780 ${shore(-780)+5}Z`" :fill="fill('road')" stroke="#6c5d5a" stroke-width="1.1"/>
    <path :d="shoreline(-21)" stroke="#95827a" stroke-width="3"/>
    <path :d="shortLines.join('')" stroke="#bd9a83" stroke-width=".71" opacity=".45"/>
    <path :d="shoreline(2)" stroke="#88736b" stroke-width="5"/>
    <path :d="shoreline(5)" stroke="#1c2336" stroke-width="2"/>
    <g fill="none">
      <path :d="shoreline(-9) + shoreline(-5)" stroke="#7d8286" stroke-width="1.07"/>
      <path :d="metalPosts.join('')" stroke="#a89583" stroke-width="1.45"/>
    </g>
    <use v-for="x in [276,376,491,587,698,891,977]" :key="x" :href="use('streetlamp')"
      :transform="`translate(${x} ${shore(x)-9})`"/>
    <path d="M473 450l13 1 4 2 8 1-.1 3-28-.4 .5-3Zm491 14 15 0 6.5 3 10 1v3l-35-1v-3Z" fill="#1c2430" stroke="#a38b76" stroke-width=".66"/>
    <path d="M472 455h2m21 .7h2M963 467h4m24 1h3" fill="none" stroke="#ba795d" stroke-width=".69"/>
  </g>
</template>
