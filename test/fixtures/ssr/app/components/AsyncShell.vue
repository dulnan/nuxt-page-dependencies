<template>
  <div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { useRoute } from '#imports'
import { delay } from '../composables/delay'

// Renders its slot, and with it <NuxtPageDependencyRoot>, only after a
// timer of ?shell= milliseconds: the dependency before it has started
// waiting by then.
await delay(null, Number(useRoute().query.shell))
</script>
