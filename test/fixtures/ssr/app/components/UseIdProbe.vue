<template>
  <p id="use-id" :data-id="id">
    <span v-if="clientId" id="client-id">{{ clientId }}</span>
  </p>
</template>

<script setup lang="ts">
import { onMounted, ref, useId } from '#imports'

const id = useId()

// Rendered after mount, so it shows the id the browser computed.
const clientId = ref('')
onMounted(() => {
  clientId.value = id
})
</script>
