<template>
  <h1>{{ page.title }}</h1>
</template>

<script setup lang="ts">
import { usePageData } from '../composables/usePageData'

const page = await usePageData('/')
</script>
