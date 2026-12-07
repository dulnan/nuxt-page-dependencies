<template>
  <div>
    <NuxtErrorBoundary v-if="route.query.boundary">
      <NuxtPageDependency>
        <PageBreadcrumb />
      </NuxtPageDependency>
      <template #error>
        <p id="boundary-error">breadcrumb failed</p>
      </template>
    </NuxtErrorBoundary>
    <NuxtPageDependency v-else>
      <PageBreadcrumb />
    </NuxtPageDependency>
    <ServerNote v-if="route.query.serverComponent" />
    <NuxtErrorBoundary v-if="route.query.widgetError">
      <BrokenWidget />
      <template #error>
        <p id="widget-error">widget failed</p>
      </template>
    </NuxtErrorBoundary>
    <AsyncShell v-if="route.query.shell">
      <slot />
    </AsyncShell>
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import { useRoute } from '#imports'

const route = useRoute()
</script>
