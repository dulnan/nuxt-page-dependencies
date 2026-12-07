import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { setup } from '@nuxt/test-utils/e2e'
import { breadcrumb, errorHeading, get } from './utils'

describe('SSR', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/ssr', import.meta.url)),
  })

  describe('deferral', () => {
    it('renders a dependency placed before the page with the state the page sets', async () => {
      const res = await get('/contact')
      expect(res.status).toBe(200)
      expect(breadcrumb(res.html)).toBe('Home / Contact')
    })

    it('renders a dependency placed after the page with the state the page sets', async () => {
      const { html } = await get('/contact')
      expect(html).toContain('<p id="footer">Footer of Contact</p>')
    })

    it('defers rendering again on every request', async () => {
      const first = await get('/contact')
      const second = await get('/about/team')
      expect(breadcrumb(first.html)).toBe('Home / Contact')
      expect(breadcrumb(second.html)).toBe('Home / About / Team')
    })

    it('waits for a nested child page, not only its parent', async () => {
      const res = await get('/parent/child')
      expect(res.status).toBe(200)
      expect(breadcrumb(res.html)).toBe('Home / Parent / Child')
    })

    it('renders a parent page without a child page', async () => {
      const { html } = await get('/parent')
      expect(breadcrumb(html)).toBe('Home / Parent')
    })

    it('waits for a component inside the page that sets the state', async () => {
      const { html } = await get('/widget')
      expect(breadcrumb(html)).toBe('Home / Widget')
    })
  })

  describe('pages that do not render normally', () => {
    it('renders the error page when the page throws', async () => {
      const res = await get('/missing')
      expect(res.status).toBe(404)
      expect(errorHeading(res.html)).toBe('404 Page not found')
    })

    it('renders the error page when the page calls showError()', async () => {
      const res = await get('/show-error')
      expect(res.status).toBe(404)
      expect(errorHeading(res.html)).toBe('404 Gone')
    })

    it('redirects when the page calls navigateTo()', async () => {
      const res = await get('/redirect')
      expect(res.status).toBe(301)
      expect(res.location).toBe('/contact')
    })

    it('renders the error page when the layout throws before it renders the page', async () => {
      const res = await get('/broken-layout')
      expect(res.status).toBe(503)
      expect(errorHeading(res.html)).toBe('503 layout error')
    })

    it('renders the error page when app.vue throws', async () => {
      const res = await get('/contact?appError=1')
      expect(res.status).toBe(500)
      expect(errorHeading(res.html)).toBe('500 app.vue error')
    })

    it('renders the error page when a plugin throws', async () => {
      const res = await get('/contact?pluginError=1')
      expect(res.status).toBe(500)
      expect(errorHeading(res.html)).toBe('500 plugin error')
    })

    it('does not wait for a client-only page', async () => {
      const res = await get('/client-only')
      expect(res.status).toBe(200)
      // The page sets the state only in the browser.
      expect(breadcrumb(res.html)).toBe('')
    })

    it('does not wait for a server-only page', async () => {
      const res = await get('/server-only')
      expect(res.status).toBe(200)
      // Nuxt adds a data-island-uid attribute to the island's root element.
      expect(res.html).toMatch(/<h1 id="server-only"[^>]*>Server only<\/h1>/)
    })
  })

  it('renders a <NuxtPageDependency> inside a server component', async () => {
    const res = await get('/contact?serverComponent=1')
    expect(res.status).toBe(200)
    expect(res.html).toMatch(/<p id="server-note"[^>]*>Server note<\/p>/)
  })

  describe('misconfiguration', () => {
    it('renders the error page for a <NuxtPageDependency> inside <NuxtPageDependencyRoot>', async () => {
      const res = await get('/inner')
      expect(res.status).toBe(500)
      expect(errorHeading(res.html)).toBe(
        '500 NuxtPageDependency inside NuxtPageDependencyRoot',
      )
    })

    it('renders the error page for a second <NuxtPageDependencyRoot> next to the first', async () => {
      const res = await get('/contact?siblingRoot=1')
      expect(res.status).toBe(500)
      expect(errorHeading(res.html)).toBe('500 Multiple NuxtPageDependencyRoot')
    })

    it('renders the error page for a nested <NuxtPageDependencyRoot>', async () => {
      const res = await get('/nested-root')
      expect(res.status).toBe(500)
      expect(errorHeading(res.html)).toBe('500 Nested NuxtPageDependencyRoot')
    })
  })
})
