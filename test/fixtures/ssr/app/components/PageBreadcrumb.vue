<template>
  <p id="breadcrumb">{{ breadcrumb.join(' / ') }}</p>
</template>

<script setup lang="ts">
import { useState } from '#imports'

const breadcrumb = useState<string[]>('breadcrumb', () => [])
</script>
