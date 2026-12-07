<template>
  <div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { navigateTo } from '#imports'
import { delay } from '../composables/delay'

// Redirects before it renders its slot, so <NuxtPageDependencyRoot> never
// renders. The footer in app.vue has started waiting by then.
await delay(null)
await navigateTo('/contact')
</script>
