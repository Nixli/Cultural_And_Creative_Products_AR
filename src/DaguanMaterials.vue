<script setup>
const props=defineProps({prefix:{type:String,required:true}})
const id=part=>`${props.prefix}-${part}`
const paint=part=>`url(#${id(part)})`
const use=part=>`#${id(part)}`
const glaze={
  upper:['#a85b3f','#bc7047','#e5a368','#c7794f'], middle:['#92533d','#c58155','#efb37b','#b66547'],
  lower:['#ad643e','#d18d58','#f2bd83','#bf764c'],
}
</script>

<template>
  <defs>
    <linearGradient v-for="(stops,level) in glaze" :key="level" :id="id('glaze-'+level)" x1=".14" y1=".07" x2=".64" y2="1">
      <stop v-for="(color,i) in stops" :key="color" :stop-color="color" :offset="[0,.38,.72,1][i]"/>
    </linearGradient>
    <linearGradient :id="id('tile-end')" x1="0" y1=".06" x2="0" y2="1">
      <stop stop-color="#d19567"/><stop offset=".49" stop-color="#a96449"/><stop offset="1" stop-color="#704534"/>
    </linearGradient>
    <linearGradient :id="id('roof-soffit')" x1=".05" y1="0" x2=".40" y2="1">
      <stop stop-color="#a45e48"/><stop offset=".46" stop-color="#74473c"/><stop offset="1" stop-color="#3b322f"/>
    </linearGradient>
    <linearGradient :id="id('wood')">
      <stop stop-color="#673e34"/><stop offset=".22" stop-color="#ad6751"/><stop offset=".48" stop-color="#a25540"/><stop offset="1" stop-color="#633a35"/>
    </linearGradient>
    <linearGradient :id="id('panel-wall')" x1="0" y1="0" x2=".31" y2="1">
      <stop stop-color="#4b3730"/><stop offset=".36" stop-color="#7f4d40"/><stop offset="1" stop-color="#a3634d"/>
    </linearGradient>
    <linearGradient :id="id('plaster')" x1=".18" y1="0" x2=".42" y2="1">
      <stop stop-color="#a59a7d"/><stop offset=".35" stop-color="#e2d1b2"/><stop offset=".74" stop-color="#ebdfc5"/><stop offset="1" stop-color="#d3c6a6"/>
    </linearGradient>
    <linearGradient :id="id('entrance-dark')" x1=".08" y1=".1" x2=".89" y2="1">
      <stop stop-color="#292729"/><stop offset=".67" stop-color="#34352e"/><stop offset="1" stop-color="#5e5643"/>
    </linearGradient>
    <linearGradient :id="id('red-plaque')" x1=".12" y1=".07" x2=".80" y2="1">
      <stop stop-color="#874137"/><stop offset=".48" stop-color="#a84d38"/><stop offset="1" stop-color="#6b322e"/>
    </linearGradient>
    <linearGradient :id="id('gilt')" x1=".02" y1="0" x2=".9" y2="1">
      <stop stop-color="#ffe0a2"/><stop offset=".43" stop-color="#d8ac6a"/><stop offset="1" stop-color="#997049"/>
    </linearGradient>
    <linearGradient :id="id('granite')" x1=".1" y1="0" x2=".86" y2="1">
      <stop stop-color="#e6decb"/><stop offset=".43" stop-color="#c0b8a6"/><stop offset="1" stop-color="#8f9383"/>
    </linearGradient>
    <linearGradient :id="id('stone-shadow')">
      <stop stop-color="#bcad96"/><stop offset=".56" stop-color="#aaa192"/><stop offset="1" stop-color="#858b7f"/>
    </linearGradient>
    <pattern :id="id('diamond-lattice')" width="7" height="7" patternUnits="userSpaceOnUse">
      <path d="M-3.5 3.5 3.5-3.5m-3.5 7 3.5 3.5L7 3.5l-3.5-3.5Zm3.5 7L7 7m-3.5 3.5 7-7" fill="none" stroke="#91674b" stroke-width=".78"/>
      <path d="M.6 3.5 3.5.6m0 5.8 2.9-2.9" fill="none" stroke="#d0a277" stroke-width=".46"/>
    </pattern>
    <g :id="id('ridge-tip')">
      <path d="M-6.8 2q6-1.1 7-4.2l1-3.8q2.1 3.3.8 6 3-2 5-1.1-2.5 3.5-7.3 3.6Z" :fill="paint('gilt')" stroke="#77503a" stroke-width=".78"/>
      <path d="M-3 1.3q3.5-1.1 4.4-5.4" fill="none" stroke="#eabc80" stroke-width=".65"/>
    </g>
    <g :id="id('window-frame')">
      <path d="M0 0h32v40H0Z" fill="#332a2a" stroke="#8e5942" stroke-width="1.4"/>
      <path d="M1.8 1.8h28.4v36.1H1.8Z" :fill="paint('wood')" stroke="#c68a65" stroke-width=".68"/>
      <path d="M4 4h24v31H4Z" fill="#3c302f" stroke="#633f35" stroke-width="1"/>
      <path d="M0 37.8h32v2.2H0Z" fill="#775346" stroke="#b48260" stroke-width=".57"/>
    </g>
    <g :id="id('window-lattice')">
      <use :href="use('window-frame')"/>
      <rect x="4.4" y="4.6" width="23.2" height="29.8" :fill="paint('diamond-lattice')"/>
      <path d="M16 4v31m-12-21h24m-24 12h24" stroke="#ad7755" stroke-width=".96"/>
    </g>
    <g :id="id('window-screen')">
      <use :href="use('window-frame')"/>
      <path d="M4.6 5.1h22.8v19.6H4.6Z" :fill="paint('diamond-lattice')"/>
      <path d="M5 27h10v6H5Zm12 0h10v6H17Z" fill="#78483b" stroke="#b27b56" stroke-width=".86"/>
      <path d="M16 4.8v30.2m-11-9.5h22" stroke="#ac6d51" stroke-width="1.28"/>
    </g>
    <g :id="id('window-open')">
      <use :href="use('window-frame')"/>
      <path d="M4.2 5h23.6v29.5H4.2Z" fill="#252728"/>
      <path d="M4.2 4.8l8 3.2v23l-8 3.7Z" :fill="paint('diamond-lattice')" stroke="#ac7455" stroke-width=".93"/>
      <path d="M18 32h9.8m-7-2.4 5-.2" stroke="#716c52" stroke-width="1" opacity=".55"/>
    </g>
    <g :id="id('painted-bay')">
      <path d="M0 0h40v12H0Z" fill="#35565a" stroke="#3f3731" stroke-width="1.13"/>
      <path d="M1 1.35h38v9H1Z" fill="#425b55" stroke="#a88d69" stroke-width=".72"/>
      <path d="M4 6q2-3.3 6-.7 4 2.5 7-.1t3-1.5q2.6-1 3.9 1.4 3 2.4 6.6.3 4-2.7 6.4.3m-32 2.8h31" fill="none" stroke="#d1a46b" stroke-width=".74"/>
      <path d="M9.1 8.3h5m12 0h4.5m-12.2-2.5 1.4-1.2 1.9 1.2-2 1.3Z" fill="#96ad90" stroke="#83a48f" stroke-width=".62"/>
    </g>
    <g :id="id('bracket')">
      <path d="M-8 1H8v3.5L5 6 3 10l-1 4h-4l-1-4-2-4-3-1.5Z" fill="#573e36" stroke="#443330" stroke-width=".59"/>
      <path d="M-7 2.3H7L6 4.2l-3 1.4-1.2 3.2h-3.6L-3 5.6-6 4.2Z" fill="#638377" stroke="#899572" stroke-width=".66"/>
      <path d="M-5 3.4h2m6 0h2m-6 6h2" fill="none" stroke="#d1ab79" stroke-width=".58"/>
    </g>
  </defs>
</template>
