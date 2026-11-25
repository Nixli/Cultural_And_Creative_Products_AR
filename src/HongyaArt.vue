<script setup>
const buildings = [
  { x: 710, ground: 302, width: 101, floors: 4, step: 34 },
  { x: 822, ground: 345, width: 87, floors: 4, step: 31 },
  { x: 901, ground: 398, width: 85, floors: 3, step: 29 },
  { x: 632, ground: 389, width: 143, floors: 5, step: 34 },
  { x: 479, ground: 378, width: 122, floors: 4, step: 34 },
  { x: 362, ground: 404, width: 110, floors: 3, step: 34 },
  { x: 811, ground: 432, width: 174, floors: 3, step: 25 },
  { x: 687, ground: 444, width: 133, floors: 3, step: 23 },
  { x: 524, ground: 451, width: 197, floors: 3, step: 28 },
  { x: 344, ground: 449, width: 165, floors: 2, step: 26 },
  { x: 259, ground: 457, width: 92, floors: 2, step: 23 },
]
</script>

<template>
  <g>
    <defs>
      <linearGradient id="hongya-sky" x2="0" y2="1">
        <stop stop-color="#111a3b"/><stop offset=".64" stop-color="#483750"/><stop offset="1" stop-color="#775154"/>
      </linearGradient>
      <linearGradient id="hongya-water" x2="0" y2="1">
        <stop stop-color="#312d48"/><stop offset="1" stop-color="#131c36"/>
      </linearGradient>
      <linearGradient id="hongya-wall">
        <stop stop-color="#663d39"/><stop offset=".49" stop-color="#9c5941"/><stop offset="1" stop-color="#462c39"/>
      </linearGradient>
      <linearGradient id="hongya-window" x2="0" y2="1">
        <stop stop-color="#ffd986"/><stop offset="1" stop-color="#c25c39"/>
      </linearGradient>
      <linearGradient id="hongya-roof" x2="0" y2="1">
        <stop stop-color="#6b4a49"/><stop offset=".84" stop-color="#302a43"/><stop offset="1" stop-color="#5b3a49"/>
      </linearGradient>
      <radialGradient id="hongya-moon">
        <stop stop-color="#fff0ca" stop-opacity=".55"/><stop offset="1" stop-color="#ffcbc3" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="590" fill="url(#hongya-sky)"/>
    <circle cx="394" cy="136" r="106" fill="url(#hongya-moon)"/>
    <circle cx="394" cy="136" r="22" fill="#fae4bb" opacity=".87"/>
    <g class="svg-clouds" fill="none" stroke="#dfb2ad" stroke-linecap="round">
      <path d="M16 116q132-14 217-2t126-3m98 46q139-14 226 1m93-29q124-15 210 1t174-6" stroke-width="3" opacity=".25"/>
      <path d="M84 153h118m105-7h136m328 26h129m105-70h145" opacity=".31"/>
    </g>
    <g fill="#e1c4ae">
      <circle v-for="n in 29" :key="n" :cx="37*n % 1200" :cy="34 + n*47 % 153" :r="n % 4 === 0 ? 1.25 : .7" :opacity=".2 + n % 6 * .08"/>
    </g>
    <path d="M0 354q123-72 226-72 83 7 124 34 100 27 187-2 105-53 188-52 111 16 175-16 98-47 163-23 65 16 137 66v190H0Z" fill="#333247"/>
    <path d="M0 401q143-66 280-39l81 11 57-43 98-5 43-39 67-11 30-49 86-6 67 20 46-25 116 16 58-21q93-2 171 27v241H0Z" fill="#292c41" stroke="#4c3c4e" stroke-width="2"/>
    <path d="M0 416q111-31 205-28m22 52 146-29 119-68m365-89 89 6 72-22m-100 83 79-40 117-22m-151 81 90-34 147-13" fill="none" stroke="#73545a" stroke-width="2" opacity=".55"/>
    <g opacity=".56" fill="#282f43">
      <path v-for="n in 18" :key="n" :d="`M${n * 16 - 10} 392v-${23+n%4*8}h12v${23+n%4*8}Z`"/>
    </g>
    <g fill="none" stroke="#e99865" opacity=".66">
      <path d="M13 416Q130 381 259 413M74 411V383l-14 7v25m14-13 83-22 72 37" stroke-width="2.6"/>
      <path v-for="n in 14" :key="n" :d="`M${84+n*10} 402h3`" stroke-width="1.8"/>
    </g>
    <rect y="465" width="1200" height="125" fill="url(#hongya-water)"/>
    <path d="M0 469q178 12 343-5t300 5q298 10 557-14v19q-229 23-521 13-263-18-485-3-88 7-194-2Z" fill="#4a3948"/>
    <path d="M0 477q178 9 343-8 154-8 300 8 298 10 557-14" fill="none" stroke="#de9164" opacity=".5" stroke-width="1.5"/>
    <g v-for="{ x, ground, width, floors, step } in buildings" :key="x" :transform="`translate(${x} ${ground})`">
      <path :d="`M${-width*.51} -6H${width*.51}l7 11H${-width*.51-7}Z`" fill="#443345" stroke="#bd744b" stroke-width="1.35"/>
      <g stroke="#745047" stroke-width="4.3">
        <path v-for="post in 6" :key="post" :d="`M${(post-3.5)*width*.165} -19v${34+post%3*3}`"/>
      </g>
      <g v-for="floor in floors" :key="floor" :transform="`translate(0 ${-floor * step})`">
        <path :d="`M${-width*.49} 0H${width*.48}V${step}H${-width*.49}Z`" fill="url(#hongya-wall)" stroke="#3d2837" stroke-width="2"/>
        <g v-for="bay in 7" :key="bay" :transform="`translate(${(bay-4)*width*.132} 0)`">
          <rect :x="-width*.051" y="8" :width="width*.092" :height="step - 10" fill="url(#hongya-window)" :opacity=".5 + (bay+floor)%4*.12"/>
          <path :d="`M${-width*.015} 8v${step-10}m${-width*.036} -${step*.35}h${width*.091}`" stroke="#6c3a3d" stroke-width="1.1"/>
        </g>
        <path :d="`M${-width*.51} ${step-5}H${width*.5}`" stroke="#f5b76f" stroke-width="1.6" stroke-dasharray="4 2"/>
        <path :d="`M${-width*.55} -5Q${-width*.39} -2 ${-width*.33} -${step*.43}H${width*.32}Q${width*.44} -2 ${width*.55} -7l-4 9H${-width*.5}Z`" fill="url(#hongya-roof)" stroke="#352937" stroke-width="1.1"/>
        <path :d="`M${-width*.55} -5Q${-width*.49} 2 ${-width*.31} 2H${width*.33}Q${width*.5} 2 ${width*.55} -7`" fill="none" stroke="#ffd281" stroke-width="2.05" :opacity="floor === 1 ? 1 : .86"/>
        <g class="svg-lanterns" fill="#ffe1a0">
          <circle :cx="-width*.43" cy="10" r="2.3"/><circle :cx="width*.40" cy="10" r="2.3"/>
        </g>
      </g>
    </g>
    <g class="svg-reflection" fill="none" stroke-linecap="round">
      <path v-for="n in 39" :key="n" :d="`M${231 + (n*73)%695} ${490+n*23%93}h${12+n%7*9}`" :stroke="n%3 ? '#f3a967' : '#d77c61'" :stroke-width="n % 4 ? 2 : 4" :opacity=".16 + n % 5 * .075"/>
    </g>
    <g class="svg-water" stroke="#ddafd1" stroke-linecap="round" opacity=".22">
      <path v-for="n in 23" :key="n" :d="`M${(n*97)%1130} ${496+n*19%93}h${17+n%6*11}`"/>
    </g>
    <path d="M1045 520q39 7 81 0l-8 8h-56Z" fill="#372d3f" stroke="#bd7959" stroke-width="1.1"/>
    <path d="M1068 520v-8h26v8m-32-8h38m-14 0v-5" fill="none" stroke="#d78860" stroke-width="1.4"/>
  </g>
</template>
