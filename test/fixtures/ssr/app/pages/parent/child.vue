<template>
  <h2>Child</h2>
</template>

<script setup lang="ts">
import { useState } from '#imports'
import { delay } from '../../composables/delay'

// Sets the state after the parent page has set its own.
const breadcrumb = await delay(['Home', 'Parent', 'Child'], 50)
useState<string[]>('breadcrumb').value = breadcrumb
</script>
