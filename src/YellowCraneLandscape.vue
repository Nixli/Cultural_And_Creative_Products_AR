<script setup>
const props = defineProps({ prefix: { type: String, required: true } })
const id = part => `${props.prefix}-${part}`
const fill = part => `url(#${id(part)})`
const use = part => `#${id(part)}`
const skyline = [
  [108,40,18],[132,47,13],[150,34,24],[179,62,15],[199,72,22],[228,58,18],[253,34,22],
  [280,49,15],[304,28,11],[325,53,18],[354,37,24],[386,27,16],[426,42,13],[450,30,21],
  [742,25,14],[768,44,23],[798,59,19],[828,57,31],[869,34,18],[899,71,17],
  [930,84,21],[958,46,30],[992,56,20],[1022,41,16],[1047,62,24],[1080,33,20],
]
const groves = [
  [42,472,1.31,'cedar'],[123,466,1.11,'broadleaf'],[204,473,1.22,'canopy'],[275,472,1.05,'cedar'],
  [342,483,1.24,'broadleaf'],[380,503,.79,'canopy'],[822,495,.92,'canopy'],
  [868,481,1.13,'cedar'],[933,480,1.36,'broadleaf'],[991,482,1.28,'cedar'],[1108,490,1.62,'canopy'],
]
const riverLight = Array.from({length:27},(_,i)=>{
  const y = 373 + i*2.5
  const x = 395 + Math.sin(i*2.17)*(.9*i+4) - i*.32
  const span = 11 + i*1.29 + Math.abs(Math.cos(i*2.6))*14
  return `M${(x-span/2).toFixed(2)} ${y.toFixed(2)}h${span.toFixed(2)}`
}).join('')
</script>

