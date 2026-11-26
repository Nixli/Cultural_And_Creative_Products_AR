<script setup>
import { line, openingMatrix, polygon, project } from './hongyaGeometry.js'

const props = defineProps({ prefix: { type: String, required: true } })
const name = part => `${props.prefix}-${part}`
const use = part => `#${name(part)}`
const fill = part => `url(#${name(part)})`

function wall({ origin, width, depth, height, gates }) {
  const p = (x,z,h) => project(origin,x,z,h)
  const masonry = []
  for (const face of [0, 1]) {
    const span = face === 0 ? width : depth
    const f = (t,h) => face === 0 ? p(t-width,0,h) : p(0,t,h)
    const facade = polygon(f(0,0), f(span,0), f(span,height), f(0,height))
    const bricks = [[],[],[],[]]
    const edgeMarks = []
    const courses = Math.ceil(height / 7.6)
    const courseHeight = height / courses
    for (let row = 0; row < courses; row++) {
      const h = row*courseHeight
      let x = 0
      for (let brick = 0; x < span; brick++) {
        const next = Math.min(span,x+(brick === 0 && row%2 ? 5 : 12+(brick*3 + row*7)%7))
        bricks[(row*3+brick*13+face*2)%4].push(
          polygon(f(x+.28,h+.47), f(next-.35,h+.47), f(next-.35,h+courseHeight-.39), f(x+.28,h+courseHeight-.39)))
        if (brick % 3 === 1) edgeMarks.push(line(f(x+1,h+courseHeight-1),f(next-1.2,h+courseHeight-1)))
        x = next
      }
    }
    const cap = polygon(f(0,height-3), f(span,height-3), f(span,height+.2), f(0,height+.2))
    const crenels = []
    for (let start = 0; start < span; start += 14) {
      const end = Math.min(span,start+14), tooth = Math.min(end, start+8)
      const points = [f(start,height),f(start,height+5.8),f(tooth,height+5.8),f(tooth,height),f(end,height)]
      crenels.push({ block:polygon(...points), rim:line(...points) })
    }
    masonry.push({ facade, bricks:bricks.map(a=>a.join('')), edgeMarks:edgeMarks.join(''),cap,
      crenel:crenels.map(value=>value.block).join(''), rim:crenels.map(value=>value.rim).join(''),
      arches:gates.filter(gate=>gate[0]===face).map(([,x,w,h,base])=>({
        width:w, transform:openingMatrix(f(x,base),f(x+w,base),f(x,base+h)),
      })),
    })
  }
  return masonry
}

const walls = [
  wall({ origin:[817,462], width:134, depth:182, height:76, gates:[
    [0,47,42,49,2],[0,98,22,24,9],[1,18,27,33,8],[1,61,28,31,8],[1,108,28,29,8],[1,149,24,25,8],
  ] }),
  wall({ origin:[902,470], width:104, depth:116, height:36, gates:[
    [0,6,17,14,5],[0,29,15,14,5],[0,54,15,14,5],[1,40,20,18,4],[1,72,18,16,4],
  ] }),
]

const voussoirs = Array.from({length:9},(_,i)=>{
  const start = Math.PI + i*Math.PI/9 + .02
  const end = Math.PI + (i+1)*Math.PI/9 - .02
  const arc = (r,t) => [15 + r*Math.cos(t),12.3 + r*Math.sin(t)]
  return polygon(arc(14.05,start),arc(14.05,end),arc(10.55,end),arc(10.55,start))
}).join('')

const stairTrails = { steps: [], edges: [], posts: [] }
for (let i = 0; i < 11; i++) {
  const x = 719 - i * 4.2, y = 417 + i * 3.45
  stairTrails.steps.push(polygon([x,y],[x+17,y+.2],[x+14.5,y+3.6],[x-3.8,y+3.4]))
  stairTrails.edges.push(line([x-3.8,y+3.4],[x+14.5,y+3.6]))
  if (i%3===0) stairTrails.posts.push(line([x,y],[x,y-8]),line([x+17,y+.2],[x+17,y-8]))
}
</script>

