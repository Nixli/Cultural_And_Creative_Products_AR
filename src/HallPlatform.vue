<script setup>
import { pointOnRing, ringBand, ringLine, roundPlacement } from './hallGeometry.js'

const props = defineProps({ prefix: { type: String, required: true } })
const paint = (name) => `url(#${props.prefix}-${name})`
const asset = (name) => `#${props.prefix}-${name}`
const offset = (ring, dy, dx = 0) => ({ ...ring, y: ring.y + dy, radius: ring.radius + dx })
const position = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`

function masonry(ring, height) {
  const courses = [3.9, height * .41, height * .72, height - 2.1, height + .6]
  const cuts = courses.map((amount) => ringLine(offset(ring, amount, 2.3)))
  for (let row = 0; row < 2; row++) {
    for (let i = -10; i < 11; i++) {
      const joint = (i + row * .5) * .139
      const [x, y] = pointOnRing(offset(ring, courses[1 + row], 2.3), joint)
      cuts.push(`M${x.toFixed(1)} ${y.toFixed(1)}v${(courses[row + 2] - courses[row + 1]).toFixed(1)}`)
    }
  }
  return cuts.join('')
}

const platforms = [
  { radius: 302, y: 504, depth: 18, height: 19, opening: 92, panels: 9 },
  { radius: 272, y: 470, depth: 17, height: 17, opening: 79, panels: 9 },
  { radius: 243, y: 436, depth: 16, height: 15, opening: 67, panels: 8 },
].map(({height, opening, panels, ...ring}) => {
  const rail = offset(ring, -.9, -5)
  const range = 1.52
  const inner = Math.asin(opening / rail.radius)
  const sides = [-1, 1].map(side => Array.from({ length: panels + 1 }, (_, i) =>
    side * (inner + i / panels * (range - inner))).sort((a, b) => a - b))
  const spans = sides.flatMap(angles => angles.slice(0, -1).map((angle, i) => {
    const [x1, y1] = pointOnRing(rail, angle)
    const [x2, y2] = pointOnRing(rail, angles[i + 1])
    const skew = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI
    return `translate(${x1} ${y1}) skewY(${skew}) scale(${(x2 - x1) / 32} 1)`
  }))
  return {
    ...ring, height, spans, seams: masonry(ring, height),
    posts: sides.flat().map(angle => roundPlacement(rail, angle)),
    weeps: [-1.07, -.62, .66, 1.13].map(angle => roundPlacement(offset(ring, height * .64), angle)),
  }
})

const stages = [
  [431, 468, 65, 76, 15, 19, 10],
  [471, 506, 76, 86, 19, 22, 10],
  [509, 550, 86, 101, 22, 27, 11],
].map(([startY, endY, startWidth, endWidth, startCarpet, endCarpet, count]) => {
  const treads = []
  const risers = []
  const lips = []
  const edges = []
  const railHighlights = []
  const stone = (side, t, inset = 0) => {
    const w = startWidth + (endWidth - startWidth) * t
    const rampWidth = startCarpet + (endCarpet - startCarpet) * t
    const y = startY + (endY - startY) * t
    return [[side * (w + inset), y], [side * rampWidth, y]]
  }
  function slab(from, to) {
    return [-1, 1].map(side => {
      const [a, b] = stone(side, from)
      const [c, d] = stone(side, to)
      return `M${position(a)}L${position(b)} ${position(d)} ${position(c)}Z`
    }).join('')
  }
  for (let i = 0; i < count; i++) {
    const from = (i / count) ** 1.2
    const seam = ((i + .61) / count) ** 1.2
    const to = ((i + 1) / count) ** 1.2
    treads.push(slab(from, seam))
    risers.push(slab(seam, to))
    lips.push(...[-1, 1].map(side => {
      const [a,b] = stone(side, seam)
      return `M${position(a)}L${position(b)}`
    }))
  }
  for (const side of [-1, 1]) {
    const [a] = stone(side, 0, -3)
    const [b] = stone(side, 1, -3)
    const [c] = stone(side, 1, 5.5)
    const [d] = stone(side, 0, 5.5)
    edges.push(`M${position(a)}L${position(b)} ${position(c)} ${position(d)}Z`)
    const [top] = stone(side, 0, 2)
    const [foot] = stone(side, 1, 2)
    railHighlights.push(`M${position(top)}L${position(foot)}`)
  }
  const ramp = `M${-startCarpet} ${startY}H${startCarpet}L${endCarpet} ${endY}H${-endCarpet}Z`
  const inset = `M${-startCarpet + 2} ${startY + 2}H${startCarpet - 2}L${endCarpet - 2} ${endY - 2}H${-endCarpet + 2}Z`
  return {
    startY, treads: treads.join(''), risers: risers.join(''), lips: lips.join(''), edges: edges.join(''),
    railHighlights: railHighlights.join(''), ramp, inset,
    relief: `translate(0 ${(startY + endY) / 2}) scale(${(startCarpet + endCarpet) / 43} ${(endY - startY) / 43})`,
    posts: [-1, 1].map(side => `translate(${side * (endWidth + 2)} ${endY})`),
  }
})
</script>

<template>
  <defs>
    <g :id="`${prefix}-rail-span`" stroke-linejoin="round">
      <path d="M0-15H32v13H0Zm4 2v5h9v-4l-2-1Zm15 0v4h9v-4Z" fill-rule="evenodd" :fill="paint('stone-edge')" stroke="#8d8274" stroke-width=".58"/>
      <path d="M1-5H31v3H1Z" fill="#d3c5ac"/>
      <path d="M1-16H31v2H1Zm0 13h30v2H1Z" fill="#f2e5ce"/>
      <path d="M3-7h26M15-14v5m2-5v5m-10 3q2.5 1.8 5 0m8 0q2.5 1.8 5 0" fill="none" stroke="#9e9582" stroke-width=".52"/>
      <path d="M1-2h30" stroke="#a89c88" stroke-width=".48"/>
    </g>
    <g :id="`${prefix}-stone-post`">
      <path d="M-3.2-16H3v14l-1.3 2h-5Z" :fill="paint('stone-edge')" stroke="#8d8175" stroke-width=".62"/>
      <path d="M1.1-16h2v14L1 0v-16Z" fill="#a09583"/>
      <path d="M-4-16h8v-2.5h-8Zm1-2.5v-2.2q3-1 3-3 3 3 3 3v2.2Z" fill="#e6dac3" stroke="#8d8175" stroke-width=".45"/>
      <path d="M-2.1-15v11" stroke="#fff0d2" stroke-width=".65"/>
      <path d="M-1-17q1.1-1.6 2.1 0m-2 7 1-1.9L1-10 0-8Z" fill="none" stroke="#9c8e78" stroke-width=".49"/>
    </g>
    <g :id="`${prefix}-drain`">
      <path d="M-6-2Q-2-5.8 3-3l3 2v4L3 5-4 4l-2-2Z" :fill="paint('stone-edge')" stroke="#797366" stroke-width=".66"/>
      <path d="M-5 1q4-3 10 0M-1 2h4" stroke="#746b61" fill="none" stroke-width=".7"/>
    </g>
    <g :id="`${prefix}-ramp-carving`" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-6-14q6-4 9 1l4 1 2 3-4 2-4-1q-3 1-1 5 8 2 7 6-2 6-10 3-7-3-7 2 2 4 7 3s7 1 5 4q-3 2-6 0m4-24-3-2-3 1m8-1 2-3 3 1m-5 9-6 1-3 4 1 4m14-1 4 .5 3-4m-13 9-1 4 5 3m-5-3-2 3m8-20 3-1-1-3m-14 17-4-3m2 4-3-1 1-4" stroke="#9f9583" stroke-width="1.18"/>
      <path d="M-5-15q6-3 9 2l3 1m-6 3q-4 1-4 5 0 3 6 4 4 3 0 5-3 2-7 0-4-2-5 0m0 4q2 2 7 2 4 0 6 2" stroke="#f9e7c8" stroke-width=".9"/>
      <path d="M-13-13q2-4 5-2m-6 6q-3 2-.7 4 2 1 4-.8m18 11q4-3 6 1m-8 12 5-1q4-1 3-5m-27 1q-1 4 4 4h5m15-26q4 1 3 4m-26 8 3 1" stroke="#b6a58a" stroke-width=".75"/>
    </g>
  </defs>

  <g :id="`${prefix}-marble-platform`" data-part="qnd-marble-platform" stroke-linejoin="round">
    <g v-for="deck in platforms" :key="deck.y">
      <ellipse :cy="deck.y" :rx="deck.radius" :ry="deck.depth" :fill="paint('stone-top')" stroke="#898277" stroke-width=".9"/>
      <path :d="ringBand(deck, offset(deck, deck.height, 2.5))" :fill="paint('stone-face')" stroke="#877d71" stroke-width=".9"/>
      <path :d="ringBand(deck, offset(deck, 4, 2.5))" :fill="paint('stone-edge')"/>
      <path :d="ringBand(offset(deck, deck.height - 3, 2.5), offset(deck, deck.height + 1, 3))" fill="#8e857b" opacity=".56"/>
      <path :d="deck.seams" fill="none" stroke="#8c8276" stroke-width=".65" opacity=".79"/>
      <path :d="ringLine(offset(deck, .8))" fill="none" stroke="#f4e6d1" stroke-width="1.35"/>
      <use v-for="place in deck.weeps" :key="place" :href="asset('drain')" :transform="place"/>
    </g>
  </g>

  <slot/>

  <g :id="`${prefix}-stone-balustrade`" data-part="qnd-stone-balustrade">
    <g v-for="deck in platforms" :key="deck.y">
      <use v-for="span in deck.spans" :key="span" :href="asset('rail-span')" :transform="span"/>
      <use v-for="post in deck.posts" :key="post" :href="asset('stone-post')" :transform="post"/>
    </g>
  </g>
  <g data-part="qnd-stairs-landing">
    <path d="M-77 467H77L84 474H-84Zm-87 39H87l9 6H-96Z" :fill="paint('stone-edge')" stroke="#8f8474" stroke-width=".65"/>
    <path d="M-104 550H104l3 4H-107Z" fill="#8d8170"/>
  </g>
  <g v-for="stage in stages" :key="stage.startY" stroke-linejoin="round">
    <g data-part="qnd-stairs">
      <path :d="stage.treads" :fill="paint('stone-top')"/>
      <path :d="stage.risers" :fill="paint('stone-face')"/>
      <path :d="stage.lips" fill="none" stroke="#857d73" stroke-width=".75"/>
      <path :d="stage.edges" :fill="paint('stone-edge')" stroke="#847a6f" stroke-width=".6"/>
      <path :d="stage.railHighlights" fill="none" stroke="#e9ddc6" stroke-width="1.35"/>
      <use v-for="post in stage.posts" :key="post" :href="asset('stone-post')" :transform="`${post} scale(1.12)`"/>
    </g>
    <g data-part="qnd-imperial-ramp">
      <path :d="stage.ramp" :fill="paint('ramp')" stroke="#827769" stroke-width=".83"/>
      <path :d="stage.inset" fill="none" stroke="#9d8a73" stroke-width=".61"/>
      <use :href="asset('ramp-carving')" :transform="stage.relief"/>
    </g>
  </g>
</template>
