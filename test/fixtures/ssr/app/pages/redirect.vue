<template>
  <h1>Never</h1>
</template>

<script setup lang="ts">
import { navigateTo } from '#imports'
import { delay } from '../composables/delay'

await delay(null)
await navigateTo('/contact', { redirectCode: 301 })
</script>
