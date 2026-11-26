<script setup>
import { useId } from 'vue'
import { craneLevels } from './yellowCraneLevels.js'
import YellowCraneDetails from './YellowCraneDetails.vue'
import YellowCraneLandscape from './YellowCraneLandscape.vue'
import YellowCraneMaterials from './YellowCraneMaterials.vue'
import YellowCranePlatform from './YellowCranePlatform.vue'
import YellowCraneRoof from './YellowCraneRoof.vue'
import YellowCraneTimber from './YellowCraneTimber.vue'

const prefix = `yhl-${useId()}`
</script>

<template>
  <g :id="prefix" data-part="yhl-scene">
    <YellowCraneMaterials :prefix="prefix"/>
    <YellowCraneLandscape :prefix="prefix"/>
    <g data-part="yhl-building">
      <YellowCranePlatform :prefix="prefix">
        <g v-for="level in craneLevels" :key="level.id" :data-level="level.id">
          <YellowCraneTimber :prefix="prefix" :level="level"/>
          <YellowCraneRoof :prefix="prefix" :level="level"/>
        </g>
        <YellowCraneDetails :prefix="prefix"/>
      </YellowCranePlatform>
    </g>
  </g>
</template>
