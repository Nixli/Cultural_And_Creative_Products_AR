<script setup>
const props=defineProps({prefix:{type:String,required:true}})
const id=part=>`${props.prefix}-${part}`
const paint=part=>`url(#${id(part)})`
const use=part=>`#${id(part)}`
const trees=[
  [45,390,1.34,'high-tree'],[135,393,1.10,'rounded-tree'],[212,389,1.63,'high-tree'],
  [278,394,1.24,'rounded-tree'],[329,398,1.03,'lake-willow'],[412,382,.69,'slender-tree'],
  [791,385,.79,'slender-tree'],[829,399,1.12,'lake-willow'],[931,398,1.59,'rounded-tree'],
  [1015,392,1.3,'high-tree'],[1096,397,1.04,'slender-tree'],[1174,396,1.45,'rounded-tree'],
]
const flowers=[
  [411,387,.84,-9,'#bf7390'],[439,389,1.02,7,'#d3b76c'],[467,393,.88,-6,'#bc7b9b'],
  [402,406,.71,8,'#e3d5af'],[449,408,.82,9,'#c495af'],[758,395,.88,-8,'#d5ba7c'],
  [786,397,1.02,8,'#b96e86'],[803,404,.74,12,'#e6ceaa'],[743,407,.73,-3,'#e4d497'],
]
const fronds=Array.from({length:27},(_,i)=>{
  const x=-43+i*3.4, y=-86+(i-13)**2*.080
  const bend=2.1*Math.sin(i*.78)
  const span=31+Math.sin(i*1.6)*12+(i%4)*5
  return `M${x.toFixed(2)} ${y.toFixed(2)}q${(bend-5).toFixed(2)} ${(span*.39).toFixed(2)} ${bend.toFixed(2)} ${span.toFixed(2)}`
}).join('')
</script>

