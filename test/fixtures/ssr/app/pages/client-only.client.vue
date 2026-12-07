<template>
  <h1>Client only</h1>
</template>

<script setup lang="ts">
import { useState } from '#imports'

useState<string[]>('breadcrumb').value = ['Home', 'Client only']
</script>
