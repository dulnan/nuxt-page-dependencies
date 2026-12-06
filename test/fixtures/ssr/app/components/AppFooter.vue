<template>
  <NuxtPageDependency>
    <p id="footer">{{ footer }}</p>
  </NuxtPageDependency>
</template>

<script setup lang="ts">
import { useState } from '#imports'

const footer = useState<string>('footer', () => '')
</script>
