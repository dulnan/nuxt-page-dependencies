<template>
  <div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { createError } from '#imports'
import { delay } from '../composables/delay'

// Fails before it renders its slot, so <NuxtPageDependencyRoot> never
// renders. The footer in app.vue has started waiting by then.
await delay(null)
throw createError({ statusCode: 503, statusMessage: 'layout error' })
</script>
