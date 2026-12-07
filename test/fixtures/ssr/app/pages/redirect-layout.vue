<template>
  <h1>Never</h1>
</template>

<script setup lang="ts">
import { definePageMeta } from '#imports'

// The typecheck knows only the playground's layouts.
definePageMeta({ layout: 'redirecting' as 'default' })
</script>
