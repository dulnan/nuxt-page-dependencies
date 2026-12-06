import type { HookResult } from '@nuxt/schema'
import { useNuxtApp } from '#imports'

/**
 * Call this once the page has finished setting up global state.
 *
 * Async because callHook() does not always return a promise: on the client
 * it returns undefined when no hook is async (Nuxt 5, or Nuxt 4 with
 * experimental.asyncCallHook: false).
 */
export async function renderPageDependencies(): Promise<void> {
  const nuxtApp = useNuxtApp()
  nuxtApp._nuxtPageDependenciesRendered = true
  await nuxtApp.callHook('nuxt-page-dependencies:rendered')
}

declare module '#app' {
  interface RuntimeNuxtHooks {
    'nuxt-page-dependencies:rendered': () => HookResult
  }
}
