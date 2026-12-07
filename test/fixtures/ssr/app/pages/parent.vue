<template>
  <div>
    <h1>Parent</h1>
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
import { useState } from '#imports'

useState<string[]>('breadcrumb').value = ['Home', 'Parent']
</script>
