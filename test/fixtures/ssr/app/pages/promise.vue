<template>
  <p id="promise">{{ result }}</p>
</template>

<script setup lang="ts">
import { renderPageDependencies } from '#imports'

const result = await renderPageDependencies().then(() => 'resolved')
</script>
