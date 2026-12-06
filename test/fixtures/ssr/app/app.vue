<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppFooter />
</template>

<script setup lang="ts">
import { createError, useRoute } from '#imports'

if (useRoute().query.appError) {
  throw createError({ statusCode: 500, statusMessage: 'app.vue error' })
}
</script>
