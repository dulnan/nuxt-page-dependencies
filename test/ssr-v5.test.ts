import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { setup } from '@nuxt/test-utils/e2e'
import { breadcrumb, errorHeading, get } from './utils'

// Nuxt 5 defaults change how the server handles redirects
// (navigateToEarlyReturn) and errors in <NuxtErrorBoundary> (ssrErrorBoundary).
describe('SSR with Nuxt 5 defaults', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/ssr', import.meta.url)),
    nuxtConfig: { future: { compatibilityVersion: 5 } },
  })

  it('renders a dependency with the state the page sets', async () => {
    const { html } = await get('/parent/child')
    expect(breadcrumb(html)).toBe('Home / Parent / Child')
  })

  it('redirects when the page calls navigateTo()', async () => {
    const res = await get('/redirect')
    expect(res.status).toBe(301)
    expect(res.location).toBe('/contact')
  })

  it('redirects when the layout calls navigateTo() before it renders the page', async () => {
    const res = await get('/redirect-layout')
    expect(res.status).toBe(302)
    expect(res.location).toBe('/contact')
  })

  it('does not wait in a dependency that renders after the layout redirected', async () => {
    // The layout redirects after 20 ms, the footer renders after 50 ms.
    const res = await get('/redirect-layout?noFooter=1&lateFooter=1&shell=50')
    expect(res.status).toBe(302)
    expect(res.location).toBe('/contact')
  })

  it('renders the error page when the page calls showError()', async () => {
    const res = await get('/show-error')
    expect(res.status).toBe(404)
    expect(errorHeading(res.html)).toBe('404 Gone')
  })

  it('does not render dependencies early when a <NuxtErrorBoundary> catches an error', async () => {
    const res = await get('/parent/child?widgetError=1')
    expect(res.status).toBe(200)
    expect(res.html).toContain('<p id="widget-error">widget failed</p>')
    expect(breadcrumb(res.html)).toBe('Home / Parent / Child')
  })
})
