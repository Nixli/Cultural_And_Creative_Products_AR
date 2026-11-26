<script setup>
import { useId } from 'vue'
import { buildings } from './hongyaBuildings.js'
import HongyaBuilding from './HongyaBuilding.vue'
import HongyaMaterials from './HongyaMaterials.vue'
import HongyaSigns from './HongyaSigns.vue'
import HongyaStoneWall from './HongyaStoneWall.vue'
import HongyaTerrain from './HongyaTerrain.vue'

const prefix = `hongya-${useId()}`
const westernBuildings = buildings.filter(block => block.region === 'west')
const centralAndEasternBuildings = buildings.filter(block => block.region !== 'west')
</script>

<template>
  <g :id="prefix" data-part="hongya-scene">
    <HongyaMaterials :prefix="prefix"/>
    <HongyaTerrain :prefix="prefix"/>
    <g data-part="hongya-building-group">
      <g data-part="hongya-west-buildings">
        <HongyaBuilding v-for="block in westernBuildings" :key="block.id" :prefix="prefix" :block="block"/>
      </g>
      <HongyaBuilding v-for="block in centralAndEasternBuildings" :key="block.id" :prefix="prefix" :block="block"/>
      <HongyaStoneWall :prefix="prefix"/>
      <HongyaSigns :prefix="prefix"/>
    </g>
  </g>
</template>
