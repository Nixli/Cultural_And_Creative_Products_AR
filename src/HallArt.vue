<script setup>
const roofs = [
  { y: 257, width: 234, rise: 94, ribs: 44 },
  { y: 179, width: 185, rise: 97, ribs: 38 },
  { y: 105, width: 139, rise: 101, ribs: 32 },
]
const stairs = [450, 462, 474, 487, 501, 516, 532]
const columns = [423, 452, 487, 526, 570, 614, 660, 704, 745, 776]
const balcony = [-247, -216, -182, -147, -112, -78, -43, -8, 29, 64, 98, 134, 170, 205, 239]

function roofOutline({ width: w, rise: h }) {
  return `M0 0 C${-w * .16} ${h * .63} ${-w * .59} ${h * .85} ${-w} ${h}
    Q${-w * .68} ${h + 26} 0 ${h + 21} Q${w * .68} ${h + 26} ${w} ${h}
    C${w * .59} ${h * .85} ${w * .16} ${h * .63} 0 0Z`
}

function rib({ width, rise, ribs }, index) {
  const fraction = (index - 1) / (ribs - 1) * 2 - 1
  const x = fraction * width * .96
  return `M${fraction * 3} 5 Q${x * .32} ${rise * .85} ${x} ${rise + 15 * (1 - fraction ** 2)}`
}

function stoneRail(width, y, scale, number) {
  const x = balcony[number] * scale
  return `M${x} ${y + 26 * (1 - (x / width) ** 2)}v21`
}
</script>

