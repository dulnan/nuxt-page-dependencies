<template>
  <div>
    <h1>{{ page.title }}</h1>
    <UseIdProbe />
  </div>
</template>

<script setup lang="ts">
import { createError, useAsyncData, useRoute, useState } from '#imports'

type Page = {
  title: string
  breadcrumb: string[]
  footer: string
}

const route = useRoute()

const { data } = await useAsyncData(route.path, () =>
  $fetch<Page | null>('/api/page', { query: { path: route.path } }),
)

if (!data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const page = data.value

useState<string[]>('breadcrumb').value = page.breadcrumb
useState<string>('footer').value = page.footer
</script>
