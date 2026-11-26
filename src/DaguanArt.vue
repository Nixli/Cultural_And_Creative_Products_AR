<script setup>
import { useId } from 'vue'
import { daguanRoofs } from './daguanGeometry.js'
import DaguanFacade from './DaguanFacade.vue'
import DaguanGarden from './DaguanGarden.vue'
import DaguanMaterials from './DaguanMaterials.vue'
import DaguanPlatform from './DaguanPlatform.vue'
import DaguanRoof from './DaguanRoof.vue'
import DaguanWater from './DaguanWater.vue'

const prefix=`dgl-${useId()}`
</script>

<template>
  <g :id="prefix" data-part="dgl-scene">
    <DaguanMaterials :prefix="prefix"/>
    <DaguanGarden :prefix="prefix">
      <g data-part="dgl-building">
        <DaguanFacade :prefix="prefix"/>
        <DaguanRoof v-for="roof in daguanRoofs" :key="roof.level" :prefix="prefix" :roof="roof"/>
        <DaguanPlatform :prefix="prefix"/>
      </g>
    </DaguanGarden>
    <DaguanWater :prefix="prefix"/>
  </g>
</template>
