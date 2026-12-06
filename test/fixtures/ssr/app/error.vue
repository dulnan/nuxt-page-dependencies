<template>
  <NuxtLayout>
    <h1 id="error">{{ error.statusCode }} {{ error.statusMessage }}</h1>
  </NuxtLayout>
</template>

<script setup lang="ts">
defineProps<{ error: { statusCode?: number; statusMessage?: string } }>()
</script>
