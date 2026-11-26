<script setup>
const props=defineProps({prefix:{type:String,required:true}})
const id=part=>`${props.prefix}-${part}`
const paint=part=>`url(#${id(part)})`
const waterline=420
const squash=.565
const mirror=`translate(0 ${waterline*(1+squash)}) scale(1 -${squash})`
const ripples = Array.from({length:13},(_,i)=>{
  const y=425+(i/12)**1.49*219
  const width=38+(i/12)**1.20*91
  const x=388+Math.sin(i*1.66)*(i*5.4+12)
  return `M${(x-width*.5).toFixed(2)} ${y.toFixed(2)}q${(width*.5).toFixed(2)} -1.2 ${width.toFixed(2)} .3`
}).join('')
const slices=[456,478,501,527,556,588,608].map((y,i)=>`M20 ${y}H1180v${1.8+i*.57}H20Z`).join('')
</script>

<template>
  <defs>
    <linearGradient :id="id('water')" x1="115" y1="420" x2="380" y2="760" gradientUnits="userSpaceOnUse">
      <stop stop-color="#8aa49a"/><stop offset=".46" stop-color="#638d88"/><stop offset=".83" stop-color="#426e72"/><stop offset="1" stop-color="#355c66"/>
    </linearGradient>
    <linearGradient :id="id('reflection-fade')" x1="0" y1="420" x2="0" y2="635" gradientUnits="userSpaceOnUse">
      <stop stop-color="#fff" stop-opacity=".81"/><stop offset=".38" stop-color="#fff" stop-opacity=".65"/>
      <stop offset=".79" stop-color="#fff" stop-opacity=".37"/><stop offset="1" stop-color="#fff" stop-opacity=".19"/>
    </linearGradient>
    <clipPath :id="id('water-clip')">
      <rect x="-1050" :y="waterline" width="3360" height="815"/>
    </clipPath>
    <mask :id="id('reflection-mask')" mask-type="luminance" maskUnits="userSpaceOnUse" x="-850" y="420" width="2950" height="228">
      <rect x="-850" y="420" width="2950" height="228" :fill="paint('reflection-fade')"/>
      <path :d="slices" fill="black" opacity=".42"/>
    </mask>
    <clipPath :id="id('wave-strips')"><path :d="slices"/></clipPath>
  </defs>
  <g data-part="dgl-water">
    <rect x="-1050" :y="waterline" width="3360" height="815" :fill="paint('water')"/>
    <g data-part="dgl-reflection" :clip-path="paint('water-clip')" :mask="paint('reflection-mask')">
      <use :href="`#${id('shore-scene')}`" :transform="mirror" opacity=".84"/>
      <g :clip-path="paint('wave-strips')">
        <use :href="`#${id('shore-scene')}`" :transform="`translate(4 0) ${mirror}`" opacity=".48"/>
      </g>
    </g>
    <g class="dgl-lake-waves" fill="none" stroke-linecap="round">
      <path :d="ripples" stroke="#d5d7af" stroke-width=".94" opacity=".35"/>
      <path d="M-50 444q103-4 180 1m484 22q78-4 161 0m121-28q115-4 212 2m-1254 52q107-4 156 0m710 47q149-4 252 0m-1257 35q130-6 213-1m1088 0q187-7 255 1m-882 48q165-9 322-4"
        stroke="#c4d0ad" stroke-width="1.12" opacity=".33"/>
      <path d="M-196 482q155-2 221 1m467-16q50-2 115 0m94 60q50-2 105 0m2 82q108-5 163-2m-1034 29q130-7 232-3"
        stroke="#2e6268" stroke-width="1.65" opacity=".32"/>
    </g>
    <path d="M-850 421.4H2110" fill="none" stroke="#e1d4ab" stroke-width=".85" opacity=".64"/>
  </g>
</template>
