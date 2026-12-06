import { createError, defineNuxtPlugin, useRoute } from '#imports'

export default defineNuxtPlugin(() => {
  if (useRoute().query.pluginError) {
    throw createError({ statusCode: 500, statusMessage: 'plugin error' })
  }
})
