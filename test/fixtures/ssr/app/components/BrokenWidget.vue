<template>
  <p>never</p>
</template>

<script setup lang="ts">
import { delay } from '../composables/delay'

// Fails after 5 ms, while the page is still loading: an error caught by
// <NuxtErrorBoundary> must not render the dependencies early.
await delay(null, 5)
throw new Error('widget is broken')
</script>
