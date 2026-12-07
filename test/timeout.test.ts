import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { setup } from '@nuxt/test-utils/e2e'
import { breadcrumb, errorHeading, get } from './utils'

// With Nuxt 5 defaults: <NuxtErrorBoundary> catches errors on the server
// too (ssrErrorBoundary).
describe('rootTimeout', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/ssr', import.meta.url)),
    nuxtConfig: {
      future: { compatibilityVersion: 5 },
      pageDependencies: { rootTimeout: 200 },
    },
  })

  it('renders the error page when <NuxtPage> has no <NuxtPageDependencyRoot>', async () => {
    const res = await get('/contact?noRoot=1')
    expect(res.status).toBe(500)
    expect(errorHeading(res.html)).toBe('500 NuxtPageDependencyRoot is missing')
  })

  it('renders the error page when the waiting dependency is inside a <NuxtErrorBoundary>', async () => {
    const res = await get('/contact?noRoot=1&boundary=1&noFooter=1')
    expect(res.status).toBe(500)
    expect(errorHeading(res.html)).toBe('500 NuxtPageDependencyRoot is missing')
  })

  it('does not limit how long the page takes', async () => {
    const res = await get('/slow')
    expect(res.status).toBe(200)
    expect(breadcrumb(res.html)).toBe('Home / Slow')
  })

  it('stops counting once the root renders after the dependency started waiting', async () => {
    const res = await get('/slow?shell=1')
    expect(res.status).toBe(200)
    expect(breadcrumb(res.html)).toBe('Home / Slow')
  })
})
