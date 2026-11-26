<script setup>
const props = defineProps({ prefix: { type: String, required: true } })
const name = (part) => `${props.prefix}-${part}`
const use = part => `#${name(part)}`
const fill = part => `url(#${name(part)})`
</script>

<template>
  <defs>
    <linearGradient :id="name('roof')" x1="0" y1="0" x2=".4" y2="1">
      <stop stop-color="#393841"/><stop offset=".63" stop-color="#51443e"/><stop offset="1" stop-color="#755039"/>
    </linearGradient>
    <linearGradient :id="name('roof-side')" x1="0" y1=".12" x2=".91" y2="1">
      <stop stop-color="#292c38"/><stop offset=".75" stop-color="#3a3338"/><stop offset="1" stop-color="#644734"/>
    </linearGradient>
    <linearGradient :id="name('timber')" x1=".05" y1="0" x2=".17" y2="1">
      <stop stop-color="#2d2729"/><stop offset=".48" stop-color="#56392e"/><stop offset="1" stop-color="#8d5736"/>
    </linearGradient>
    <linearGradient :id="name('timber-side')" x1="0" y1="0" x2=".81" y2="1">
      <stop stop-color="#3e2b29"/><stop offset=".48" stop-color="#58382c"/><stop offset="1" stop-color="#32272b"/>
    </linearGradient>
    <linearGradient :id="name('glass')" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#b05939"/><stop offset=".53" stop-color="#eea65a"/><stop offset=".85" stop-color="#ffd486"/><stop offset="1" stop-color="#ffe6a8"/>
    </linearGradient>
    <linearGradient :id="name('sign')" x1=".2" y1="0" x2="1" y2=".9">
      <stop stop-color="#753824"/><stop offset=".48" stop-color="#9f4228"/><stop offset="1" stop-color="#48252a"/>
    </linearGradient>
    <radialGradient :id="name('lantern')" cx=".38" cy=".52">
      <stop stop-color="#ffb05d"/><stop offset=".41" stop-color="#e96b35"/><stop offset=".8" stop-color="#a63431"/><stop offset="1" stop-color="#75262c"/>
    </radialGradient>
    <radialGradient :id="name('amber-halo')">
      <stop stop-color="#ed9e53" stop-opacity=".24"/><stop offset=".63" stop-color="#d4793f" stop-opacity=".11"/><stop offset="1" stop-color="#b66c4a" stop-opacity="0"/>
    </radialGradient>
    <g :id="name('window-frame')">
      <path d="M0 0H30V26H0Z" fill="#211f25" stroke="#3a2c28" stroke-width="1.4"/>
      <path d="M1.3 1H28.7V25H1.3Z" fill="#3c2b29" stroke="#a16443" stroke-width=".82"/>
      <path d="M2.7 2.7H27.3V23H2.7Z" fill="#171e27" stroke="#553a30" stroke-width="1"/>
      <path d="M0 25.2h30v2.3H0Z" fill="#281f24" stroke="#bb8050" stroke-width=".71"/>
    </g>
    <g :id="name('window-lit')">
      <path d="M3.4 3.4H26.6V22.4H3.4Z" :fill="fill('glass')" data-emission="" style="opacity: var(--window-light, .54)"/>
      <path d="M4 20q10-4 21 0" fill="none" stroke="#f2b06b" stroke-width=".55" opacity=".61"/>
    </g>
    <g :id="name('window-lattice')">
      <use :href="use('window-frame')"/><use :href="use('window-lit')"/>
      <path d="M4 7h22M4 19h22M9 3v20m6-20v20m6-20v20M9 7l6 4 6-4v12l-6-4-6 4Z" fill="none" stroke="#51302b" stroke-width="1.15"/>
      <path d="M4 21h22M9.5 4v18m11 0V4" stroke="#bb784c" stroke-width=".55"/>
    </g>
    <g :id="name('window-dark')">
      <use :href="use('window-frame')"/>
      <path d="M5 4l12 0-8 17H5Zm16 1h3l-9 17h-3Z" fill="#4a5361" opacity=".46"/>
      <path d="M15 4v18M4 16h22" stroke="#79523c" stroke-width=".9"/>
    </g>
    <g :id="name('window-shop')">
      <use :href="use('window-frame')"/><use :href="use('window-lit')"/>
      <path d="M8 3v19m14-19v19M3 6h24" fill="none" stroke="#623c32" stroke-width="1.15"/>
      <path d="M3 18h24v3H3Zm7-3h6v3h-6Zm9 1h3v2h-3Z" fill="#5a3d34" opacity=".77"/>
      <path d="M10 5h10m-8 3h8" fill="none" stroke="#fff1bd" stroke-width=".62" opacity=".83"/>
    </g>
    <g :id="name('window-shutter')">
      <use :href="use('window-frame')"/>
      <path d="M3.5 3.5h23v19h-23Z" fill="#754b34"/>
      <path d="M4 6h22m-21 4h20m-20 4h20m-20 4h20m-11-14v18l-8-3 8-11 8 10-8 4Z" fill="none" stroke="#47312a" stroke-width=".96"/>
      <path d="M4 4h22m-21 18h20" stroke="#be7b52" stroke-width=".59"/>
    </g>
    <g :id="name('window-open')">
      <use :href="use('window-frame')"/>
      <path d="M3 3h24v17l-7-5H10l-7 5Z" fill="#282328"/>
      <path d="M8 8h14v6H8Z" :fill="fill('glass')" data-emission="" style="opacity: var(--window-light, .54)"/>
      <path d="M5 4l4 4v8l-4 6m20-18-4 4v8l4 6M12 9v11m6-11v11" fill="none" stroke="#805035" stroke-width=".95"/>
    </g>
    <g :id="name('window-door')">
      <use :href="use('window-frame')"/><use :href="use('window-lit')"/>
      <path d="M3.5 9H26.5V25H3.5Z" fill="#52302b" stroke="#ae6744" stroke-width="1"/>
      <path d="M6.5 11h6v11h-6Zm11 0h6v11h-6Z" fill="#754631" stroke="#a26449" stroke-width=".57"/>
      <path d="M15 8v17m-2-9v2m4-2v2" stroke="#cf8b55" stroke-width=".75"/>
    </g>
    <g :id="name('red-lantern')">
      <path d="M0-3v5" stroke="#ac784e" stroke-width="1"/>
      <ellipse cy="7.5" rx="8" ry="8" :fill="fill('amber-halo')" data-emission=""/>
      <path d="M-2 1h4v2h-4Zm0 10.2h4v2h-4Z" fill="#dca462"/>
      <path d="M-2.6 3q-4.9 1.9-2.2 5.9.9 1.8 4.8 2.1 4.3-.4 5.1-2.8 1-3.9-2.8-5.2Z" :fill="fill('lantern')" stroke="#792b2f" stroke-width=".49"/>
      <path d="M-1.3 3q-3.7 4.2 0 7.8m2.5-7.8q3.5 4.2 0 7.8M.1 3v7.8" fill="none" stroke="#ffbb74" stroke-width=".45" opacity=".63"/>
      <path d="M0 13v3.6m-1.3-2.8-.4 3m3-3 .4 3" stroke="#b84e36" stroke-width=".63" stroke-linecap="round"/>
    </g>
  </defs>
</template>
