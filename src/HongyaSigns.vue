<script setup>
import { project, roofGeometry } from './hongyaGeometry.js'
import HongyaRoof from './HongyaRoof.vue'
const props = defineProps({ prefix: { type: String, required: true } })
const paint = part => `url(#${props.prefix}-${part})`
const cap = roofGeometry((x,z,h) => project([807,155],x,z,h),23,17,65,'crown',.92)
</script>

<template>
  <g data-part="hongya-main-tower">
    <g data-part="hongya-signboards">
      <g transform="translate(717 170) skewY(-18)">
        <path d="M-2-11H84V24H-2Z" fill="#241d26" opacity=".8" transform="translate(2 2)"/>
        <path d="M-2-11H84V24H-2Z" :fill="paint('sign')" stroke="#4e2626" stroke-width="1.4"/>
        <path d="M.5-8H81V21H.5Z" fill="#702f2b" stroke="#c17647" stroke-width=".93"/>
        <path d="M3-6H78v25H3Z" fill="#74332f" stroke="#a95c44" stroke-width=".64"/>
        <path d="M6-4H76" fill="none" stroke="#e28249" stroke-width="1.15" opacity=".72" data-emission=""/>
        <text x="41" y="8" text-anchor="middle" font-family="var(--serif)" font-size="15" font-weight="700" letter-spacing="3" fill="#ffdfa8">洪崖洞</text>
        <text x="41" y="16" text-anchor="middle" font-family="sans-serif" font-size="4.7" font-weight="700" letter-spacing="1.25" fill="#f2c389">HONGYA CAVE</text>
      </g>
      <path d="M787 92l20-4 14 7v82l-13 9-21-4Z" fill="#2b2129" stroke="#301e25" stroke-width="1.9"/>
      <path d="M789 93l18-3v93l-18-2Z" :fill="paint('sign')" stroke="#b66c42" stroke-width="1.4"/>
      <path d="M808 90l12 6v80l-12 6Z" fill="#782f33" stroke="#c07545" stroke-width="1.04"/>
      <path d="M791 97l13-2v83l-13-1Zm20-2 6 3v74l-6 4Z" fill="none" stroke="#e8a35b" stroke-width=".83"/>
      <path d="M791 96l13-2v85l-13-2" fill="none" stroke="#f78a4b" stroke-width="1.8" opacity=".64" data-emission=""/>
      <path d="M793 106q4-6 8 0m-8 61q5 4 8-1" fill="none" stroke="#f1a35f" stroke-width=".85"/>
      <text x="797.4" y="124" text-anchor="middle" font-family="var(--serif)" font-size="10" font-weight="700" fill="#ffcd87">
        <tspan x="797.4" dy="0">洪</tspan><tspan x="797.4" dy="14">崖</tspan><tspan x="797.4" dy="14">洞</tspan>
      </text>
      <HongyaRoof :prefix="prefix" :roof="cap" :clip="prefix + '-crown-clip'"/>
    </g>
    <g transform="translate(754 267) skewY(-10)" data-part="hongya-signboards">
      <path d="M0 0h19v66l-3 5H2l-2-5Z" fill="#36232c" stroke="#312029" stroke-width="1.35"/>
      <path d="M2 1h15v64l-2 3H4l-2-3Z" :fill="paint('sign')" stroke="#b5764c" stroke-width="1"/>
      <path d="M4 6h11v54H4Z" fill="none" stroke="#e9a263" stroke-width=".7"/>
      <text x="9.2" y="22" text-anchor="middle" font-family="var(--serif)" font-size="9.2" fill="#fae0a7" font-weight="700">
        <tspan x="9.2" dy="0">洪</tspan><tspan x="9.2" dy="13">崖</tspan><tspan x="9.2" dy="13">洞</tspan>
      </text>
    </g>
  </g>
</template>
