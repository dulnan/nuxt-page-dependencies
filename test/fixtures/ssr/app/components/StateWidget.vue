<template>
  <p>Widget</p>
</template>

<script setup lang="ts">
import { useState } from '#imports'
import { delay } from '../composables/delay'

// A component inside the page, not the page itself, sets the state.
const breadcrumb = await delay(['Home', 'Widget'])
useState<string[]>('breadcrumb').value = breadcrumb
</script>