<template>
  <defs>
    <linearGradient :id="name('wall-light')" x1="0" x2=".58" y2="1">
      <stop stop-color="#d29a66" stop-opacity=".36"/><stop offset=".38" stop-color="#b17c55" stop-opacity=".11"/><stop offset="1" stop-color="#222332" stop-opacity=".37"/>
    </linearGradient>
    <radialGradient :id="name('inner-gate')" cx=".69" cy=".91" r=".63">
      <stop stop-color="#f2b973"/><stop offset=".41" stop-color="#8f573f"/><stop offset=".85" stop-color="#392b35"/><stop offset="1" stop-color="#252431"/>
    </radialGradient>
    <g :id="name('open-arch')">
      <path d="M1.2 25.5V12.3a13.8 13.8 0 1 1 27.6 0v13.2Z" fill="#938577" stroke="#3b3540" stroke-width=".88"/>
      <path :d="voussoirs" fill="#b49a7b" stroke="#705a4e" stroke-width=".54"/>
      <path d="M4.6 25.3V12.2a10.4 10.4 0 0 1 20.8 0v13.1Z" fill="#221f2a" stroke="#c4926b" stroke-width=".79"/>
      <path d="M8.1 25.3V12.8a7.7 8.2 0 0 1 15.5 0v12.5Z" :fill="fill('inner-gate')" stroke="#473039" stroke-width=".78"/>
      <path d="M5.4 24.7V12.6Q6.6 3.9 14.3 2.7" fill="none" stroke="#92725c" stroke-width="1.05"/>
      <path d="M10 25v-7h9v7m-4.5-7v7M0 25.5h30" stroke="#9a6b4a" fill="none" stroke-width=".65"/>
      <path d="M15 16.2h4.4v1H15Z" fill="#efb66d" opacity=".8" data-emission=""/>
    </g>
  </defs>
  <g data-part="hongya-stone-wall">
    <g data-part="hongya-stone-stairs">
      <path d="M672 454l47-37 17 0-43 39-1 6h-20Z" fill="#514749" stroke="#302a32" stroke-width="1"/>
      <path :d="stairTrails.steps.join('')" fill="#8a7665" stroke="#4b413f" stroke-width=".62"/>
      <path :d="stairTrails.edges.join('')" fill="none" stroke="#c39872" stroke-width=".52"/>
      <path :d="stairTrails.posts.join('')" fill="none" stroke="#908071" stroke-width="1.8"/>
      <path d="M719 408l-45.6 38m62.6-37.8-45.6 38" fill="none" stroke="#a49c87" stroke-width="1.36"/>
    </g>
    <g v-for="(pair,index) in walls" :key="index">
      <g v-for="(face,side) in pair" :key="side">
        <path :d="face.facade" :fill="side ? '#343039' : '#4c4242'" stroke="#29252f" stroke-width="2"/>
        <path v-for="(brick,i) in face.bricks" :key="i" :d="brick"
          :fill="(side ? ['#5a4b47','#534647','#514245','#62524d'] : ['#736253','#665652','#766858','#826c5a'])[i]"/>
        <path :d="face.facade" :fill="fill('wall-light')"/>
        <path :d="face.edgeMarks" fill="none" stroke="#ac8d70" stroke-width=".47" opacity=".68"/>
        <path :d="face.cap" fill="#8a715b" stroke="#4b3939" stroke-width=".7"/>
        <path :d="face.crenel" :fill="side ? '#67554d' : '#87735e'" stroke="#413134" stroke-width=".56"/>
        <g data-emission="" fill="none" stroke-linejoin="round" stroke-linecap="round">
          <path :d="face.rim" stroke="#e28b4d" stroke-width="3.6" opacity=".37"/>
          <path :d="face.rim" stroke="#f5bb79" stroke-width="1.08" opacity=".91"/>
        </g>
        <g data-part="hongya-arches">
          <use v-for="arch in face.arches" :key="arch.transform" :href="use('open-arch')" :transform="arch.transform"/>
        </g>
      </g>
    </g>
    <g transform="translate(827 433) skewY(-4.1)" data-part="hongya-signboards">
      <rect x="-5" y="-10" width="67" height="15" rx="1" fill="#40444f" stroke="#78695d" stroke-width=".8"/>
      <text x="28" y="1" text-anchor="middle" fill="#e2e6dc" font-family="var(--serif)" font-size="10.5" font-weight="700" letter-spacing="3">洪崖洞</text>
    </g>
  </g>
</template>
