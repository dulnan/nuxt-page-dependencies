<template>
  <h1>Slow</h1>
</template>

<script setup lang="ts">
import { useState } from '#imports'
import { delay } from '../composables/delay'

// Takes longer than rootTimeout in timeout.test.ts (200 ms).
const breadcrumb = await delay(['Home', 'Slow'], 400)
useState<string[]>('breadcrumb').value = breadcrumb
</script>