<template>
  <g data-part="yhl-landscape">
    <defs>
      <linearGradient :id="id('sky')" x1="0" y1="-110" x2="0" y2="457" gradientUnits="userSpaceOnUse">
        <stop stop-color="#27364e"/><stop offset=".38" stop-color="#53657b"/>
        <stop offset=".61" stop-color="#9a8d94"/><stop offset=".82" stop-color="#c9a087"/><stop offset="1" stop-color="#eac39a"/>
      </linearGradient>
      <radialGradient :id="id('sun-haze')">
        <stop stop-color="#ffe2a6" stop-opacity=".77"/><stop offset=".53" stop-color="#f3b892" stop-opacity=".25"/><stop offset="1" stop-color="#efa98a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient :id="id('cloud')" x1=".4" x2=".27" y2="1">
        <stop stop-color="#b7a0a0"/><stop offset=".49" stop-color="#b7a2a0"/><stop offset="1" stop-color="#f1bd96"/>
      </linearGradient>
      <linearGradient :id="id('river')" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#a19d9b"/><stop offset=".48" stop-color="#788a92"/><stop offset="1" stop-color="#536f7b"/>
      </linearGradient>
      <linearGradient :id="id('slope')" x1=".12" y1="0" x2=".70" y2="1">
        <stop stop-color="#6d7356"/><stop offset=".44" stop-color="#4f6251"/><stop offset="1" stop-color="#293f40"/>
      </linearGradient>
      <radialGradient :id="id('contact')">
        <stop stop-color="#262c2c" stop-opacity=".66"/><stop offset=".60" stop-color="#343733" stop-opacity=".36"/><stop offset="1" stop-color="#43504a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient :id="id('leaves')" x1=".15" y1="0" x2=".74" y2="1">
        <stop stop-color="#968c60"/><stop offset=".47" stop-color="#677652"/><stop offset="1" stop-color="#384e46"/>
      </linearGradient>
      <g :id="id('broadleaf')">
        <path d="M-3 5Q1-32-3-65m1 52q-6-25-20-33m19 9 19-19" fill="none" stroke="#414538" stroke-width="3"/>
        <path d="M-39-36q-15-8-6-23 3-8 14-8-3-17 17-20 6-11 23-7 13-3 23 11 17 1 18 15 17 9 9 23-7 16-25 12-16 8-33 2-20 6-40-5Z" :fill="fill('leaves')"/>
        <path d="M-40-52q15-16 29-9 16-22 38-10m-44-8q11-9 24-5m18 17q17 7 27 14" fill="none" stroke="#c2a879" stroke-width="2" opacity=".42"/>
      </g>
      <g :id="id('cedar')">
        <path d="M-2 5 1-88l4 5L4 5Z" fill="#45483c"/>
        <path d="M-39-28q20-12 25-21-10 3-18 2 21-13 26-30-6 2-13 5 13-14 19-34 5 18 19 33l-11-3q11 18 27 29l-15-1q9 12 26 22-26 7-41-2-23 8-44 0Z" :fill="fill('leaves')"/>
        <path d="M-20-57q18-6 19-25 3 14 13 19m-35 26q13 0 22-12 10 9 25 12" fill="none" stroke="#bda676" stroke-width="1.58" opacity=".43"/>
      </g>
      <g :id="id('canopy')">
        <path d="M-3 0Q2-26-2-49m2 31 16-29m-15 26-18-15" fill="none" stroke="#484936" stroke-width="2.6"/>
        <path d="M-41-32q-5-10 5-16-1-13 13-16 8-9 20-6 7-13 22-8 13 3 14 16 13 1 16 10 11 11-2 20-13 7-31 1-17 6-28 0-14 7-29-1Z" :fill="fill('leaves')"/>
        <path d="M-35-48q18-10 34-6 11-11 23-8m-3 15q11-6 26 3" fill="none" stroke="#bfa878" stroke-width="1.7" opacity=".36"/>
      </g>
    </defs>
    <rect x="-1000" y="-750" width="3200" height="2000" :fill="fill('sky')"/>
    <ellipse cx="355" cy="273" rx="485" ry="333" :fill="fill('sun-haze')"/>
    <circle cx="350" cy="272" r="21" fill="#ffe8b4" opacity=".59"/>
    <g class="svg-clouds">
      <path d="M-110 145q93-28 166-21 68-13 143 4 29-9 70-4 25 7 65 12-84 8-142 4-71 16-163 8-76 2-139-3Zm800-62q66-13 108-4 62-17 122-1 59 1 123 15-80 8-138 3-66 10-127 2Z" :fill="fill('cloud')" opacity=".57"/>
      <path d="M-230 187q100-28 186-15 54-6 89 1 30 8 66 8-90 13-176 15-85 5-165-9Zm976 101q39-13 81-10 22-6 48 1 48-3 82 7-72 16-135 14-42 4-76-12Z" fill="#d0a79f" opacity=".30"/>
      <path d="M71 214q68-24 122-14 34-13 69-4l66 4q-37 11-86 13-78 15-171 1Zm724-36q73-24 126-10 51-16 100-5 62 2 97 15-102 14-169 9-69 7-154-9Z" :fill="fill('cloud')" opacity=".57"/>
      <path d="M123 219q78 2 148-10m577-25q89-1 156-11m-899-28 78-5" fill="none" stroke="#f5cbaa" stroke-width="1.2" opacity=".48" stroke-linecap="round"/>
    </g>
    <g fill="none" stroke="#454858" stroke-linecap="round">
      <path d="M312 181q4-4 8 .6 5-4 9-1m8 11q3.9-3.2 6.1 .4 4.1-2.9 7-.9m19-15q3.3-2.8 6 .4 4-2.8 6.8-.8m436 32q5-4 8.1 1 5.3-3.2 9.5-.4" stroke-width="1.16" opacity=".75"/>
    </g>
    <path d="M-850 378q283-85 487-60 179-46 329-6 81 46 168 22 86-18 169 11 122 15 245-28 110-30 226 6 120 53 212 20 121-40 240-17 252 50 674-29v182H-850Z" fill="#777d87" opacity=".52"/>
    <path d="M-850 387q242-66 476-39 191-63 484 2 169 5 308 19 166-45 309-48 167 60 308 32 207-23 384 35 229 6 417-49v177H-850Z" fill="#777b82" opacity=".88"/>
    <g opacity=".62" fill="#6f727d">
      <path v-for="[x,height,width] in skyline" :key="x" :d="`M${x} 375v-${height}h${width}v${height}Z`"/>
      <path d="M203 305v-14m736 5v-9m-64 32v-9" stroke="#666873" fill="none" stroke-width="1.2"/>
    </g>
    <g data-part="yhl-river">
      <path d="M-850 372Q374 368 658 374T2070 370V1200H-850Z" :fill="fill('river')"/>
      <path d="M-140 383Q222 377 315 380m480 2q139-2 337-3m-920 42 47-3m578 10 83-3m75 11 102-4m-939-29 130-2"
        fill="none" stroke="#d0c6b7" stroke-width="1" opacity=".45"/>
      <path d="M-85 389q234-16 548-9m-490 12q195-27 335-11m541-7q181-8 387 5M70 384v14m149-18v15m127-16v18m530-23v13m147-12v16" fill="none" stroke="#606976" stroke-width="1.28" opacity=".73"/>
      <path class="svg-water" :d="riverLight" fill="none" stroke="#e3b88d" stroke-width="1.15" opacity=".46" stroke-linecap="round"/>
      <path d="M850 396h25l-3.9 2.9h-17.5Zm-583 14h22l-3 2.5h-15Z" fill="#6e7580" stroke="#a6a6a3" stroke-width=".65"/>
    </g>
    <path d="M-930 607q258-36 452-69 204-85 396-61 181-13 313-58 109-32 221-20 75 9 140 2 123-16 237 20 61 29 160 29 167 39 314 35 304 57 805 46v832H-930Z" fill="#4f6256"/>
    <path d="M-900 686q304-78 493-108 103-47 245-34 96 9 280-61 202-35 304-32 66-15 168-2 121-6 220 20 83 40 184 39 173 30 346 16 425 73 787 47v736H-900Z" :fill="fill('slope')"/>
    <path d="M-740 621q211-35 416-102m129 77q201-53 345-97m776 2q116 31 356 40m-130 33q146 17 359 24" fill="none" stroke="#8a8b6f" stroke-width="1.55" opacity=".45"/>
    <g class="svg-trees">
      <use v-for="[x,y,scale,kind] in groves" :key="x" :href="use(kind)" :transform="`translate(${x} ${y}) scale(${scale})`"/>
    </g>
    <path d="M468 506q88-64 194-23 68 10 111 54l76 137H337q40-114 131-168Z" fill="#8b8872" opacity=".51"/>
    <path d="M-900 607q477-31 806-67 94-10 153-5 60-31 104-21 40-17 72-1 53-22 96 2 15-8 41-2l-35 115H-900Zm1738-57q30-33 54-28 26-24 62-13 28-21 61-9 40-11 76 11 82-9 142 38 372 38 696 23v96H859Z" fill="#3b5348" opacity=".78"/>
    <path d="M113 550q62-9 90-5 35-11 74-19m607 27q58-24 122-27 39-8 66 5m-166 27q81-13 194-10" fill="none" stroke="#8a8c61" stroke-width="2" opacity=".46"/>
    <ellipse cx="627" cy="513" rx="261" ry="42" :fill="fill('contact')"/>
  </g>
</template>
