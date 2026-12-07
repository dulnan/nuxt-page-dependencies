<template>
  <NuxtLayout>
    <NuxtPageDependencyRoot v-if="route.query.siblingRoot">
      <p>Sibling</p>
    </NuxtPageDependencyRoot>
    <NuxtPage v-if="route.query.noRoot" />
    <NuxtPageDependencyRoot v-else>
      <NuxtPage />
    </NuxtPageDependencyRoot>
  </NuxtLayout>
  <AppFooter v-if="!route.query.noFooter" />
  <AsyncShell v-if="route.query.lateFooter">
    <AppFooter />
  </AsyncShell>
</template>

<script setup lang="ts">
import { createError, useRoute } from '#imports'

const route = useRoute()

if (route.query.appError) {
  throw createError({ statusCode: 500, statusMessage: 'app.vue error' })
}
</script>
