import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { $fetch, fetch, setup } from '@nuxt/test-utils/e2e'

// Without it, Nuxt answers errors with JSON instead of the error page.
const acceptHtml = { headers: { accept: 'text/html' } }

describe('SSR', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/ssr', import.meta.url)),
  })

  it('renders a dependency placed before the page with the state the page sets', async () => {
    const html = await $fetch<string>('/contact')
    expect(html).toContain('<p id="breadcrumb">Home / Contact</p>')
  })

  it('renders a dependency placed after the page with the state the page sets', async () => {
    const html = await $fetch<string>('/contact')
    expect(html).toContain('<p id="footer">Footer of Contact</p>')
  })

  it('defers rendering again on every request', async () => {
    const first = await $fetch<string>('/contact')
    const second = await $fetch<string>('/about/team')
    expect(first).toContain('<p id="breadcrumb">Home / Contact</p>')
    expect(second).toContain('<p id="breadcrumb">Home / About / Team</p>')
  })

  it('renders the error page when the page throws before calling renderPageDependencies', async () => {
    const res = await fetch('/missing', acceptHtml)
    expect(res.status).toBe(404)
    expect(await res.text()).toContain('<h1 id="error">404 Page not found</h1>')
  })

  it('renders the error page when app.vue throws', async () => {
    const res = await fetch('/contact?appError=1', acceptHtml)
    expect(res.status).toBe(500)
    expect(await res.text()).toContain('<h1 id="error">500 app.vue error</h1>')
  })

  it('renders the error page when a plugin throws', async () => {
    const res = await fetch('/contact?pluginError=1', acceptHtml)
    expect(res.status).toBe(500)
    expect(await res.text()).toContain('<h1 id="error">500 plugin error</h1>')
  })
})
