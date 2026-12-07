<template>
  <h1>Never</h1>
</template>

<script setup lang="ts">
import { showError } from '#imports'
import { delay } from '../composables/delay'

await delay(null)
showError({ statusCode: 404, statusMessage: 'Gone' })
</script>