<template>
  <g>
    <defs>
      <linearGradient id="sky" x2="0%" y2="100%">
        <stop stop-color="#16283e"/><stop offset=".57" stop-color="#405971"/><stop offset="1" stop-color="#bd9b83"/>
      </linearGradient>
      <linearGradient id="ground" x2="0%" y2="100%">
        <stop stop-color="#898f8d"/><stop offset="1" stop-color="#344b50"/>
      </linearGradient>
      <linearGradient id="glazed-roof" x1="18%" x2="75%" y1="0%" y2="96%">
        <stop stop-color="#7d9aa9"/><stop offset=".35" stop-color="#426a91"/><stop offset=".72" stop-color="#224c79"/><stop offset="1" stop-color="#233f66"/>
      </linearGradient>
      <linearGradient id="stone" x2="100%" y2="100%">
        <stop stop-color="#efe1bf"/><stop offset=".47" stop-color="#c4bbaa"/><stop offset="1" stop-color="#929b9b"/>
      </linearGradient>
      <radialGradient id="guard-moon">
        <stop stop-color="#f4d9a1"/><stop offset=".75" stop-color="#f0cea0"/><stop offset="1" stop-color="#d8ac80"/>
      </radialGradient>
      <pattern id="beam-pattern" width="16" height="9" patternUnits="userSpaceOnUse">
        <rect width="16" height="9" fill="#347275"/>
        <path d="m1 4.5 7-3.5 7 3.5L8 8Z" fill="none" stroke="#94a993" stroke-width=".7"/>
        <circle cx="8" cy="4.5" r="1.25" fill="#d9ae64"/>
      </pattern>
      <pattern id="window-pattern" width="16" height="24" patternUnits="userSpaceOnUse">
        <path d="M2 1h12v21H2Z M8 1v21 M2 11h12" fill="none" stroke="#ac8460" stroke-width=".8"/>
        <path d="M2 1l12 10m0-10L2 11" fill="none" stroke="#937763" stroke-width=".55"/>
      </pattern>
      <g id="cypress">
        <path d="M-4 0Q-1-30 0-60L5 0Z" fill="#283a3f"/>
        <path d="M-40-5q-10-19 9-30-7-20 11-27 3-22 17-26 12 8 15 24 25 10 19 30 21 13 9 30-19 13-40 10-27 3-40-11Z" fill="#263e40"/>
        <path d="M-33-23q14-9 18-32 5-10 12-18 4 7 6 17 16 8 18 19-16-8-30 8-10 8-24 6Z" fill="#3e5550"/>
      </g>
    </defs>

    <rect x="-900" y="-550" width="3000" height="1800" fill="#263b52"/>
    <rect x="-620" y="-220" width="2440" height="790" fill="url(#sky)"/>
    <g class="svg-clouds">
      <path d="M-90 163q137 7 207-22 61-25 149-15-80 21-128 39-70 20-228 11Zm832 49q180-1 246-24 59-16 130-9-60 9-122 28-84 24-254 16Z" fill="#e5c0a0" opacity=".26"/>
      <path d="M-65 128h135q52 2 112-19 68-18 152-4m413 159q77-15 161-15 61 0 121-14l145-18" fill="none" stroke="#dcbb98" stroke-width="1.5" opacity=".45"/>
      <path d="M99 211q106 5 180-13 74-18 147-14m402-34q84-8 180-10" fill="none" stroke="#e1bc9a" stroke-width="2" opacity=".29"/>
    </g>
    <circle cx="820" cy="173" r="72" fill="#e2b87d" opacity=".09"/>
    <circle cx="820" cy="173" r="56" fill="none" stroke="#e6c291" opacity=".45"/>
    <circle cx="820" cy="173" r="47" fill="url(#guard-moon)"/>
    <path d="M-500 381q184-53 258-53l51-30 68 20 83-27 78 13 78-24 53 22 117-39 47 43q175-55 336-3l116 3 61-44 85 29 66-39 100 23 68-29q108 30 233 25v185h-1823Z" fill="#4b6065" opacity=".65"/>
    <path d="M-300 414q199-68 347-47 142-54 310-21 189-31 357-16 169 5 367-14 145-22 397 51v155H-300Z" fill="#3d5557"/>
    <path d="M-330 420h1860v135H-330Z" fill="#5c5b5a"/>
    <path d="M-350 449h1900v210H-350Z" fill="url(#ground)"/>
    <path d="M-350 454h1900m-1900 52h1900m-1900 61h1900M110 600l335-160m650 160L765 440m-431 160 160-160m271 160-73-160" stroke="#d5ba98" fill="none" opacity=".25"/>
    <g class="svg-trees">
      <use href="#cypress" transform="translate(110 467) scale(1.65)"/>
      <use href="#cypress" transform="translate(211 451) scale(1.18)"/>
      <use href="#cypress" transform="translate(289 449) scale(.78)"/>
      <use href="#cypress" transform="translate(972 460) scale(1.23)"/>
      <use href="#cypress" transform="translate(1085 469) scale(1.63)"/>
      <path d="M-250 446q153-47 299-13 142-20 284-10l-35 37q-165-11-259 7-172-5-289 18Zm1690 0q-136-51-298-21-121-20-245 0l31 30q146-7 229 7 162-10 283 13Z" fill="#293f44"/>
    </g>

    <ellipse cx="600" cy="525" rx="357" ry="24" fill="#253641" opacity=".35"/>
    <g transform="translate(600 0)" stroke-linejoin="round">
      <path d="M-311 485c1-20 137-37 311-37s310 17 311 37v29c-53 21-179 30-311 30s-258-9-311-30Z" fill="url(#stone)" stroke="#7e8885" stroke-width="1.5"/>
      <path d="M-310 484q125 39 310 39t310-39m-310 45q182 0 310-29m-620 0q128 29 310 29" stroke="#837f75" fill="none" opacity=".8"/>
      <path d="M-276 462q76-27 276-35 200 8 276 35v28q-97 39-276 38-179 1-276-38Z" fill="url(#stone)" stroke="#8d918b"/>
      <path d="M-275 462q131 43 275 43t275-43m-273 48q152-2 272-33m-548 0q120 31 274 33" stroke="#8a847a" fill="none"/>
      <path d="M-240 437q80-29 240-34 160 5 240 34v29q-85 43-240 39-155 4-240-39Z" fill="url(#stone)" stroke="#91938a"/>
      <path d="M-240 438q108 38 240 38t240-38m-240 44q120 0 239-37m-478 0q119 37 239 37" stroke="#938a7f" fill="none"/>
      <g fill="none" stroke="#f1dfba" stroke-width="3.4">
        <path d="M-311 474q134 46 311 46t310-46M-276 451q122 44 276 44t276-44M-239 427q109 37 239 37t239-37"/>
        <path v-for="n in balcony.length" :key="n" :d="stoneRail(310,478,1.19,n-1)+stoneRail(276,454,1.05,n-1)+stoneRail(240,430,.91,n-1)" stroke-width="3.8"/>
      </g>
      <path d="M-41 439h82l54 104H-95Z" fill="#bcb2a6" stroke="#7c7c72" stroke-width="1.4"/>
      <path v-for="(step,i) in stairs" :key="step" :d="`M${-46-i*7} ${step}h${92+i*14}`" stroke="#857f75" stroke-width="2.5"/>
      <path d="m-49 438 9 1-51 103-17 3Zm98 0-9 1 51 103 17 3Z" fill="#e5d7ba" stroke="#9b9488"/>
    </g>

    <!-- The tiled eaves are drawn over the timber wall, from the lowest roof up. -->
    <path d="M412 343h376v89q-72 25-188 25t-188-25Z" fill="#6d433e" stroke="#47383e" stroke-width="2"/>
    <path d="M422 371h356v56q-66 22-178 22t-178-22Z" fill="#4f4346"/>
    <path d="M426 373h347v53q-70 21-173 21-103 0-174-21Z" fill="url(#window-pattern)"/>
    <g v-for="x in columns" :key="x" :transform="`translate(${x} 0)`">
      <path :d="`M-6 359h12v${90-Math.abs(600-x)*.065}H-6Z`" fill="#ae5b4d" stroke="#643f3b" stroke-width="1"/>
      <path :d="`M-3 363v${84-Math.abs(600-x)*.065}`" stroke="#d58c67" stroke-width="1.6" opacity=".88"/>
    </g>
    <path d="M418 357q77 20 182 20t182-20v17q-85 21-182 21t-182-21Z" fill="url(#beam-pattern)"/>
    <path d="M423 431q78 23 177 23t177-23" fill="none" stroke="#e3c09a" stroke-width="3"/>
    <path d="M438 272h324v47q-82 23-162 23t-162-23Z" fill="#864d45"/>
    <path d="M438 278h324v38q-78 26-162 26t-162-26Z" fill="url(#window-pattern)"/>
    <path d="M477 202h246v44q-45 21-123 21t-123-21Z" fill="#794943"/>
    <path d="M480 210h240v36q-41 17-120 18t-120-18Z" fill="url(#window-pattern)"/>

    <g v-for="roof in roofs" :key="roof.y" :transform="`translate(600 ${roof.y})`">
      <path :d="roofOutline(roof)" fill="url(#glazed-roof)" stroke="#1a314c" stroke-width="2.4"/>
      <g fill="none" stroke="#97aabd" stroke-width=".82" opacity=".64">
        <path v-for="n in roof.ribs" :key="n" :d="rib(roof,n)"/>
      </g>
      <path :d="`M${-roof.width} ${roof.rise} Q0 ${roof.rise+42} ${roof.width} ${roof.rise}L${roof.width-6} ${roof.rise+8}Q0 ${roof.rise+51} ${-roof.width+6} ${roof.rise+8}Z`" fill="#1c354d"/>
      <path :d="`M${-roof.width+3} ${roof.rise+3} Q0 ${roof.rise+44} ${roof.width-3} ${roof.rise+3}`" fill="none" stroke="#c1a178" stroke-width="1.55"/>
    </g>
    <path d="M588 105h24v8h-24Zm3-5q-7-12-1-18 8-8 16-1 8 6 1 19Zm8-22v-8" fill="#d5a65f" stroke="#886548" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M593 88q5-5 10-3m-11 23h15" class="svg-gold" fill="none" stroke="#ffe1a0" stroke-width="1.45"/>
    <path d="M587 242h26v38h-26Z" fill="#193e68" stroke="#d9ab66" stroke-width="2.3"/>
    <path d="M596 250h8m-7 8h6m-7 8h8m-8 7h8" stroke="#e5b66e" stroke-width="1.1"/>
    <g class="svg-clouds" fill="none" stroke="#9fb3ae" opacity=".3" stroke-linecap="round">
      <path d="M-75 514h244q20 0 38-9 28-10 53-7m678 3q37 0 66 11 33 11 107 11h121M8 527h158m878 6h115"/>
    </g>
  </g>
</template>
