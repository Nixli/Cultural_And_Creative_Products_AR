<script setup>
import { foldedPlan, frameOn, project, stroke, surface } from './yellowCraneGeometry.js'
const props = defineProps({ prefix: { type: String, required: true } })
const id = part => `${props.prefix}-${part}`
const fill = part => `url(#${id(part)})`
const use = part => `#${id(part)}`

const deck = foldedPlan(180,145,31,1.5)
const deckTop = surface(...deck.map(project))
const stonework = [7,2,1,0].map((i,tone)=>{
  const a = deck[i], b = deck[(i+1)%8]
  const p = (t,h) => project([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,h])
  const slab = (upper,lower) => surface(p(0,upper),p(1,upper),p(1,lower),p(0,lower))
  const seams = [stroke(p(0,-6),p(1,-6)),stroke(p(0,-11),p(1,-11))]
  const blocks = tone===3 ? 15 : tone===1 ? 11 : 3
  for (let j=1;j<blocks;j++) {
    seams.push(stroke(p(j/blocks,-6),p(j/blocks,-1)),stroke(p((j+.45)/blocks,-11),p((j+.45)/blocks,-6)))
  }
  const intervals = tone===3 ? [[0,.29],[.71,1]] : [[.02,.98]]
  const rails = intervals.flatMap(([start,end])=>{
    const spans = Math.max(1,Math.round((end-start)*blocks*.68))
    return Array.from({length:spans},(_,j)=>frameOn(a,b,start+j*(end-start)/spans,
      start+(j+1)*(end-start)/spans,1.5,13))
  })
  return {tone,face:slab(1.5,-14),moulding:slab(1.8,-2.1),seams:seams.join(''),rails}
})

const paving = []
for (let z=-127;z<151;z+=21) {
  paving.push(stroke(project([-194,z,1.7]),project([195,z,1.7])))
  for(let x=-171;x<185;x+=41) {
    paving.push(stroke(project([x+(z%2)*6,z,1.7]),project([x+(z%2)*6,z+20,1.7])))
  }
}

const stairCount=13
const stairs = Array.from({length:stairCount},(_,i)=>{
  const z=145+(i/stairCount)**1.14*88
  const next=145+((i+1)/stairCount)**1.14*88
  const y=1.25-i*1.49
  const width=57+i*.57
  const p = (x, depth, h) => project([x,depth,h])
  return {
    tread:surface(p(-width,z,y),p(width,z,y),p(width,next,y),p(-width,next,y)),
    riser:surface(p(-width,next,y),p(width,next,y),p(width,next,y-1.6),p(-width,next,y-1.6)),
    edge:stroke(p(-width,next,y+.12),p(width,next,y+.12)),
  }
})
const stairRails = [-1,1].map(side=>{
  const a=[side*60,145,1.4], b=[side*67,233,-18.1]
  const highA=[a[0],a[1],a[2]+12], highB=[b[0],b[1],b[2]+12]
  const posts=[]
  for (const t of [0,.32,.65,1]) {
    const p=a.map((value,i)=>value+(b[i]-value)*t)
    const foot=project(p), head=project([p[0],p[1],p[2]+12])
    posts.push(stroke(foot,head))
  }
  return { side:surface(project(a),project(b),project(highB),project(highA)), posts:posts.join(''),
    crown:stroke(project(highA),project(highB)) }
})
</script>

<template>
  <defs>
    <linearGradient :id="id('stone-paving')">
      <stop stop-color="#eee0c5"/><stop offset=".47" stop-color="#bfb49f"/><stop offset="1" stop-color="#92978e"/>
    </linearGradient>
    <linearGradient :id="id('stone-front')">
      <stop stop-color="#b5a58d"/><stop offset=".4" stop-color="#a39886"/><stop offset="1" stop-color="#8f8a80"/>
    </linearGradient>
    <linearGradient :id="id('stone-side')">
      <stop stop-color="#8b8b7d"/><stop offset="1" stop-color="#686e6a"/>
    </linearGradient>
    <clipPath :id="id('paving-clip')"><path :d="deckTop"/></clipPath>
    <g :id="id('stone-panel')">
      <path d="M0 5h32v22H0Zm5 5v10h8v-3h-4v-7Zm13 0v7h-3v3h12V10h-3v5h-3v-5Z"
        fill="#b8afa0" fill-rule="evenodd" stroke="#786f61" stroke-width=".85"/>
      <path d="M1 4h30v3H1Zm0 20h30v2H1Z" fill="#e8dac0"/>
      <path d="M.7 3h3v24h-3Zm27.5 0h3v24h-3Z" fill="#c9bea8"/>
      <path d="M.5 4V1h3.4v3m24 0V1h4v3" fill="#daceb6" stroke="#8c8271" stroke-width=".7"/>
    </g>
  </defs>
  <g data-part="yhl-platform">
    <path :d="deckTop" :fill="fill('stone-paving')" stroke="#776e62" stroke-width="1"/>
    <path :d="paving.join('')" :clip-path="fill('paving-clip')" fill="none" stroke="#807c70" opacity=".44" stroke-width=".59"/>
    <g v-for="face in stonework" :key="face.tone">
      <path :d="face.face" :fill="fill(face.tone===1 ? 'stone-side' : 'stone-front')" stroke="#6e655a" stroke-width="1.04"/>
      <path :d="face.moulding" :fill="fill('stone-paving')" stroke="#958776" stroke-width=".61"/>
      <path :d="face.seams" stroke="#777165" fill="none" stroke-width=".68"/>
    </g>
  </g>
  <slot/>
  <g data-part="yhl-stone-balustrade">
    <g v-for="face in stonework" :key="face.tone" :opacity="face.tone === 1 ? .84 : 1">
      <use v-for="rail in face.rails" :key="rail" :href="use('stone-panel')" :transform="rail"/>
    </g>
  </g>
  <g data-part="yhl-stairs">
    <path :d="stairs.map(step=>step.tread).join('')" :fill="fill('stone-paving')"/>
    <path :d="stairs.map(step=>step.riser).join('')" :fill="fill('stone-front')"/>
    <path :d="stairs.map(step=>step.edge).join('')" fill="none" stroke="#7c7367" stroke-width=".74"/>
    <g v-for="(rail,i) in stairRails" :key="i">
      <path :d="rail.side" fill="#9d9583" opacity=".72" stroke="#726c60" stroke-width=".76"/>
      <path :d="rail.posts" fill="none" stroke="#bfb39d" stroke-width="2"/>
      <path :d="rail.crown" fill="none" stroke="#dfceb0" stroke-width="2.19"/>
    </g>
  </g>
</template>