<template>
  <defs>
    <linearGradient :id="id('sky')" x1="0" y1="-120" x2="0" y2="430" gradientUnits="userSpaceOnUse">
      <stop stop-color="#416974"/><stop offset=".47" stop-color="#8caead"/><stop offset=".76" stop-color="#b7c7b3"/><stop offset="1" stop-color="#ddd5b5"/>
    </linearGradient>
    <radialGradient :id="id('morning')">
      <stop stop-color="#f1e2b7" stop-opacity=".66"/><stop offset=".47" stop-color="#e5dbb8" stop-opacity=".28"/><stop offset="1" stop-color="#e5dbb8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient :id="id('leaves')" x1=".17" y1="0" x2=".77" y2="1">
      <stop stop-color="#9caa72"/><stop offset=".38" stop-color="#788c5f"/><stop offset="1" stop-color="#405f4f"/>
    </linearGradient>
    <linearGradient :id="id('willow')" x1=".20" y1="0" x2=".70" y2="1">
      <stop stop-color="#9ea469"/><stop offset=".53" stop-color="#72825e"/><stop offset="1" stop-color="#4e6853"/>
    </linearGradient>
    <g :id="id('high-tree')">
      <path d="M-4 3q5-56 0-113m0 96q-4-24-20-58m21 13q8-19 23-30" fill="none" stroke="#4d5d4a" stroke-width="4"/>
      <path d="M-39-41q-16-16 1-27-6-21 15-29 6-18 14-20 15-17 29 6 20 0 25 18 18 7 12 21 16 15 0 28-21 13-49 3-21 13-47 0Z" :fill="paint('leaves')"/>
      <path d="M-38-58q16-18 36-12 12-16 39-14m-55-18q16-10 25 0m17 30q13-2 26 10" fill="none" stroke="#bac08a" stroke-width="1.7" opacity=".46"/>
    </g>
    <g :id="id('rounded-tree')">
      <path d="M-3 3q3-25 0-68m0 50q11-20 25-30m-26 22q-4-18-21-29" fill="none" stroke="#435343" stroke-width="4"/>
      <path d="M-47-36q-20-14-5-23-2-18 16-21 7-18 30-14 12-7 22 2 18-4 25 14 19 0 20 15 18 8 5 22-17 12-44 4-27 14-46 5-14 10-33-4Z" :fill="paint('leaves')"/>
      <path d="M-45-57q17-13 36-9 16-13 26-8 9-5 23 8m-61-15q14-9 25-2m6 27q19-9 37 0" fill="none" stroke="#b3b582" stroke-width="1.7" opacity=".43"/>
    </g>
    <g :id="id('slender-tree')">
      <path d="M-2.4 5 0-99 3.4-95 1.6 5Z" fill="#5f624b"/>
      <path d="M-23-38q-9-7 2-12-5-9 5-14-5-8 5-16 0-12 8-14-1-9 5-18 8 9 9 19 11 4 9 15 11 6 8 17 10 9 4 17-10 10-31 2-12 10-24 4Z" :fill="paint('leaves')"/>
      <path d="M-16-58q13-4 16-12 8 1 15 8M-7-90q4-8 8-9" fill="none" stroke="#b0bb86" stroke-width="1.1" opacity=".53"/>
    </g>
    <g :id="id('lake-willow')" data-part="dgl-willows">
      <path d="M-5 4Q0-34 9-57 18-71 21-85m-14 35Q1-71-28-83m36 22q10-18 32-25" fill="none" stroke="#626451" stroke-width="5.45"/>
      <path d="M-.5-19q2-20 8-27" fill="none" stroke="#919173" stroke-width="1.66"/>
      <g class="dgl-willow-fronds">
        <path d="M-48-55q-5-18 1-29 7-12 19-10 10-17 27-13 18-7 28 4 15-1 20 11 17 6 15 21l-11 27-8-7-9 16-10-5-10 9-10-9-10 7-14-7-8 7-12-10-6 3Z" :fill="paint('willow')" opacity=".95"/>
        <path :d="fronds" fill="none" stroke="#536b4d" stroke-width="1.04" opacity=".76" stroke-linecap="round"/>
        <path :d="fronds" transform="translate(2.5 -6.1) scale(.96 1.02)" fill="none" stroke="#bcc18b" stroke-width=".68" opacity=".66"/>
        <path d="M-38-88q16-8 37-10 11-4 25 2m-44 7q14-9 26-5" fill="none" stroke="#d1c796" stroke-width="1.24" opacity=".50"/>
      </g>
    </g>
    <g :id="id('flowers')">
      <path d="M-16 3q-6-12 7-14 6-12 14-9 8-3 13 6 6 3 2 11-16 9-36 6Z" fill="#647756"/>
      <path d="M-12-10q-2-4 1-6 4-1 6 1 5 0 6 3-1 4-5 4-5 2-8-2Zm14-4q0-4 4-4 2-3 5 0 5 0 6 3-1 5-4 5-5 3-11-4Zm-2 9q0-3 3-4 3-2 6 0 4 0 4 4-4 4-10 3Z" fill="currentColor"/>
      <path d="M-7-12h1m2-1h1m10-2h1m4 0h1M7-6h1m-4 1h1" stroke="#f0d4b1" stroke-width=".87" stroke-linecap="round"/>
    </g>
  </defs>

  <g data-part="dgl-sky">
    <rect x="-1050" y="-850" width="3360" height="2130" :fill="paint('sky')"/>
    <ellipse cx="384" cy="206" rx="493" ry="301" :fill="paint('morning')"/>
    <g class="svg-clouds" opacity=".52">
      <path d="M-140 109q133-24 184-13 65-16 125-5 47-17 102-3l93 12q-64 11-136 10-77 14-154 5-94 10-214-6Zm911 53q52-17 111-8 49-14 106-6 52-7 124 11-59 10-110 8-61 10-132 4-52 6-99-9Z" fill="#e1deca"/>
      <path d="M98 190q77-13 129-9 44-11 93-1-50 10-103 11-61 10-119-1Zm720-78q42-11 83-5 58-10 88 0-30 11-71 13-48 7-100-8Z" fill="#e4e2d1"/>
    </g>
    <path d="M-850 350q260-80 545-55 154-50 290-19 90 27 218 33 95-37 229-22 97 22 181 11 142-42 271-24 142 41 284 13 150-33 418 23l575 11v216H-850Z" fill="#809c92" opacity=".62"/>
    <path d="M-850 369q280-44 541-35 181-48 386-21 177 38 354 7 163-25 315 9 92 9 193-31 97-18 199 22 242 45 486 16l538 25v207H-850Z" fill="#688577" opacity=".68"/>
  </g>
  <g :id="id('shore-scene')" data-part="dgl-shore-scene">
    <g data-part="dgl-garden">
      <path d="M-810 393q277-23 467-26 303-32 455-19 156 1 259 18 125 18 250-3 103-22 265 1 156 15 284-5 321-28 890 30v31H-810Z" fill="#677d61"/>
      <path d="M-800 410q423-4 666-17 141-4 297 1 138-18 283-4 137 2 294 4 188-14 284-2 213 4 268-7 263-16 507 11v24H-800Z" fill="#a2a386" opacity=".68"/>
      <path d="M93 387q16-19 35-16 12-14 29-9 11-15 34-10 11-14 28-9 15-8 29 5 23-4 36 12 18 5 29 22-96 9-220 5Zm705-2q8-14 24-17 7-14 21-12 9-14 28-12 12-14 36-7 13-8 32 0 16-5 35 12 29-8 57 10 27-2 44 16-123 15-277 10Z"
        fill="#647a59" stroke="#7d8c65" stroke-width="1" opacity=".66"/>
      <g v-for="[x,y,scale,tree] in trees" :key="x" :transform="`translate(${x} ${y}) scale(${scale})`">
        <use :href="use(tree)"/>
      </g>
      <g transform="translate(157 345)" opacity=".73" data-part="dgl-garden-hall">
        <path d="M7 22h139v42H7Z" fill="#d2c8a9" stroke="#a89c84" stroke-width=".97"/>
        <path d="M-1 9 134 6l21 21H-11Z" fill="#48695e" stroke="#416257" stroke-width="1.25"/>
        <path d="M-5 26h153M19 7l-7 17m22-18-5 18m22-18-2 17m20-18 1 18m17-18 4 18m14-18 7 18m11-18 11 18"
          fill="none" stroke="#92a291" stroke-width=".82"/>
        <path d="M20 34h19v19H20Zm25 0h19v19H45Zm25 0h18v19H70Zm25 0h19v19H95Zm25 0h18v19h-18Z"
          fill="#795648" stroke="#9e735c" stroke-width="1"/>
      </g>
    </g>
    <slot/>
    <g data-part="dgl-garden-flowerbeds">
      <use v-for="[x,y,scale,angle,color] in flowers" :key="x+'-'+y" :href="use('flowers')"
        :transform="`translate(${x} ${y}) rotate(${angle}) scale(${scale})`" :style="{ color }"/>
    </g>
    <g data-part="dgl-lakeshore">
      <path d="M-850 414q267 1 434 0 274-1 543 1 129-3 268-1 205 7 396 .8 124-1 295-.5 376 1 977-1v5.7H-850Z" fill="#b4ad93" stroke="#888c78" stroke-width="1.1"/>
      <path d="M-850 418.2H2102" fill="none" stroke="#67766b" stroke-width="1.37"/>
      <path d="M-100 411.5q133-1 268-.3m212 .6q217 1.4 426 .3m187-1q136-2 269-1.2"
        fill="none" stroke="#d1c7aa" stroke-width="1.25" opacity=".78"/>
      <path d="M223 411v-14m31 14v-14m31 14v-14m31 14v-14m31 14v-14M855 411v-14m30 14v-14m30 14v-14m30 14v-14m30 14v-14"
        stroke="#c9c3aa" stroke-width="2.35"/>
      <path d="M221 402h127m-127 5h127m506-5h123m-123 5h123" fill="none" stroke="#c4baa2" stroke-width="1.18"/>
    </g>
  </g>
</template>
